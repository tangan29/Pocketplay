import { useState } from 'react';
import { ArrowDownToLine, CheckCircle2, Globe, Loader2, Lock, RefreshCw, Upload, Wifi } from 'lucide-react';
import { usePlayer } from '@/context/PlayerContext';

type WifiSubTab = 'networks' | 'transfer' | 'ota';

export function WifiScreen() {
  const {
    deviceTheme,
    wifiEnabled,
    setWifiEnabled,
    wifiScanning,
    wifiNetworks,
    connectedSsid,
    startWifiScan,
    connectWifi,
    disconnectWifi,
    wirelessTransferActive,
    setWirelessTransferActive,
    simulateWirelessUpload,
    otaState,
    otaProgress,
    firmwareVersion,
    checkOtaUpdate,
    installOtaUpdate,
  } = usePlayer();

  const [subTab, setSubTab] = useState<WifiSubTab>('networks');
  const isDark = deviceTheme === 'dark';
  const surface = isDark ? 'bg-[#201D19] border-[#312C26]' : 'bg-[#E9E2D4] border-[#CFC5B4]';

  return (
    <div className="h-full w-full p-2.5 flex flex-col gap-2 select-none">
      {/* Header Toggle + Sub-tabs */}
      <div className={`rounded-md border px-2.5 py-1.5 flex items-center justify-between gap-2 ${surface}`}>
        <div className="flex items-center gap-2 min-w-0">
          <Wifi className={`w-4 h-4 shrink-0 ${connectedSsid ? 'text-[#D96B27]' : 'opacity-45'}`} />
          <div className="min-w-0">
            <div className="text-[11px] font-semibold truncate">
              {wifiEnabled ? (connectedSsid ? connectedSsid : 'Wi-Fi 6 Ready') : 'Wi-Fi Off'}
            </div>
            <div className="text-[9px] font-mono opacity-60">
              {connectedSsid ? '192.168.1.42 · Local Only' : 'No cloud account required'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setWifiEnabled(!wifiEnabled)}
          data-testid="wifi-btn-toggle"
          className={`px-2.5 py-1 rounded text-[10px] font-semibold shrink-0 ${
            wifiEnabled ? 'bg-[#D96B27] text-white' : 'bg-black/15 dark:bg-white/15'
          }`}
        >
          {wifiEnabled ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 shrink-0">
        {(
          [
            { id: 'networks', label: 'Networks' },
            { id: 'transfer', label: 'Wi-Fi Drop' },
            { id: 'ota', label: 'OTA Update' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            data-testid={`wifi-tab-${t.id}`}
            className={`py-1 rounded text-[10px] font-medium border transition-colors ${
              subTab === t.id
                ? 'bg-[#D96B27] text-white border-[#D96B27]'
                : isDark
                ? 'bg-[#201D19] border-[#312C26] opacity-80'
                : 'bg-[#EBE4D6] border-[#CFC5B4] opacity-85'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sub-tab body */}
      {!wifiEnabled ? (
        <div className="flex-1 flex flex-col items-center justify-center opacity-60 text-center">
          <Wifi className="w-7 h-7 mb-1.5 opacity-50" />
          <div className="text-[12px] font-medium">Wi-Fi Disabled</div>
          <div className="text-[10px]">Turn on Wi-Fi for local transfer & OTA updates</div>
        </div>
      ) : subTab === 'networks' ? (
        <div className="flex-1 overflow-y-auto device-scroll space-y-1">
          <div className="flex items-center justify-between px-0.5 mb-1">
            <span className="text-[9px] font-mono uppercase opacity-60">2.4 GHz 802.11ax Scan (Sim)</span>
            <button
              type="button"
              onClick={startWifiScan}
              disabled={wifiScanning}
              className="text-[10px] text-[#D96B27] flex items-center gap-1"
            >
              <RefreshCw className={`w-2.5 h-2.5 ${wifiScanning ? 'animate-spin' : ''}`} />
              Scan
            </button>
          </div>
          {wifiNetworks.map((net) => {
            const isConn = connectedSsid === net.ssid;
            return (
              <div
                key={net.ssid}
                className={`rounded border px-2.5 py-1.5 flex items-center justify-between gap-2 ${
                  isConn ? 'border-[#D96B27] bg-[#D96B27]/10' : surface
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate flex items-center gap-1">
                    <span>{net.ssid}</span>
                    {net.security !== 'Open' && <Lock className="w-2.5 h-2.5 opacity-60 shrink-0" />}
                  </div>
                  <div className="text-[9px] font-mono opacity-60">
                    {net.security} · {net.rssi} dBm
                  </div>
                </div>
                {isConn ? (
                  <button
                    type="button"
                    onClick={disconnectWifi}
                    className="px-2 py-1 rounded text-[10px] border border-current/20"
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => connectWifi(net.ssid)}
                    data-testid={`wifi-connect-${net.ssid}`}
                    className="px-2 py-1 rounded text-[10px] bg-[#D96B27] text-white font-medium"
                  >
                    Connect
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : subTab === 'transfer' ? (
        <div className={`flex-1 rounded-md border p-3 flex flex-col justify-between ${surface}`}>
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#D96B27]" />
                <span className="text-[12px] font-semibold">Local Wireless Transfer</span>
              </div>
              <button
                type="button"
                onClick={() => setWirelessTransferActive(!wirelessTransferActive)}
                data-testid="wifi-btn-server"
                className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  wirelessTransferActive ? 'bg-emerald-600 text-white' : 'bg-black/15 dark:bg-white/15'
                }`}
              >
                {wirelessTransferActive ? 'Server Live' : 'Start Server'}
              </button>
            </div>
            <p className="text-[10px] opacity-75 mt-1.5 leading-relaxed">
              Serves a local HTTP drop page on your LAN—zero cloud account required. Open on laptop or phone:
            </p>
            <div className="mt-2 px-2 py-1.5 rounded bg-black/10 dark:bg-black/35 font-mono text-[11px] flex items-center justify-between">
              <span>{connectedSsid ? 'http://192.168.1.42:8080' : 'Connect to Wi-Fi first'}</span>
              <span className="text-[9px] opacity-65">mDNS: rondo.local</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!connectedSsid || !wirelessTransferActive}
            onClick={simulateWirelessUpload}
            data-testid="wifi-btn-sim-upload"
            className="w-full py-1.5 rounded bg-[#D96B27] disabled:opacity-40 text-white text-[11px] font-medium flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Simulate Incoming MP3 Upload</span>
          </button>
        </div>
      ) : (
        <div className={`flex-1 rounded-md border p-3 flex flex-col justify-between ${surface}`}>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold">Firmware OTA Update</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10">
                Current: {firmwareVersion}
              </span>
            </div>
            <div className="mt-2 text-[10px] opacity-75 leading-relaxed">
              {otaState === 'idle' && 'Check signed local/HTTPS manifest for RondoOS (ESP-IDF + LVGL) updates.'}
              {otaState === 'checking' && 'Querying update manifest (SHA-256)...'}
              {otaState === 'available' &&
                'RondoOS v1.2.5 available (1.8 MB delta): Improves BT AVRCP track sync & lowers standby draw.'}
              {otaState === 'downloading' && `Downloading OTA partition image... ${otaProgress}%`}
              {otaState === 'verifying' && 'Verifying ECDSA signature & switching OTA boot slot...'}
              {otaState === 'installed' && `Up to date on RondoOS ${firmwareVersion}.`}
            </div>
            {otaState === 'downloading' && (
              <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/15 overflow-hidden mt-2.5">
                <div className="h-full bg-[#D96B27] transition-all" style={{ width: `${otaProgress}%` }} />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            {(otaState === 'idle' || otaState === 'installed') && (
              <button
                type="button"
                onClick={checkOtaUpdate}
                data-testid="wifi-btn-check-ota"
                className="px-3 py-1.5 rounded bg-[#D96B27] text-white text-[11px] font-medium flex items-center gap-1.5"
              >
                {otaState === 'installed' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <RefreshCw className="w-3.5 h-3.5" />}
                <span>{otaState === 'installed' ? 'Check Again' : 'Check for Updates'}</span>
              </button>
            )}
            {otaState === 'checking' && (
              <span className="text-[11px] flex items-center gap-1.5 opacity-75">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking...
              </span>
            )}
            {otaState === 'available' && (
              <button
                type="button"
                onClick={installOtaUpdate}
                data-testid="wifi-btn-install-ota"
                className="px-3 py-1.5 rounded bg-[#D96B27] text-white text-[11px] font-medium flex items-center gap-1.5"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>Install v1.2.5</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
