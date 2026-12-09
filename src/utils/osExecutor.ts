import { COMMERCE_CATALOG } from '../data/initialState';
import {
  AgentPlanStep,
  AppId,
  CommerceCategory,
  CommerceSort,
  FileFolder,
  MessageChannel,
  OSState,
  SocialPlatform,
  ThemeMode,
} from '../types/os';

export interface StepExecutionResult {
  nextState: OSState;
  outcome: string;
  targetApp: AppId;
  highlightThreadId?: string;
  highlightChannel?: MessageChannel;
  highlightPlatform?: SocialPlatform;
  highlightFileId?: string;
  highlightFolder?: FileFolder;
  playMediaRequest?: { mediaType: 'music' | 'video'; query?: string };
  browseWebQuery?: string;
  commerceSearchRequest?: {
    query?: string;
    category?: CommerceCategory;
    sort?: CommerceSort;
  };
}

const VALID_FOLDERS: FileFolder[] = ['Documents', 'Notes', 'Receipts', 'Archive'];
const VALID_CHANNELS: MessageChannel[] = ['SMS', 'WhatsApp', 'Telegram', 'Signal'];

function normalizeFolder(folder?: string): FileFolder {
  if (!folder) return 'Notes';
  const match = VALID_FOLDERS.find(
    (f) => f.toLowerCase() === folder.trim().toLowerCase(),
  );
  return match ?? 'Notes';
}

function normalizeChannel(channel?: string): MessageChannel | undefined {
  if (!channel) return undefined;
  return VALID_CHANNELS.find(
    (c) => c.toLowerCase() === channel.trim().toLowerCase(),
  );
}

