import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  AudioLines,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  PenLine,
  Square,
  Upload,
  X,
} from 'lucide-react';
import { POCKET_GALLERY, STANDARDIZED_FEED_AD } from '../../data/initialState';
import {
  FeedSortMode,
  MediaAudio,
  SocialPlatform,
  SocialPost,
  SurfaceStyle,
  TextSize,
} from '../../types/os';
import { getServiceAccent } from '../../utils/serviceTokens';
import { AudioClipPlayer, ImageThumb } from '../MediaWidgets';

export type SocialSourceView = 'hub' | 'All' | SocialPlatform;

export const FEED_TABS: ('All' | SocialPlatform)[] = [
  'All',
  'Reddit',
  'Facebook',
  'X',
  'LinkedIn',
];

interface SocialAppProps {
  posts: SocialPost[];
  sourceView: SocialSourceView;
  sortMode: FeedSortMode;
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  isDarkActive: boolean;
  useServiceTokens: boolean;
  monoAudio: boolean;
  composing: boolean;
  draft: string;
  draftAudio: MediaAudio | null;
  isRecording: boolean;
  isTranscribing: boolean;
  onSourceViewChange: (view: SocialSourceView) => void;
  onSortModeChange: (mode: FeedSortMode) => void;
  onFocusChange: (idx: number) => void;
  onToggleLike: (postId: string) => void;
  onToggleCompose: () => void;
  onDraftChange: (value: string) => void;
  onClearDraftAudio: () => void;
  onPublishPost: (options: {
    platform: SocialPlatform;
    subreddit?: string;
    attachedImage?: { url: string; alt: string };
  }) => void;
  onToggleVoiceClip: () => void;
  onExpandImage: (src: string, alt: string) => void;
  onOpenCommerceQuery: (query: string) => void;
}

