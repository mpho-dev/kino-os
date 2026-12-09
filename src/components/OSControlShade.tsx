import {
  Bluetooth,
  Contrast,
  Moon,
  Palette,
  Pause,
  Play,
  SlidersHorizontal,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import {
  SIMULATED_BLUETOOTH_DEVICES,
  SIMULATED_WIFI_NETWORKS,
} from '../data/initialState';
import { FormFactor, OSSettings } from '../types/os';

interface OSControlShadeProps {
  open: boolean;
  formFactor: FormFactor;
  settings: OSSettings;
  isDarkActive: boolean;
  nowPlayingTitle: string | null;
  isPlayingMusic: boolean;
  onClose: () => void;
  onUpdateSettings: (partial: Partial<OSSettings>) => void;
  onToggleMusic: () => void;
  onOpenSettings: () => void;
}

export function OSControlShade({
  open,
  formFactor,
  settings,
  isDarkActive,
  nowPlayingTitle,
  isPlayingMusic,
  onClose,
  onUpdateSettings,
  onToggleMusic,
  onOpenSettings,
}: OSControlShadeProps) {
  if (!open) return null;

  const isTouch = formFactor === 'touch';
  const wifiName = settings.wifiEnabled
    ? SIMULATED_WIFI_NETWORKS.find((n) => n.id === settings.connectedWifiId)
        ?.ssid || 'On'
    : 'Off';
  const btName = settings.bluetoothEnabled
    ? SIMULATED_BLUETOOTH_DEVICES.find(
        (d) => d.id === settings.connectedBluetoothId,
      )?.name || 'On'
    : 'Off';

  const cycleThemeMode = () => {
    const order: OSSettings['themeMode'][] = ['light', 'dark', 'timer'];
    const next = order[(order.indexOf(settings.themeMode) + 1) % order.length];
    onUpdateSettings({ themeMode: next });
  };

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full bg-[#F7F9F8] dark:bg-[#0E1312] border-b border-[#DCE3E0] dark:border-[#222B29] shadow-xl ${
          isTouch ? 'rounded-b-[26px] p-4 space-y-3' : 'rounded-b-2xl p-3 space-y-2.5'
        }`}
      >
        {/* Shade Header */}
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
            Quick controls
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSettings();
              }}
              aria-label="Open full settings"
              className="p-1.5 rounded-lg text-[#4E5A57] dark:text-[#9AA8A4] hover:text-[var(--kino-accent)]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick controls"
              className="p-1.5 rounded-lg text-[#4E5A57] dark:text-[#9AA8A4] hover:text-[#141918] dark:hover:text-[#E8EEEC]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2x2 Live OS Tiles */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                wifiEnabled: !settings.wifiEnabled,
                connectedWifiId: !settings.wifiEnabled
                  ? settings.connectedWifiId || SIMULATED_WIFI_NETWORKS[0].id
                  : null,
              })
            }
            className={`text-left rounded-2xl transition-colors flex items-center gap-2.5 ${
              isTouch ? 'px-3 py-2.5 min-h-[48px]' : 'px-2.5 py-2'
            } ${
              settings.wifiEnabled
                ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                : 'bg-[#E8EEEC] dark:bg-[#19211F] text-[#3F4B48] dark:text-[#9AA8A4]'
            }`}
          >
            <Wifi className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold leading-tight">
                Wi-Fi
              </div>
              <div className="text-[10px] opacity-85 truncate">{wifiName}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                bluetoothEnabled: !settings.bluetoothEnabled,
                connectedBluetoothId: !settings.bluetoothEnabled
                  ? settings.connectedBluetoothId ||
                    SIMULATED_BLUETOOTH_DEVICES[0].id
                  : null,
              })
            }
            className={`text-left rounded-2xl transition-colors flex items-center gap-2.5 ${
              isTouch ? 'px-3 py-2.5 min-h-[48px]' : 'px-2.5 py-2'
            } ${
              settings.bluetoothEnabled
                ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                : 'bg-[#E8EEEC] dark:bg-[#19211F] text-[#3F4B48] dark:text-[#9AA8A4]'
            }`}
          >
            <Bluetooth className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold leading-tight">
                Bluetooth
              </div>
              <div className="text-[10px] opacity-85 truncate">{btName}</div>
            </div>
          </button>

          <button
            type="button"
            onClick={cycleThemeMode}
            className={`text-left rounded-2xl transition-colors flex items-center gap-2.5 ${
              isTouch ? 'px-3 py-2.5 min-h-[48px]' : 'px-2.5 py-2'
            } ${
              isDarkActive
                ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)]'
                : 'bg-[#E8EEEC] dark:bg-[#19211F] text-[#141918] dark:text-[#E8EEEC]'
            }`}
          >
            {isDarkActive ? (
              <Moon className="w-4 h-4 shrink-0" />
            ) : (
              <Sun className="w-4 h-4 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold leading-tight">
                Display
              </div>
              <div className="text-[10px] opacity-85 capitalize truncate">
                {settings.themeMode === 'timer'
                  ? `Timer · ${settings.darkStartTime}`
                  : settings.themeMode}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ highContrast: !settings.highContrast })
            }
            className={`text-left rounded-2xl transition-colors flex items-center gap-2.5 ${
              isTouch ? 'px-3 py-2.5 min-h-[48px]' : 'px-2.5 py-2'
            } ${
              settings.highContrast
                ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                : 'bg-[#E8EEEC] dark:bg-[#19211F] text-[#3F4B48] dark:text-[#9AA8A4]'
            }`}
          >
            <Contrast className="w-4 h-4 shrink-0" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-semibold leading-tight">
                Contrast
              </div>
              <div className="text-[10px] opacity-85 truncate">
                {settings.highContrast ? 'High contrast' : 'Standard'}
              </div>
            </div>
          </button>
        </div>

        {/* Service Tokens Quick Row */}
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ useServiceTokens: !settings.useServiceTokens })
          }
          className="w-full px-3 py-2 rounded-xl bg-[#EDF1EF] dark:bg-[#171E1C] flex items-center justify-between gap-2 text-left"
        >
          <span className="flex items-center gap-2 text-[11.5px] font-medium text-[#141918] dark:text-[#E8EEEC]">
            <Palette className="w-3.5 h-3.5 text-[var(--kino-accent)]" />
            <span>Service theme.json accents</span>
          </span>
          <span className="text-[10.5px] font-semibold text-[var(--kino-accent)]">
            {settings.useServiceTokens ? 'Active' : 'Off'}
          </span>
        </button>

        {/* Inline Mini Audio Transport when Music is Active */}
        {nowPlayingTitle && (
          <div className="px-3 py-2 rounded-xl bg-[var(--kino-container)] text-[var(--kino-on-container)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] opacity-80">Now playing</div>
              <div className="text-[11.5px] font-semibold truncate">
                {nowPlayingTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isPlayingMusic ? 'Pause audio' : 'Resume audio'}
              className="w-8 h-8 rounded-full bg-[var(--kino-accent)] text-[var(--kino-on-accent)] flex items-center justify-center shrink-0"
            >
              {isPlayingMusic ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              )}
            </button>
          </div>
        )}

        {/* Drag-up Handle */}
        <div className="flex justify-center pt-0.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close control shade"
            className="w-10 h-1 rounded-full bg-[#C4CECA] dark:bg-[#2F3A37]"
          />
        </div>
      </div>
    </div>
  );
}
