export type AppId =
  | 'home'
  | 'messages'
  | 'social'
  | 'commerce'
  | 'media'
  | 'browser'
  | 'calendar'
  | 'files'
  | 'settings';

export type FormFactor = 'keypad' | 'touch';
export type MessageChannel = 'SMS' | 'WhatsApp' | 'Telegram' | 'Signal';
export type SocialPlatform = 'Reddit' | 'Facebook' | 'X' | 'LinkedIn';
export type FeedSortMode = 'agent' | 'recent';

export type CommerceCategory = 'All' | 'Food' | 'Groceries' | 'Rides';
export type CommerceSort = 'eta' | 'price';

export interface CommerceOffer {
  id: string;
  provider: string;
  category: Exclude<CommerceCategory, 'All'>;
  title: string;
  subtitle: string;
  price: number;
  currency: string;
  etaMinutes: number;
  rating: string;
  keywords: string[];
}

export interface CommerceOrder {
  id: string;
  offerId: string;
  provider: string;
  title: string;
  priceLabel: string;
  etaMinutes: number;
  placedAt: string;
  status: 'Confirmed' | 'Preparing' | 'On the way';
}

export interface SponsoredAdCard {
  id: string;
  advertiser: string;
  headline: string;
  body: string;
  ctaLabel: string;
  targetQuery: string;
}

export type ThemeMode = 'light' | 'dark' | 'timer';
export type ThemeAccent = 'pine' | 'cobalt' | 'ochre' | 'crimson' | 'sage' | 'mono';
export type SurfaceStyle = 'tonal' | 'outlined';
export type TextSize = 'standard' | 'large' | 'xlarge';
export type InputMode = 'voice' | 'keyboard' | 't9';
export type FileFolder = 'Documents' | 'Notes' | 'Receipts' | 'Archive';

export interface MediaAudio {
  durationSec: number;
  label?: string;
  transcript?: string;
  audioUrl?: string;
  waveform: number[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text?: string;
  imageUrl?: string;
  imageAlt?: string;
  audio?: MediaAudio;
  time: string;
  via?: 'voice' | 'keyboard' | 't9' | 'agent' | 'media';
}

export interface MessageThread {
  id: string;
  contact: string;
  initials: string;
  role: string;
  channel: MessageChannel;
  unread: boolean;
  messages: ChatMessage[];
}

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  subreddit?: string; // e.g. r/minimalism for Reddit
  groupName?: string; // e.g. Industrial Design Club for Facebook
  author: string;
  handle: string;
  time: string;
  topic: string;
  title?: string; // Reddit thread title
  content: string;
  imageUrl?: string;
  imageAlt?: string;
  audio?: MediaAudio;
  likes: number;
  commentsCount: number;
  liked: boolean;
  isOwn?: boolean;
  agentScore?: number; // Local AI intent relevance (1–100)
  agentReason?: string; // Quiet explanation for local AI feed ranking
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  coverUrl: string;
  chords: number[][]; // Frequencies in Hz for calm Web Audio synth playback
  tempoMs: number;
}

export interface VideoClip {
  id: string;
  title: string;
  creator: string;
  durationSec: number;
  posterUrl: string;
  caption: string;
  palette: [string, string, string];
  chords: number[][];
}

export interface BrowserSource {
  title: string;
  uri: string;
}

export interface BrowserPage {
  id: string;
  query: string;
  title: string;
  domain: string;
  summary: string;
  paragraphs: string[];
  sources: BrowserSource[];
  fetchedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  durationMinutes: number;
  location: string;
  notes?: string;
}

export interface OSFile {
  id: string;
  name: string;
  folder: FileFolder;
  sizeLabel: string;
  updatedAt: string;
  content: string;
}

export interface WifiNetwork {
  id: string;
  ssid: string;
  strength: 1 | 2 | 3;
  secured: boolean;
}

export interface BluetoothDevice {
  id: string;
  name: string;
  kind: 'Audio' | 'Watch' | 'Car';
  battery?: number;
}