export function SocialApp({
  posts,
  sourceView,
  sortMode,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  isDarkActive,
  useServiceTokens,
  monoAudio,
  composing,
  draft,
  draftAudio,
  isRecording,
  isTranscribing,
  onSourceViewChange,
  onSortModeChange,
  onFocusChange,
  onToggleLike,
  onToggleCompose,
  onDraftChange,
  onClearDraftAudio,
  onPublishPost,
  onToggleVoiceClip,
  onExpandImage,
  onOpenCommerceQuery,
}: SocialAppProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<{
    url: string;
    alt: string;
  } | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [adDismissed, setAdDismissed] = useState(false);
  const [composePlatform, setComposePlatform] = useState<SocialPlatform>(
    sourceView === 'Reddit' ||
      sourceView === 'Facebook' ||
      sourceView === 'X' ||
      sourceView === 'LinkedIn'
      ? sourceView
      : 'Reddit',
  );
  const [subreddit, setSubreddit] = useState('r/dumbphones');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const bodySize =
    textSize === 'xlarge'
      ? 'text-[14.5px]'
      : textSize === 'large'
        ? 'text-[13.5px]'
        : 'text-[12px]';

  const counts = useMemo(
    () => ({
      Reddit: posts.filter((p) => p.platform === 'Reddit').length,
      Facebook: posts.filter((p) => p.platform === 'Facebook').length,
      X: posts.filter((p) => p.platform === 'X').length,
      LinkedIn: posts.filter((p) => p.platform === 'LinkedIn').length,
    }),
    [posts],
  );

  const visiblePosts = useMemo(() => {
    const filtered =
      sourceView === 'All' || sourceView === 'hub'
        ? posts
        : posts.filter((p) => p.platform === sourceView);

    if (sortMode === 'agent') {
      return [...filtered].sort((a, b) => {
        if (a.isOwn && !b.isOwn) return -1;
        if (b.isOwn && !a.isOwn) return 1;
        return (b.agentScore ?? 50) - (a.agentScore ?? 50);
      });
    }
    return filtered;
  }, [posts, sourceView, sortMode]);

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedPhoto({
      url: URL.createObjectURL(file),
      alt: file.name.replace(/\.[^.]+$/, ''),
    });
    setPickerOpen(false);
    e.target.value = '';
  };

  const handlePublish = () => {
    if (!draft.trim() && !selectedPhoto && !draftAudio) return;
    const targetPlatform =
      sourceView === 'Reddit' ||
      sourceView === 'Facebook' ||
      sourceView === 'X' ||
      sourceView === 'LinkedIn'
        ? sourceView
        : composePlatform;
    onPublishPost({
      platform: targetPlatform,
      subreddit: targetPlatform === 'Reddit' ? subreddit : undefined,
      attachedImage: selectedPhoto ?? undefined,
    });
    setSelectedPhoto(null);
    setPickerOpen(false);
  };

  // Source Picker Hub: pick unified AI-ranked stream or individual headless adapters
  if (sourceView === 'hub') {
    const sources: {
      id: SocialSourceView;
      title: string;
      subtitle: string;
      meta: string;
      serviceName?: string;
    }[] = [
      {
        id: 'All',
        title: 'Unified Feed',
        subtitle: 'All networks · ranked by Local AI',
        meta: `${posts.length} items`,
      },
      {
        id: 'Reddit',
        title: 'Reddit',
        subtitle: 'r/dumbphones · r/hiking · Headless JSON',
        meta: `${counts.Reddit}`,
        serviceName: 'Reddit',
      },
      {
        id: 'Facebook',
        title: 'Facebook',
        subtitle: 'Friends & groups · Adapter Service',
        meta: `${counts.Facebook}`,
        serviceName: 'Facebook',
      },
      {
        id: 'X',
        title: 'X',
        subtitle: 'Short updates · Adapter Service',
        meta: `${counts.X}`,
        serviceName: 'X',
      },
      {
        id: 'LinkedIn',
        title: 'LinkedIn',
        subtitle: 'Industry notes · Adapter Service',
        meta: `${counts.LinkedIn}`,
        serviceName: 'LinkedIn',
      },
    ];

    return (
      <div className="flex flex-col h-full px-3.5 pt-2.5 pb-2">
        <div
          className={`pb-2.5 border-b ${
            highContrast
              ? 'border-[#141918] dark:border-[#E8EEEC]'
              : 'border-[#DDE3E0] dark:border-[#242D2B]'
          }`}
        >
          <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
            Feed Hub
          </h2>
          <p className="mt-0.5 text-[11px] text-[#5B6864] dark:text-[#8E9C98]">
            Choose unified timeline or a single network
          </p>
        </div>

        <div className="flex-1 py-2.5 space-y-1.5 overflow-y-auto kino-scroll">
          {sources.map((src, idx) => {
            const focused = idx === focusIndex;
            const brandAccent = src.serviceName
              ? getServiceAccent(
                  src.serviceName,
                  isDarkActive,
                  useServiceTokens,
                  highContrast,
                )
              : undefined;

            return (
              <button
                key={src.id}
                type="button"
                onMouseEnter={() => onFocusChange(idx)}
                onClick={() => onSourceViewChange(src.id)}
                className={`w-full text-left px-3 py-2.5 rounded-2xl transition-colors flex items-center justify-between gap-2 ${
                  focused
                    ? isOutlined
                      ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                      : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                    : isOutlined
                      ? 'border border-[#CFD7D3] dark:border-[#2B3633]'
                      : 'bg-[#EDF1EF] dark:bg-[#1B2220] hover:bg-[#E2E9E6] dark:hover:bg-[#222B29]'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className="text-[13px] font-semibold truncate"
                    style={!focused && brandAccent ? { color: brandAccent } : undefined}
                  >
                    {src.title}
                  </div>
                  <div
                    className={`text-[10.5px] truncate mt-0.5 ${
                      focused ? 'opacity-85' : 'text-[#5B6864] dark:text-[#8E9C98]'
                    }`}
                  >
                    {src.subtitle}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-[10.5px] font-mono tabular-nums ${
                      focused ? 'opacity-90' : 'text-[#5B6864] dark:text-[#8E9C98]'
                    }`}
                  >
                    {src.meta}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-75" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1">
      <div className="flex items-center justify-between gap-2 px-0.5 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onSourceViewChange('hub')}
          className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC] hover:text-[var(--kino-accent)] transition-colors truncate"
          title="Return to source picker"
        >
          {sourceView === 'All' ? 'Feed Hub' : sourceView}
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Local AI Ranking vs Recent Toggle */}
          <button
            type="button"
            onClick={() =>
              onSortModeChange(sortMode === 'agent' ? 'recent' : 'agent')
            }
            className="px-2 py-1 rounded-lg bg-[#E6ECE9] dark:bg-[#1C2422] text-[10px] font-medium text-[#242D2B] dark:text-[#D5DFDC] whitespace-nowrap"
            title="Switch between Local AI ranking and chronological order"
          >
            {sortMode === 'agent' ? 'Local AI' : 'Recent'}
          </button>

          <button
            type="button"
            onClick={onToggleCompose}
            className="px-2 py-1 rounded-lg bg-[var(--kino-container)] text-[var(--kino-on-container)] text-[10.5px] font-medium flex items-center gap-1 whitespace-nowrap"
          >
            <PenLine className="w-3 h-3" />
            <span>{composing ? 'Close' : 'Post'}</span>
          </button>
        </div>
      </div>

      {/* Quick Network Filter Strip */}
      <div className="flex items-center gap-1 pb-2 border-b border-[#DDE3E0] dark:border-[#242D2B] overflow-x-auto kino-scroll shrink-0">
        {FEED_TABS.map((tab) => {
          const active = sourceView === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSourceViewChange(tab)}
              className={`px-2 py-1 rounded-lg text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#4E5A57] dark:text-[#9AA8A4] hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {composing && (
        <div className="mt-2 mb-1 p-2.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] space-y-2 shrink-0">
          {sourceView === 'All' && (
            <div className="grid grid-cols-4 gap-1">
              {(['Reddit', 'Facebook', 'X', 'LinkedIn'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setComposePlatform(p)}
                  className={`py-1 rounded-lg text-[10px] font-medium truncate ${
                    composePlatform === p
                      ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                      : 'bg-white dark:bg-[#121716] text-[#4E5A57] dark:text-[#9AA8A4]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          {(sourceView === 'Reddit' ||
            (sourceView === 'All' && composePlatform === 'Reddit')) && (
            <input
              type="text"
              value={subreddit}
              onChange={(e) => setSubreddit(e.target.value)}
              placeholder="r/dumbphones"
              className="w-full px-2 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] font-mono"
            />
          )}

          <textarea
            rows={2}
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder={
              isTranscribing
                ? 'Processing audio...'
                : isRecording
                  ? 'Recording audio clip...'
                  : 'Write, attach photo, or record audio...'
            }
            className="w-full resize-none bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] rounded-lg px-2 py-1.5 text-[12px] text-[#141918] dark:text-[#E8EEEC] focus:outline-none focus:border-[var(--kino-accent)]"
          />

          {selectedPhoto && (
            <div className="relative rounded-lg overflow-hidden">
              <img
                src={selectedPhoto.url}
                alt={selectedPhoto.alt}
                referrerPolicy="no-referrer"
                className="w-full h-18 object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Remove photo"
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {draftAudio && (
            <div className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-white dark:bg-[#121716] text-[10.5px]">
              <span className="text-[var(--kino-accent)] font-medium">
                Audio · 0:{String(draftAudio.durationSec).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={onClearDraftAudio}
                aria-label="Remove audio"
                className="text-[#5B6864]"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {pickerOpen && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-4 gap-1">
                {POCKET_GALLERY.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      setSelectedPhoto({ url: photo.url, alt: photo.alt });
                      setPickerOpen(false);
                    }}
                    className="rounded-md overflow-hidden aspect-square ring-1 ring-black/10"
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-1 rounded-lg bg-white dark:bg-[#121716] text-[10.5px] font-medium text-[var(--kino-accent)] flex items-center justify-center gap-1"
              >
                <Upload className="w-3 h-3" />
                <span>Device photo</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                className="px-2 py-1 rounded-lg bg-white dark:bg-[#121716] text-[11px] font-medium flex items-center gap-1"
              >
                <ImageIcon className="w-3 h-3" />
                <span>Photo</span>
              </button>
              <button
                type="button"
                onClick={onToggleVoiceClip}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 ${
                  isRecording
                    ? 'bg-[#B3261E] text-white'
                    : 'bg-white dark:bg-[#121716]'
                }`}
              >
                {isRecording ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <AudioLines className="w-3 h-3" />
                )}
                <span>{isRecording ? 'Stop' : 'Audio'}</span>
              </button>
            </div>
            <button
              type="button"
              onClick={handlePublish}
              disabled={!draft.trim() && !selectedPhoto && !draftAudio}
              className="px-3 py-1 rounded-lg bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[11px] font-medium disabled:opacity-40"
            >
              Post
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 py-1.5 space-y-2.5 overflow-y-auto kino-scroll">
        {visiblePosts.map((post, idx) => {
          const focused = idx === focusIndex;
          const isReddit = post.platform === 'Reddit';
          const brandAccent = getServiceAccent(
            post.platform,
            isDarkActive,
            useServiceTokens,
            highContrast,
          );
          const showSponsoredAfter = idx === 1 && !adDismissed;

          return (
            <div key={post.id} className="space-y-2.5">
              <article
                onMouseEnter={() => onFocusChange(idx)}
                className={`px-2.5 py-2.5 rounded-xl space-y-1.5 transition-colors ${
                  focused
                    ? isOutlined
                      ? 'border-2 border-[var(--kino-accent)]'
                      : 'bg-[#EDF1EF] dark:bg-[#1C2422]'
                    : isOutlined
                      ? 'border border-[#CFD7D3] dark:border-[#2B3633]'
                      : 'border-b border-[#E7ECEA] dark:border-[#1E2624] rounded-none'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 text-[10.5px]">
                  <span
                    className="font-semibold truncate text-[var(--kino-accent)]"
                    style={brandAccent ? { color: brandAccent } : undefined}
                  >
                    {isReddit
                      ? `${post.subreddit || 'r/all'} · ${post.author}`
                      : `${post.author}${post.groupName ? ` · ${post.groupName}` : ''}`}
                  </span>
                  <span className="text-[10px] text-[#5B6864] dark:text-[#8E9C98] shrink-0">
                    {post.time}
                  </span>
                </div>

                {sortMode === 'agent' && post.agentReason && (
                  <div className="text-[10px] text-[#5B6864] dark:text-[#8E9C98] truncate">
                    {post.agentReason}
                  </div>
                )}

                {post.title && (
                  <h3 className="text-[12.5px] font-semibold leading-snug text-[#141918] dark:text-[#E8EEEC]">
                    {post.title}
                  </h3>
                )}

                {post.content && (
                  <p
                    className={`leading-relaxed text-[#242D2B] dark:text-[#D5DFDC] ${bodySize}`}
                  >
                    {post.content}
                  </p>
                )}

                {post.imageUrl && (
                  <ImageThumb
                    src={post.imageUrl}
                    alt={post.imageAlt || 'Social media photo'}
                    onExpand={onExpandImage}
                  />
                )}

                {post.audio && (
                  <div className="p-2 rounded-xl bg-white/80 dark:bg-[#121716] border border-[#DCE3E0] dark:border-[#27312F]">
                    <AudioClipPlayer audio={post.audio} monoAudio={monoAudio} />
                  </div>
                )}

                <div className="flex items-center justify-between pt-0.5 text-[10.5px] text-[#5B6864] dark:text-[#8E9C98]">
                  <span className="flex items-center gap-2.5 tabular-nums">
                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      className={`flex items-center gap-1 font-medium transition-colors ${
                        post.liked
                          ? 'text-[var(--kino-accent)]'
                          : 'hover:text-[#141918] dark:hover:text-[#E8EEEC]'
                      }`}
                    >
                      {isReddit ? (
                        <ArrowUp className="w-3.5 h-3.5" />
                      ) : (
                        <Heart
                          className={`w-3 h-3 ${post.liked ? 'fill-current' : ''}`}
                        />
                      )}
                      <span>{post.likes}</span>
                    </button>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      <span>{post.commentsCount}</span>
                    </span>
                  </span>
                  <span
                    className="text-[9.5px] font-medium"
                    style={brandAccent ? { color: brandAccent } : undefined}
                  >
                    {post.platform}
                  </span>
                </div>
              </article>

              {/* Standardized OS Ad Schema Card (non-intrusive, system-rendered, respects accessibility) */}
              {showSponsoredAfter && (
                <aside className="px-2.5 py-2.5 rounded-xl bg-[#F3F6F5] dark:bg-[#171E1C] border border-[#DCE3E0] dark:border-[#26302E] space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10px] text-[#5B6864] dark:text-[#8E9C98]">
                    <span>
                      Sponsored · {STANDARDIZED_FEED_AD.advertiser}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAdDismissed(true)}
                      aria-label="Hide sponsored card"
                      className="hover:text-[#141918] dark:hover:text-[#E8EEEC]"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-[12px] font-semibold text-[#141918] dark:text-[#E8EEEC] leading-snug">
                    {STANDARDIZED_FEED_AD.headline}
                  </div>
                  <p className="text-[11px] text-[#4E5A57] dark:text-[#9AA8A4] leading-snug">
                    {STANDARDIZED_FEED_AD.body}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCommerceQuery(STANDARDIZED_FEED_AD.targetQuery)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--kino-accent)] hover:underline pt-0.5"
                  >
                    <span>{STANDARDIZED_FEED_AD.ctaLabel}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </aside>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
