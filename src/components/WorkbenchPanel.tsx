import {
  ArrowUpRight,
  Bluetooth,
  Check,
  Clock,
  Grid2x2,
  Loader2,
  Mic,
  Moon,
  Smartphone,
  Square,
  Sun,
  Wifi,
} from 'lucide-react';
import {
  PRESET_WORKFLOWS,
  SIMULATED_BLUETOOTH_DEVICES,
  SIMULATED_WIFI_NETWORKS,
} from '../data/initialState';
import { AgentWorkflowRun, OSSettings } from '../types/os';
import { formatMinutesToHHMM } from '../utils/themeTimer';
import { THEME_PALETTES } from '../utils/themes';

interface WorkbenchPanelProps {
  prompt: string;
  isRecording: boolean;
  isTranscribing: boolean;
  isRunningAgent: boolean;
  agentError: string | null;
  workflowRuns: AgentWorkflowRun[];
  settings: OSSettings;
  isDarkActive: boolean;
  useSimulatedClock: boolean;
  simulatedMinutes: number;
  currentTimeLabel: string;
  onPromptChange: (value: string) => void;
  onRunPrompt: (text?: string) => void;
  onToggleVoice: () => void;
  onToggleSimulatedClock: (useSim: boolean) => void;
  onSimulatedMinutesChange: (mins: number) => void;
  onUpdateSettings: (partial: Partial<OSSettings>) => void;
}

