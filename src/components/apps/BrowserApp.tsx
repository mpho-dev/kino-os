import {
  ArrowRight,
  ExternalLink,
  Globe,
  Loader2,
  Mic,
  Search,
  Square,
} from 'lucide-react';
import { BROWSER_BOOKMARKS } from '../../data/initialState';
import { BrowserPage, SurfaceStyle, TextSize } from '../../types/os';

interface BrowserAppProps {
  query: string;
  t9PendingChar: string | null;
  activePage: BrowserPage | null;
  history: BrowserPage[];
  loading: boolean;
  error: string | null;
  wifiConnected: boolean;
  focusIndex: number;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  onQueryChange: (val: string) => void;
  onSearch: (explicitQuery?: string) => void;
  onOpenHistoryPage: (page: BrowserPage) => void;
  onClearPage: () => void;
  onFocusChange: (idx: number) => void;
  onToggleVoiceSearch: () => void;
}

export function BrowserApp({
  query,
  t9PendingChar,
  activePage,
  history,
  loading,
  error,
  wifiConnected,
  focusIndex,
  textSize,
  surfaceStyle,
  highContrast,
  isRecording,
  isTranscribing,
  onQueryChange,
  onSearch,
  onOpenHistoryPage,
  onClearPage,
  onFocusChange,
  onToggleVoiceSearch,
}: BrowserAppProps) {
  const isOutlined = surfaceStyle === 'outlined' || highContrast;
  const bodySize =
    textSize === 'xlarge'
      ? 'text-[14px]'
      : textSize === 'large'
        ? 'text-[13px]'
        : 'text-[12px]';

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1.5">
      {/* Compact Address & Voice Search Bar */}
      <div className="flex items-center gap-1.5 pb-2 border-b border-[#DDE3E0] dark:border-[#242D2B] shrink-0">
        <button
          type="button"
          onClick={onToggleVoiceSearch}
          disabled={isTranscribing || loading}
          aria-label={isRecording ? 'Stop voice search' : 'Voice search'}
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
            isRecording
              ? 'bg-[#B3261E] text-white'
              : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
          }`}
        >
          {isRecording ? (
            <Square className="w-3 h-3 fill-current" />
          ) : (
            <Mic className="w-3.5 h-3.5" />
          )}
        </button>

        <div className="flex-1 min-w-0 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim() && !loading) {
                e.preventDefault();
                onSearch();
              }
            }}
            placeholder={
              isRecording
                ? 'Listening...'
                : isTranscribing
                  ? 'Transcribing...'
                  : 'Search web or enter URL'
            }
            className="w-full px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11.5px] text-[#141918] dark:text-[#E8EEEC] placeholder:text-[#6E7B77] focus:outline-none focus:border-[var(--kino-accent)]"
          />
          {t9PendingChar && (
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold text-[var(--kino-accent)]">
              [{t9PendingChar}]
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSearch()}
          disabled={!query.trim() || loading}
          aria-label="Go"
          className="w-8 h-8 rounded-xl bg-[var(--kino-accent)] text-[var(--kino-on-accent)] disabled:opacity-35 flex items-center justify-center shrink-0"
        >
          {loading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Search className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Main Reader Viewport */}
      <div className="flex-1 overflow-y-auto kino-scroll pt-2 pb-1">
        {loading && (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-center">
            <Loader2 className="w-5 h-5 animate-spin text-[var(--kino-accent)]" />
            <div className="text-[12px] font-medium text-[#141918] dark:text-[#E8EEEC]">
              Loading reader page...
            </div>
            <div className="text-[10.5px] text-[#5B6864] dark:text-[#8E9C98]">
              {wifiConnected ? 'Via Wi-Fi' : 'Via 5G cellular'}
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="p-2.5 rounded-xl bg-[#FDECEC] dark:bg-[#3A1918] text-[11.5px] text-[#9C1C15] dark:text-[#F6B8B4] mb-2 space-y-1.5">
            <p className="leading-snug">{error}</p>
            {query.trim() && (
              <button
                type="button"
                onClick={() => onSearch(query)}
                className="text-[11px] font-semibold underline underline-offset-2 text-[#9C1C15] dark:text-[#F6B8B4]"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {!loading && activePage && (
          <article className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[10px] text-[#5B6864] dark:text-[#8E9C98]">
              <span className="font-mono truncate">{activePage.domain}</span>
              <button
                type="button"
                onClick={onClearPage}
                className="text-[var(--kino-accent)] font-medium shrink-0"
              >
                Bookmarks
              </button>
            </div>

            <h1 className="text-[15px] font-semibold leading-snug text-[#141918] dark:text-[#E8EEEC]">
              {activePage.title}
            </h1>

            <div className="space-y-2">
              {activePage.paragraphs.map((para, i) => (
                <p
                  key={i}
                  className={`leading-relaxed text-[#242D2B] dark:text-[#D5DFDC] ${bodySize}`}
                >
                  {para}
                </p>
              ))}
            </div>

            {activePage.sources.length > 0 && (
              <div className="pt-2.5 border-t border-[#DDE3E0] dark:border-[#242D2B] space-y-1.5">
                <div className="text-[10.5px] font-semibold text-[#4E5A57] dark:text-[#9AA8A4]">
                  Sources
                </div>
                {activePage.sources.map((src, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220]"
                  >
                    <button
                      type="button"
                      onClick={() => onSearch(src.uri)}
                      className="text-left text-[11px] font-medium text-[#141918] dark:text-[#E8EEEC] hover:text-[var(--kino-accent)] truncate flex-1"
                    >
                      {src.title}
                    </button>
                    <a
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${src.title} externally`}
                      className="text-[#5B6864] dark:text-[#8E9C98] hover:text-[var(--kino-accent)] shrink-0"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </article>
        )}

        {!loading && !activePage && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[11px] text-[#5B6864] dark:text-[#8E9C98]">
              <span className="flex items-center gap-1.5 font-medium text-[#141918] dark:text-[#E8EEEC]">
                <Globe className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
                <span>Reader Web</span>
              </span>
              <span className="font-mono text-[10px]">
                {wifiConnected ? 'Wi-Fi' : '5G'}
              </span>
            </div>

            <div className="space-y-1.5">
              {BROWSER_BOOKMARKS.map((bm, idx) => {
                const focused = idx === focusIndex;
                return (
                  <button
                    key={bm.id}
                    type="button"
                    onMouseEnter={() => onFocusChange(idx)}
                    onClick={() => onSearch(bm.query)}
                    className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors ${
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
                      <div className="text-[12px] font-medium truncate">
                        {bm.label}
                      </div>
                      <div
                        className={`text-[10px] font-mono truncate ${
                          focused ? 'opacity-85' : 'text-[#5B6864] dark:text-[#8E9C98]'
                        }`}
                      >
                        {bm.domain}
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  </button>
                );
              })}
            </div>

            {history.length > 0 && (
              <div className="pt-2 border-t border-[#DDE3E0] dark:border-[#242D2B] space-y-1">
                <div className="text-[10.5px] font-medium text-[#5B6864] dark:text-[#8E9C98]">
                  Recent pages
                </div>
                {history.slice(0, 3).map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onOpenHistoryPage(page)}
                    className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220] text-[11.5px] truncate text-[#141918] dark:text-[#E8EEEC]"
                  >
                    {page.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
