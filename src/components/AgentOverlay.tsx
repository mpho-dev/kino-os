import { ArrowUp, Check, Loader2, Mic, Square, X } from 'lucide-react';
import { AgentWorkflowRun } from '../types/os';

interface AgentOverlayProps {
  open: boolean;
  prompt: string;
  t9PendingChar: string | null;
  isRecording: boolean;
  isTranscribing: boolean;
  audioLevel: number;
  activeRun: AgentWorkflowRun | null;
  error: string | null;
  onPromptChange: (value: string) => void;
  onSubmit: (text?: string) => void;
  onToggleVoice: () => void;
  onClose: () => void;
}

const QUICK_BUTTON_PROMPTS = [
  'Text Maya I will be 10 mins late',
  'Switch theme to cobalt and enable Bluetooth',
];

export function AgentOverlay({
  open,
  prompt,
  t9PendingChar,
  isRecording,
  isTranscribing,
  audioLevel,
  activeRun,
  error,
  onPromptChange,
  onSubmit,
  onToggleVoice,
  onClose,
}: AgentOverlayProps) {
  if (!open) return null;

  const isBusy =
    isTranscribing ||
    activeRun?.status === 'planning' ||
    activeRun?.status === 'running';

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/45 backdrop-blur-[2px]">
      <div className="rounded-t-2xl bg-[#FAFBFB] dark:bg-[#141A19] border-t border-[#D4DCD8] dark:border-[#27312F] px-3.5 pt-2.5 pb-3 shadow-xl max-h-[86%] flex flex-col">
        <div className="w-8 h-1 rounded-full bg-[#CBD4D0] dark:bg-[#2F3B38] mx-auto mb-2" />
        <div className="flex items-center justify-between pb-2 border-b border-[#E5EBE8] dark:border-[#222B29]">
          <div className="text-[12.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
            Kino Agent
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#5B6864] dark:text-[#9AA8A4] hover:bg-[#EDF1EF] dark:hover:bg-[#1F2826]"
            aria-label="Close agent"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="py-2.5 space-y-2 overflow-y-auto kino-scroll">
          {isRecording && (
            <div className="px-3 py-2.5 rounded-xl bg-[var(--kino-container)] text-[var(--kino-on-container)] flex items-center justify-between">
              <span className="text-[11.5px] font-medium">Listening...</span>
              <div className="flex items-center gap-1 h-5">
                {[0.45, 0.85, 1, 0.7, 0.5].map((scale, i) => {
                  const barHeight = Math.max(
                    4,
                    Math.round((0.2 + audioLevel * scale) * 18),
                  );
                  return (
                    <span
                      key={i}
                      style={{ height: `${barHeight}px` }}
                      className="w-1 rounded-full bg-[var(--kino-accent)] transition-all duration-75"
                    />
                  );
                })}
              </div>
            </div>
          )}

          {isTranscribing && (
            <div className="px-3 py-2 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] flex items-center gap-2 text-[11.5px] text-[var(--kino-accent)]">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>Transcribing...</span>
            </div>
          )}

          {error && (
            <div className="px-2.5 py-2 rounded-xl bg-[#FDECEC] dark:bg-[#3A1918] text-[11px] text-[#9C1C15] dark:text-[#F6B8B4]">
              {error}
            </div>
          )}

          {activeRun && (
            <div className="p-2.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] space-y-1.5">
              <div className="text-[11px] font-medium text-[#141918] dark:text-[#E8EEEC] leading-snug">
                {activeRun.status === 'planning'
                  ? 'Planning steps...'
                  : activeRun.summary || activeRun.prompt}
              </div>
              {activeRun.steps.length > 0 && (
                <div className="space-y-1 pt-1">
                  {activeRun.steps.map((s, idx) => (
                    <div
                      key={s.id ?? idx}
                      className="flex items-center gap-1.5 text-[10.5px] text-[#3F4B48] dark:text-[#A9B7B3]"
                    >
                      {s.status === 'done' ? (
                        <Check className="w-3 h-3 text-[var(--kino-accent)] shrink-0" />
                      ) : s.status === 'running' ? (
                        <Loader2 className="w-3 h-3 animate-spin text-[var(--kino-accent)] shrink-0" />
                      ) : (
                        <span className="w-3 text-center text-[#7E8C88]">·</span>
                      )}
                      <span className="truncate">{s.description}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!activeRun && !isRecording && !isTranscribing && (
            <div className="space-y-1">
              {QUICK_BUTTON_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSubmit(q)}
                  className="w-full text-left px-2.5 py-1.5 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220] hover:bg-[var(--kino-container)] hover:text-[var(--kino-on-container)] text-[11px] text-[#141918] dark:text-[#E8EEEC] transition-colors truncate"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-[#E5EBE8] dark:border-[#222B29] flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleVoice}
            disabled={isTranscribing}
            aria-label={isRecording ? 'Stop recording' : 'Speak command'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isRecording
                ? 'bg-[#B3261E] text-white'
                : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
            }`}
          >
            {isRecording ? (
              <Square className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>

          <div className="flex-1 min-w-0 relative">
            <input
              type="text"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && prompt.trim() && !isBusy) {
                  e.preventDefault();
                  onSubmit();
                }
              }}
              placeholder="Speak or type..."
              className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-[#101514] border border-[#D4DCD8] dark:border-[#2A3532] text-[12px] text-[#141918] dark:text-[#E8EEEC] placeholder:text-[#6E7B77] focus:outline-none focus:border-[var(--kino-accent)]"
            />
            {t9PendingChar && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold text-[var(--kino-accent)]">
                [{t9PendingChar}]
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSubmit()}
            disabled={!prompt.trim() || isBusy}
            aria-label="Run command"
            className="w-9 h-9 rounded-xl bg-[var(--kino-accent)] text-[var(--kino-on-accent)] disabled:opacity-35 flex items-center justify-center shrink-0"
          >
            {isBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowUp className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
