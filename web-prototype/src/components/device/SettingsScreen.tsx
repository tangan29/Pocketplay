import { useState } from 'react';
import {
  BatteryCharging,
  Bluetooth,
  ChevronRight,
  HardDrive,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
  Wifi,
} from 'lucide-react';
import { EQ_PRESETS } from '@/data/demoLibrary';
import { usePlayer } from '@/context/PlayerContext';
import type { EqBands, EqPresetName } from '@/types/player';

type SettingsSection = 'menu' | 'eq' | 'about';

export function SettingsScreen() {
  const {
    deviceTheme,
    setDeviceTheme,
    brightness,
    setBrightness,
    screenTimeoutSec,
    setScreenTimeoutSec,
    eqPreset,
    eqBands,
    selectEqPreset,
    setEqBand,
    lowPowerMode,
    setLowPowerMode,
    batteryPct,
    isCharging,
    firmwareVersion,
    factoryReset,
    navigate,
  } = usePlayer();

  const [section, setSection] = useState<SettingsSection>('menu');
  const [confirmReset, setConfirmReset] = useState(false);

  const isDark = deviceTheme === 'dark';
  const surface = isDark ? 'bg-[#201D19] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]';

  if (section === 'eq') {
    const bandList: { key: keyof EqBands; label: string }[] = [
      { key: 'hz60', label: '60Hz' },
      { key: 'hz230', label: '230Hz' },
      { key: 'hz910', label: '910Hz' },
      { key: 'khz3_6', label: '3.6k' },
      { key: 'khz14', label: '14k' },
    ];
    return (
      <div className="h-full w-full p-2.5 flex flex-col justify-between gap-2 select-none">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSection('menu')}
            className="text-[11px] font-medium text-[#D96B27]"
          >
            ← Equalizer
          </button>
          <span className="text-[10px] font-mono opacity-65">Active: {eqPreset}</span>
        </div>

        {/* Preset Pills */}
        <div className="flex items-center gap-1 overflow-x-auto device-scroll pb-0.5">
          {(Object.keys(EQ_PRESETS) as Exclude<EqPresetName, 'Custom'>[]).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => selectEqPreset(name)}
              data-testid={`eq-preset-${name}`}
              className={`px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap border ${
                eqPreset === name
                  ? 'bg-[#D96B27] text-white border-[#D96B27]'
                  : isDark
                  ? 'border-[#312C26] bg-[#201D19]'
                  : 'border-[#CFC5B4] bg-[#E9E2D4]'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {/* 5-Band Sliders */}
        <div className={`flex-1 rounded-md border p-2.5 grid grid-cols-5 gap-2 items-center ${surface}`}>
          {bandList.map((b) => (
            <div key={b.key} className="flex flex-col items-center justify-between h-full py-1">
              <span className="text-[9px] font-mono tabular-nums text-[#D96B27]">
                {eqBands[b.key] > 0 ? `+${eqBands[b.key]}` : eqBands[b.key]}dB
              </span>
              <input
                type="range"
                min={-6}
                max={6}
                step={0.5}
                value={eqBands[b.key]}
                onChange={(e) => setEqBand(b.key, Number(e.target.value))}
                data-testid={`eq-band-${b.key}`}
                className="w-20 -rotate-90 accent-[#D96B27] cursor-pointer my-4"
              />
              <span className="text-[9px] font-mono opacity-70">{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full p-2.5 overflow-y-auto device-scroll space-y-2 select-none relative">
      {/* Theme & Brightness */}
      <div className={`rounded-md border p-2 space-y-2 ${surface}`}>
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold">Appearance & Display</span>
          <button
            type="button"
            onClick={() => setDeviceTheme(isDark ? 'light' : 'dark')}
            data-testid="settings-btn-theme"
            className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#D96B27] text-white flex items-center gap-1"
          >
            {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
            <span>{isDark ? 'Dark' : 'Warm Paper'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono opacity-70 w-16">Bright</span>
          <input
            type="range"
            min={35}
            max={100}
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            data-testid="settings-brightness"
            className="flex-1 h-1.5 accent-[#D96B27] cursor-pointer"
          />
          <span className="text-[10px] font-mono tabular-nums w-8 text-right">{brightness}%</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono opacity-70">Screen Timeout</span>
          <div className="flex items-center gap-1">
            {[
              { sec: 15, label: '15s' },
              { sec: 30, label: '30s' },
              { sec: 60, label: '60s' },
              { sec: 0, label: 'Always' },
            ].map((opt) => (
              <button
                key={opt.sec}
                type="button"
                onClick={() => setScreenTimeoutSec(opt.sec)}
                data-testid={`settings-timeout-${opt.sec}`}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${
                  screenTimeoutSec === opt.sec
                    ? 'bg-[#D96B27] text-white border-[#D96B27]'
                    : 'border-current/20 opacity-75'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audio EQ + Low Power */}
      <div className={`rounded-md border divide-y ${surface} ${isDark ? 'divide-[#312C26]' : 'divide-[#CFC5B4]'}`}>
        <button
          type="button"
          onClick={() => setSection('eq')}
          data-testid="settings-btn-eq"
          className="w-full px-2.5 py-2 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-[#D96B27]" />
            <span className="text-[11px] font-medium">Audio Equalizer</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-mono opacity-65">
            <span>{eqPreset}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <div className="px-2.5 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BatteryCharging className="w-3.5 h-3.5 text-[#D96B27]" />
            <div>
              <div className="text-[11px] font-medium">Low-Power Playback Mode</div>
              <div className="text-[9px] font-mono opacity-60">
                Battery: {batteryPct}% {isCharging ? '(Charging)' : '· 1800 mAh LiPo'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLowPowerMode(!lowPowerMode)}
            data-testid="settings-btn-lowpower"
            className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
              lowPowerMode ? 'bg-[#D96B27] text-white' : 'bg-black/15 dark:bg-white/15'
            }`}
          >
            {lowPowerMode ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Quick Connectivity & Storage Links */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => navigate('bluetooth')}
          className={`rounded border p-1.5 flex items-center justify-center gap-1 text-[10px] font-medium ${surface}`}
        >
          <Bluetooth className="w-3 h-3 text-[#3B82F6]" /> BT
        </button>
        <button
          type="button"
          onClick={() => navigate('wifi')}
          className={`rounded border p-1.5 flex items-center justify-center gap-1 text-[10px] font-medium ${surface}`}
        >
          <Wifi className="w-3 h-3 text-[#D96B27]" /> Wi-Fi
        </button>
        <button
          type="button"
          onClick={() => navigate('storage')}
          className={`rounded border p-1.5 flex items-center justify-center gap-1 text-[10px] font-medium ${surface}`}
        >
          <HardDrive className="w-3 h-3 text-[#D96B27]" /> Storage
        </button>
      </div>

      {/* Firmware & Reset */}
      <div className={`rounded-md border px-2.5 py-2 flex items-center justify-between ${surface}`}>
        <div>
          <div className="text-[11px] font-semibold">RondoOS {firmwareVersion}</div>
          <div className="text-[9px] font-mono opacity-60">ESP32-S31 Target · LVGL 9.2</div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          data-testid="settings-btn-reset"
          className="px-2 py-1 rounded border border-red-500/40 text-red-500 text-[10px] font-medium flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Factory Reset
        </button>
      </div>

      {confirmReset && (
        <div className="absolute inset-0 bg-black/55 flex items-center justify-center p-4 z-30">
          <div
            className={`w-full max-w-[290px] rounded-md border p-3 space-y-2.5 ${
              isDark ? 'bg-[#211E1A] border-[#3A342D] text-[#F4EFE6]' : 'bg-[#F3EEE4] border-[#CFC5B4] text-[#1C1917]'
            }`}
          >
            <div className="text-[12px] font-semibold">Restore Factory Settings?</div>
            <p className="text-[10px] opacity-75">
              Resets EQ, FM presets, playlists, theme, and Wi-Fi preferences to shipping defaults.
            </p>
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded text-[10px] border border-current/20"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="settings-confirm-reset"
                onClick={() => {
                  setConfirmReset(false);
                  factoryReset();
                }}
                className="px-2.5 py-1 rounded text-[10px] bg-red-600 text-white font-medium"
              >
                Reset Device
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
