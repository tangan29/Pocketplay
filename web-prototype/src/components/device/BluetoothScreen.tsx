import { Bluetooth, Headphones, Loader2, RefreshCw, Speaker, Trash2 } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';

export function BluetoothScreen() {
  const {
    deviceTheme,
    btEnabled,
    setBtEnabled,
    btScanning,
    btDevices,
    startBtScan,
    connectBtDevice,
    disconnectBtDevice,
    forgetBtDevice,
  } = usePlayer();

  const isDark = deviceTheme === 'dark';
  const pairedDevices = btDevices.filter((d) => d.paired);
  const availableDevices = btDevices.filter((d) => !d.paired);

  const surface = isDark ? 'bg-[#201D19] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]';

  return (
    <div className="h-full w-full p-2.5 flex flex-col gap-2 select-none">
      {/* Header Controls */}
      <div className={`rounded-md border px-2.5 py-2 flex items-center justify-between ${surface}`}>
        <div className="flex items-center gap-2">
          <Bluetooth className={`w-4 h-4 ${btEnabled ? 'text-[#3B82F6]' : 'opacity-40'}`} />
          <div>
            <div className="text-[12px] font-semibold leading-tight">Bluetooth Classic A2DP</div>
            <div className="text-[9px] font-mono opacity-60">
              {btEnabled ? 'BR/EDR + AVRCP 1.6 Active (Sim)' : 'Radio Powered Off'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {btEnabled && (
            <button
              type="button"
              onClick={startBtScan}
              disabled={btScanning}
              data-testid="bt-btn-scan"
              className={`px-2 py-1 rounded border text-[10px] font-medium flex items-center gap-1 ${
                isDark ? 'border-[#3A342D] hover:bg-white/10' : 'border-[#C5BBA8] hover:bg-black/5'
              }`}
            >
              {btScanning ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
              <span>{btScanning ? 'Scanning' : 'Scan'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setBtEnabled(!btEnabled)}
            data-testid="bt-btn-toggle"
            className={`px-2.5 py-1 rounded text-[10px] font-semibold transition-colors ${
              btEnabled ? 'bg-[#D96B27] text-white' : 'bg-black/15 dark:bg-white/15'
            }`}
          >
            {btEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {!btEnabled ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
          <Bluetooth className="w-7 h-7 mb-1.5 opacity-50" />
          <div className="text-[12px] font-medium">Bluetooth is Disabled</div>
          <div className="text-[10px] mt-0.5">Enable to pair headphones or speakers</div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto device-scroll space-y-2 pr-0.5">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider opacity-60 mb-1 px-0.5">
              Paired Devices ({pairedDevices.length})
            </div>
            <div className="space-y-1">
              {pairedDevices.map((dev) => (
                <div
                  key={dev.id}
                  data-testid={`bt-device-${dev.id}`}
                  className={`rounded border px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                    dev.connected ? 'border-[#3B82F6] bg-[#3B82F6]/10' : surface
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {dev.type === 'speaker' ? (
                      <Speaker className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    ) : (
                      <Headphones className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold truncate">{dev.name}</div>
                      <div className="text-[9px] font-mono opacity-65">
                        {dev.connected ? `Connected · ${dev.codec} · AVRCP` : `Paired · ${dev.codec}`}
                        {dev.batteryPct ? ` · ${dev.batteryPct}%` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {dev.connected ? (
                      <button
                        type="button"
                        onClick={() => disconnectBtDevice(dev.id)}
                        data-testid={`bt-disconnect-${dev.id}`}
                        className="px-2 py-1 rounded text-[10px] font-medium border border-current/20 hover:bg-black/5"
                      >
                        Disconnect
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => connectBtDevice(dev.id)}
                        data-testid={`bt-connect-${dev.id}`}
                        className="px-2 py-1 rounded text-[10px] font-medium bg-[#D96B27] text-white"
                      >
                        Connect
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => forgetBtDevice(dev.id)}
                      data-testid={`bt-forget-${dev.id}`}
                      title="Forget device"
                      className="p-1 opacity-60 hover:opacity-100 hover:text-red-500"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider opacity-60 mb-1 px-0.5">
              Nearby Discovery ({availableDevices.length})
            </div>
            <div className="space-y-1">
              {availableDevices.map((dev) => (
                <div
                  key={dev.id}
                  data-testid={`bt-device-${dev.id}`}
                  className={`rounded border px-2.5 py-1.5 flex items-center justify-between gap-2 ${surface}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {dev.type === 'speaker' ? (
                      <Speaker className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    ) : (
                      <Headphones className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium truncate">{dev.name}</div>
                      <div className="text-[9px] font-mono opacity-60">
                        RSSI {dev.rssi} dBm · {dev.codec}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => connectBtDevice(dev.id)}
                    data-testid={`bt-pair-${dev.id}`}
                    className="px-2 py-1 rounded text-[10px] font-medium border border-[#D96B27] text-[#D96B27] hover:bg-[#D96B27]/10 shrink-0"
                  >
                    Pair
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
