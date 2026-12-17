import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, Pause, Play, Radio, Signal, SkipBack, SkipForward } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';

export function RadioScreen() {
  const {
    deviceTheme,
    fmFreqMhz,
    fmPresets,
    fmPlaying,
    fmSignalPct,
    currentFmStation,
    fmAntennaExtended,
    toggleFmPlay,
    tuneFm,
    stepFm,
    seekFmStation,
    toggleFmPreset,
  } = usePlayer();

  const isDark = deviceTheme === 'dark';
  const isSaved = fmPresets.some((f) => Math.abs(f - fmFreqMhz) < 0.05);
  const dialPct = ((fmFreqMhz - 87.5) / (108.0 - 87.5)) * 100;

  return (
    <div className="h-full w-full p-2.5 flex flex-col justify-between gap-2 select-none">
      {/* Top Frequency & Signal Readout */}
      <div
        className={`rounded-md border p-2.5 flex items-center justify-between gap-3 ${
          isDark ? 'bg-[#201D19] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#D96B27]" />
            <span className="text-[9px] font-mono uppercase tracking-wider opacity-65">
              RDA5807M · {fmAntennaExtended ? 'Antenna Extended' : 'Antenna Weak'}
            </span>
          </div>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span data-testid="fm-freq-readout" className="text-[28px] font-display font-bold leading-none tabular-nums">
              {fmFreqMhz.toFixed(1)}
            </span>
            <span className="text-[11px] font-mono opacity-70">MHz</span>
          </div>
          <div className="text-[11px] font-medium text-[#D96B27] truncate mt-0.5">
            {currentFmStation ? `${currentFmStation.name} · ${currentFmStation.genre}` : 'No RDS Carrier — Static'}
          </div>
        </div>

        {/* Signal Strength & Save */}
        <div className="flex flex-col items-end justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5 opacity-70" />
            <div className="flex items-end gap-[2px] h-3.5" title={`Signal: ${fmSignalPct}%`}>
              {[20, 40, 60, 80, 92].map((thresh, i) => (
                <div
                  key={thresh}
                  style={{ height: `${(i + 1) * 20}%` }}
                  className={`w-1 rounded-[1px] ${
                    fmSignalPct >= thresh
                      ? 'bg-[#D96B27]'
                      : isDark
                      ? 'bg-white/15'
                      : 'bg-black/15'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono tabular-nums opacity-75">{fmSignalPct}%</span>
          </div>

          <button
            type="button"
            onClick={() => toggleFmPreset(fmFreqMhz)}
            data-testid="fm-btn-save-preset"
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium border transition-colors ${
              isSaved
                ? 'bg-[#D96B27] text-white border-[#D96B27]'
                : isDark
                ? 'border-[#3B352E] hover:bg-white/5'
                : 'border-[#C5BBA8] hover:bg-black/5'
            }`}
          >
            {isSaved ? <BookmarkCheck className="w-3 h-3" /> : <Bookmark className="w-3 h-3" />}
            <span>{isSaved ? 'Saved' : 'Save Station'}</span>
          </button>
        </div>
      </div>

      {/* Tactile Analog-Style Frequency Dial */}
      <div
        className={`rounded-md border px-3 py-2 ${
          isDark ? 'bg-[#1A1815] border-[#2E2A25]' : 'bg-[#F5F1E8] border-[#CFC5B4]'
        }`}
      >
        <div className="relative h-9 flex flex-col justify-center">
          {/* Scale tick marks */}
          <div className="flex justify-between items-end h-3 px-1 opacity-45">
            {Array.from({ length: 21 }).map((_, idx) => (
              <div
                key={idx}
                className={`w-[1px] bg-current ${idx % 5 === 0 ? 'h-3 opacity-90' : 'h-1.5 opacity-55'}`}
              />
            ))}
          </div>
          {/* Needle indicator */}
          <div className="relative h-2 mt-0.5">
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-[#D96B27] -translate-x-1/2 pointer-events-none"
              style={{ left: `${dialPct}%` }}
            />
          </div>
          <input
            type="range"
            min={87.5}
            max={108.0}
            step={0.1}
            value={fmFreqMhz}
            onChange={(e) => tuneFm(Number(e.target.value))}
            data-testid="fm-dial-slider"
            aria-label="FM frequency dial"
            className="w-full h-3 accent-[#D96B27] cursor-pointer"
          />
          <div className="flex justify-between text-[9px] font-mono opacity-55">
            <span>87.5</span>
            <span>94.0</span>
            <span>101.0</span>
            <span>108.0</span>
          </div>
        </div>
      </div>

      {/* Presets Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto device-scroll py-0.5">
        <span className="text-[9px] font-mono uppercase opacity-60 shrink-0">Presets</span>
        {fmPresets.map((p) => {
          const active = Math.abs(p - fmFreqMhz) < 0.05;
          return (
            <button
              key={p}
              type="button"
              onClick={() => tuneFm(p)}
              data-testid={`fm-preset-${p.toFixed(1)}`}
              className={`px-2 py-1 rounded text-[10px] font-mono font-medium shrink-0 border transition-colors ${
                active
                  ? 'bg-[#D96B27] text-white border-[#D96B27]'
                  : isDark
                  ? 'bg-[#201D19] border-[#312C26] hover:bg-white/10'
                  : 'bg-[#EBE4D6] border-[#CFC5B4] hover:bg-black/5'
              }`}
            >
              {p.toFixed(1)}
            </button>
          );
        })}
      </div>

      {/* Tuning Controls */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => seekFmStation(-1)}
            data-testid="fm-btn-prev-station"
            className={`px-2 py-1.5 rounded border text-[10px] font-medium flex items-center gap-1 ${
              isDark ? 'border-[#332E28] bg-[#201D19] hover:bg-white/10' : 'border-[#CFC5B4] bg-[#EBE4D6] hover:bg-black/5'
            }`}
          >
            <SkipBack className="w-3 h-3" /> Seek
          </button>
          <button
            type="button"
            onClick={() => stepFm(-0.1)}
            data-testid="fm-btn-step-down"
            className={`px-2 py-1.5 rounded border text-[10px] font-mono ${
              isDark ? 'border-[#332E28] bg-[#201D19] hover:bg-white/10' : 'border-[#CFC5B4] bg-[#EBE4D6] hover:bg-black/5'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleFmPlay}
          data-testid="fm-btn-play"
          className="px-4 py-1.5 rounded-full bg-[#D96B27] text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
        >
          {fmPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span>{fmPlaying ? 'Mute Tuner' : 'Listen FM'}</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => stepFm(0.1)}
            data-testid="fm-btn-step-up"
            className={`px-2 py-1.5 rounded border text-[10px] font-mono ${
              isDark ? 'border-[#332E28] bg-[#201D19] hover:bg-white/10' : 'border-[#CFC5B4] bg-[#EBE4D6] hover:bg-black/5'
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => seekFmStation(1)}
            data-testid="fm-btn-next-station"
            className={`px-2 py-1.5 rounded border text-[10px] font-medium flex items-center gap-1 ${
              isDark ? 'border-[#332E28] bg-[#201D19] hover:bg-white/10' : 'border-[#CFC5B4] bg-[#EBE4D6] hover:bg-black/5'
            }`}
          >
            Seek <SkipForward className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