export function WorkbenchPanel({
  prompt,
  isRecording,
  isTranscribing,
  isRunningAgent,
  agentError,
  workflowRuns,
  settings,
  isDarkActive,
  useSimulatedClock,
  simulatedMinutes,
  currentTimeLabel,
  onPromptChange,
  onRunPrompt,
  onToggleVoice,
  onToggleSimulatedClock,
  onSimulatedMinutesChange,
  onUpdateSettings,
}: WorkbenchPanelProps) {
  const latestRun = workflowRuns[0] ?? null;
  const connectedWifi = SIMULATED_WIFI_NETWORKS.find(
    (n) => n.id === settings.connectedWifiId,
  );
  const connectedBt = SIMULATED_BLUETOOTH_DEVICES.find(
    (d) => d.id === settings.connectedBluetoothId,
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Module 1: Agentic Command & Multi-App Workflow Launcher */}
      <section className="rounded-3xl bg-white dark:bg-[#151B1A] border border-[#DCE3E0] dark:border-[#242E2C] p-6 space-y-5">
        <div className="space-y-1">
          <h1 className="text-[24px] leading-tight font-semibold tracking-tight text-[#141918] dark:text-[#E8EEEC] text-balance">
            Headless intent-centric OS for budget hardware
          </h1>
          <p className="text-[14px] leading-relaxed text-[#4E5A57] dark:text-[#9AA8A4] max-w-[60ch]">
            One OS-level renderer driven by a local AI agent across Comms, Feed,
            Commerce, Media, and Reader Web—scaling seamlessly from tactile
            keypad phones to $200 60Hz AMOLED handsets.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onToggleVoice}
            disabled={isTranscribing || isRunningAgent}
            className={`h-11 px-4 rounded-xl font-medium text-[13px] flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-colors ${
              isRecording
                ? 'bg-[#B3261E] text-white'
                : 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop & run</span>
              </>
            ) : isTranscribing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Transcribing</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4" />
                <span>Speak command</span>
              </>
            )}
          </button>

          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && prompt.trim() && !isRunningAgent) {
                  e.preventDefault();
                  onRunPrompt();
                }
              }}
              placeholder="Ask Kino Agent to text, post, schedule, or change theme..."
              className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-[#F4F6F5] dark:bg-[#101514] border border-[#D4DCD8] dark:border-[#293432] text-[13.5px] text-[#141918] dark:text-[#E8EEEC] placeholder:text-[#6E7B77] dark:placeholder:text-[#7E8D88] focus:outline-none focus:border-[var(--kino-accent)]"
            />
            <button
              type="button"
              onClick={() => onRunPrompt()}
              disabled={!prompt.trim() || isRunningAgent || isTranscribing}
              className="h-11 px-5 rounded-xl bg-[var(--kino-accent)] hover:bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)] font-medium text-[13px] disabled:opacity-40 whitespace-nowrap shrink-0 transition-colors flex items-center gap-2"
            >
              {isRunningAgent ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Running</span>
                </>
              ) : (
                <span>Run command</span>
              )}
            </button>
          </div>
        </div>

        {agentError && (
          <div className="px-3.5 py-2.5 rounded-xl bg-[#FDECEC] dark:bg-[#3A1918] text-[12.5px] text-[#9C1C15] dark:text-[#F6B8B4]">
            {agentError}
          </div>
        )}

        <div className="pt-2 border-t border-[#EAEFEC] dark:border-[#212A28] space-y-2.5">
          <div className="text-[12px] font-medium text-[#4E5A57] dark:text-[#9AA8A4]">
            Try a multi-app workflow
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRESET_WORKFLOWS.map((wf) => (
              <button
                key={wf.id}
                type="button"
                disabled={isRunningAgent || isTranscribing}
                onClick={() => onRunPrompt(wf.prompt)}
                className="group text-left p-3.5 rounded-2xl bg-[#F4F6F5] hover:bg-[#E8EFEC] dark:bg-[#1B2220] dark:hover:bg-[#222B29] disabled:opacity-50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                    {wf.title}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#5B6864] dark:text-[#8E9C98] group-hover:text-[var(--kino-accent)] shrink-0" />
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--kino-accent)] font-medium">
                  {wf.appsLabel}
                </div>
                <p className="mt-1.5 text-[12px] leading-snug text-[#4E5A57] dark:text-[#9AA8A4] line-clamp-2">
                  {wf.prompt}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Module 2: Live Multi-App Execution Trace */}
      <section className="rounded-3xl bg-white dark:bg-[#151B1A] border border-[#DCE3E0] dark:border-[#242E2C] p-6 space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-[15px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
            Autonomous workflow trace
          </h2>
          <span className="text-[12px] font-mono tabular-nums text-[#5B6864] dark:text-[#8E9C98]">
            {workflowRuns.length === 0
              ? 'Ready'
              : `${workflowRuns.length} run${workflowRuns.length === 1 ? '' : 's'}`}
          </span>
        </div>

        {!latestRun ? (
          <div className="py-3 text-[13px] text-[#5B6864] dark:text-[#8E9C98] leading-relaxed">
            Speak or type any request to watch the agent orchestrate actions
            step-by-step across Messages, Social, Calendar, Files, and Settings.
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <div className="text-[13px] font-medium text-[#141918] dark:text-[#E8EEEC]">
                “{latestRun.prompt}”
              </div>
              <span className="text-[11px] font-mono tabular-nums text-[#5B6864] dark:text-[#8E9C98] shrink-0">
                {latestRun.timestamp}
              </span>
            </div>

            {latestRun.summary && (
              <p className="text-[13px] text-[#3F4B48] dark:text-[#B4C2BE]">
                {latestRun.summary}
              </p>
            )}

            {latestRun.status === 'planning' ? (
              <div className="flex items-center gap-2 text-[13px] text-[var(--kino-accent)] py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Planning multi-app workflow...</span>
              </div>
            ) : (
              <div className="divide-y divide-[#EAEFEC] dark:divide-[#212A28] border-t border-[#EAEFEC] dark:border-[#212A28]">
                {latestRun.steps.map((step, idx) => (
                  <div
                    key={step.id ?? idx}
                    className="py-2.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="mt-0.5 w-4 h-4 flex items-center justify-center shrink-0">
                        {step.status === 'done' ? (
                          <Check className="w-4 h-4 text-[var(--kino-accent)]" />
                        ) : step.status === 'running' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--kino-accent)]" />
                        ) : (
                          <span className="text-[11px] font-mono tabular-nums text-[#7E8C88]">
                            {idx + 1}.
                          </span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-[#141918] dark:text-[#E8EEEC]">
                          {step.description}
                        </div>
                        {step.outcome && (
                          <div className="text-[12px] text-[#4E5A57] dark:text-[#9AA8A4]">
                            {step.outcome}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] capitalize text-[#5B6864] dark:text-[#8E9C98] shrink-0">
                      {step.app}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Module 3: Hardware Target, Service Tokens, Theme & Radios */}
      <section className="rounded-3xl bg-white dark:bg-[#151B1A] border border-[#DCE3E0] dark:border-[#242E2C] p-6 space-y-4">
        {/* Hardware Form Factor Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#EAEFEC] dark:border-[#212A28]">
          <div>
            <h2 className="text-[15px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
              Hardware target & design tokens
            </h2>
            <p className="mt-0.5 text-[12px] text-[#4E5A57] dark:text-[#9AA8A4]">
              {settings.formFactor === 'touch'
                ? '60Hz AMOLED Canvas · Tap status bar for Quick Controls'
                : '2.8" Keypad Trickle-Down · Xbox D-Pad & Quick Controls'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFF3F1] dark:bg-[#1E2624]">
            <button
              type="button"
              onClick={() => onUpdateSettings({ formFactor: 'touch' })}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                settings.formFactor === 'touch'
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#5B6864] dark:text-[#9AA8A4]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>AMOLED Touch</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ formFactor: 'keypad' })}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                settings.formFactor === 'keypad'
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#5B6864] dark:text-[#9AA8A4]'
              }`}
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>Keypad 2.8"</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#4E5A57] dark:text-[#9AA8A4]">
            <span className="inline-flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
              {settings.wifiEnabled
                ? connectedWifi?.ssid || 'Wi-Fi on'
                : 'Wi-Fi off'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Bluetooth className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
              {settings.bluetoothEnabled
                ? connectedBt?.name || 'Bluetooth on'
                : 'Bluetooth off'}
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFF3F1] dark:bg-[#1E2624]">
            {(['light', 'dark', 'timer'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdateSettings({ themeMode: mode })}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-medium capitalize whitespace-nowrap transition-colors ${
                  settings.themeMode === mode
                    ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                    : 'text-[#5B6864] dark:text-[#9AA8A4]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Live Accent Theme Swatches + Service theme.json Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EAEFEC] dark:border-[#212A28]">
          <div className="flex items-center gap-2">
            {THEME_PALETTES.map((p) => {
              const selected = settings.accent === p.id;
              const swatch = isDarkActive ? p.swatchDark : p.swatchLight;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onUpdateSettings({ accent: p.id })}
                  title={p.label}
                  aria-label={`${p.label} accent`}
                  style={{ backgroundColor: swatch }}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                    selected
                      ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#151B1A] ring-[#141918] dark:ring-[#E8EEEC] scale-95'
                      : 'hover:scale-110'
                  }`}
                >
                  {selected && (
                    <Check
                      className={`w-3.5 h-3.5 ${
                        isDarkActive ? 'text-[#0B1110]' : 'text-white'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  useServiceTokens: !settings.useServiceTokens,
                })
              }
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                settings.useServiceTokens
                  ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                  : 'bg-[#F4F6F5] dark:bg-[#1B2220] text-[#5B6864]'
              }`}
            >
              Service tokens
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  wifiEnabled: !settings.wifiEnabled,
                  connectedWifiId: !settings.wifiEnabled
                    ? SIMULATED_WIFI_NETWORKS[0].id
                    : null,
                })
              }
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                settings.wifiEnabled
                  ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                  : 'bg-[#F4F6F5] dark:bg-[#1B2220] text-[#5B6864]'
              }`}
            >
              Wi-Fi
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  bluetoothEnabled: !settings.bluetoothEnabled,
                  connectedBluetoothId: !settings.bluetoothEnabled
                    ? SIMULATED_BLUETOOTH_DEVICES[0].id
                    : null,
                })
              }
              className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors ${
                settings.bluetoothEnabled
                  ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                  : 'bg-[#F4F6F5] dark:bg-[#1B2220] text-[#5B6864]'
              }`}
            >
              Bluetooth
            </button>
          </div>
        </div>

        {/* Simulated Time Scrubber */}
        <div className="pt-3 border-t border-[#EAEFEC] dark:border-[#212A28] space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="flex items-center gap-1.5 text-[#3F4B48] dark:text-[#B4C2BE]">
              <Clock className="w-3.5 h-3.5" />
              <strong className="font-mono tabular-nums text-[#141918] dark:text-[#E8EEEC]">
                {currentTimeLabel}
              </strong>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--kino-accent)] font-medium">
                {isDarkActive ? (
                  <>
                    <Moon className="w-3.5 h-3.5" />
                    Dark
                  </>
                ) : (
                  <>
                    <Sun className="w-3.5 h-3.5" />
                    Light
                  </>
                )}
              </span>
            </span>

            <button
              type="button"
              onClick={() => onToggleSimulatedClock(!useSimulatedClock)}
              className="text-[12px] font-medium text-[var(--kino-accent)] hover:underline whitespace-nowrap"
            >
              {useSimulatedClock ? 'Use real time' : 'Test schedule time'}
            </button>
          </div>

          <input
            type="range"
            min={0}
            max={1439}
            step={15}
            value={simulatedMinutes}
            onChange={(e) => {
              if (!useSimulatedClock) onToggleSimulatedClock(true);
              onSimulatedMinutesChange(Number(e.target.value));
            }}
            aria-label="Simulate OS time of day"
            style={{ accentColor: 'var(--kino-accent)' }}
            className="w-full cursor-pointer"
          />

          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <div className="flex items-center gap-2">
              {[
                { label: '09:00', mins: 9 * 60 },
                { label: '16:00', mins: 16 * 60 },
                { label: '21:00', mins: 21 * 60 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onToggleSimulatedClock(true);
                    onSimulatedMinutesChange(preset.mins);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-mono tabular-nums transition-colors ${
                    useSimulatedClock && simulatedMinutes === preset.mins
                      ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                      : 'bg-[#F4F6F5] dark:bg-[#1B2220] text-[#4E5A57] dark:text-[#9AA8A4]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <span className="font-mono tabular-nums text-[#5B6864] dark:text-[#8E9C98]">
              {useSimulatedClock
                ? `Simulated ${formatMinutesToHHMM(simulatedMinutes)}`
                : `Timer ${settings.darkStartTime}–${settings.darkEndTime}`}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
