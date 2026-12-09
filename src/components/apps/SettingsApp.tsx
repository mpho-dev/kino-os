import { useState } from 'react';
import { Bluetooth, Check, Lock, Wifi } from 'lucide-react';
import {
  SIMULATED_BLUETOOTH_DEVICES,
  SIMULATED_WIFI_NETWORKS,
} from '../../data/initialState';
import {
  InputMode,
  OSSettings,
  SurfaceStyle,
  TextSize,
  ThemeMode,
} from '../../types/os';
import { THEME_PALETTES } from '../../utils/themes';

export type SettingsTab = 'theme' | 'connect' | 'access';

interface SettingsAppProps {
  settings: OSSettings;
  activeTab: SettingsTab;
  isDarkActive: boolean;
  currentTimeLabel: string;
  onTabChange: (tab: SettingsTab) => void;
  onUpdateSettings: (partial: Partial<OSSettings>) => void;
}

function M3Switch({
  checked,
  label,
  sublabel,
  onToggle,
}: {
  checked: boolean;
  label: string;
  sublabel?: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-2 text-left py-1"
    >
      <div className="min-w-0">
        <div className="text-[12px] font-medium text-[#141918] dark:text-[#E8EEEC] truncate">
          {label}
        </div>
        {sublabel && (
          <div className="text-[10px] text-[#5B6864] dark:text-[#8E9C98] truncate">
            {sublabel}
          </div>
        )}
      </div>
      <span
        className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
          checked
            ? 'bg-[var(--kino-accent)] justify-end'
            : 'bg-[#CBD4D0] dark:bg-[#2F3A37] justify-start'
        }`}
      >
        <span
          className={`w-4 h-4 rounded-full ${
            checked
              ? 'bg-[var(--kino-on-accent)]'
              : 'bg-white dark:bg-[#9AA8A4]'
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsApp({
  settings,
  activeTab,
  isDarkActive,
  currentTimeLabel,
  onTabChange,
  onUpdateSettings,
}: SettingsAppProps) {
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: 'theme', label: 'Theme' },
    { id: 'connect', label: 'Connect' },
    { id: 'access', label: 'Access' },
  ];

  const themeModes: { value: ThemeMode; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'timer', label: 'Timer' },
  ];

  const surfaceStyles: { value: SurfaceStyle; label: string }[] = [
    { value: 'tonal', label: 'Tonal' },
    { value: 'outlined', label: 'Outlined' },
  ];

  const textSizes: { value: TextSize; label: string }[] = [
    { value: 'standard', label: 'Std' },
    { value: 'large', label: 'Large' },
    { value: 'xlarge', label: 'XL' },
  ];

  const inputModes: { value: InputMode; label: string }[] = [
    { value: 'voice', label: 'Voice' },
    { value: 'keyboard', label: 'Keys' },
    { value: 't9', label: 'T9' },
  ];

  const handleSelectWifi = (networkId: string) => {
    if (settings.connectedWifiId === networkId) {
      onUpdateSettings({ connectedWifiId: null });
      return;
    }
    setConnectingId(networkId);
    window.setTimeout(() => {
      onUpdateSettings({ wifiEnabled: true, connectedWifiId: networkId });
      setConnectingId(null);
    }, 350);
  };

  const handleSelectBt = (deviceId: string) => {
    if (settings.connectedBluetoothId === deviceId) {
      onUpdateSettings({ connectedBluetoothId: null });
      return;
    }
    setConnectingId(deviceId);
    window.setTimeout(() => {
      onUpdateSettings({
        bluetoothEnabled: true,
        connectedBluetoothId: deviceId,
      });
      setConnectingId(null);
    }, 350);
  };

  return (
    <div className="flex flex-col h-full px-3 pt-2.5 pb-1">
      <div className="flex items-baseline justify-between px-0.5 pb-1.5">
        <h2 className="text-[14px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
          Settings
        </h2>
        <span className="text-[10px] font-mono tabular-nums text-[#5B6864] dark:text-[#8E9C98]">
          {isDarkActive ? 'Dark' : 'Light'}
        </span>
      </div>

      {/* Compact 3-Tab Switcher (D-pad Left/Right or Tap) */}
      <div className="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422] mb-2 shrink-0">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`py-1 rounded-[10px] text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                  : 'text-[#3F4B48] dark:text-[#9AA8A4]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto kino-scroll pr-0.5 pb-2">
        {activeTab === 'theme' && (
          <div className="space-y-3.5 pt-1">
            {/* Dark Mode & Timer */}
            <section className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[11.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                  Dark mode
                </span>
                <span className="text-[10px] font-mono tabular-nums text-[var(--kino-accent)]">
                  {settings.themeMode === 'timer' ? currentTimeLabel : settings.themeMode}
                </span>
              </div>
              <div className="grid grid-cols-3 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422]">
                {themeModes.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ themeMode: opt.value })}
                    className={`py-1 rounded-[10px] text-[11px] font-medium transition-colors ${
                      settings.themeMode === opt.value
                        ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                        : 'text-[#3F4B48] dark:text-[#9AA8A4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {settings.themeMode === 'timer' && (
                <div className="grid grid-cols-2 gap-1.5 p-2 rounded-xl bg-[#EDF1EF] dark:bg-[#1B2220]">
                  <label className="block">
                    <span className="block text-[9.5px] text-[#5B6864] dark:text-[#8E9C98] mb-0.5">
                      Dark starts
                    </span>
                    <input
                      type="time"
                      value={settings.darkStartTime}
                      onChange={(e) =>
                        onUpdateSettings({ darkStartTime: e.target.value })
                      }
                      className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] font-mono tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[9.5px] text-[#5B6864] dark:text-[#8E9C98] mb-0.5">
                      Light starts
                    </span>
                    <input
                      type="time"
                      value={settings.darkEndTime}
                      onChange={(e) =>
                        onUpdateSettings({ darkEndTime: e.target.value })
                      }
                      className="w-full px-1.5 py-1 rounded-lg bg-white dark:bg-[#121716] border border-[#D4DCD8] dark:border-[#2A3532] text-[11px] font-mono tabular-nums"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* True Material You Accent Swatches */}
            <section className="space-y-1.5 pt-2 border-t border-[#E6ECE9] dark:border-[#202927]">
              <div className="flex items-baseline justify-between">
                <span className="text-[11.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                  Accent palette
                </span>
                <span className="text-[10px] capitalize text-[#5B6864] dark:text-[#8E9C98]">
                  {settings.accent}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {THEME_PALETTES.map((p) => {
                  const selected = settings.accent === p.id;
                  const swatch = isDarkActive ? p.swatchDark : p.swatchLight;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onUpdateSettings({ accent: p.id })}
                      aria-label={`${p.label} theme`}
                      title={p.label}
                      style={{ backgroundColor: swatch }}
                      className={`h-8 rounded-xl flex items-center justify-center transition-transform ${
                        selected
                          ? 'ring-2 ring-offset-2 ring-offset-[#FAFBFB] dark:ring-offset-[#121716] ring-[#141918] dark:ring-[#E8EEEC] scale-95'
                          : 'hover:scale-105'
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
            </section>

            {/* Surface Style & Service theme.json Tokens */}
            <section className="space-y-2 pt-2 border-t border-[#E6ECE9] dark:border-[#202927]">
              <span className="text-[11.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                Surface style
              </span>
              <div className="grid grid-cols-2 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422]">
                {surfaceStyles.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ surfaceStyle: opt.value })}
                    className={`py-1 rounded-[10px] text-[11px] font-medium transition-colors ${
                      settings.surfaceStyle === opt.value
                        ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                        : 'text-[#3F4B48] dark:text-[#9AA8A4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <M3Switch
                checked={settings.useServiceTokens}
                label="Service theme.json"
                sublabel="Apply per-network brand accents"
                onToggle={() =>
                  onUpdateSettings({
                    useServiceTokens: !settings.useServiceTokens,
                  })
                }
              />
            </section>
          </div>
        )}

        {activeTab === 'connect' && (
          <div className="space-y-3.5 pt-1">
            {/* Simulated Wi-Fi */}
            <section className="space-y-1.5">
              <M3Switch
                checked={settings.wifiEnabled}
                label="Wi-Fi"
                sublabel={
                  settings.wifiEnabled
                    ? SIMULATED_WIFI_NETWORKS.find(
                        (n) => n.id === settings.connectedWifiId,
                      )?.ssid || 'Not connected'
                    : 'Off'
                }
                onToggle={() =>
                  onUpdateSettings({
                    wifiEnabled: !settings.wifiEnabled,
                    connectedWifiId: !settings.wifiEnabled
                      ? settings.connectedWifiId || SIMULATED_WIFI_NETWORKS[0].id
                      : null,
                  })
                }
              />

              {settings.wifiEnabled && (
                <div className="space-y-1 pt-1">
                  {SIMULATED_WIFI_NETWORKS.map((net) => {
                    const connected = settings.connectedWifiId === net.id;
                    const busy = connectingId === net.id;
                    return (
                      <button
                        key={net.id}
                        type="button"
                        onClick={() => handleSelectWifi(net.id)}
                        className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-left text-[11.5px] transition-colors ${
                          connected
                            ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)] font-medium'
                            : 'bg-[#EDF1EF] dark:bg-[#1B2220] text-[#141918] dark:text-[#E8EEEC]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Wifi className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{net.ssid}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[10px] shrink-0">
                          {net.secured && <Lock className="w-2.5 h-2.5 opacity-70" />}
                          <span>
                            {busy ? '...' : connected ? 'Connected' : 'Join'}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Simulated Bluetooth */}
            <section className="space-y-1.5 pt-2 border-t border-[#E6ECE9] dark:border-[#202927]">
              <M3Switch
                checked={settings.bluetoothEnabled}
                label="Bluetooth"
                sublabel={
                  settings.bluetoothEnabled
                    ? SIMULATED_BLUETOOTH_DEVICES.find(
                        (d) => d.id === settings.connectedBluetoothId,
                      )?.name || 'Ready to pair'
                    : 'Off'
                }
                onToggle={() =>
                  onUpdateSettings({
                    bluetoothEnabled: !settings.bluetoothEnabled,
                    connectedBluetoothId: !settings.bluetoothEnabled
                      ? settings.connectedBluetoothId ||
                        SIMULATED_BLUETOOTH_DEVICES[0].id
                      : null,
                  })
                }
              />

              {settings.bluetoothEnabled && (
                <div className="space-y-1 pt-1">
                  {SIMULATED_BLUETOOTH_DEVICES.map((dev) => {
                    const connected = settings.connectedBluetoothId === dev.id;
                    const busy = connectingId === dev.id;
                    return (
                      <button
                        key={dev.id}
                        type="button"
                        onClick={() => handleSelectBt(dev.id)}
                        className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-left text-[11.5px] transition-colors ${
                          connected
                            ? 'bg-[var(--kino-container)] text-[var(--kino-on-container)] font-medium'
                            : 'bg-[#EDF1EF] dark:bg-[#1B2220] text-[#141918] dark:text-[#E8EEEC]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Bluetooth className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{dev.name}</span>
                        </span>
                        <span className="text-[10px] font-mono tabular-nums shrink-0">
                          {busy
                            ? '...'
                            : connected
                              ? dev.battery
                                ? `${dev.battery}%`
                                : 'Active'
                              : dev.kind}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'access' && (
          <div className="space-y-3 pt-1">
            {/* Text Size */}
            <section className="space-y-1.5">
              <span className="text-[11.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                Text size
              </span>
              <div className="grid grid-cols-3 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422]">
                {textSizes.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ textSize: opt.value })}
                    className={`py-1 rounded-[10px] text-[11px] font-medium transition-colors ${
                      settings.textSize === opt.value
                        ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                        : 'text-[#3F4B48] dark:text-[#9AA8A4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Feature Phone Accessibility Switches */}
            <section className="space-y-1.5 pt-2 border-t border-[#E6ECE9] dark:border-[#202927]">
              <M3Switch
                checked={settings.highContrast}
                label="High contrast"
                sublabel="Crisp borders for sunlight"
                onToggle={() =>
                  onUpdateSettings({ highContrast: !settings.highContrast })
                }
              />
              <M3Switch
                checked={settings.screenReader}
                label="Focus readout"
                sublabel="Speak D-pad menu focus"
                onToggle={() =>
                  onUpdateSettings({ screenReader: !settings.screenReader })
                }
              />
              <M3Switch
                checked={settings.monoAudio}
                label="Mono audio"
                sublabel="Combine audio channels"
                onToggle={() =>
                  onUpdateSettings({ monoAudio: !settings.monoAudio })
                }
              />
              <M3Switch
                checked={settings.reducedMotion}
                label="Reduced motion"
                sublabel="Minimize animations"
                onToggle={() =>
                  onUpdateSettings({ reducedMotion: !settings.reducedMotion })
                }
              />
              <M3Switch
                checked={settings.voiceReadback}
                label="Voice readback"
                sublabel="Speak agent replies aloud"
                onToggle={() =>
                  onUpdateSettings({ voiceReadback: !settings.voiceReadback })
                }
              />
              <M3Switch
                checked={settings.keyClicks}
                label="Keypad audio"
                sublabel="Tactile button click tone"
                onToggle={() =>
                  onUpdateSettings({ keyClicks: !settings.keyClicks })
                }
              />
            </section>

            {/* Input Preference */}
            <section className="space-y-1.5 pt-2 border-t border-[#E6ECE9] dark:border-[#202927]">
              <span className="text-[11.5px] font-semibold text-[#141918] dark:text-[#E8EEEC]">
                Default input
              </span>
              <div className="grid grid-cols-3 p-0.5 rounded-xl bg-[#E6ECE9] dark:bg-[#1C2422]">
                {inputModes.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ inputMode: opt.value })}
                    className={`py-1 rounded-[10px] text-[11px] font-medium transition-colors ${
                      settings.inputMode === opt.value
                        ? 'bg-[var(--kino-accent)] text-[var(--kino-on-accent)]'
                        : 'text-[#3F4B48] dark:text-[#9AA8A4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