export interface OSSettings {
  formFactor: FormFactor;
  useServiceTokens: boolean;
  feedSortMode: FeedSortMode;
  themeMode: ThemeMode;
  darkStartTime: string;
  darkEndTime: string;
  accent: ThemeAccent;
  surfaceStyle: SurfaceStyle;
  textSize: TextSize;
  highContrast: boolean;
  screenReader: boolean;
  monoAudio: boolean;
  reducedMotion: boolean;
  inputMode: InputMode;
  voiceReadback: boolean;
  keyClicks: boolean;
  wifiEnabled: boolean;
  connectedWifiId: string | null;
  bluetoothEnabled: boolean;
  connectedBluetoothId: string | null;
}

export interface OSState {
  threads: MessageThread[];
  posts: SocialPost[];
  commerceOrders: CommerceOrder[];
  events: CalendarEvent[];
  files: OSFile[];
  settings: OSSettings;
}

export type AgentActionName =
  | 'send_message'
  | 'create_social_post'
  | 'like_social_post'
  | 'set_feed_ranking'
  | 'search_commerce'
  | 'order_commerce'
  | 'play_media'
  | 'browse_web'
  | 'create_calendar_event'
  | 'update_calendar_event'
  | 'delete_calendar_event'
  | 'create_file'
  | 'move_file'
  | 'rename_file'
  | 'delete_file'
  | 'update_settings'
  | 'open_app';

export interface AgentStepParams {
  contactName?: string;
  messageText?: string;
  channel?: MessageChannel;
  platform?: SocialPlatform;
  subreddit?: string;
  postTitle?: string;
  postText?: string;
  topic?: string;
  postId?: string;
  feedSortMode?: FeedSortMode;
  commerceQuery?: string;
  commerceCategory?: CommerceCategory;
  commerceSort?: CommerceSort;
  commerceOfferId?: string;
  mediaType?: 'music' | 'video';
  mediaQuery?: string;
  webQuery?: string;
  eventId?: string;
  eventTitle?: string;
  eventDate?: string;
  eventTime?: string;
  durationMinutes?: number;
  location?: string;
  notes?: string;
  fileId?: string;
  fileName?: string;
  folder?: FileFolder;
  targetFolder?: FileFolder;
  newName?: string;
  fileContent?: string;
  formFactor?: FormFactor;
  useServiceTokens?: boolean;
  themeMode?: ThemeMode;
  darkStartTime?: string;
  darkEndTime?: string;
  accent?: ThemeAccent;
  surfaceStyle?: SurfaceStyle;
  textSize?: TextSize;
  highContrast?: boolean;
  screenReader?: boolean;
  monoAudio?: boolean;
  reducedMotion?: boolean;
  wifiEnabled?: boolean;
  bluetoothEnabled?: boolean;
  inputMode?: InputMode;
  voiceReadback?: boolean;
  targetApp?: AppId;
}

export interface AgentPlanStep {
  id?: string;
  app: AppId;
  action: AgentActionName;
  description: string;
  params: AgentStepParams;
  status?: 'pending' | 'running' | 'done' | 'error';
  outcome?: string;
}

export interface AgentPlanResponse {
  summary: string;
  spokenResponse: string;
  steps: AgentPlanStep[];
}

export interface AgentWorkflowRun {
  id: string;
  prompt: string;
  timestamp: string;
  summary: string;
  spokenResponse: string;
  steps: AgentPlanStep[];
  status: 'planning' | 'running' | 'completed' | 'error';
  errorMessage?: string;
}

export type HardwareKey =
  | 'UP'
  | 'DOWN'
  | 'LEFT'
  | 'RIGHT'
  | 'UP_LEFT'
  | 'UP_RIGHT'
  | 'DOWN_LEFT'
  | 'DOWN_RIGHT'
  | 'OK'
  | 'HOME'
  | 'BACK'
  | 'AGENT'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '*'
  | '0'
  | '#';
