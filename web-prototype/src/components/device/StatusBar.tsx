import { Bluetooth, ChevronLeft, Lock, Usb, Wifi, Zap } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';
import type { DeviceScreen } from '@/types/player';

const SCREEN_LABELS: Record<DeviceScreen, string> = {
  home: 'RONDO M1',
  'now-playing': 'NOW PLAYING',
  library: 'MUSIC LIBRARY',
  radio: 'FM RADIO',
  bluetooth: 'BLUETOOTH',
  wifi: 'WI-FI & OTA',
  storage: 'STORAGE',
  settings: 'SETTINGS',
};

export function StatusBar() {
  const {
    screen,
    goBack,
    deviceTheme,
    btEnabled,
    connectedBtDevice,
    wifiEnabled,
    connectedSsid,
    sdInserted,
    usbCMode,
    batteryPct,
    isCharging,
    holdLocked,
    activeSource,
    isPlaying,
    fmPlaying,
  } = usePlayer();

  const isDark = deviceTheme === 'dark';

  return (
    <div
      className={`h-[26px] px-2.5 flex items-center justify-between gap-2 text-[11px] font-mono select-none border-b shrink-0 ${
        isDark
          ? 'bg-[#1A1816] border-[#2E2A26] text-[#D8D1C7]'
          : 'bg-[#E9E2D4] border-[#D4CBBA] text-[#292522]'
      }`}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        {screen !== 'home' ? (
          <button
            type="button"
            onClick={goBack}
            data-testid="device-btn-back"
            className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide transition-colors ${
              isDark ? 'hover:bg-white/10 text-[#F4EFE6]' : 'hover:bg-black/10 text-[#1C1917]'
            }`}
          >
            <ChevronLeft className="w-3 h-3" />
            <span>{SCREEN_LABELS[screen]}</span>
          </button>
        ) : (
          <span className="font-semibold tracking-[0.08em] text-[10px] opacity-90">RONDO M1</span>
        )}
        {holdLocked && (
          <span className="inline-flex items-center gap-0.5 px-1 rounded bg-[#D96B27]/20 text-[#D96B27] text-[9px]">
            <Lock className="w-2.5 h-2.5" /> HOLD
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {(isPlaying || fmPlaying) && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-[#D96B27]/15 text-[#D96B27] text-[9px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D96B27] animate-pulse" />
            {activeSource === 'fm' ? 'FM' : 'PLAY'}
          </span>
        )}

        {usbCMode !== 'none' && (
          <span title={`USB-C: ${usbCMode}`} className="inline-flex items-center">
            <Usb
              className={`w-3 h-3 ${usbCMode === 'usb-dac' || usbCMode === 'passthrough' ? 'text-[#D96B27]' : 'opacity-80'}`}
            />
          </span>
        )}

        <span
          className={`inline-flex items-center ${sdInserted ? 'opacity-85' : 'opacity-30 text-red-500'}`}
          title={sdInserted ? 'microSD mounted' : 'No SD card'}
        >
          <span className="text-[9px] font-bold border border-current rounded-[2px] px-0.5 leading-[11px]">SD</span>
        </span>

        {btEnabled && (
          <Bluetooth
            className={`w-3 h-3 ${connectedBtDevice ? 'text-[#3B82F6]' : 'opacity-45'}`}
          />
        )}

        {wifiEnabled && (
          <Wifi className={`w-3 h-3 ${connectedSsid ? 'opacity-90' : 'opacity-35'}`} />
        )}

        <div className="flex items-center gap-1 tabular-nums">
          {isCharging && <Zap className="w-2.5 h-2.5 text-[#D96B27] fill-[#D96B27]" />}
          <span className="text-[10px] font-medium">{batteryPct}%</span>
        </div>

        <span className="text-[10px] opacity-75 tabular-nums">10:42</span>
      </div>
    </div>
  );
}
