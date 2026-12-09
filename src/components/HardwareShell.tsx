import { ReactNode, useState } from 'react';
import {
  ArrowLeft,
  Battery,
  Bluetooth,
  ChevronDown,
  Home,
  Mic,
  Moon,
  Signal,
  SlidersHorizontal,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AppId, FormFactor, HardwareKey, ThemeMode } from '../types/os';
import { T9_KEYS } from '../utils/t9';

interface HardwareShellProps {
  formFactor: FormFactor;
  activeApp: AppId;
  timeLabel: string;
  themeMode: ThemeMode;
  isDarkActive: boolean;
  wifiConnected: boolean;
  bluetoothEnabled: boolean;
  bluetoothConnected: boolean;
  highContrast: boolean;
  isAgentListening: boolean;
  isAgentRunning: boolean;
  activeStepBanner: string | null;
  shadeOpen: boolean;
  onToggleShade: () => void;
  onOpenAgentText: () => void;
  onKeyPress: (key: HardwareKey) => void;
  children: ReactNode;
}

export function HardwareShell({
  formFactor,
  activeApp,
  timeLabel,
  themeMode,
  isDarkActive,
  wifiConnected,
  bluetoothEnabled,
  bluetoothConnected,
  highContrast,
  isAgentListening,
  isAgentRunning,
  activeStepBanner,
  shadeOpen,
  onToggleShade,
  onOpenAgentText,
  onKeyPress,
  children,
}: HardwareShellProps) {
  const [tilt, setTilt] = useState<string>('');

  const handleDpadPress = (key: HardwareKey, tiltTransform: string) => {
    setTilt(tiltTransform);
    onKeyPress(key);
    window.setTimeout(() => setTilt(''), 140);
  };

  // Interactive OS Status Bar — tap anywhere to pull down the OS Control Shade
  const statusBar = (
    <button
      type="button"
      onClick={onToggleShade}
      aria-label="Toggle quick controls shade"
      title="Pull down OS Quick Controls"
      className="h-7 w-full px-3.5 flex items-center justify-between text-[10.5px] font-mono tabular-nums text-[#3F4B48] dark:text-[#9AA8A4] border-b border-[#E8EEEC] dark:border-[#18201E] hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors shrink-0"
    >
      <span className="flex items-center gap-1.5">
        <Signal className="w-3 h-3" />
        {wifiConnected ? (
          <Wifi className="w-3 h-3 text-[var(--kino-accent)]" />
        ) : (
          <WifiOff className="w-3 h-3 opacity-45" />
        )}
        {bluetoothEnabled && (
          <Bluetooth
            className={`w-3 h-3 ${
              bluetoothConnected ? 'text-[var(--kino-accent)]' : 'opacity-50'
            }`}
          />
        )}
      </span>

      <span className="flex items-center gap-1 font-semibold text-[#141918] dark:text-[#E8EEEC]">
        <span>{timeLabel}</span>
        <ChevronDown
          className={`w-2.5 h-2.5 opacity-45 transition-transform ${
            shadeOpen ? 'rotate-180' : ''
          }`}
        />
      </span>

      <span className="flex items-center gap-1.5">
        {themeMode === 'timer' &&
          (isDarkActive ? (
            <Moon className="w-3 h-3 text-[var(--kino-accent)]" />
          ) : (
            <Sun className="w-3 h-3 text-[var(--kino-accent)]" />
          ))}
        <span>92%</span>
        <Battery className="w-3.5 h-3.5" />
      </span>
    </button>
  );

  // $200 Budget 60Hz AMOLED Touch Smartphone Shell — True OS Chrome (Not an App Tab Bar)
  if (formFactor === 'touch') {
    return (
      <div className="relative mx-auto w-[364px] select-none">
        <div className="rounded-[46px] bg-[#141817] p-3 shadow-[0_32px_72px_-20px_rgba(8,14,13,0.58)] ring-1 ring-white/12">
          {/* Edge-to-Edge 60Hz AMOLED Display (True OLED Obsidian Dark) */}
          <div className="rounded-[36px] bg-[#040605] p-[3px] ring-1 ring-white/8">
            <div
              className={`relative h-[660px] w-full rounded-[33px] overflow-hidden bg-[#F9FBFA] dark:bg-[#060908] text-[#141918] dark:text-[#ECF1EF] flex flex-col ${
                highContrast
                  ? 'kino-high-contrast ring-2 ring-inset ring-[#141918] dark:ring-[#E8EEEC]'
                  : ''
              }`}
            >
              {/* Minimal Pinhole Camera Bezel */}
              <div className="pt-2 pb-0.5 flex items-center justify-center shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#151A19] dark:bg-[#1A211F] ring-1 ring-black/25" />
              </div>

              {statusBar}

              {activeStepBanner && (
                <div className="px-4 py-1.5 bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[11px] font-medium truncate shrink-0">
                  {activeStepBanner}
                </div>
              )}

              {/* Living Headless OS Viewport */}
              <div className="relative flex-1 min-h-0 overflow-hidden">
                {children}
              </div>

              {/* Persistent System-Level OS Intent Dock (<= 13% screen height w/ status bar) */}
              <div className="px-3 pt-1.5 pb-2.5 border-t border-[#E4EAE7] dark:border-[#161D1B] bg-[#F9FBFA]/95 dark:bg-[#080C0B]/95 backdrop-blur-md shrink-0">
                <div className="flex items-center gap-2">
                  {/* Left: Contextual OS Back / Home */}
                  <button
                    type="button"
                    onClick={() =>
                      onKeyPress(activeApp === 'home' ? 'HOME' : 'BACK')
                    }
                    aria-label={activeApp === 'home' ? 'Home' : 'Back'}
                    className="min-w-[44px] min-h-[44px] rounded-2xl bg-[#EDF1EF] dark:bg-[#131918] hover:bg-[#E1E8E5] dark:hover:bg-[#1B2321] text-[#242D2B] dark:text-[#D5DFDC] flex items-center justify-center shrink-0 transition-colors"
                  >
                    {activeApp === 'home' ? (
                      <Home className="w-4 h-4 text-[var(--kino-accent)]" />
                    ) : (
                      <ArrowLeft className="w-4 h-4" />
                    )}
                  </button>

                  {/* Center: Persistent OS-Wide Intent Bar (Type OR Speak directly) */}
                  <div className="flex-1 min-w-0 h-[44px] rounded-2xl bg-[#EDF1EF] dark:bg-[#131918] border border-[#DCE3E0] dark:border-[#202927] pl-3.5 pr-1 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={onOpenAgentText}
                      className="flex-1 min-w-0 text-left text-[12px] text-[#4E5A57] dark:text-[#9AA8A4] truncate hover:text-[#141918] dark:hover:text-[#E8EEEC]"
                    >
                      {isAgentListening
                        ? 'Listening to intent...'
                        : isAgentRunning
                          ? 'Executing workflow...'
                          : 'Ask Kino OS...'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onKeyPress('AGENT')}
                      aria-label={
                        isAgentListening ? 'Stop voice agent' : 'Speak to OS'
                      }
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isAgentListening
                          ? 'bg-[#B3261E] text-white'
                          : isAgentRunning
                            ? 'bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)]'
                            : 'bg-[var(--kino-accent)] hover:bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)]'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Right: Quick Controls Shade / Home Shortcut */}
                  <button
                    type="button"
                    onClick={
                      activeApp === 'home'
                        ? onToggleShade
                        : () => onKeyPress('HOME')
                    }
                    aria-label={
                      activeApp === 'home' ? 'Quick controls' : 'OS Home'
                    }
                    className={`min-w-[44px] min-h-[44px] rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      shadeOpen && activeApp === 'home'
                        ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                        : 'bg-[#EDF1EF] dark:bg-[#131918] hover:bg-[#E1E8E5] dark:hover:bg-[#1B2321] text-[#242D2B] dark:text-[#D5DFDC]'
                    }`}
                  >
                    {activeApp === 'home' ? (
                      <SlidersHorizontal className="w-4 h-4" />
                    ) : (
                      <Home className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Subtle System Gesture Bar */}
                <div className="mt-2 flex justify-center">
                  <span className="w-24 h-1 rounded-full bg-[#C8D1CD] dark:bg-[#232D2B]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Feature Phone Matte Shell with Xbox-Style Faceted D-Pad + [Home · Agent · Back] + T9
  return (
    <div className="relative mx-auto w-[348px] select-none">
      {/* Matte Anodized Feature Phone Chassis */}
      <div className="rounded-[42px] bg-[#1B201F] dark:bg-[#151A19] p-4 shadow-[0_28px_64px_-18px_rgba(10,16,15,0.48)] ring-1 ring-white/10">
        {/* Top Earpiece Slit */}
        <div className="flex items-center justify-center gap-3 pb-3 pt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E3634]" />
          <span className="w-12 h-1 rounded-full bg-[#0C0F0E] ring-1 ring-white/5" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#2E3634]" />
        </div>

        {/* Recessed 2.8" Display Frame */}
        <div className="rounded-[22px] bg-[#090C0B] p-[5px] ring-1 ring-white/10">
          <div
            className={`relative h-[406px] w-full rounded-[17px] overflow-hidden bg-[#FAFBFB] dark:bg-[#0A0E0D] text-[#141918] dark:text-[#E8EEEC] flex flex-col ${
              highContrast
                ? 'kino-high-contrast ring-2 ring-inset ring-[#141918] dark:ring-[#E8EEEC]'
                : ''
            }`}
          >
            {statusBar}

            {/* Active Multi-App Workflow Banner */}
            {activeStepBanner && (
              <div className="px-3 py-1.5 bg-[var(--kino-accent)] text-[var(--kino-on-accent)] text-[10.5px] font-medium truncate shrink-0">
                {activeStepBanner}
              </div>
            )}

            {/* Main Compact OS Viewport */}
            <div className="relative flex-1 min-h-0 overflow-hidden">
              {children}
            </div>
          </div>
        </div>

        {/* Physical Control Deck: Xbox-Style Faceted D-Pad ABOVE [Home · Agent · Back] */}
        <div className="mt-4 space-y-3.5">
          {/* Row 1: Sculpted Xbox Series-Style Hybrid Faceted Dish D-Pad */}
          <div className="flex items-center justify-center">
            <div className="relative w-[118px] h-[118px] rounded-full bg-[#111514] p-1.5 shadow-[inset_0_4px_10px_rgba(0,0,0,0.75)] ring-1 ring-white/8 flex items-center justify-center">
              <div
                style={{
                  transform:
                    tilt || 'perspective(260px) rotateX(0deg) rotateY(0deg)',
                  transition: 'transform 110ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="relative w-full h-full rounded-full bg-gradient-to-b from-[#303836] via-[#222827] to-[#191E1D] shadow-[0_6px_14px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.16)] overflow-hidden"
              >
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="1"
                  />
                  <path
                    d="M19 19 L39 39 M81 19 L61 39 M19 81 L39 61 M81 81 L61 61"
                    stroke="rgba(0,0,0,0.42)"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M41 8 L59 8 L61 39 L92 41 L92 59 L61 61 L59 92 L41 92 L39 61 L8 59 L8 41 L39 39 Z"
                    fill="rgba(255,255,255,0.055)"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="0.9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M50 15 L46 21 L54 21 Z"
                    fill="rgba(232,238,236,0.55)"
                  />
                  <path
                    d="M50 85 L46 79 L54 79 Z"
                    fill="rgba(232,238,236,0.55)"
                  />
                  <path
                    d="M15 50 L21 46 L21 54 Z"
                    fill="rgba(232,238,236,0.55)"
                  />
                  <path
                    d="M85 50 L79 46 L79 54 Z"
                    fill="rgba(232,238,236,0.55)"
                  />
                </svg>

                <button
                  type="button"
                  onClick={() =>
                    handleDpadPress('UP', 'perspective(260px) rotateX(13deg)')
                  }
                  aria-label="Up"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-11 h-9 rounded-t-full hover:bg-white/6 focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleDpadPress('DOWN', 'perspective(260px) rotateX(-13deg)')
                  }
                  aria-label="Down"
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-11 h-9 rounded-b-full hover:bg-white/6 focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleDpadPress('LEFT', 'perspective(260px) rotateY(-13deg)')
                  }
                  aria-label="Left"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-9 h-11 rounded-l-full hover:bg-white/6 focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleDpadPress(
                      'RIGHT',
                      'perspective(260px) rotateY(13deg)',
                    )
                  }
                  aria-label="Right"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-9 h-11 rounded-r-full hover:bg-white/6 focus-visible:outline-none"
                />

                <button
                  type="button"
                  onClick={() => handleDpadPress('OK', 'scale(0.96)')}
                  aria-label="Select"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gradient-to-b from-[#1A1F1E] to-[#2B3331] ring-1 ring-white/14 shadow-inner hover:ring-white/25 flex items-center justify-center focus-visible:outline-none"
                >
                  <span className="w-2 h-2 rounded-full bg-[var(--kino-accent)] opacity-85" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: [ Home ]  [ Agent ]  [ Back ] — Clean, Icon-First */}
          <div className="grid grid-cols-3 gap-3 items-center px-1">
            <button
              type="button"
              onClick={() => onKeyPress('HOME')}
              aria-label="Home"
              title="Home"
              className="tactile-key h-11 rounded-2xl bg-[#262C2B] hover:bg-[#313937] text-[#CBD6D3] ring-1 ring-white/8 flex items-center justify-center"
            >
              <Home className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onKeyPress('AGENT')}
              aria-label={isAgentListening ? 'Stop voice agent' : 'Voice agent'}
              title="Agent (Shortcut: /)"
              className={`tactile-key h-12 rounded-full flex items-center justify-center ring-1 shadow-md transition-colors ${
                isAgentListening
                  ? 'bg-[#B3261E] text-white ring-[#F2B8B5]/50'
                  : isAgentRunning
                    ? 'bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)] ring-white/25'
                    : 'bg-[var(--kino-accent)] hover:bg-[var(--kino-accent-hover)] text-[var(--kino-on-accent)] ring-white/20'
              }`}
            >
              <Mic className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onKeyPress('BACK')}
              aria-label="Back"
              title="Back (Shortcut: Esc)"
              className="tactile-key h-11 rounded-2xl bg-[#262C2B] hover:bg-[#313937] text-[#CBD6D3] ring-1 ring-white/8 flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Row 3: Minimal T9 Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            {T9_KEYS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onKeyPress(item.key as HardwareKey)}
                className="tactile-key h-9 rounded-xl bg-[#242A29] hover:bg-[#2F3735] ring-1 ring-white/7 px-2.5 flex items-baseline justify-between"
              >
                <span className="font-mono text-[13.5px] font-semibold text-[#E8EEEC]">
                  {item.key}
                </span>
                <span className="text-[8.5px] font-medium tracking-wider text-[#7D8C88]">
                  {item.letters}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
