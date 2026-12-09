import {
  CalendarDays,
  ChevronRight,
  FolderOpen,
  Globe,
  MessageSquare,
  Pause,
  PlaySquare,
  Radio,
  ShoppingBag,
  SkipForward,
  SlidersHorizontal,
} from 'lucide-react';
import { SIMULATED_WIFI_NETWORKS } from '../../data/initialState';
import { AppId, FormFactor, OSState } from '../../types/os';
import { getServiceAccent } from '../../utils/serviceTokens';

export interface NowPlayingTrackInfo {
  title: string;
  artist: string;
  coverUrl: string;
}

interface HomeAppProps {
  osState: OSState;
  formFactor: FormFactor;
  isDarkActive: boolean;
  timeLabel: string;
  dateLabel: string;
  focusIndex: number;
  nowPlayingTrack: NowPlayingTrackInfo | null;
  isPlayingMusic: boolean;
  onFocusChange: (idx: number) => void;
  onOpenApp: (app: AppId) => void;
  onOpenFeedStream: () => void;
  onOpenThread: (threadId: string) => void;
  onOpenCommerceQuery: (query: string) => void;
  onToggleMusic: () => void;
  onNextTrack: () => void;
}

export const HOME_APP_ORDER: AppId[] = [
  'messages',
  'social',
  'commerce',
  'media',
  'browser',
  'calendar',
  'files',
  'settings',
];

function getThreadPreview(thread: OSState['threads'][number]): {
  preview: string;
  time: string;
} {
  const last = thread.messages[thread.messages.length - 1];
  if (!last) return { preview: 'No messages yet', time: '' };
  if (last.text) return { preview: last.text, time: last.time };
  if (last.audio) {
    return {
      preview: last.audio.transcript
        ? `Voice · ${last.audio.transcript}`
        : `Voice note (${last.audio.durationSec}s)`,
      time: last.time,
    };
  }
  if (last.imageUrl) return { preview: 'Photo attachment', time: last.time };
  return { preview: 'New message', time: last.time };
}

