import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Pause, Play, Volume2, X } from 'lucide-react';
import { MediaAudio } from '../types/os';

interface AudioClipPlayerProps {
  audio: MediaAudio;
  inverted?: boolean;
  monoAudio?: boolean;
}

export function AudioClipPlayer({
  audio,
  inverted = false,
  monoAudio = false,
}: AudioClipPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const stopPlayback = () => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setPlaying(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (htmlAudioRef.current) htmlAudioRef.current.pause();
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      stopPlayback();
      return;
    }

    setPlaying(true);
    setProgress(0);

    // If it's a real recorded browser audio Blob URL, play it directly
    if (audio.audioUrl) {
      const el = new Audio(audio.audioUrl);
      htmlAudioRef.current = el;
      el.ontimeupdate = () => {
        if (el.duration && Number.isFinite(el.duration)) {
          setProgress(Math.min(1, el.currentTime / el.duration));
        }
      };
      el.onended = () => {
        setPlaying(false);
        setProgress(0);
      };
      el.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    // Otherwise simulate realistic voice-note playback using Web Speech or clean timed progress
    if (
      audio.transcript &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(audio.transcript);
        utter.rate = 1.02;
        utter.onend = () => {
          stopPlayback();
        };
        window.speechSynthesis.speak(utter);
      } catch {
        // Fallback to timed visual progress below
      }
    }

    const durationMs = Math.max(2000, audio.durationSec * 1000);
    const startedAt = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(1, elapsed / durationMs);
      setProgress(pct);
      if (pct >= 1) {
        stopPlayback();
      }
    }, 80);
  };

  const formattedDuration = `0:${String(Math.max(1, Math.round(audio.durationSec))).padStart(2, '0')}`;

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 min-w-[168px]">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause audio' : 'Play audio'}
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-opacity ${
            inverted
              ? 'bg-white/20 text-current hover:bg-white/30'
              : 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
          }`}
        >
          {playing ? (
            <Pause className="w-3 h-3 fill-current" />
          ) : (
            <Play className="w-3 h-3 fill-current ml-0.5" />
          )}
        </button>

        <div className="flex-1 flex items-center gap-[2.5px] h-5">
          {audio.waveform.map((amp, i) => {
            const filled = i / audio.waveform.length <= progress && playing;
            return (
              <span
                key={i}
                style={{ height: `${Math.max(4, Math.round(amp * 18))}px` }}
                className={`flex-1 rounded-full transition-colors ${
                  filled
                    ? inverted
                      ? 'bg-current'
                      : 'bg-[var(--kino-accent)]'
                    : inverted
                      ? 'bg-current opacity-35'
                      : 'bg-[#94A39F] dark:bg-[#495754]'
                }`}
              />
            );
          })}
        </div>

        <span className="font-mono tabular-nums text-[10px] opacity-80 shrink-0">
          {formattedDuration}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 text-[9.5px] opacity-75">
        <span className="flex items-center gap-1">
          <Volume2 className="w-2.5 h-2.5" />
          <span>{monoAudio ? 'Mono' : audio.label || 'Audio'}</span>
        </span>
        {audio.transcript && (
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="underline hover:opacity-100"
          >
            {showTranscript ? 'Hide text' : 'Transcript'}
          </button>
        )}
      </div>

      {showTranscript && audio.transcript && (
        <p className="pt-1 text-[11px] leading-snug opacity-90 border-t border-current/15">
          {audio.transcript}
        </p>
      )}
    </div>
  );
}

interface ImageThumbProps {
  src: string;
  alt: string;
  onExpand?: (src: string, alt: string) => void;
}

export function ImageThumb({ src, alt, onExpand }: ImageThumbProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full aspect-[4/3] rounded-xl bg-[#E4EAE7] dark:bg-[#1E2725] flex flex-col items-center justify-center gap-1 text-[#5B6864] dark:text-[#8E9C98] p-2">
        <ImageIcon className="w-4 h-4" />
        <span className="text-[10px] text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onExpand?.(src, alt)}
      className="block w-full overflow-hidden rounded-xl bg-[#E4EAE7] dark:bg-[#1E2725] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kino-accent)]"
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-28 object-cover hover:scale-[1.02] transition-transform duration-150"
      />
    </button>
  );
}

interface ImageLightboxProps {
  image: { src: string; alt: string } | null;
  onClose: () => void;
}

export function ImageLightbox({ image, onClose }: ImageLightboxProps) {
  if (!image) return null;

  return (
    <div
      className="absolute inset-0 z-40 bg-black/90 flex flex-col justify-between p-3"
      onClick={onClose}
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image"
          className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 flex items-center justify-center py-2">
        <img
          src={image.src}
          alt={image.alt}
          referrerPolicy="no-referrer"
          className="max-h-full max-w-full rounded-xl object-contain"
        />
      </div>
      <div className="text-[11px] text-white/80 text-center line-clamp-2 pb-1">
        {image.alt}
      </div>
    </div>
  );
}
