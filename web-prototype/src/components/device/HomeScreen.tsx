import {
  Bluetooth,
  Disc3,
  FolderOpen,
  HardDrive,
  Pause,
  Play,
  Radio,
  Settings,
  Wifi,
} from 'lucide-react';
import { AlbumArt } from '@/components/device/AlbumArt';
import { usePlayer } from '@/context/PlayerContext';
import type { DeviceScreen } from '@/types/player';

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function HomeScreen() {
  const {
    deviceTheme,
    navigate,
    currentTrack,
    isPlaying,
    fmPlaying,
    activeSource,
    fmFreqMhz,
    currentFmStation,
    positionSec,
    togglePlayPause,
    sdInserted,
    connectedBtDevice,
    btEnabled,
    connectedSsid,
    wifiEnabled,
    tracks,
  } = usePlayer();

  const isDark = deviceTheme === 'dark';

  const navItems: {
    id: DeviceScreen;
    label: string;
    sub: string;
    icon: typeof Disc3;
    accent?: boolean;
  }[] = [
    {
      id: 'library',
      label: 'Library',
      sub: sdInserted ? `${tracks.length} tracks` : 'No SD',
      icon: FolderOpen,
    },
    {
      id: 'radio',
      label: 'FM Radio',
      sub: `${fmFreqMhz.toFixed(1)} MHz`,
      icon: Radio,
    },
    {
      id: 'bluetooth',
      label: 'Bluetooth',
      sub: connectedBtDevice ? connectedBtDevice.name.split(' ')[0] : btEnabled ? 'Ready' : 'Off',
      icon: Bluetooth,
    },
    {
      id: 'wifi',
      label: 'Wi-Fi',
      sub: connectedSsid ? 'Online' : wifiEnabled ? 'Idle' : 'Off',
      icon: Wifi,
    },
    {
      id: 'storage',
      label: 'Storage',
      sub: sdInserted ? '32 GB SD' : 'Ejected',
      icon: HardDrive,
    },
    {
      id: 'settings',
      label: 'Settings',
      sub: 'EQ & Display',
      icon: Settings,
    },
  ];

  const surface = isDark
    ? 'bg-[#211E1A] border-[#332E28] text-[#F4EFE6]'
    : 'bg-[#E9E2D4] border-[#CFC5B4] text-[#1C1917]';

  const cardHover = isDark ? 'hover:bg-[#2A2621]' : 'hover:bg-[#E0D7C5]';

  return (
    <div className="h-full w-full p-2.5 flex flex-col gap-2 select-none">
      {/* Now Playing Banner Card */}
      <div
        className={`rounded-md border p-2 flex items-center justify-between gap-2.5 transition-colors ${surface}`}
      >
        <button
          type="button"
          onClick={() => navigate(activeSource === 'fm' ? 'radio' : 'now-playing')}
          data-testid="home-now-playing-card"
          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
        >
          {activeSource === 'fm' ? (
            <div className="w-12 h-12 rounded-md bg-[#D96B27]/15 border border-[#D96B27]/35 flex flex-col items-center justify-center shrink-0">
              <Radio className="w-5 h-5 text-[#D96B27]" />
              <span className="text-[9px] font-mono font-bold text-[#D96B27] mt-0.5">FM</span>
            </div>
          ) : (
            <AlbumArt
              variant={currentTrack.artVariant}
              accentHex={currentTrack.accentHex}
              bgHex={currentTrack.bgHex}
              size={48}
              spinning={isPlaying}
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono uppercase tracking-[0.08em] text-[#D96B27] font-semibold">
                {activeSource === 'fm'
                  ? fmPlaying
                    ? 'FM Live'
                    : 'FM Standby'
                  : isPlaying
                  ? 'Now Playing'
                  : 'Paused'}
              </span>
              {activeSource === 'music' && (
                <span className="text-[9px] font-mono opacity-60 tabular-nums">
                  {formatClock(positionSec)} / {formatClock(currentTrack.durationSec)}
                </span>
              )}
            </div>

            <div className="text-[13px] font-semibold truncate leading-tight mt-0.5">
              {activeSource === 'fm'
                ? `${fmFreqMhz.toFixed(1)} MHz${currentFmStation ? ` · ${currentFmStation.name}` : ''}`
                : currentTrack.title}
            </div>
            <div className="text-[11px] opacity-70 truncate">
              {activeSource === 'fm'
                ? currentFmStation?.genre ?? 'Manual Frequency'
                : `${currentTrack.artist} — ${currentTrack.album}`}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={togglePlayPause}
            data-testid="home-btn-playpause"
            aria-label={isPlaying || fmPlaying ? 'Pause' : 'Play'}
            className="w-9 h-9 rounded-full bg-[#D96B27] text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform"
          >
            {(activeSource === 'fm' ? fmPlaying : isPlaying) ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('now-playing')}
            data-testid="home-btn-deck"
            title="Open Now Playing"
            className={`w-8 h-9 rounded-md border flex items-center justify-center transition-colors ${
              isDark ? 'border-[#3B352E] hover:bg-white/5' : 'border-[#C7BCAA] hover:bg-black/5'
            }`}
          >
            <Disc3 className="w-4 h-4 opacity-80" />
          </button>
        </div>
      </div>

      {/* 6-Tile Retro Launcher Grid */}
      <div className="grid grid-cols-3 gap-2 flex-1 min-h-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              data-testid={`home-tile-${item.id}`}
              className={`rounded-md border p-2.5 flex flex-col justify-between text-left transition-colors active:scale-[0.98] ${surface} ${cardHover}`}
            >
              <div className="flex items-center justify-between w-full">
                <Icon className="w-4 h-4 text-[#D96B27]" />
                <span className="text-[9px] font-mono opacity-45 uppercase">
                  {item.id === 'library'
                    ? '01'
                    : item.id === 'radio'
                    ? '02'
                    : item.id === 'bluetooth'
                    ? '03'
                    : item.id === 'wifi'
                    ? '04'
                    : item.id === 'storage'
                    ? '05'
                    : '06'}
                </span>
              </div>
              <div>
                <div className="text-[12px] font-semibold leading-tight">{item.label}</div>
                <div className="text-[10px] opacity-65 truncate mt-0.5 font-mono">{item.sub}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
