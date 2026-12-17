import {
  Bluetooth,
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Usb,
  Volume2,
} from 'lucide-react';
import { AlbumArt } from '@/components/device/AlbumArt';
import { usePlayer } from '@/context/PlayerContext';

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function NowPlayingScreen() {
  const {
    deviceTheme,
    currentTrack,
    isPlaying,
    positionSec,
    volume,
    shuffle,
    repeat,
    favorites,
    audioRoute,
    connectedBtDevice,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleShuffle,
    cycleRepeat,
    toggleFavorite,
    navigate,
    sdInserted,
  } = usePlayer();

  const isDark = deviceTheme === 'dark';
  const isFav = favorites.includes(currentTrack.id);
  const pct = currentTrack.durationSec > 0 ? (positionSec / currentTrack.durationSec) * 100 : 0;

  const routeLabel =
    audioRoute === 'usb-c-dac'
      ? 'USB-C DAC'
      : audioRoute === 'bt-a2dp'
      ? `BT · ${connectedBtDevice?.name.split(' ')[0] ?? 'A2DP'}`
      : 'Line / Sim';

  return (
    <div className="h-full w-full px-3 py-2.5 flex flex-col justify-between select-none">
      {/* Main Top Split: Art + Metadata */}
      <div className="flex items-center gap-3.5">
        <AlbumArt
          variant={currentTrack.artVariant}
          accentHex={currentTrack.accentHex}
          bgHex={currentTrack.bgHex}
          size={118}
          spinning={isPlaying}
          className="shadow-sm"
        />

        <div className="min-w-0 flex-1 flex flex-col justify-between h-[118px] py-0.5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider bg-[#D96B27]/15 text-[#D96B27] font-semibold">
                {audioRoute === 'bt-a2dp' && <Bluetooth className="w-2.5 h-2.5" />}
                {audioRoute === 'usb-c-dac' && <Usb className="w-2.5 h-2.5" />}
                {routeLabel}
              </span>
              <span className="text-[9px] font-mono opacity-60">
                {currentTrack.format} · {currentTrack.bitrateKbps}k
              </span>
            </div>

            <h2
              data-testid="np-track-title"
              className="text-[15px] font-bold leading-snug truncate mt-1.5"
            >
              {sdInserted ? currentTrack.title : 'No microSD Mounted'}
            </h2>
            <p className="text-[12px] opacity-80 truncate">{currentTrack.artist}</p>
            <p className="text-[10px] opacity-55 truncate">
              {currentTrack.album} ({currentTrack.year})
            </p>
          </div>

          {/* Volume Inline Strip */}
          <div className="flex items-center gap-2 pt-1">
            <Volume2 className="w-3.5 h-3.5 opacity-70 shrink-0" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              data-testid="np-volume-slider"
              aria-label="Volume"
              className="w-full h-1.5 accent-[#D96B27] cursor-pointer"
            />
            <span className="text-[10px] font-mono tabular-nums w-7 text-right opacity-80">
              {volume}
            </span>
          </div>
        </div>
      </div>

      {/* Scrubbable Progress Bar */}
      <div className="space-y-1">
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={currentTrack.durationSec}
            value={positionSec}
            onChange={(e) => seekTo(Number(e.target.value))}
            data-testid="np-seek-slider"
            aria-label="Track progress"
            className="w-full h-2 accent-[#D96B27] cursor-pointer"
          />
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono tabular-nums opacity-70">
          <span data-testid="np-time-current">{fmtTime(positionSec)}</span>
          <span className="text-[9px] uppercase tracking-wider opacity-60">
            {Math.round(pct)}% · {currentTrack.genre}
          </span>
          <span data-testid="np-time-duration">{fmtTime(currentTrack.durationSec)}</span>
        </div>
      </div>

      {/* Bottom Transport Controls */}
      <div
        className={`rounded-md border px-2 py-1.5 flex items-center justify-between gap-1 ${
          isDark ? 'bg-[#1D1A17] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]'
        }`}
      >
        <button
          type="button"
          onClick={toggleShuffle}
          data-testid="np-btn-shuffle"
          title="Shuffle"
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
            shuffle ? 'text-[#D96B27] bg-[#D96B27]/15' : 'opacity-65 hover:opacity-100'
          }`}
        >
          <Shuffle className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => toggleFavorite(currentTrack.id)}
          data-testid="np-btn-favorite"
          title="Favourite"
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
            isFav ? 'text-[#D96B27]' : 'opacity-65 hover:opacity-100'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-[#D96B27]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={prevTrack}
          data-testid="np-btn-prev"
          title="Previous"
          className="w-9 h-8 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-transform"
        >
          <SkipBack className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={togglePlayPause}
          data-testid="np-btn-playpause"
          title={isPlaying ? 'Pause' : 'Play'}
          className="w-11 h-8 rounded-full bg-[#D96B27] text-white flex items-center justify-center shadow-sm active:scale-95 transition-transform"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={nextTrack}
          data-testid="np-btn-next"
          title="Next"
          className="w-9 h-8 rounded flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-transform"
        >
          <SkipForward className="w-4 h-4 fill-current" />
        </button>

        <button
          type="button"
          onClick={cycleRepeat}
          data-testid="np-btn-repeat"
          title={`Repeat: ${repeat}`}
          className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
            repeat !== 'off' ? 'text-[#D96B27] bg-[#D96B27]/15' : 'opacity-65 hover:opacity-100'
          }`}
        >
          {repeat === 'one' ? <Repeat1 className="w-3.5 h-3.5" /> : <Repeat className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => navigate('library')}
          data-testid="np-btn-library"
          title="Library"
          className="w-8 h-8 rounded flex items-center justify-center opacity-70 hover:opacity-100"
        >
          <ListMusic className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