function normalizePlatform(platform?: string): SocialPlatform {
  const lower = (platform || '').trim().toLowerCase();
  if (lower === 'reddit') return 'Reddit';
  if (lower === 'x' || lower === 'twitter') return 'X';
  if (lower === 'linkedin') return 'LinkedIn';
  return 'Facebook';
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function executeAgentStep(
  state: OSState,
  step: AgentPlanStep,
  currentTimeLabel: string,
): StepExecutionResult {
  const { action, params } = step;

  switch (action) {
    case 'send_message': {
      const contactQuery = (params.contactName || 'Contact').trim();
      const text = (params.messageText || '').trim();
      const requestedChannel = normalizeChannel(params.channel);

      if (!text) {
        return {
          nextState: state,
          outcome: 'Skipped empty message.',
          targetApp: 'messages',
        };
      }

      const existingIdx = state.threads.findIndex((t) =>
        t.contact.toLowerCase().includes(contactQuery.toLowerCase()),
      );

      const newMsg = {
        id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'me' as const,
        text,
        time: currentTimeLabel,
        via: 'agent' as const,
      };

      if (existingIdx >= 0) {
        const targetThread = state.threads[existingIdx];
        const channel = requestedChannel ?? targetThread.channel;
        const updatedThread = {
          ...targetThread,
          channel,
          unread: false,
          messages: [...targetThread.messages, newMsg],
        };
        const threads = [
          updatedThread,
          ...state.threads.filter((_, idx) => idx !== existingIdx),
        ];
        return {
          nextState: { ...state, threads },
          outcome: `Sent via ${channel} to ${targetThread.contact}.`,
          targetApp: 'messages',
          highlightThreadId: targetThread.id,
          highlightChannel: channel,
        };
      }

      const channel = requestedChannel ?? 'WhatsApp';
      const newThreadId = `thread-${Date.now()}`;
      const createdThread = {
        id: newThreadId,
        contact: contactQuery,
        initials: makeInitials(contactQuery),
        role: 'Contact',
        channel,
        unread: false,
        messages: [newMsg],
      };

      return {
        nextState: { ...state, threads: [createdThread, ...state.threads] },
        outcome: `Started ${channel} chat with ${contactQuery}.`,
        targetApp: 'messages',
        highlightThreadId: newThreadId,
        highlightChannel: channel,
      };
    }

    case 'create_social_post': {
      const content = (params.postText || '').trim();
      if (!content) {
        return {
          nextState: state,
          outcome: 'Skipped empty social post.',
          targetApp: 'social',
        };
      }

      const platform = normalizePlatform(params.platform);
      const subreddit =
        platform === 'Reddit'
          ? (params.subreddit || 'r/dumbphones').trim()
          : undefined;

      const newPost = {
        id: `post-${Date.now()}`,
        platform,
        subreddit,
        groupName: platform === 'Facebook' ? 'Friends Feed' : undefined,
        author: platform === 'Reddit' ? 'u/you' : 'You',
        handle: platform === 'Reddit' ? subreddit || 'r/dumbphones' : 'Facebook · Friends',
        time: 'Just now',
        topic: (params.topic || (platform === 'Reddit' ? 'Discussion' : 'Update')).trim(),
        title:
          platform === 'Reddit'
            ? (params.postTitle || content.slice(0, 68)).trim()
            : undefined,
        content,
        likes: 1,
        commentsCount: 0,
        liked: true,
        isOwn: true,
      };

      return {
        nextState: { ...state, posts: [newPost, ...state.posts] },
        outcome: `Published to ${platform}${subreddit ? ` (${subreddit})` : ''}.`,
        targetApp: 'social',
        highlightPlatform: platform,
      };
    }

    case 'like_social_post': {
      const postId = params.postId;
      let targetAuthor = 'post';
      const posts = state.posts.map((p) => {
        if (p.id === postId) {
          targetAuthor = p.author;
          return p.liked ? p : { ...p, liked: true, likes: p.likes + 1 };
        }
        return p;
      });
      return {
        nextState: { ...state, posts },
        outcome: `Upvoted / liked ${targetAuthor}'s post.`,
        targetApp: 'social',
      };
    }

    case 'set_feed_ranking': {
      const mode = params.feedSortMode === 'recent' ? 'recent' : 'agent';
      return {
        nextState: {
          ...state,
          settings: { ...state.settings, feedSortMode: mode },
        },
        outcome:
          mode === 'agent'
            ? 'Sorted Feed Hub by Local AI priority.'
            : 'Sorted Feed Hub chronologically.',
        targetApp: 'social',
      };
    }

    case 'search_commerce': {
      const query = (params.commerceQuery || '').trim();
      const sort: CommerceSort = params.commerceSort === 'price' ? 'price' : 'eta';
      const validCats: CommerceCategory[] = ['All', 'Food', 'Groceries', 'Rides'];
      const category = validCats.find(
        (c) => c.toLowerCase() === (params.commerceCategory || '').toLowerCase(),
      );
      return {
        nextState: state,
        outcome: `Queried Commerce${query ? ` for "${query}"` : ''} sorted by ${sort === 'price' ? 'lowest price' : 'fastest ETA'}.`,
        targetApp: 'commerce',
        commerceSearchRequest: {
          query,
          category: category ?? 'All',
          sort,
        },
      };
    }

    case 'order_commerce': {
      const q = (params.commerceQuery || '').trim().toLowerCase();
      const sort: CommerceSort = params.commerceSort === 'price' ? 'price' : 'eta';
      let match = params.commerceOfferId
        ? COMMERCE_CATALOG.find((o) => o.id === params.commerceOfferId)
        : undefined;
      if (!match) {
        const candidates = q
          ? COMMERCE_CATALOG.filter((o) =>
              [o.title, o.provider, o.category, ...o.keywords]
                .join(' ')
                .toLowerCase()
                .includes(q),
            )
          : COMMERCE_CATALOG;
        const sorted = [...(candidates.length > 0 ? candidates : COMMERCE_CATALOG)].sort(
          (a, b) => (sort === 'price' ? a.price - b.price : a.etaMinutes - b.etaMinutes),
        );
        match = sorted[0];
      }
      const order = {
        id: `ord-${Date.now()}`,
        offerId: match.id,
        provider: match.provider,
        title: match.title,
        priceLabel: `${match.currency}${match.price.toFixed(2)}`,
        etaMinutes: match.etaMinutes,
        placedAt: currentTimeLabel,
        status: 'Confirmed' as const,
      };
      return {
        nextState: {
          ...state,
          commerceOrders: [order, ...state.commerceOrders],
        },
        outcome: `Ordered ${match.title} via ${match.provider} (${match.etaMinutes} min).`,
        targetApp: 'commerce',
        commerceSearchRequest: {
          query: params.commerceQuery || match.keywords[0] || '',
          category: 'All',
          sort,
        },
      };
    }

    case 'play_media': {
      const mediaType = params.mediaType === 'video' ? 'video' : 'music';
      return {
        nextState: state,
        outcome: `Started ${mediaType}${params.mediaQuery ? `: ${params.mediaQuery}` : ''}.`,
        targetApp: 'media',
        playMediaRequest: {
          mediaType,
          query: params.mediaQuery,
        },
      };
    }

    case 'browse_web': {
      const webQuery = (params.webQuery || '').trim();
      return {
        nextState: state,
        outcome: webQuery ? `Loading web reader for "${webQuery}".` : 'Opened Reader Web.',
        targetApp: 'browser',
        browseWebQuery: webQuery || undefined,
      };
    }

    case 'create_calendar_event': {
      const title = (params.eventTitle || 'New Event').trim();
      const date = (params.eventDate || 'Today').trim();
      const time = (params.eventTime || '12:00').trim();
      const durationMinutes =
        typeof params.durationMinutes === 'number' && params.durationMinutes > 0
          ? params.durationMinutes
          : 30;
      const location = (params.location || 'Pocket Reminder').trim();
      const notes = params.notes?.trim();

      const newEvent = {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        date,
        time,
        durationMinutes,
        location,
        notes,
      };

      const events = [...state.events, newEvent].sort((a, b) => {
        if (a.date !== b.date) {
          if (a.date === 'Today') return -1;
          if (b.date === 'Today') return 1;
          if (a.date === 'Tomorrow') return -1;
          if (b.date === 'Tomorrow') return 1;
          return a.date.localeCompare(b.date);
        }
        return a.time.localeCompare(b.time);
      });

      return {
        nextState: { ...state, events },
        outcome: `Scheduled "${title}" (${date} · ${time}).`,
        targetApp: 'calendar',
      };
    }

    case 'update_calendar_event': {
      const id = params.eventId;
      const titleMatch = params.eventTitle?.toLowerCase();
      let updatedTitle = 'event';

      const events = state.events
        .map((evt) => {
          const matches =
            (id && evt.id === id) ||
            (!id && titleMatch && evt.title.toLowerCase().includes(titleMatch));
          if (!matches) return evt;
          updatedTitle = params.eventTitle || evt.title;
          return {
            ...evt,
            title: params.eventTitle || evt.title,
            date: params.eventDate || evt.date,
            time: params.eventTime || evt.time,
            location: params.location || evt.location,
            notes: params.notes ?? evt.notes,
          };
        })
        .sort((a, b) => {
          if (a.date !== b.date) {
            if (a.date === 'Today') return -1;
            if (b.date === 'Today') return 1;
            return a.date.localeCompare(b.date);
          }
          return a.time.localeCompare(b.time);
        });

      return {
        nextState: { ...state, events },
        outcome: `Updated "${updatedTitle}"${params.eventTime ? ` to ${params.eventTime}` : ''}.`,
        targetApp: 'calendar',
      };
    }

    case 'delete_calendar_event': {
      const id = params.eventId;
      const removed = state.events.find((e) => e.id === id);
      const events = state.events.filter((e) => e.id !== id);
      return {
        nextState: { ...state, events },
        outcome: removed ? `Removed "${removed.title}".` : 'Removed event.',
        targetApp: 'calendar',
      };
    }

    case 'create_file': {
      const name = (params.fileName || 'quick-note.md').trim();
      const folder = normalizeFolder(params.folder);
      const content = (params.fileContent || '').trim() || 'Created by Kino Agent.';
      const byteKb = Math.max(0.4, Number((content.length / 260).toFixed(1)));
      const newFileId = `file-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

      const newFile = {
        id: newFileId,
        name,
        folder,
        sizeLabel: `${byteKb} KB`,
        updatedAt: 'Just now',
        content,
      };

      return {
        nextState: { ...state, files: [newFile, ...state.files] },
        outcome: `Saved ${name} in ${folder}.`,
        targetApp: 'files',
        highlightFileId: newFileId,
        highlightFolder: folder,
      };
    }

    case 'move_file': {
      const targetFolder = normalizeFolder(params.targetFolder || params.folder);
      let movedName = params.fileName || 'file';
      const files = state.files.map((f) => {
        const matches =
          (params.fileId && f.id === params.fileId) ||
          (params.fileName &&
            f.name.toLowerCase().includes(params.fileName.toLowerCase()));
        if (!matches) return f;
        movedName = f.name;
        return { ...f, folder: targetFolder, updatedAt: 'Just now' };
      });

      return {
        nextState: { ...state, files },
        outcome: `Moved ${movedName} to ${targetFolder}.`,
        targetApp: 'files',
        highlightFolder: targetFolder,
      };
    }

    case 'rename_file': {
      const newName = (params.newName || '').trim();
      if (!newName) {
        return {
          nextState: state,
          outcome: 'Skipped rename without new filename.',
          targetApp: 'files',
        };
      }
      let oldName = 'file';
      const files = state.files.map((f) => {
        if (f.id === params.fileId) {
          oldName = f.name;
          return { ...f, name: newName, updatedAt: 'Just now' };
        }
        return f;
      });
      return {
        nextState: { ...state, files },
        outcome: `Renamed ${oldName} to ${newName}.`,
        targetApp: 'files',
      };
    }

    case 'delete_file': {
      const target = state.files.find((f) => f.id === params.fileId);
      const files = state.files.filter((f) => f.id !== params.fileId);
      return {
        nextState: { ...state, files },
        outcome: target ? `Deleted ${target.name}.` : 'Deleted file.',
        targetApp: 'files',
      };
    }

    case 'update_settings': {
      const nextSettings = { ...state.settings };
      const changes: string[] = [];

      if (params.formFactor === 'keypad' || params.formFactor === 'touch') {
        nextSettings.formFactor = params.formFactor;
        changes.push(
          params.formFactor === 'touch' ? 'AMOLED touch shell' : 'keypad shell',
        );
      }
      if (typeof params.useServiceTokens === 'boolean') {
        nextSettings.useServiceTokens = params.useServiceTokens;
        changes.push(
          `service tokens: ${params.useServiceTokens ? 'on' : 'off'}`,
        );
      }
      if (params.feedSortMode === 'agent' || params.feedSortMode === 'recent') {
        nextSettings.feedSortMode = params.feedSortMode;
        changes.push(`feed sort: ${params.feedSortMode}`);
      }
      if (
        params.themeMode === 'light' ||
        params.themeMode === 'dark' ||
        params.themeMode === 'timer'
      ) {
        nextSettings.themeMode = params.themeMode as ThemeMode;
        changes.push(`theme: ${params.themeMode}`);
      }
      if (params.darkStartTime && /^\d{2}:\d{2}$/.test(params.darkStartTime)) {
        nextSettings.darkStartTime = params.darkStartTime;
        changes.push(`dark at ${params.darkStartTime}`);
      }
      if (params.darkEndTime && /^\d{2}:\d{2}$/.test(params.darkEndTime)) {
        nextSettings.darkEndTime = params.darkEndTime;
        changes.push(`light at ${params.darkEndTime}`);
      }
      if (
        params.accent &&
        ['pine', 'cobalt', 'ochre', 'crimson', 'sage', 'mono'].includes(
          params.accent,
        )
      ) {
        nextSettings.accent = params.accent;
        changes.push(`accent: ${params.accent}`);
      }
      if (
        params.surfaceStyle === 'tonal' ||
        params.surfaceStyle === 'outlined'
      ) {
        nextSettings.surfaceStyle = params.surfaceStyle;
        changes.push(`surface: ${params.surfaceStyle}`);
      }
      if (
        params.textSize === 'standard' ||
        params.textSize === 'large' ||
        params.textSize === 'xlarge'
      ) {
        nextSettings.textSize = params.textSize;
        changes.push(`text: ${params.textSize}`);
      }
      if (typeof params.highContrast === 'boolean') {
        nextSettings.highContrast = params.highContrast;
        changes.push(`high contrast: ${params.highContrast ? 'on' : 'off'}`);
      }
      if (typeof params.screenReader === 'boolean') {
        nextSettings.screenReader = params.screenReader;
        changes.push(`focus readout: ${params.screenReader ? 'on' : 'off'}`);
      }
      if (typeof params.monoAudio === 'boolean') {
        nextSettings.monoAudio = params.monoAudio;
        changes.push(`mono audio: ${params.monoAudio ? 'on' : 'off'}`);
      }
      if (typeof params.reducedMotion === 'boolean') {
        nextSettings.reducedMotion = params.reducedMotion;
        changes.push(`reduced motion: ${params.reducedMotion ? 'on' : 'off'}`);
      }
      if (typeof params.wifiEnabled === 'boolean') {
        nextSettings.wifiEnabled = params.wifiEnabled;
        nextSettings.connectedWifiId = params.wifiEnabled
          ? nextSettings.connectedWifiId || 'wifi-studio'
          : null;
        changes.push(`Wi-Fi: ${params.wifiEnabled ? 'on' : 'off'}`);
      }
      if (typeof params.bluetoothEnabled === 'boolean') {
        nextSettings.bluetoothEnabled = params.bluetoothEnabled;
        nextSettings.connectedBluetoothId = params.bluetoothEnabled
          ? nextSettings.connectedBluetoothId || 'bt-buds'
          : null;
        changes.push(`Bluetooth: ${params.bluetoothEnabled ? 'on' : 'off'}`);
      }
      if (
        params.inputMode === 'voice' ||
        params.inputMode === 'keyboard' ||
        params.inputMode === 't9'
      ) {
        nextSettings.inputMode = params.inputMode;
        changes.push(`input: ${params.inputMode}`);
      }
      if (typeof params.voiceReadback === 'boolean') {
        nextSettings.voiceReadback = params.voiceReadback;
        changes.push(`voice readback: ${params.voiceReadback ? 'on' : 'off'}`);
      }

      return {
        nextState: { ...state, settings: nextSettings },
        outcome:
          changes.length > 0
            ? `Updated settings (${changes.join(', ')}).`
            : 'Checked settings.',
        targetApp: 'settings',
      };
    }

    case 'open_app': {
      const validApps: AppId[] = [
        'home',
        'messages',
        'social',
        'commerce',
        'media',
        'browser',
        'calendar',
        'files',
        'settings',
      ];
      const app = validApps.includes(params.targetApp as AppId)
        ? (params.targetApp as AppId)
        : step.app;
      return {
        nextState: state,
        outcome: `Opened ${app.charAt(0).toUpperCase() + app.slice(1)}.`,
        targetApp: app,
      };
    }

    default:
      return {
        nextState: state,
        outcome: step.description,
        targetApp: step.app || 'home',
      };
  }
}