export function HomeApp({
  osState,
  formFactor,
  isDarkActive,
  timeLabel,
  dateLabel,
  focusIndex,
  nowPlayingTrack,
  isPlayingMusic,
  onFocusChange,
  onOpenApp,
  onOpenFeedStream,
  onOpenThread,
  onOpenCommerceQuery,
  onToggleMusic,
  onNextTrack,
}: HomeAppProps) {
  const {
    textSize,
    surfaceStyle,
    highContrast,
    feedSortMode,
    useServiceTokens,
    wifiEnabled,
    connectedWifiId,
  } = osState.settings;

  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const unreadThreads = osState.threads.filter((t) => t.unread);
  const unreadCount = unreadThreads.length;
  const topThreads = [
    ...unreadThreads,
    ...osState.threads.filter((t) => !t.unread),
  ].slice(0, 2);

  const activeOrder = osState.commerceOrders[0] ?? null;
  const nextEvent = osState.events[0] ?? null;

  const topFeedPost =
    feedSortMode === 'agent'
      ? [...osState.posts].sort(
          (a, b) => (b.agentScore ?? 50) - (a.agentScore ?? 50),
        )[0]
      : osState.posts[0];

  const wifiLabel = wifiEnabled
    ? SIMULATED_WIFI_NETWORKS.find((n) => n.id === connectedWifiId)?.ssid ??
      'Wi-Fi'
    : 'Offline';

  const cardSurface = isOutlined
    ? 'bg-transparent border border-[#BDC8C4] dark:border-[#2C3734]'
    : 'bg-[#EEF3F1] dark:bg-[#111716] border border-[#E2EAE7] dark:border-[#1B2422]';

  const bodySize =
    textSize === 'xlarge'
      ? 'text-[14px]'
      : textSize === 'large'
        ? 'text-[13px]'
        : 'text-[12px]';

  // =========================================================================
  // 60Hz AMOLED SMARTPHONE — LIVING HEADLESS OS CANVAS
  // =========================================================================
  if (formFactor === 'touch') {
    const orderAccent = activeOrder
      ? getServiceAccent(
          activeOrder.provider,
          isDarkActive,
          useServiceTokens,
          highContrast,
        )
      : undefined;

    const feedAccent = topFeedPost
      ? getServiceAccent(
          topFeedPost.platform,
          isDarkActive,
          useServiceTokens,
          highContrast,
        )
      : undefined;

    return (
      <div className="flex flex-col h-full px-4 pt-3.5 pb-3 overflow-y-auto kino-scroll space-y-3">
        {/* Ambient Clock, Date & Quiet Settings Anchor */}
        <div className="flex items-start justify-between gap-2 shrink-0">
          <div>
            <div className="font-mono tabular-nums text-[42px] leading-[0.95] font-semibold tracking-tight text-[#141918] dark:text-[#F2F6F4]">
              {timeLabel}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#4E5A57] dark:text-[#8E9D98]">
              <span>{dateLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[140px]">{wifiLabel}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenApp('settings')}
            aria-label="OS Settings"
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-[#EEF3F1] dark:bg-[#111716] border border-[#E2EAE7] dark:border-[#1B2422] hover:border-[var(--kino-accent)] text-[#3F4B48] dark:text-[#A8B6B2] flex items-center justify-center transition-colors shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Live Priority Context Card: Now Playing -> Active Order -> Next Agenda */}
        {nowPlayingTrack && isPlayingMusic ? (
          <div
            className={`rounded-[22px] p-3 flex items-center gap-3 shrink-0 ${
              isOutlined
                ? cardSurface
                : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
            }`}
          >
            <button
              type="button"
              onClick={() => onOpenApp('media')}
              className="flex items-center gap-3 flex-1 min-w-0 text-left"
            >
              <img
                src={nowPlayingTrack.coverUrl}
                alt={nowPlayingTrack.title}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[10.5px] font-medium opacity-80">
                  Now playing
                </div>
                <div className="text-[13px] font-semibold truncate">
                  {nowPlayingTrack.title}
                </div>
                <div className="text-[11px] opacity-80 truncate">
                  {nowPlayingTrack.artist}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onToggleMusic}
                aria-label="Pause music"
                className="w-9 h-9 rounded-full bg-[var(--kino-accent)] text-[var(--kino-on-accent)] flex items-center justify-center"
              >
                <Pause className="w-4 h-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Next track"
                className="w-9 h-9 rounded-full hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : activeOrder ? (
          <button
            type="button"
            onClick={() => onOpenApp('commerce')}
            className={`w-full text-left rounded-[22px] p-3.5 shrink-0 transition-colors hover:border-[var(--kino-accent)] ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className="font-semibold"
                style={orderAccent ? { color: orderAccent } : undefined}
              >
                {activeOrder.provider}
              </span>
              <span className="font-mono tabular-nums text-[var(--kino-accent)] font-semibold">
                ETA {activeOrder.etaMinutes}m · {activeOrder.status}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span
                className={`font-semibold text-[#141918] dark:text-[#ECF1EF] truncate ${bodySize}`}
              >
                {activeOrder.title}
              </span>
              <span className="font-mono tabular-nums text-[12px] font-semibold text-[#3F4B48] dark:text-[#B4C2BE] shrink-0">
                {activeOrder.priceLabel}
              </span>
            </div>
          </button>
        ) : nextEvent ? (
          <button
            type="button"
            onClick={() => onOpenApp('calendar')}
            className={`w-full text-left rounded-[22px] p-3.5 shrink-0 transition-colors hover:border-[var(--kino-accent)] ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#4E5A57] dark:text-[#8E9D98]">
              <span>Next up · {nextEvent.date}</span>
              <span className="font-mono tabular-nums font-semibold text-[var(--kino-accent)]">
                {nextEvent.time}
              </span>
            </div>
            <div
              className={`mt-1 font-semibold text-[#141918] dark:text-[#ECF1EF] truncate ${bodySize}`}
            >
              {nextEvent.title}
            </div>
            <div className="mt-0.5 text-[11px] text-[#5B6864] dark:text-[#8E9C98] truncate">
              {nextEvent.location} · {nextEvent.durationMinutes}m
            </div>
          </button>
        ) : null}

        {/* Live Unread Comms Stream — Jump Straight into Threads */}
        <section
          className={`rounded-[22px] p-3.5 space-y-2.5 shrink-0 ${cardSurface}`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11.5px]">
              <MessageSquare className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
              <span className="font-semibold text-[#141918] dark:text-[#ECF1EF]">
                Comms
              </span>
              <span className="text-[#5B6864] dark:text-[#8E9C98] tabular-nums">
                · {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp('messages')}
              className="text-[11px] font-semibold text-[var(--kino-accent)] flex items-center gap-0.5 hover:underline"
            >
              <span>All</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-[#DCE5E1] dark:divide-[#1C2523]">
            {topThreads.map((thread) => {
              const { preview, time } = getThreadPreview(thread);
              const channelColor = getServiceAccent(
                thread.channel,
                isDarkActive,
                useServiceTokens,
                highContrast,
              );
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onOpenThread(thread.id)}
                  className="w-full py-2 first:pt-0.5 last:pb-0 text-left group flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-semibold truncate text-[#141918] dark:text-[#ECF1EF] group-hover:text-[var(--kino-accent)] transition-colors ${bodySize}`}
                      >
                        {thread.contact}
                      </span>
                      <span
                        className="text-[10.5px] font-semibold shrink-0"
                        style={channelColor ? { color: channelColor } : undefined}
                      >
                        {thread.channel}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#4E5A57] dark:text-[#9AA8A4] truncate">
                      {preview}
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-[10.5px] text-[#5B6864] dark:text-[#7F8E89] shrink-0 pt-0.5">
                    {time}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2-Column Live Bento Pair: Feed Pulse + Commerce Quick-Intent */}
        <div className="grid grid-cols-2 gap-2.5 shrink-0">
          {/* Left Bento: Live AI-Ranked Feed Pulse */}
          <button
            type="button"
            onClick={onOpenFeedStream}
            className={`text-left rounded-[22px] p-3.5 flex flex-col justify-between min-h-[126px] transition-colors hover:border-[var(--kino-accent)] ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#141918] dark:text-[#ECF1EF]">
                <Radio className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
                Feed
              </span>
              {topFeedPost && (
                <span
                  className="font-semibold text-[10.5px] truncate"
                  style={feedAccent ? { color: feedAccent } : undefined}
                >
                  {topFeedPost.platform}
                </span>
              )}
            </div>

            {topFeedPost && (
              <p className="mt-2 text-[11.5px] leading-snug font-medium text-[#1F2725] dark:text-[#D9E2DF] line-clamp-3">
                {topFeedPost.title || topFeedPost.content}
              </p>
            )}

            <div className="mt-2 text-[10.5px] text-[#5B6864] dark:text-[#8E9C98] tabular-nums">
              {feedSortMode === 'agent' ? 'Local AI' : 'Recent'} ·{' '}
              {osState.posts.length}
            </div>
          </button>

          {/* Right Bento: Commerce Quick-Intent Launcher */}
          <div
            className={`rounded-[22px] p-3.5 flex flex-col justify-between min-h-[126px] ${cardSurface}`}
          >
            <button
              type="button"
              onClick={() => onOpenApp('commerce')}
              className="flex items-center justify-between gap-1 text-[11px] w-full text-left"
            >
              <span className="inline-flex items-center gap-1 font-semibold text-[#141918] dark:text-[#ECF1EF]">
                <ShoppingBag className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
                Commerce
              </span>
              <ChevronRight className="w-3 h-3 text-[#5B6864] dark:text-[#8E9C98]" />
            </button>

            <div className="mt-2 space-y-1.5">
              {[
                { label: 'Pizza', query: 'pizza', hint: '19m' },
                { label: 'Ride', query: 'ride', hint: '4m' },
                { label: 'Groceries', query: 'groceries', hint: '28m' },
              ].map((intent) => (
                <button
                  key={intent.label}
                  type="button"
                  onClick={() => onOpenCommerceQuery(intent.query)}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-[#E2EAE7]/75 dark:bg-[#192220] hover:bg-[var(--kino-container)] hover:text-[var(--kino-on-container)] text-[#141918] dark:text-[#E2EAE7] flex items-center justify-between text-[11px] font-medium transition-colors"
                >
                  <span>{intent.label}</span>
                  <span className="font-mono tabular-nums text-[10px] opacity-75">
                    {intent.hint}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Quiet OS Utility Strip (Secondary Hubs without App-Drawer Clutter) */}
        <div className="grid grid-cols-4 gap-2 pt-0.5 shrink-0">
          {(
            [
              { id: 'media', label: 'Media', Icon: PlaySquare },
              { id: 'browser', label: 'Web', Icon: Globe },
              { id: 'calendar', label: 'Agenda', Icon: CalendarDays },
              { id: 'files', label: 'Files', Icon: FolderOpen },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onOpenApp(id)}
              className={`min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-1 transition-colors hover:border-[var(--kino-accent)] ${cardSurface}`}
            >
              <Icon className="w-4 h-4 text-[var(--kino-accent)]" />
              <span className="text-[10.5px] font-medium text-[#3F4B48] dark:text-[#B4C2BE]">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2.8" FEATURE PHONE KEYPAD — LIVING OS TRICKLE-DOWN (D-PAD FIRST)
  // =========================================================================
  const labelSize =
    textSize === 'xlarge'
      ? 'text-[14.5px]'
      : textSize === 'large'
        ? 'text-[13.5px]'
        : 'text-[12.5px]';

  const latestUnread = unreadThreads[0] ?? null;
  const latestUnreadAccent = latestUnread
    ? getServiceAccent(
        latestUnread.channel,
        isDarkActive,
        useServiceTokens,
        highContrast,
      )
    : undefined;

  const items: {
    id: AppId;
    label: string;
    meta: string;
    Icon: typeof MessageSquare;
  }[] = [
    {
      id: 'messages',
      label: 'Comms',
      meta: unreadCount > 0 ? `${unreadCount} unread` : '4 bridges',
      Icon: MessageSquare,
    },
    {
      id: 'social',
      label: 'Feed',
      meta:
        feedSortMode === 'agent'
          ? `AI · ${osState.posts.length}`
          : `Recent · ${osState.posts.length}`,
      Icon: Radio,
    },
    {
      id: 'commerce',
      label: 'Commerce',
      meta: activeOrder ? `${activeOrder.etaMinutes}m ETA` : 'Food · Rides',
      Icon: ShoppingBag,
    },
    {
      id: 'media',
      label: 'Media',
      meta: nowPlayingTrack && isPlayingMusic ? 'Playing' : 'Music · Video',
      Icon: PlaySquare,
    },
    {
      id: 'browser',
      label: 'Reader Web',
      meta: 'Clean HTML',
      Icon: Globe,
    },
    {
      id: 'calendar',
      label: 'Agenda',
      meta: nextEvent ? nextEvent.time : `${osState.events.length}`,
      Icon: CalendarDays,
    },
    {
      id: 'files',
      label: 'Files',
      meta: `${osState.files.length}`,
      Icon: FolderOpen,
    },
    {
      id: 'settings',
      label: 'Settings',
      meta:
        osState.settings.themeMode === 'timer'
          ? osState.settings.darkStartTime
          : osState.settings.themeMode === 'dark'
            ? 'Dark'
            : 'Light',
      Icon: SlidersHorizontal,
    },
  ];

  return (
    <div className="flex flex-col h-full px-3 pt-2 pb-1.5">
      {/* Compact Ambient Clock & Live Context Strip */}
      <div
        className={`pb-2 border-b shrink-0 space-y-1.5 ${
          highContrast
            ? 'border-[#141918] dark:border-[#E8EEEC]'
            : 'border-[#DDE3E0] dark:border-[#202927]'
        }`}
      >
        <div className="flex items-baseline justify-between">
          <div className="font-mono tabular-nums text-[28px] leading-none font-semibold tracking-tight text-[#141918] dark:text-[#E8EEEC]">
            {timeLabel}
          </div>
          <div className="text-[10.5px] font-medium text-[#4E5A57] dark:text-[#9AA8A4]">
            {dateLabel}
          </div>
        </div>

        {/* Trickle-Down Live Priority Strip */}
        {nowPlayingTrack && isPlayingMusic ? (
          <div className="px-2.5 py-1.5 rounded-xl bg-[var(--kino-container)] text-[var(--kino-on-container)] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenApp('media')}
              className="text-left min-w-0 flex-1 text-[11px] font-medium truncate"
            >
              Playing · {nowPlayingTrack.title}
            </button>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label="Pause music"
              className="w-6 h-6 rounded-full bg-[var(--kino-accent)] text-[var(--kino-on-accent)] flex items-center justify-center shrink-0"
            >
              <Pause className="w-3 h-3 fill-current" />
            </button>
          </div>
        ) : activeOrder ? (
          <button
            type="button"
            onClick={() => onOpenApp('commerce')}
            className={`w-full px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-left text-[11px] ${cardSurface}`}
          >
            <span className="font-medium text-[#141918] dark:text-[#E8EEEC] truncate">
              {activeOrder.provider} · {activeOrder.title}
            </span>
            <span className="font-mono tabular-nums font-semibold text-[var(--kino-accent)] shrink-0">
              {activeOrder.etaMinutes}m
            </span>
          </button>
        ) : nextEvent ? (
          <button
            type="button"
            onClick={() => onOpenApp('calendar')}
            className="w-full text-left flex items-center justify-between gap-2 text-[11px] text-[#3F4B48] dark:text-[#A9B7B3] hover:text-[var(--kino-accent)] transition-colors"
          >
            <span className="truncate">{nextEvent.title}</span>
            <span className="font-mono tabular-nums shrink-0 text-[var(--kino-accent)] font-semibold">
              {nextEvent.time}
            </span>
          </button>
        ) : null}

        {/* Trickle-Down Live Unread Comms Peek */}
        {latestUnread && (
          <button
            type="button"
            onClick={() => onOpenThread(latestUnread.id)}
            className={`w-full px-2.5 py-1.5 rounded-xl text-left flex items-center justify-between gap-2 transition-colors hover:border-[var(--kino-accent)] ${cardSurface}`}
          >
            <span className="min-w-0 truncate text-[11px]">
              <strong className="font-semibold text-[#141918] dark:text-[#E8EEEC]">
                {latestUnread.contact}
              </strong>{' '}
              <span className="text-[#4E5A57] dark:text-[#9AA8A4]">
                {getThreadPreview(latestUnread).preview}
              </span>
            </span>
            <span
              className="text-[10px] font-semibold shrink-0"
              style={
                latestUnreadAccent ? { color: latestUnreadAccent } : undefined
              }
            >
              {latestUnread.channel}
            </span>
          </button>
        )}
      </div>

      {/* D-Pad Focusable OS Hub Deck */}
      <div className="flex-1 py-1.5 space-y-0.5 overflow-y-auto kino-scroll">
        {items.map(({ id, label, meta, Icon }, idx) => {
          const focused = idx === focusIndex;
          return (
            <button
              key={id}
              type="button"
              onMouseEnter={() => onFocusChange(idx)}
              onClick={() => onOpenApp(id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-colors text-left ${
                focused
                  ? isOutlined
                    ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                    : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                  : isOutlined
                    ? 'border border-[#C9D2CE] dark:border-[#2D3835] text-[#141918] dark:text-[#E8EEEC] hover:border-[var(--kino-accent)]'
                    : 'text-[#141918] dark:text-[#E8EEEC] hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    focused
                      ? 'text-current'
                      : 'text-[#4E5A57] dark:text-[#9AA8A4]'
                  }`}
                />
                <span className={`font-medium truncate ${labelSize}`}>
                  {label}
                </span>
              </span>
              <span
                className={`text-[10px] tabular-nums shrink-0 ml-2 ${
                  focused
                    ? 'opacity-90'
                    : 'text-[#5B6864] dark:text-[#8E9C98]'
                }`}
              >
                {meta}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
