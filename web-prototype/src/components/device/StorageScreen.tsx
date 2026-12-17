import { useMemo, useState } from 'react';
import { ChevronRight, Folder, HardDrive, Music, RefreshCw, Usb } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';

export function StorageScreen() {
  const {
    deviceTheme,
    sdInserted,
    tracks,
    usbMscEnabled,
    setUsbMscEnabled,
    rescanLibrary,
    lastScanMsg,
    playTrack,
    navigate,
    usbCMode,
  } = usePlayer();

  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const isDark = deviceTheme === 'dark';
  const surface = isDark ? 'bg-[#201D19] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]';

  const folders = useMemo(
    () => Array.from(new Set(tracks.map((t) => t.folderPath))),
    [tracks]
  );

  const usedMb = useMemo(
    () => Math.round((tracks.reduce((acc, t) => acc + t.fileSizeMb, 0) + 1420) * 10) / 10, // + simulated user library baseline
    [tracks]
  );
  const totalGb = 32.0;
  const usedGb = Math.round((usedMb / 1024) * 100) / 100;
  const freeGb = Math.round((totalGb - usedGb) * 100) / 100;
  const usedPct = Math.min(98, Math.max(4, Math.round((usedGb / totalGb) * 100)));

  return (
    <div className="h-full w-full p-2.5 flex flex-col gap-2 select-none">
      {/* SD Status Card */}
      <div className={`rounded-md border p-2.5 space-y-1.5 ${surface}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardDrive className={`w-4 h-4 ${sdInserted ? 'text-[#D96B27]' : 'text-red-500'}`} />
            <div>
              <div data-testid="storage-sd-status" className="text-[12px] font-semibold leading-tight">
                {sdInserted ? '32 GB microSDXC · FAT32' : 'No microSD Card Detected'}
              </div>
              <div className="text-[9px] font-mono opacity-65">
                {sdInserted ? `${tracks.length} indexed tracks · SDIO 4-bit` : 'Insert card in left slot'}
              </div>
            </div>
          </div>

          {sdInserted && (
            <button
              type="button"
              onClick={rescanLibrary}
              data-testid="storage-btn-rescan"
              className={`px-2 py-1 rounded border text-[10px] font-medium flex items-center gap-1 ${
                isDark ? 'border-[#3A342D] hover:bg-white/10' : 'border-[#C5BBA8] hover:bg-black/5'
              }`}
            >
              <RefreshCw className="w-3 h-3" /> Re-index
            </button>
          )}
        </div>

        {sdInserted && (
          <>
            <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden">
              <div className="h-full bg-[#D96B27]" style={{ width: `${usedPct}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono opacity-75">
              <span>Used: {usedGb.toFixed(2)} GB</span>
              <span>Free: {freeGb.toFixed(2)} GB</span>
            </div>
          </>
        )}
      </div>

      {/* Folder Browser */}
      {sdInserted ? (
        <div className="flex-1 overflow-y-auto device-scroll space-y-1">
          <div className="flex items-center justify-between px-0.5">
            {selectedFolder ? (
              <button
                type="button"
                onClick={() => setSelectedFolder(null)}
                className="text-[10px] font-mono text-[#D96B27]"
              >
                ← /sd{selectedFolder}
              </button>
            ) : (
              <span className="text-[9px] font-mono uppercase opacity-60">/sd Folder Browser</span>
            )}
            {lastScanMsg && <span className="text-[9px] text-[#D96B27]">{lastScanMsg}</span>}
          </div>

          {!selectedFolder
            ? folders.map((f) => {
                const count = tracks.filter((t) => t.folderPath === f).length;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSelectedFolder(f)}
                    data-testid={`storage-folder-${f}`}
                    className={`w-full rounded border px-2.5 py-1.5 flex items-center justify-between text-left ${surface}`}
                  >
                    <div className="flex items-center gap-2">
                      <Folder className="w-3.5 h-3.5 text-[#D96B27]" />
                      <span className="text-[11px] font-mono">{f}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-mono opacity-60">
                      <span>{count} files</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })
            : tracks
                .filter((t) => t.folderPath === selectedFolder)
                .map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      playTrack(t.id);
                      navigate('now-playing');
                    }}
                    className={`w-full rounded border px-2.5 py-1.5 flex items-center justify-between text-left ${surface}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Music className="w-3 h-3 text-[#D96B27] shrink-0" />
                      <span className="text-[10px] font-mono truncate">{t.fileName}</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 shrink-0">{t.fileSizeMb} MB</span>
                  </button>
                ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-[11px] opacity-55">
          Filesystem unmounted
        </div>
      )}

      {/* Storage / USB MSC Setting */}
      <div className={`rounded-md border px-2.5 py-1.5 flex items-center justify-between ${surface}`}>
        <div className="flex items-center gap-2">
          <Usb className="w-3.5 h-3.5 opacity-75" />
          <div>
            <div className="text-[11px] font-medium">USB Mass Storage (MSC)</div>
            <div className="text-[9px] font-mono opacity-60">
              {usbCMode === 'pc-msc' ? 'Mounted on PC Host' : 'Expose microSD over USB-C'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setUsbMscEnabled(!usbMscEnabled)}
          data-testid="storage-btn-msc"
          className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
            usbMscEnabled ? 'bg-[#D96B27] text-white' : 'bg-black/15 dark:bg-white/15'
          }`}
        >
          {usbMscEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
}
