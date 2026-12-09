import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Bluetooth,
  Film,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MUSIC_LIBRARY, VIDEO_LIBRARY } from '../../data/initialState';
import { SurfaceStyle, TextSize } from '../../types/os';
import { mediaSynth } from '../../utils/mediaSynth';

export type MediaTab = 'music' | 'video';

interface MediaAppProps {
  activeTab: MediaTab;
  trackIndex: number;
  videoIndex: number;
  isPlayingMusic: boolean;
  isPlayingVideo: boolean;
  textSize: TextSize;
  surfaceStyle: SurfaceStyle;
  highContrast: boolean;
  monoAudio: boolean;
  bluetoothDeviceName: string | null;
  onTabChange: (tab: MediaTab) => void;
  onTrackIndexChange: (idx: number) => void;
  onVideoIndexChange: (idx: number) => void;
  onToggleMusicPlay: () => void;
  onToggleVideoPlay: () => void;
}

function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function MediaApp({
  activeTab,
  trackIndex,
  videoIndex,
  isPlayingMusic,
  isPlayingVideo,
  textSize,
  surfaceStyle,
  highContrast,
  monoAudio,
  bluetoothDeviceName,
  onTabChange,
  onTrackIndexChange,
  onVideoIndexChange,
  onToggleMusicPlay,
  onToggleVideoPlay,
}: MediaAppProps) {
  const [musicSec, setMusicSec] = useState(0);
  const [videoSec, setVideoSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [localVideoUrl, setLocalVideoUrl] = useState<string | null>(null);
  const [localVideoName, setLocalVideoName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const htmlVideoRef = useRef<HTMLVideoElement | null>(null);

  const track = MUSIC_LIBRARY[trackIndex % MUSIC_LIBRARY.length];
  const clip = VIDEO_LIBRARY[videoIndex % VIDEO_LIBRARY.length];
  const isOutlined = surfaceStyle === 'outlined' || highContrast;

  // Reset elapsed timers when switching items
  useEffect(() => {
    setMusicSec(0);
  }, [track.id]);

  useEffect(() => {
    setVideoSec(0);
  }, [clip.id]);

  useEffect(() => {
    mediaSynth.setMuted(muted);
  }, [muted]);

  // Progress ticker for music
  useEffect(() => {
    if (!isPlayingMusic) return;
    const id = window.setInterval(() => {
      setMusicSec((prev) => {
        if (prev + 1 >= track.durationSec) {
          onTrackIndexChange((trackIndex + 1) % MUSIC_LIBRARY.length);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlayingMusic, onTrackIndexChange, track.durationSec, trackIndex]);

  // Progress ticker for built-in animated video clips
  useEffect(() => {
    if (!isPlayingVideo || localVideoUrl) return;
    const id = window.setInterval(() => {
      setVideoSec((prev) => {
        if (prev + 1 >= clip.durationSec) {
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [clip.durationSec, isPlayingVideo, localVideoUrl]);

  // Control real uploaded HTML5 video if present
  useEffect(() => {
    if (!localVideoUrl || !htmlVideoRef.current) return;
    if (isPlayingVideo) {
      htmlVideoRef.current.play().catch(() => {});
    } else {
      htmlVideoRef.current.pause();
    }
  }, [isPlayingVideo, localVideoUrl]);

  const handleLocalVideoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setLocalVideoUrl(url);
    setLocalVideoName(file.name.replace(/\.[^.]+$/, ''));
    if (!isPlayingVideo) onToggleVideoPlay();
    e.target.value = '';
  };

  const titleSize =
    textSize === 'xlarge'
      ? 'text-[14.5px]'
      : textSize === 'large'
        ? 'text-[13.5px]'
        : 'text-[13px]';

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1.5">
      <div className="flex items-center justify-between px-0.5 pb-1.5">
        <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
          Media
        </h2>
        <span className="text-[10px] text-[#5B6864] dark:text-[#8E9C98] flex items-center gap-1 truncate max-w-[140px]">
          {bluetoothDeviceName ? (
            <>
              <Bluetooth className="w-3 h-3 text-[var(--kino-accent)] shrink-0" />
              <span className="truncate">{bluetoothDeviceName}</span>
            </>
          ) : (
            <span>{monoAudio ? 'Speaker · Mono' : 'Speaker'}</span>
          )}
        </span>
      </div>

      {/* Music / Video Tab Bar */}
      <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422] mb-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onTabChange('music')}
          className={`py-1 rounded-[10px] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'music'
              ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
              : 'text-[#3F4B48] dark:text-[#9AA8A4]'
          }`}
        >
          <Music2 className="w-3.5 h-3.5" />
          <span>Music</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange('video')}
          className={`py-1 rounded-[10px] text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'video'
              ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
              : 'text-[#3F4B48] dark:text-[#9AA8A4]'
          }`}
        >
          <Film className="w-3.5 h-3.5" />
          <span>Video</span>
        </button>
      </div>

      {activeTab === 'music' ? (
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto kino-scroll space-y-3">
          {/* Now Playing Compact Card */}
          <div
            className={`p-2.5 rounded-2xl space-y-2.5 ${
              isOutlined
                ? 'border border-[#3F4B48] dark:border-[#9AA8A4]'
                : 'bg-[#EDF1EF] dark:bg-[#1B2220]'
            }`}
          >
            <div className="flex items-center gap-3">
              <img
                src={track.coverUrl}
                alt={track.title}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover shrink-0 bg-[#DDE3E0] dark:bg-[#242D2B]"
              />
              <div className="min-w-0 flex-1">
                <div
                  className={`font-semibold truncate text-[#141918] dark:text-[#E8EEEC] ${titleSize}`}
                >
                  {track.title}
                </div>
                <div className="text-[11px] text-[#5B6864] dark:text-[#8E9C98] truncate">
                  {track.artist} · {track.album}
                </div>
                <div className="mt-1 font-mono tabular-nums text-[10px] text-[var(--kino-accent)]">
                  {formatClock(musicSec)} / {formatClock(track.durationSec)}
                </div>
              </div>
            </div>

            {/* Scrubber */}
            <input
              type="range"
              min={0}
              max={track.durationSec}
              value={musicSec}
              onChange={(e) => setMusicSec(Number(e.target.value))}
              aria-label="Track position"
              style={{ accentColor: 'var(--kino-accent)' }}
              className="w-full h-1.5 cursor-pointer"
            />

            {/* Transport Controls */}
            <div className="flex items-center justify-between px-2">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#4E5A57] dark:text-[#9AA8A4] hover:text-[#141918] dark:hover:text-white"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onTrackIndexChange(
                      (trackIndex - 1 + MUSIC_LIBRARY.length) %
                        MUSIC_LIBRARY.length,
                    )
                  }
                  aria-label="Previous track"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#121716] flex items-center justify-center text-[#141918] dark:text-[#E8EEEC]"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onToggleMusicPlay}
                  aria-label={isPlayingMusic ? 'Pause music' : 'Play music'}
                  className="w-10 h-10 rounded-full bg-[var(--kino-accent)] text-[var(--kino-on-accent)] flex items-center justify-center shadow-sm"
                >
                  {isPlayingMusic ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onTrackIndexChange((trackIndex + 1) % MUSIC_LIBRARY.length)
                  }
                  aria-label="Next track"
                  className="w-8 h-8 rounded-full bg-white dark:bg-[#121716] flex items-center justify-center text-[#141918] dark:text-[#E8EEEC]"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <span className="w-8 text-right font-mono text-[9.5px] text-[#5B6864] dark:text-[#8E9C98]">
                {trackIndex + 1}/{MUSIC_LIBRARY.length}
              </span>
            </div>
          </div>

          {/* Minimal Track Queue */}
          <div className="space-y-1">
            {MUSIC_LIBRARY.map((item, idx) => {
              const active = idx === trackIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTrackIndexChange(idx);
                    if (!isPlayingMusic) onToggleMusicPlay();
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors ${
                    active
                      ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                      : 'hover:bg-[#EDF1EF] dark:hover:bg-[#1B2220]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-medium truncate">
                      {item.title}
                    </div>
                    <div className="text-[10px] opacity-75 truncate">
                      {item.artist}
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-[10px] opacity-80 shrink-0">
                    {formatClock(item.durationSec)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto kino-scroll space-y-2.5">
          {/* Compact 16:9 Video Viewport */}
          <div className="rounded-2xl overflow-hidden bg-[#0E1211] relative aspect-video shrink-0">
            {localVideoUrl ? (
              <video
                ref={htmlVideoRef}
                src={localVideoUrl}
                muted={muted}
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <img
                  src={clip.posterUrl}
                  alt={clip.title}
                  referrerPolicy="no-referrer"
                  style={{
                    transform: isPlayingVideo
                      ? `scale(${1.04 + (videoSec % 12) * 0.008}) translateX(${((videoSec % 10) - 5) * 1.1}px)`
                      : 'scale(1)',
                    transition: 'transform 950ms linear',
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              </>
            )}

            {/* Video Play Overlay & Timecode */}
            <button
              type="button"
              onClick={onToggleVideoPlay}
              aria-label={isPlayingVideo ? 'Pause video' : 'Play video'}
              className="absolute inset-0 flex items-center justify-center group"
            >
              <span
                className={`w-10 h-10 rounded-full bg-black/60 text-white backdrop-blur-xs flex items-center justify-center transition-opacity ${
                  isPlayingVideo
                    ? 'opacity-0 group-hover:opacity-100'
                    : 'opacity-100'
                }`}
              >
                {isPlayingVideo ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </span>
            </button>

            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-mono tabular-nums text-white/90">
              <span className="truncate pr-2">
                {localVideoName || clip.title}
              </span>
              {!localVideoUrl && (
                <span className="shrink-0">
                  {formatClock(videoSec)} / {formatClock(clip.durationSec)}
                </span>
              )}
            </div>
          </div>

          {/* Video Progress & Controls */}
          <div className="flex items-center gap-2 px-0.5">
            <button
              type="button"
              onClick={onToggleVideoPlay}
              className="px-2.5 py-1 rounded-lg bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[10.5px] font-medium flex items-center gap-1 shrink-0"
            >
              {isPlayingVideo ? (
                <>
                  <Pause className="w-3 h-3 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Play</span>
                </>
              )}
            </button>

            {!localVideoUrl && (
              <input
                type="range"
                min={0}
                max={clip.durationSec}
                value={videoSec}
                onChange={(e) => setVideoSec(Number(e.target.value))}
                aria-label="Video position"
                style={{ accentColor: 'var(--kino-accent)' }}
                className="flex-1 h-1.5 cursor-pointer"
              />
            )}

            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute video' : 'Mute video'}
              className="p-1.5 rounded-lg bg-[#EDF1EF] dark:bg-[#1B2220] text-[#3F4B48] dark:text-[#A9B7B3]"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Open local video file"
              aria-label="Open local video file"
              className="p-1.5 rounded-lg bg-[#EDF1EF] dark:bg-[#1B2220] text-[#3F4B48] dark:text-[#A9B7B3]"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleLocalVideoUpload}
              className="hidden"
            />
          </div>

          {/* Pocket Video Clips */}
          <div className="space-y-1.5">
            {VIDEO_LIBRARY.map((vid, idx) => {
              const active = !localVideoUrl && idx === videoIndex;
              return (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => {
                    setLocalVideoUrl(null);
                    setLocalVideoName(null);
                    onVideoIndexChange(idx);
                    if (!isPlayingVideo) onToggleVideoPlay();
                  }}
                  className={`w-full p-2 rounded-xl flex items-center gap-2.5 text-left transition-colors ${
                    active
                      ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                      : 'bg-[#EDF1EF] dark:bg-[#1B2220]'
                  }`}
                >
                  <img
                    src={vid.posterUrl}
                    alt={vid.title}
                    referrerPolicy="no-referrer"
                    className="w-12 h-8 rounded-md object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-medium truncate">
                      {vid.title}
                    </div>
                    <div className="text-[10px] opacity-75 truncate">
                      {vid.creator} · {formatClock(vid.durationSec)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
