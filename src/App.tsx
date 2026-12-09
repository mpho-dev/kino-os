import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AgentOverlay } from './components/AgentOverlay';
import { BrowserApp } from './components/apps/BrowserApp';
import { CalendarApp } from './components/apps/CalendarApp';
import {
  COMMERCE_CATEGORIES,
  CommerceApp,
  filterCommerceOffers,
} from './components/apps/CommerceApp';
import { FilesApp } from './components/apps/FilesApp';
import { HOME_APP_ORDER, HomeApp } from './components/apps/HomeApp';
import { MediaApp, MediaTab } from './components/apps/MediaApp';
import { MESSAGE_CHANNELS, MessagesApp } from './components/apps/MessagesApp';
import { SettingsApp, SettingsTab } from './components/apps/SettingsApp';
import {
  FEED_TABS,
  SocialApp,
  SocialSourceView,
} from './components/apps/SocialApp';
import { HardwareShell } from './components/HardwareShell';
import { ImageLightbox } from './components/MediaWidgets';
import { OSControlShade } from './components/OSControlShade';
import { WorkbenchPanel } from './components/WorkbenchPanel';
import {
  BROWSER_BOOKMARKS,
  COMMERCE_CATALOG,
  INITIAL_OS_STATE,
  MUSIC_LIBRARY,
  SIMULATED_BLUETOOTH_DEVICES,
  VIDEO_LIBRARY,
} from './data/initialState';
import { useVoiceRecorder } from './hooks/useVoiceRecorder';
import {
  AgentPlanResponse,
  AgentWorkflowRun,
  AppId,
  BrowserPage,
  CalendarEvent,
  CommerceCategory,
  CommerceOffer,
  CommerceSort,
  FileFolder,
  HardwareKey,
  MediaAudio,
  MessageChannel,
  OSSettings,
  OSState,
  SocialPlatform,
} from './types/os';
import { mediaSynth } from './utils/mediaSynth';
import { executeAgentStep } from './utils/osExecutor';
import {
  playKeyClick,
  playStepComplete,
  speakScreenReaderCue,
} from './utils/sound';
import { T9_MAP } from './utils/t9';
import { formatMinutesToHHMM, resolveIsDarkActive } from './utils/themeTimer';
import { applyThemeCssVars } from './utils/themes';

const STORAGE_KEY = 'kino_os_state_v5';

function loadInitialState(): OSState {
  if (typeof window === 'undefined') return INITIAL_OS_STATE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return INITIAL_OS_STATE;
    const parsed = JSON.parse(saved) as Partial<OSState>;
    if (!parsed.threads || !parsed.settings || !parsed.files || !parsed.events) {
      return INITIAL_OS_STATE;
    }
    return {
      ...INITIAL_OS_STATE,
      ...parsed,
      commerceOrders: parsed.commerceOrders ?? [],
      settings: {
        ...INITIAL_OS_STATE.settings,
        ...parsed.settings,
      },
    };
  } catch {
    return INITIAL_OS_STATE;
  }
}

function getCurrentSystemMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export default function App() {
  const [osState, setOsState] = useState<OSState>(loadInitialState);
  const osStateRef = useRef<OSState>(osState);
  useEffect(() => {
    osStateRef.current = osState;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(osState));
    } catch {
      // Ignore storage quota errors
    }
  }, [osState]);

  // OS Navigation & App State
  const [activeApp, setActiveApp] = useState<AppId>('home');
  const [focusIndex, setFocusIndex] = useState<number>(0);

  // Messages Bridge State
  const [selectedChannel, setSelectedChannel] = useState<'All' | MessageChannel>(
    'All',
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [messageDraft, setMessageDraft] = useState('');

  // Social Hub State (Hub -> Reddit / Facebook / All)
  const [socialSourceView, setSocialSourceView] =
    useState<SocialSourceView>('hub');
  const [socialComposing, setSocialComposing] = useState(false);
  const [socialDraft, setSocialDraft] = useState('');
  const [socialDraftAudio, setSocialDraftAudio] = useState<MediaAudio | null>(
    null,
  );

  // Commerce Hub State
  const [commerceQuery, setCommerceQuery] = useState('');
  const [commerceCategory, setCommerceCategory] =
    useState<CommerceCategory>('All');
  const [commerceSort, setCommerceSort] = useState<CommerceSort>('eta');

  // Media Player State (Music + Video)
  const [mediaTab, setMediaTab] = useState<MediaTab>('music');
  const [musicTrackIndex, setMusicTrackIndex] = useState(0);
  const [videoClipIndex, setVideoClipIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Pocket Reader Browser State
  const [browserQuery, setBrowserQuery] = useState('');
  const [browserPage, setBrowserPage] = useState<BrowserPage | null>(null);
  const [browserHistory, setBrowserHistory] = useState<BrowserPage[]>([]);
  const [browserLoading, setBrowserLoading] = useState(false);
  const [browserError, setBrowserError] = useState<string | null>(null);

  // Calendar, Files, Settings, Lightbox
  const [calendarAdding, setCalendarAdding] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<'All' | FileFolder>(
    'All',
  );
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('theme');
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  // Agent & System Control Shade State
  const [shadeOpen, setShadeOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentPrompt, setAgentPrompt] = useState('');
  const [agentError, setAgentError] = useState<string | null>(null);
  const [workflowRuns, setWorkflowRuns] = useState<AgentWorkflowRun[]>([]);
  const [activeStepBanner, setActiveStepBanner] = useState<string | null>(null);
  const [isRunningAgent, setIsRunningAgent] = useState(false);
  const [voiceTarget, setVoiceTarget] = useState<
    | 'agent'
    | 'message-dictate'
    | 'message-audio'
    | 'social-audio'
    | 'commerce-search'
    | 'browser-search'
  >('agent');

  // Clock & Scheduled Dark Mode Timer State
  const [liveMinutes, setLiveMinutes] = useState<number>(
    getCurrentSystemMinutes,
  );
  const [useSimulatedClock, setUseSimulatedClock] = useState(false);
  const [simulatedMinutes, setSimulatedMinutes] = useState<number>(15 * 60 + 40);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveMinutes(getCurrentSystemMinutes());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const effectiveMinutes = useSimulatedClock ? simulatedMinutes : liveMinutes;
  const currentTimeLabel = formatMinutesToHHMM(effectiveMinutes);
  const currentDateLabel = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(new Date());
  }, []);

  const isDarkActive = useMemo(
    () =>
      resolveIsDarkActive(
        osState.settings.themeMode,
        effectiveMinutes,
        osState.settings.darkStartTime,
        osState.settings.darkEndTime,
      ),
    [
      osState.settings.themeMode,
      osState.settings.darkStartTime,
      osState.settings.darkEndTime,
      effectiveMinutes,
    ],
  );

  // Apply Dark Mode, Material You Accent Tokens, and Reduced Motion
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkActive) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    applyThemeCssVars(osState.settings.accent, isDarkActive);
  }, [isDarkActive, osState.settings.accent]);

  useEffect(() => {
    const root = document.documentElement;
    if (osState.settings.reducedMotion) {
      root.classList.add('kino-reduced-motion');
    } else {
      root.classList.remove('kino-reduced-motion');
    }
  }, [osState.settings.reducedMotion]);

  // Synchronize Web Audio ambient synth with Music or Video playback
  useEffect(() => {
    if (isPlayingMusic) {
      const track = MUSIC_LIBRARY[musicTrackIndex % MUSIC_LIBRARY.length];
      mediaSynth.start(track.chords, track.tempoMs, osState.settings.monoAudio);
      return;
    }
    if (isPlayingVideo) {
      const clip = VIDEO_LIBRARY[videoClipIndex % VIDEO_LIBRARY.length];
      mediaSynth.start(clip.chords, 2100, osState.settings.monoAudio);
      return;
    }
    mediaSynth.stop();
  }, [
    isPlayingMusic,
    isPlayingVideo,
    musicTrackIndex,
    videoClipIndex,
    osState.settings.monoAudio,
  ]);

  useEffect(() => {
    return () => mediaSynth.stop();
  }, []);

  // T9 Multi-Tap Buffer State
  const [t9Uppercase, setT9Uppercase] = useState(false);
  const [t9PendingChar, setT9PendingChar] = useState<string | null>(null);
  const t9StateRef = useRef<{
    key: string | null;
    index: number;
    timer: number | null;
  }>({ key: null, index: 0, timer: null });

  const commitT9Buffer = useCallback(() => {
    if (t9StateRef.current.timer) {
      window.clearTimeout(t9StateRef.current.timer);
      t9StateRef.current.timer = null;
    }
    t9StateRef.current.key = null;
    t9StateRef.current.index = 0;
    setT9PendingChar(null);
  }, []);

  // Live Reader Web Browse Handler
  const handleBrowseWeb = useCallback(
    async (explicitQuery?: string) => {
      const q = (explicitQuery ?? browserQuery).trim();
      if (!q) return;

      setBrowserQuery(q);
      setBrowserError(null);
      setBrowserLoading(true);

      try {
        const res = await fetch('/api/browser/browse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q }),
        });
        const data = (await res.json()) as {
          title?: string;
          domain?: string;
          summary?: string;
          paragraphs?: string[];
          sources?: { title: string; uri: string }[];
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Could not load web page.');
        }

        const page: BrowserPage = {
          id: `page-${Date.now()}`,
          query: q,
          title: data.title || q,
          domain: data.domain || 'web.reader',
          summary: data.summary || '',
          paragraphs: data.paragraphs ?? [],
          sources: data.sources ?? [],
          fetchedAt: currentTimeLabel,
        };

        setBrowserPage(page);
        setBrowserHistory((prev) => [page, ...prev.slice(0, 7)]);
      } catch (err) {
        setBrowserError(
          err instanceof Error ? err.message : 'Unable to load web page.',
        );
      } finally {
        setBrowserLoading(false);
      }
    },
    [browserQuery, currentTimeLabel],
  );

  // Optional Gemini TTS Voice Readback
  const speakResponse = useCallback(async (text: string) => {
    if (!osStateRef.current.settings.voiceReadback || !text.trim()) return;
    try {
      const res = await fetch('/api/audio/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { audioBase64?: string };
      if (data.audioBase64) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
        audio.play().catch(() => {});
      }
    } catch {
      // Non-blocking voice readback failure
    }
  }, []);

  // Autonomous Multi-App Agent Execution Engine
  const runAgentCommand = useCallback(
    async (explicitPrompt?: string) => {
      const text = (explicitPrompt ?? agentPrompt).trim();
      if (!text || isRunningAgent) return;

      setAgentError(null);
      setIsRunningAgent(true);
      setAgentPrompt('');

      const runId = `run-${Date.now()}`;
      const initialRun: AgentWorkflowRun = {
        id: runId,
        prompt: text,
        timestamp: currentTimeLabel,
        summary: '',
        spokenResponse: '',
        steps: [],
        status: 'planning',
      };

      setWorkflowRuns((prev) => [initialRun, ...prev.slice(0, 5)]);
      setActiveStepBanner('Agent planning workflow...');

      try {
        const snapshot = {
          currentTime: currentTimeLabel,
          activeApp,
          contacts: osStateRef.current.threads.map((t) => ({
            id: t.id,
            contact: t.contact,
            channel: t.channel,
            lastMessage: t.messages[t.messages.length - 1]?.text ?? '',
          })),
          posts: osStateRef.current.posts.map((p) => ({
            id: p.id,
            platform: p.platform,
            subreddit: p.subreddit,
            author: p.author,
            title: p.title,
            content: p.content,
          })),
          musicTracks: MUSIC_LIBRARY.map((t) => ({
            id: t.id,
            title: t.title,
            artist: t.artist,
          })),
          videoClips: VIDEO_LIBRARY.map((v) => ({
            id: v.id,
            title: v.title,
          })),
          commerceOffers: COMMERCE_CATALOG.map((o) => ({
            id: o.id,
            provider: o.provider,
            category: o.category,
            title: o.title,
            price: o.price,
            etaMinutes: o.etaMinutes,
          })),
          events: osStateRef.current.events,
          files: osStateRef.current.files.map((f) => ({
            id: f.id,
            name: f.name,
            folder: f.folder,
          })),
          settings: osStateRef.current.settings,
        };

        const response = await fetch('/api/agent/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: text, osState: snapshot }),
        });

        const data = (await response.json()) as AgentPlanResponse & {
          error?: string;
        };
        if (!response.ok) {
          throw new Error(data.error || 'Agent could not process command.');
        }

        const preparedSteps = (data.steps ?? []).map((step, i) => ({
          ...step,
          id: `${runId}-step-${i}`,
          status: 'pending' as const,
        }));

        setWorkflowRuns((prev) =>
          prev.map((run) =>
            run.id === runId
              ? {
                  ...run,
                  summary: data.summary,
                  spokenResponse: data.spokenResponse,
                  steps: preparedSteps,
                  status: preparedSteps.length > 0 ? 'running' : 'completed',
                }
              : run,
          ),
        );

        if (preparedSteps.length > 0) {
          setAgentOpen(false);
        }

        let workingState = osStateRef.current;

        for (let i = 0; i < preparedSteps.length; i++) {
          const currentStep = preparedSteps[i];
          setActiveStepBanner(
            `Step ${i + 1}/${preparedSteps.length} · ${currentStep.description}`,
          );

          setWorkflowRuns((prev) =>
            prev.map((run) =>
              run.id === runId
                ? {
                    ...run,
                    steps: run.steps.map((s, idx) =>
                      idx === i ? { ...s, status: 'running' } : s,
                    ),
                  }
                : run,
            ),
          );

          await new Promise((r) => window.setTimeout(r, 380));

          const result = executeAgentStep(
            workingState,
            currentStep,
            currentTimeLabel,
          );
          workingState = result.nextState;
          osStateRef.current = workingState;
          setOsState(workingState);

          setActiveApp(result.targetApp);
          setFocusIndex(0);

          if (result.targetApp === 'messages') {
            if (result.highlightChannel) {
              setSelectedChannel(result.highlightChannel);
            }
            setActiveThreadId(result.highlightThreadId ?? null);
          } else {
            setActiveThreadId(null);
          }

          if (result.targetApp === 'social') {
            setSocialSourceView(result.highlightPlatform ?? 'All');
          }

          if (result.targetApp === 'media' && result.playMediaRequest) {
            const { mediaType, query } = result.playMediaRequest;
            setMediaTab(mediaType);
            if (mediaType === 'music') {
              const foundIdx = query
                ? MUSIC_LIBRARY.findIndex(
                    (t) =>
                      t.title.toLowerCase().includes(query.toLowerCase()) ||
                      t.artist.toLowerCase().includes(query.toLowerCase()),
                  )
                : 0;
              if (foundIdx >= 0) setMusicTrackIndex(foundIdx);
              setIsPlayingVideo(false);
              setIsPlayingMusic(true);
            } else {
              const foundIdx = query
                ? VIDEO_LIBRARY.findIndex((v) =>
                    v.title.toLowerCase().includes(query.toLowerCase()),
                  )
                : 0;
              if (foundIdx >= 0) setVideoClipIndex(foundIdx);
              setIsPlayingMusic(false);
              setIsPlayingVideo(true);
            }
          }

          if (result.targetApp === 'commerce' && result.commerceSearchRequest) {
            setCommerceQuery(result.commerceSearchRequest.query ?? '');
            if (result.commerceSearchRequest.category) {
              setCommerceCategory(result.commerceSearchRequest.category);
            }
            if (result.commerceSearchRequest.sort) {
              setCommerceSort(result.commerceSearchRequest.sort);
            }
          }

          if (result.targetApp === 'browser' && result.browseWebQuery) {
            await handleBrowseWeb(result.browseWebQuery);
          }

          if (result.targetApp === 'files') {
            if (result.highlightFolder) setSelectedFolder(result.highlightFolder);
            setActiveFileId(result.highlightFileId ?? null);
          } else {
            setActiveFileId(null);
          }

          if (result.targetApp === 'settings') {
            if (
              typeof currentStep.params.wifiEnabled === 'boolean' ||
              typeof currentStep.params.bluetoothEnabled === 'boolean'
            ) {
              setSettingsTab('connect');
            } else if (
              typeof currentStep.params.highContrast === 'boolean' ||
              typeof currentStep.params.screenReader === 'boolean' ||
              typeof currentStep.params.monoAudio === 'boolean' ||
              currentStep.params.textSize
            ) {
              setSettingsTab('access');
            } else {
              setSettingsTab('theme');
            }
          }

          playStepComplete(workingState.settings.keyClicks);

          setWorkflowRuns((prev) =>
            prev.map((run) =>
              run.id === runId
                ? {
                    ...run,
                    steps: run.steps.map((s, idx) =>
                      idx === i
                        ? { ...s, status: 'done', outcome: result.outcome }
                        : s,
                    ),
                  }
                : run,
            ),
          );

          await new Promise((r) => window.setTimeout(r, 420));
        }

        setWorkflowRuns((prev) =>
          prev.map((run) =>
            run.id === runId ? { ...run, status: 'completed' } : run,
          ),
        );

        setActiveStepBanner(data.summary || 'Workflow completed');
        speakResponse(data.spokenResponse || data.summary);

        window.setTimeout(() => {
          setActiveStepBanner(null);
        }, 2800);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Agent execution failed.';
        setAgentError(message);
        setActiveStepBanner(null);
        setWorkflowRuns((prev) =>
          prev.map((run) =>
            run.id === runId
              ? { ...run, status: 'error', errorMessage: message }
              : run,
          ),
        );
      } finally {
        setIsRunningAgent(false);
      }
    },
    [
      activeApp,
      agentPrompt,
      currentTimeLabel,
      handleBrowseWeb,
      isRunningAgent,
      speakResponse,
    ],
  );

  // Voice Recorder wired to Gemini Transcription + Playable Audio Clips
  const voice = useVoiceRecorder({
    onTranscript: (capture) => {
      setAgentError(null);
      if (voiceTarget === 'message-dictate') {
        if (capture.transcript) {
          setMessageDraft((prev) =>
            prev ? `${prev} ${capture.transcript}` : capture.transcript,
          );
        }
      } else if (voiceTarget === 'message-audio' && activeThreadId) {
        setOsState((prev) => ({
          ...prev,
          threads: prev.threads.map((t) =>
            t.id === activeThreadId
              ? {
                  ...t,
                  unread: false,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-${Date.now()}`,
                      sender: 'me',
                      audio: {
                        durationSec: capture.durationSec,
                        label: 'Voice note',
                        transcript: capture.transcript || undefined,
                        audioUrl: capture.audioUrl,
                        waveform: capture.waveform,
                      },
                      time: currentTimeLabel,
                      via: 'voice',
                    },
                  ],
                }
              : t,
          ),
        }));
      } else if (voiceTarget === 'social-audio') {
        setSocialDraftAudio({
          durationSec: capture.durationSec,
          label: 'Audio post',
          transcript: capture.transcript || undefined,
          audioUrl: capture.audioUrl,
          waveform: capture.waveform,
        });
        if (capture.transcript && !socialDraft.trim()) {
          setSocialDraft(capture.transcript);
        }
      } else if (voiceTarget === 'commerce-search') {
        if (capture.transcript) {
          setCommerceQuery(capture.transcript);
          setFocusIndex(0);
        }
      } else if (voiceTarget === 'browser-search') {
        if (capture.transcript) {
          setBrowserQuery(capture.transcript);
          handleBrowseWeb(capture.transcript);
        }
      } else if (capture.transcript) {
        setAgentPrompt(capture.transcript);
        runAgentCommand(capture.transcript);
      }
    },
    onError: (msg) => {
      setAgentError(msg);
    },
  });

  // App-specific handlers
  const handleSendDraft = useCallback(() => {
    if (!activeThreadId || !messageDraft.trim()) return;
    commitT9Buffer();
    const text = messageDraft.trim();
    const mode = osState.settings.inputMode;
    setOsState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === activeThreadId
          ? {
              ...t,
              unread: false,
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  text,
                  time: currentTimeLabel,
                  via: mode,
                },
              ],
            }
          : t,
      ),
    }));
    setMessageDraft('');
    playKeyClick(osState.settings.keyClicks, 'confirm');
  }, [
    activeThreadId,
    commitT9Buffer,
    currentTimeLabel,
    messageDraft,
    osState.settings,
  ]);

  const handleSendImageMessage = useCallback(
    (url: string, alt: string) => {
      if (!activeThreadId) return;
      setOsState((prev) => ({
        ...prev,
        threads: prev.threads.map((t) =>
          t.id === activeThreadId
            ? {
                ...t,
                unread: false,
                messages: [
                  ...t.messages,
                  {
                    id: `msg-${Date.now()}`,
                    sender: 'me',
                    imageUrl: url,
                    imageAlt: alt,
                    time: currentTimeLabel,
                    via: 'media',
                  },
                ],
              }
            : t,
        ),
      }));
      playKeyClick(osState.settings.keyClicks, 'confirm');
    },
    [activeThreadId, currentTimeLabel, osState.settings.keyClicks],
  );

  const handleCreateThread = useCallback(
    (contact: string, channel: MessageChannel) => {
      const id = `thread-${Date.now()}`;
      const initials = contact
        .split(/\s+/)
        .filter(Boolean)
        .map((w) => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      setOsState((prev) => ({
        ...prev,
        threads: [
          {
            id,
            contact,
            initials: initials || '??',
            role: 'Contact',
            channel,
            unread: false,
            messages: [],
          },
          ...prev.threads,
        ],
      }));
      setSelectedChannel(channel);
      setActiveThreadId(id);
    },
    [],
  );

  const handlePublishSocial = useCallback(
    (options: {
      platform: SocialPlatform;
      subreddit?: string;
      attachedImage?: { url: string; alt: string };
    }) => {
      if (!socialDraft.trim() && !options.attachedImage && !socialDraftAudio) {
        return;
      }
      commitT9Buffer();
      const text = socialDraft.trim();
      const isReddit = options.platform === 'Reddit';

      setOsState((prev) => ({
        ...prev,
        posts: [
          {
            id: `post-${Date.now()}`,
            platform: options.platform,
            subreddit: isReddit
              ? options.subreddit || 'r/dumbphones'
              : undefined,
            groupName: isReddit ? undefined : 'Friends Feed',
            author: isReddit ? 'u/you' : 'You',
            handle: isReddit
              ? options.subreddit || 'r/dumbphones'
              : 'Facebook · Friends',
            time: 'Just now',
            topic: socialDraftAudio
              ? 'Audio'
              : options.attachedImage
                ? 'Photo'
                : 'Update',
            title: isReddit && text ? text.slice(0, 72) : undefined,
            content: text,
            imageUrl: options.attachedImage?.url,
            imageAlt: options.attachedImage?.alt,
            audio: socialDraftAudio ?? undefined,
            likes: 1,
            commentsCount: 0,
            liked: true,
            isOwn: true,
          },
          ...prev.posts,
        ],
      }));
      setSocialDraft('');
      setSocialDraftAudio(null);
      setSocialComposing(false);
      playKeyClick(osState.settings.keyClicks, 'confirm');
    },
    [
      commitT9Buffer,
      osState.settings.keyClicks,
      socialDraft,
      socialDraftAudio,
    ],
  );

  const handlePlaceCommerceOrder = useCallback(
    (offer: CommerceOffer) => {
      setOsState((prev) => ({
        ...prev,
        commerceOrders: [
          {
            id: `ord-${Date.now()}`,
            offerId: offer.id,
            provider: offer.provider,
            title: offer.title,
            priceLabel: `${offer.currency}${offer.price.toFixed(2)}`,
            etaMinutes: offer.etaMinutes,
            placedAt: currentTimeLabel,
            status: 'Confirmed',
          },
          ...prev.commerceOrders,
        ],
      }));
      playKeyClick(osState.settings.keyClicks, 'confirm');
    },
    [currentTimeLabel, osState.settings.keyClicks],
  );

  const handleDismissCommerceOrder = useCallback((orderId: string) => {
    setOsState((prev) => ({
      ...prev,
      commerceOrders: prev.commerceOrders.filter((o) => o.id !== orderId),
    }));
  }, []);

  const handleUpdateSettings = useCallback((partial: Partial<OSSettings>) => {
    setOsState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...partial,
      },
    }));
  }, []);

  const handleOpenApp = useCallback(
    (app: AppId) => {
      commitT9Buffer();
      setShadeOpen(false);
      setAgentOpen(false);
      setLightboxImage(null);
      setActiveApp(app);
      setFocusIndex(0);
      if (app !== 'messages') setActiveThreadId(null);
      if (app !== 'files') setActiveFileId(null);
      if (app === 'social') {
        setSocialComposing(false);
        setSocialSourceView('hub');
      } else {
        setSocialComposing(false);
      }
      if (app !== 'calendar') setCalendarAdding(false);
      speakScreenReaderCue(
        osStateRef.current.settings.screenReader,
        app === 'home' ? 'Home screen' : `${app} app`,
      );
    },
    [commitT9Buffer],
  );

  const applyT9Key = useCallback(
    (key: string) => {
      const targetSetter = agentOpen
        ? setAgentPrompt
        : activeApp === 'messages' && activeThreadId
          ? setMessageDraft
          : activeApp === 'social' && socialComposing
            ? setSocialDraft
            : activeApp === 'commerce'
              ? setCommerceQuery
              : activeApp === 'browser'
                ? setBrowserQuery
                : null;

      if (!targetSetter) {
        if (activeApp === 'home') {
          const shortcutIdx = Number.parseInt(key, 10) - 1;
          if (shortcutIdx >= 0 && shortcutIdx < HOME_APP_ORDER.length) {
            handleOpenApp(HOME_APP_ORDER[shortcutIdx]);
          }
        }
        return;
      }

      if (key === '*') {
        commitT9Buffer();
        targetSetter((prev) => prev.slice(0, -1));
        return;
      }

      if (key === '#') {
        commitT9Buffer();
        setT9Uppercase((prev) => !prev);
        return;
      }

      const chars = T9_MAP[key];
      if (!chars || chars.length === 0) return;

      const t9 = t9StateRef.current;
      if (t9.timer) {
        window.clearTimeout(t9.timer);
      }

      if (t9.key === key) {
        const nextIdx = (t9.index + 1) % chars.length;
        t9.index = nextIdx;
        const ch = t9Uppercase ? chars[nextIdx].toUpperCase() : chars[nextIdx];
        setT9PendingChar(ch);
        targetSetter((prev) => prev.slice(0, -1) + ch);
      } else {
        t9.key = key;
        t9.index = 0;
        const ch = t9Uppercase ? chars[0].toUpperCase() : chars[0];
        setT9PendingChar(ch);
        targetSetter((prev) => prev + ch);
      }

      t9.timer = window.setTimeout(() => {
        commitT9Buffer();
      }, 750);
    },
    [
      activeApp,
      activeThreadId,
      agentOpen,
      commitT9Buffer,
      handleOpenApp,
      socialComposing,
      t9Uppercase,
    ],
  );

  const announceFocusItem = useCallback(
    (idx: number) => {
      if (!osState.settings.screenReader) return;
      if (activeApp === 'home') {
        const label = HOME_APP_ORDER[idx];
        if (label) speakScreenReaderCue(true, label);
      } else if (activeApp === 'messages' && !activeThreadId) {
        const list =
          selectedChannel === 'All'
            ? osState.threads
            : osState.threads.filter((t) => t.channel === selectedChannel);
        const t = list[idx];
        if (t) speakScreenReaderCue(true, `${t.contact}, ${t.channel}`);
      } else if (activeApp === 'social' && socialSourceView === 'hub') {
        const opts = ['Unified Feed', 'Reddit', 'Facebook', 'X', 'LinkedIn'];
        if (opts[idx]) speakScreenReaderCue(true, opts[idx]);
      } else if (activeApp === 'commerce') {
        const offers = filterCommerceOffers(
          commerceQuery,
          commerceCategory,
          commerceSort,
        );
        const item = offers[idx];
        if (item) {
          speakScreenReaderCue(
            true,
            `${item.title} from ${item.provider}, ${item.etaMinutes} minutes`,
          );
        }
      } else if (activeApp === 'browser' && !browserPage) {
        const bm = BROWSER_BOOKMARKS[idx];
        if (bm) speakScreenReaderCue(true, bm.label);
      } else if (activeApp === 'calendar') {
        const e = osState.events[idx];
        if (e) speakScreenReaderCue(true, `${e.title} at ${e.time}`);
      } else if (activeApp === 'files' && !activeFileId) {
        const list =
          selectedFolder === 'All'
            ? osState.files
            : osState.files.filter((f) => f.folder === selectedFolder);
        const f = list[idx];
        if (f) speakScreenReaderCue(true, f.name);
      }
    },
    [
      activeApp,
      activeFileId,
      activeThreadId,
      browserPage,
      osState.events,
      osState.files,
      osState.settings.screenReader,
      osState.threads,
      selectedChannel,
      selectedFolder,
      socialSourceView,
    ],
  );

  // Unified Hardware Key Handler (Xbox D-Pad + Home · Agent · Back + T9)
  const handleHardwareKey = useCallback(
    (key: HardwareKey) => {
      playKeyClick(
        osState.settings.keyClicks,
        key === 'OK' || key === 'AGENT' ? 'confirm' : 'normal',
      );

      if (key === 'HOME') {
        handleOpenApp('home');
        return;
      }

      if (key === 'AGENT') {
        setShadeOpen(false);
        if (agentOpen && voice.isRecording) {
          voice.stopRecording();
        } else if (agentOpen) {
          setVoiceTarget('agent');
          voice.startRecording();
        } else {
          setLightboxImage(null);
          setAgentOpen(true);
          setVoiceTarget('agent');
        }
        return;
      }

      if (key === 'BACK') {
        if (shadeOpen) {
          setShadeOpen(false);
          return;
        }
        if (lightboxImage) {
          setLightboxImage(null);
          return;
        }
        if (agentOpen) {
          if (voice.isRecording) voice.stopRecording();
          setAgentOpen(false);
          return;
        }
        if (activeApp === 'messages' && activeThreadId) {
          setActiveThreadId(null);
          return;
        }
        if (activeApp === 'social') {
          if (socialComposing) {
            setSocialComposing(false);
            return;
          }
          if (socialSourceView !== 'hub') {
            setSocialSourceView('hub');
            setFocusIndex(0);
            return;
          }
        }
        if (activeApp === 'browser' && browserPage) {
          setBrowserPage(null);
          return;
        }
        if (activeApp === 'files' && activeFileId) {
          setActiveFileId(null);
          return;
        }
        if (activeApp === 'calendar' && calendarAdding) {
          setCalendarAdding(false);
          return;
        }
        if (activeApp !== 'home') {
          handleOpenApp('home');
        }
        return;
      }

      if (/^[0-9*#]$/.test(key)) {
        applyT9Key(key);
        return;
      }

      const getListLength = (): number => {
        if (activeApp === 'home') return HOME_APP_ORDER.length;
        if (activeApp === 'messages' && !activeThreadId) {
          return selectedChannel === 'All'
            ? osState.threads.length
            : osState.threads.filter((t) => t.channel === selectedChannel)
                .length;
        }
        if (activeApp === 'social') {
          if (socialSourceView === 'hub') return 5;
          return socialSourceView === 'All'
            ? osState.posts.length
            : osState.posts.filter((p) => p.platform === socialSourceView)
                .length;
        }
        if (activeApp === 'commerce') {
          return filterCommerceOffers(
            commerceQuery,
            commerceCategory,
            commerceSort,
          ).length;
        }
        if (activeApp === 'browser' && !browserPage) {
          return BROWSER_BOOKMARKS.length;
        }
        if (activeApp === 'calendar') return osState.events.length;
        if (activeApp === 'files' && !activeFileId) {
          return selectedFolder === 'All'
            ? osState.files.length
            : osState.files.filter((f) => f.folder === selectedFolder).length;
        }
        return 0;
      };

      if (key === 'UP' || key === 'DOWN') {
        const len = getListLength();
        if (len === 0) return;
        const nextIdx =
          key === 'DOWN' ? (focusIndex + 1) % len : (focusIndex - 1 + len) % len;
        setFocusIndex(nextIdx);
        announceFocusItem(nextIdx);
        return;
      }

      if (key === 'LEFT' || key === 'RIGHT') {
        if (activeApp === 'messages' && !activeThreadId) {
          const idx = MESSAGE_CHANNELS.indexOf(selectedChannel);
          const nextIdx =
            key === 'RIGHT'
              ? (idx + 1) % MESSAGE_CHANNELS.length
              : (idx - 1 + MESSAGE_CHANNELS.length) % MESSAGE_CHANNELS.length;
          setSelectedChannel(MESSAGE_CHANNELS[nextIdx]);
          setFocusIndex(0);
        } else if (activeApp === 'social' && socialSourceView !== 'hub') {
          const tabs: SocialSourceView[] = FEED_TABS;
          const idx = tabs.indexOf(socialSourceView);
          const nextIdx =
            key === 'RIGHT'
              ? (idx + 1) % tabs.length
              : (idx - 1 + tabs.length) % tabs.length;
          setSocialSourceView(tabs[nextIdx]);
          setFocusIndex(0);
        } else if (activeApp === 'commerce') {
          const idx = COMMERCE_CATEGORIES.indexOf(commerceCategory);
          const nextIdx =
            key === 'RIGHT'
              ? (idx + 1) % COMMERCE_CATEGORIES.length
              : (idx - 1 + COMMERCE_CATEGORIES.length) %
                COMMERCE_CATEGORIES.length;
          setCommerceCategory(COMMERCE_CATEGORIES[nextIdx]);
          setFocusIndex(0);
        } else if (activeApp === 'media') {
          setMediaTab((prev) => (prev === 'music' ? 'video' : 'music'));
        } else if (activeApp === 'files' && !activeFileId) {
          const folders: ('All' | FileFolder)[] = [
            'All',
            'Documents',
            'Notes',
            'Receipts',
            'Archive',
          ];
          const idx = folders.indexOf(selectedFolder);
          const nextIdx =
            key === 'RIGHT'
              ? (idx + 1) % folders.length
              : (idx - 1 + folders.length) % folders.length;
          setSelectedFolder(folders[nextIdx]);
          setFocusIndex(0);
        } else if (activeApp === 'settings') {
          const tabs: SettingsTab[] = ['theme', 'connect', 'access'];
          const idx = tabs.indexOf(settingsTab);
          const nextIdx =
            key === 'RIGHT'
              ? (idx + 1) % tabs.length
              : (idx - 1 + tabs.length) % tabs.length;
          setSettingsTab(tabs[nextIdx]);
          speakScreenReaderCue(osState.settings.screenReader, tabs[nextIdx]);
        }
        return;
      }

      if (key === 'OK') {
        if (agentOpen) {
          if (agentPrompt.trim()) {
            runAgentCommand();
          } else {
            setVoiceTarget('agent');
            voice.toggleRecording();
          }
          return;
        }
        if (activeApp === 'home') {
          const target = HOME_APP_ORDER[focusIndex] ?? 'messages';
          handleOpenApp(target);
          return;
        }
        if (activeApp === 'messages') {
          if (!activeThreadId) {
            const list =
              selectedChannel === 'All'
                ? osState.threads
                : osState.threads.filter((t) => t.channel === selectedChannel);
            const target = list[focusIndex];
            if (target) {
              setActiveThreadId(target.id);
              setOsState((prev) => ({
                ...prev,
                threads: prev.threads.map((t) =>
                  t.id === target.id ? { ...t, unread: false } : t,
                ),
              }));
            }
          } else if (messageDraft.trim()) {
            handleSendDraft();
          }
          return;
        }
        if (activeApp === 'social') {
          if (socialSourceView === 'hub') {
            const choices: SocialSourceView[] = [
              'All',
              'Reddit',
              'Facebook',
              'X',
              'LinkedIn',
            ];
            setSocialSourceView(choices[focusIndex] ?? 'All');
            setFocusIndex(0);
            return;
          }
          if (!socialComposing) {
            const list =
              socialSourceView === 'All'
                ? osState.posts
                : osState.posts.filter((p) => p.platform === socialSourceView);
            const post = list[focusIndex];
            if (post) {
              setOsState((prev) => ({
                ...prev,
                posts: prev.posts.map((p) =>
                  p.id === post.id
                    ? {
                        ...p,
                        liked: !p.liked,
                        likes: p.liked ? p.likes - 1 : p.likes + 1,
                      }
                    : p,
                ),
              }));
            }
          }
          return;
        }
        if (activeApp === 'commerce') {
          const offers = filterCommerceOffers(
            commerceQuery,
            commerceCategory,
            commerceSort,
          );
          const targetOffer = offers[focusIndex];
          if (targetOffer) {
            handlePlaceCommerceOrder(targetOffer);
          }
          return;
        }
        if (activeApp === 'media') {
          if (mediaTab === 'music') {
            setIsPlayingVideo(false);
            setIsPlayingMusic((v) => !v);
          } else {
            setIsPlayingMusic(false);
            setIsPlayingVideo((v) => !v);
          }
          return;
        }
        if (activeApp === 'browser' && !browserPage) {
          const bm = BROWSER_BOOKMARKS[focusIndex];
          if (bm) handleBrowseWeb(bm.query);
          return;
        }
        if (activeApp === 'files' && !activeFileId) {
          const visible =
            selectedFolder === 'All'
              ? osState.files
              : osState.files.filter((f) => f.folder === selectedFolder);
          const file = visible[focusIndex];
          if (file) setActiveFileId(file.id);
        }
      }
    },
    [
      activeApp,
      activeFileId,
      activeThreadId,
      agentOpen,
      agentPrompt,
      announceFocusItem,
      applyT9Key,
      browserPage,
      calendarAdding,
      commerceCategory,
      commerceQuery,
      commerceSort,
      focusIndex,
      handleBrowseWeb,
      handleOpenApp,
      handlePlaceCommerceOrder,
      handleSendDraft,
      lightboxImage,
      mediaTab,
      messageDraft,
      osState.events.length,
      osState.files,
      osState.posts,
      osState.settings.keyClicks,
      osState.settings.screenReader,
      osState.threads,
      runAgentCommand,
      selectedChannel,
      selectedFolder,
      settingsTab,
      shadeOpen,
      socialComposing,
      socialSourceView,
      voice,
    ],
  );

  // Physical Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isEditing =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        e.preventDefault();
        handleHardwareKey('BACK');
        return;
      }

      if (isEditing) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleHardwareKey('UP');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleHardwareKey('DOWN');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleHardwareKey('LEFT');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleHardwareKey('RIGHT');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleHardwareKey('OK');
      } else if (e.key === '/') {
        e.preventDefault();
        setAgentOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleHardwareKey]);

  const handleResetOS = () => {
    setOsState(INITIAL_OS_STATE);
    setWorkflowRuns([]);
    setAgentError(null);
    setActiveStepBanner(null);
    setSocialDraftAudio(null);
    setCommerceQuery('');
    setCommerceCategory('All');
    setCommerceSort('eta');
    setBrowserPage(null);
    setBrowserHistory([]);
    setBrowserQuery('');
    setIsPlayingMusic(false);
    setIsPlayingVideo(false);
    handleOpenApp('home');
  };

  // Strict 5-item Top Bar Contract
  const navDestinations: { id: AppId; label: string }[] = [
    { id: 'messages', label: 'Comms' },
    { id: 'social', label: 'Feed' },
    { id: 'commerce', label: 'Commerce' },
    { id: 'browser', label: 'Browser' },
    { id: 'settings', label: 'Settings' },
  ];

  const connectedBluetoothName =
    osState.settings.bluetoothEnabled && osState.settings.connectedBluetoothId
      ? SIMULATED_BLUETOOTH_DEVICES.find(
          (d) => d.id === osState.settings.connectedBluetoothId,
        )?.name ?? null
      : null;

  const currentMusicTrack =
    MUSIC_LIBRARY[musicTrackIndex % MUSIC_LIBRARY.length];
  const nowPlayingTitle = isPlayingMusic ? currentMusicTrack.title : null;
  const nowPlayingTrack = {
    title: currentMusicTrack.title,
    artist: currentMusicTrack.artist,
    coverUrl: currentMusicTrack.coverUrl,
  };

  return (
    <div className="min-h-screen bg-[#F4F6F5] dark:bg-[#0D1110] text-[#141918] dark:text-[#E8EEEC] transition-colors duration-200 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="border-b border-[#DCE3E0] dark:border-[#1E2624] bg-[#F4F6F5]/90 dark:bg-[#0D1110]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleOpenApp('home')}
            className="text-[18px] font-bold tracking-tight text-[#141918] dark:text-[#E8EEEC] whitespace-nowrap shrink-0"
          >
            Kino OS
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#4E5A57] dark:text-[#9AA8A4]">
            {navDestinations.map((dest) => {
              const active = activeApp === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => handleOpenApp(dest.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[var(--kino-accent)] border-[var(--kino-accent)]'
                      : 'border-transparent hover:text-[#141918] dark:hover:text-[#E8EEEC]'
                  }`}
                >
                  {dest.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleResetOS}
              className="px-4 py-2 rounded-xl bg-[var(--kino-accent)] hover:bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)] text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Reset OS
            </button>
          </div>
        </div>
      </header>

      {/* Balanced 2-Column Studio Workbench */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Focal Anchor: Minimal Feature Phone Hardware */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <HardwareShell
              formFactor={osState.settings.formFactor}
              activeApp={activeApp}
              timeLabel={currentTimeLabel}
              themeMode={osState.settings.themeMode}
              isDarkActive={isDarkActive}
              wifiConnected={
                osState.settings.wifiEnabled &&
                Boolean(osState.settings.connectedWifiId)
              }
              bluetoothEnabled={osState.settings.bluetoothEnabled}
              bluetoothConnected={Boolean(osState.settings.connectedBluetoothId)}
              highContrast={osState.settings.highContrast}
              isAgentListening={voice.isRecording && voiceTarget === 'agent'}
              isAgentRunning={isRunningAgent}
              activeStepBanner={activeStepBanner}
              shadeOpen={shadeOpen}
              onToggleShade={() => setShadeOpen((v) => !v)}
              onOpenAgentText={() => {
                setShadeOpen(false);
                setLightboxImage(null);
                setAgentOpen(true);
                setVoiceTarget('agent');
              }}
              onKeyPress={handleHardwareKey}
            >
              {activeApp === 'home' && (
                <HomeApp
                  osState={osState}
                  formFactor={osState.settings.formFactor}
                  isDarkActive={isDarkActive}
                  timeLabel={currentTimeLabel}
                  dateLabel={currentDateLabel}
                  focusIndex={focusIndex}
                  nowPlayingTrack={nowPlayingTrack}
                  isPlayingMusic={isPlayingMusic}
                  onFocusChange={setFocusIndex}
                  onOpenApp={handleOpenApp}
                  onOpenFeedStream={() => {
                    handleOpenApp('social');
                    setSocialSourceView('All');
                  }}
                  onOpenThread={(threadId) => {
                    setSelectedChannel('All');
                    handleOpenApp('messages');
                    setActiveThreadId(threadId);
                    setOsState((prev) => ({
                      ...prev,
                      threads: prev.threads.map((t) =>
                        t.id === threadId ? { ...t, unread: false } : t,
                      ),
                    }));
                  }}
                  onOpenCommerceQuery={(q) => {
                    setCommerceQuery(q);
                    setCommerceCategory('All');
                    setCommerceSort('eta');
                    handleOpenApp('commerce');
                  }}
                  onToggleMusic={() => {
                    setIsPlayingVideo(false);
                    setIsPlayingMusic((v) => !v);
                  }}
                  onNextTrack={() => {
                    setMusicTrackIndex((idx) => (idx + 1) % MUSIC_LIBRARY.length);
                  }}
                />
              )}

              {activeApp === 'messages' && (
                <MessagesApp
                  threads={osState.threads}
                  selectedChannel={selectedChannel}
                  activeThreadId={activeThreadId}
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  isDarkActive={isDarkActive}
                  useServiceTokens={osState.settings.useServiceTokens}
                  monoAudio={osState.settings.monoAudio}
                  inputMode={osState.settings.inputMode}
                  draft={messageDraft}
                  t9PendingChar={t9PendingChar}
                  isRecording={
                    voice.isRecording &&
                    (voiceTarget === 'message-dictate' ||
                      voiceTarget === 'message-audio')
                  }
                  isTranscribing={
                    voice.isTranscribing &&
                    (voiceTarget === 'message-dictate' ||
                      voiceTarget === 'message-audio')
                  }
                  voiceRecordMode={
                    voiceTarget === 'message-audio' ? 'audioNote' : 'dictate'
                  }
                  onSelectChannel={(ch) => {
                    setSelectedChannel(ch);
                    setFocusIndex(0);
                  }}
                  onSelectThread={(threadId) => {
                    setActiveThreadId(threadId);
                    setOsState((prev) => ({
                      ...prev,
                      threads: prev.threads.map((t) =>
                        t.id === threadId ? { ...t, unread: false } : t,
                      ),
                    }));
                  }}
                  onCreateThread={handleCreateThread}
                  onFocusChange={setFocusIndex}
                  onDraftChange={setMessageDraft}
                  onSendDraft={handleSendDraft}
                  onSendImage={handleSendImageMessage}
                  onToggleInputMode={() => {
                    const order: OSSettings['inputMode'][] = [
                      'voice',
                      'keyboard',
                      't9',
                    ];
                    const next =
                      order[
                        (order.indexOf(osState.settings.inputMode) + 1) %
                          order.length
                      ];
                    handleUpdateSettings({ inputMode: next });
                  }}
                  onToggleVoiceDictation={(mode) => {
                    setVoiceTarget(
                      mode === 'audioNote' ? 'message-audio' : 'message-dictate',
                    );
                    voice.toggleRecording();
                  }}
                  onExpandImage={(src, alt) => setLightboxImage({ src, alt })}
                />
              )}

              {activeApp === 'social' && (
                <SocialApp
                  posts={osState.posts}
                  sourceView={socialSourceView}
                  sortMode={osState.settings.feedSortMode}
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  isDarkActive={isDarkActive}
                  useServiceTokens={osState.settings.useServiceTokens}
                  monoAudio={osState.settings.monoAudio}
                  composing={socialComposing}
                  draft={socialDraft}
                  draftAudio={socialDraftAudio}
                  isRecording={
                    voice.isRecording && voiceTarget === 'social-audio'
                  }
                  isTranscribing={
                    voice.isTranscribing && voiceTarget === 'social-audio'
                  }
                  onSourceViewChange={(view) => {
                    setSocialSourceView(view);
                    setFocusIndex(0);
                  }}
                  onSortModeChange={(mode) =>
                    handleUpdateSettings({ feedSortMode: mode })
                  }
                  onFocusChange={setFocusIndex}
                  onToggleLike={(postId) => {
                    setOsState((prev) => ({
                      ...prev,
                      posts: prev.posts.map((p) =>
                        p.id === postId
                          ? {
                              ...p,
                              liked: !p.liked,
                              likes: p.liked ? p.likes - 1 : p.likes + 1,
                            }
                          : p,
                      ),
                    }));
                  }}
                  onToggleCompose={() => setSocialComposing((prev) => !prev)}
                  onDraftChange={setSocialDraft}
                  onClearDraftAudio={() => setSocialDraftAudio(null)}
                  onPublishPost={handlePublishSocial}
                  onToggleVoiceClip={() => {
                    setVoiceTarget('social-audio');
                    voice.toggleRecording();
                  }}
                  onExpandImage={(src, alt) => setLightboxImage({ src, alt })}
                  onOpenCommerceQuery={(q) => {
                    setCommerceQuery(q);
                    setCommerceCategory('All');
                    setCommerceSort('eta');
                    handleOpenApp('commerce');
                  }}
                />
              )}

              {activeApp === 'commerce' && (
                <CommerceApp
                  query={commerceQuery}
                  t9PendingChar={t9PendingChar}
                  category={commerceCategory}
                  sortBy={commerceSort}
                  orders={osState.commerceOrders}
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  isDarkActive={isDarkActive}
                  useServiceTokens={osState.settings.useServiceTokens}
                  isRecording={
                    voice.isRecording && voiceTarget === 'commerce-search'
                  }
                  isTranscribing={
                    voice.isTranscribing && voiceTarget === 'commerce-search'
                  }
                  onQueryChange={(val) => {
                    setCommerceQuery(val);
                    setFocusIndex(0);
                  }}
                  onCategoryChange={(cat) => {
                    setCommerceCategory(cat);
                    setFocusIndex(0);
                  }}
                  onSortChange={setCommerceSort}
                  onFocusChange={setFocusIndex}
                  onPlaceOrder={handlePlaceCommerceOrder}
                  onDismissOrder={handleDismissCommerceOrder}
                  onToggleVoiceSearch={() => {
                    setVoiceTarget('commerce-search');
                    voice.toggleRecording();
                  }}
                />
              )}

              {activeApp === 'media' && (
                <MediaApp
                  activeTab={mediaTab}
                  trackIndex={musicTrackIndex}
                  videoIndex={videoClipIndex}
                  isPlayingMusic={isPlayingMusic}
                  isPlayingVideo={isPlayingVideo}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  monoAudio={osState.settings.monoAudio}
                  bluetoothDeviceName={connectedBluetoothName}
                  onTabChange={setMediaTab}
                  onTrackIndexChange={setMusicTrackIndex}
                  onVideoIndexChange={setVideoClipIndex}
                  onToggleMusicPlay={() => {
                    setIsPlayingVideo(false);
                    setIsPlayingMusic((v) => !v);
                  }}
                  onToggleVideoPlay={() => {
                    setIsPlayingMusic(false);
                    setIsPlayingVideo((v) => !v);
                  }}
                />
              )}

              {activeApp === 'browser' && (
                <BrowserApp
                  query={browserQuery}
                  t9PendingChar={t9PendingChar}
                  activePage={browserPage}
                  history={browserHistory}
                  loading={browserLoading}
                  error={browserError}
                  wifiConnected={
                    osState.settings.wifiEnabled &&
                    Boolean(osState.settings.connectedWifiId)
                  }
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  isRecording={
                    voice.isRecording && voiceTarget === 'browser-search'
                  }
                  isTranscribing={
                    voice.isTranscribing && voiceTarget === 'browser-search'
                  }
                  onQueryChange={setBrowserQuery}
                  onSearch={handleBrowseWeb}
                  onOpenHistoryPage={(page) => setBrowserPage(page)}
                  onClearPage={() => setBrowserPage(null)}
                  onFocusChange={setFocusIndex}
                  onToggleVoiceSearch={() => {
                    setVoiceTarget('browser-search');
                    voice.toggleRecording();
                  }}
                />
              )}

              {activeApp === 'calendar' && (
                <CalendarApp
                  events={osState.events}
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  adding={calendarAdding}
                  onFocusChange={setFocusIndex}
                  onToggleAdd={() => setCalendarAdding((prev) => !prev)}
                  onAddEvent={(evt: Omit<CalendarEvent, 'id'>) => {
                    setOsState((prev) => ({
                      ...prev,
                      events: [
                        ...prev.events,
                        { ...evt, id: `evt-${Date.now()}` },
                      ],
                    }));
                  }}
                  onDeleteEvent={(id) => {
                    setOsState((prev) => ({
                      ...prev,
                      events: prev.events.filter((e) => e.id !== id),
                    }));
                  }}
                />
              )}

              {activeApp === 'files' && (
                <FilesApp
                  files={osState.files}
                  selectedFolder={selectedFolder}
                  activeFileId={activeFileId}
                  focusIndex={focusIndex}
                  textSize={osState.settings.textSize}
                  surfaceStyle={osState.settings.surfaceStyle}
                  highContrast={osState.settings.highContrast}
                  onSelectFolder={(folder) => {
                    setSelectedFolder(folder);
                    setFocusIndex(0);
                  }}
                  onOpenFile={setActiveFileId}
                  onFocusChange={setFocusIndex}
                  onMoveFile={(fileId, targetFolder) => {
                    setOsState((prev) => ({
                      ...prev,
                      files: prev.files.map((f) =>
                        f.id === fileId
                          ? { ...f, folder: targetFolder, updatedAt: 'Just now' }
                          : f,
                      ),
                    }));
                  }}
                  onDeleteFile={(fileId) => {
                    setOsState((prev) => ({
                      ...prev,
                      files: prev.files.filter((f) => f.id !== fileId),
                    }));
                    setActiveFileId(null);
                  }}
                />
              )}

              {activeApp === 'settings' && (
                <SettingsApp
                  settings={osState.settings}
                  activeTab={settingsTab}
                  isDarkActive={isDarkActive}
                  currentTimeLabel={currentTimeLabel}
                  onTabChange={setSettingsTab}
                  onUpdateSettings={handleUpdateSettings}
                />
              )}

              <OSControlShade
                open={shadeOpen}
                formFactor={osState.settings.formFactor}
                settings={osState.settings}
                isDarkActive={isDarkActive}
                nowPlayingTitle={nowPlayingTitle}
                isPlayingMusic={isPlayingMusic}
                onClose={() => setShadeOpen(false)}
                onUpdateSettings={handleUpdateSettings}
                onToggleMusic={() => {
                  setIsPlayingVideo(false);
                  setIsPlayingMusic((v) => !v);
                }}
                onOpenSettings={() => handleOpenApp('settings')}
              />

              <AgentOverlay
                open={agentOpen}
                prompt={agentPrompt}
                t9PendingChar={t9PendingChar}
                isRecording={voice.isRecording && voiceTarget === 'agent'}
                isTranscribing={voice.isTranscribing && voiceTarget === 'agent'}
                audioLevel={voice.audioLevel}
                activeRun={workflowRuns[0] ?? null}
                error={agentError}
                onPromptChange={setAgentPrompt}
                onSubmit={runAgentCommand}
                onToggleVoice={() => {
                  setVoiceTarget('agent');
                  voice.toggleRecording();
                }}
                onClose={() => {
                  if (voice.isRecording) voice.stopRecording();
                  setAgentOpen(false);
                }}
              />

              <ImageLightbox
                image={lightboxImage}
                onClose={() => setLightboxImage(null)}
              />
            </HardwareShell>

            <div className="mt-4 text-center text-[12px] text-[#5B6864] dark:text-[#8E9C98]">
              Arrow keys · Enter · Esc · `/` for Agent
            </div>
          </div>

          {/* Right Companion Studio */}
          <div className="lg:col-span-7">
            <WorkbenchPanel
              prompt={agentPrompt}
              isRecording={voice.isRecording && voiceTarget === 'agent'}
              isTranscribing={voice.isTranscribing && voiceTarget === 'agent'}
              isRunningAgent={isRunningAgent}
              agentError={agentError}
              workflowRuns={workflowRuns}
              settings={osState.settings}
              isDarkActive={isDarkActive}
              useSimulatedClock={useSimulatedClock}
              simulatedMinutes={simulatedMinutes}
              currentTimeLabel={currentTimeLabel}
              onPromptChange={setAgentPrompt}
              onRunPrompt={runAgentCommand}
              onToggleVoice={() => {
                setVoiceTarget('agent');
                voice.toggleRecording();
              }}
              onToggleSimulatedClock={setUseSimulatedClock}
              onSimulatedMinutesChange={setSimulatedMinutes}
              onUpdateSettings={handleUpdateSettings}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
