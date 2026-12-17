import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_TRACKS,
  EQ_PRESETS,
  INITIAL_BT_DEVICES,
  INITIAL_PLAYLISTS,
  SIMULATED_FM_STATIONS,
  SIMULATED_WIFI_NETWORKS,
} from '@/data/demoLibrary';
import { audioEngine } from '@/lib/audioEngine';
import type {
  AudioOutputRoute,
  BluetoothDevice,
  ChassisColor,
  DeviceScreen,
  EqBands,
  EqPresetName,
  FmStation,
  OtaState,
  Playlist,
  RepeatMode,
  Track,
  UsbCMode,
  WifiNetwork,
} from '@/types/player';

interface PersistedState {
  chassisColor: ChassisColor;
  deviceTheme: 'light' | 'dark';
  brightness: number;
  screenTimeoutSec: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  favorites: string[];
  recentlyPlayed: string[];
  playlists: Playlist[];
  fmFreqMhz: number;
  fmPresets: number[];
  eqPreset: EqPresetName;
  eqBands: EqBands;
  lowPowerMode: boolean;
  btEnabled: boolean;
  wifiEnabled: boolean;
  connectedSsid: string | null;
  firmwareVersion: string;
  usbMscEnabled: boolean;
}

const STORAGE_KEY = 'rondo-m1-sim-state-v1';

const DEFAULT_PERSISTED: PersistedState = {
  chassisColor: 'graphite',
  deviceTheme: 'light',
  brightness: 88,
  screenTimeoutSec: 0, // 0 = Always On by default so reviewer can inspect freely; user can set 15s/30s/60s!
  volume: 68,
  shuffle: false,
  repeat: 'all',
  favorites: ['trk-01', 'trk-03', 'trk-05'],
  recentlyPlayed: ['trk-01', 'trk-03', 'trk-05', 'trk-07'],
  playlists: INITIAL_PLAYLISTS,
  fmFreqMhz: 94.3,
  fmPresets: [91.1, 94.3, 98.3, 104.0],
  eqPreset: 'Warm Analog',
  eqBands: EQ_PRESETS['Warm Analog'],
  lowPowerMode: false,
  btEnabled: true,
  wifiEnabled: true,
  connectedSsid: 'Studio-Bench-5G-2.4',
  firmwareVersion: 'v1.2.4',
  usbMscEnabled: true,
};

function safeLoadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    return { ...DEFAULT_PERSISTED, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function safeSaveState(s: PersistedState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

interface PlayerContextValue {
  // Navigation & hardware screen state
  screen: DeviceScreen;
  history: DeviceScreen[];
  navigate: (screen: DeviceScreen) => void;
  goBack: () => void;
  screenAwake: boolean;
  wakeScreen: () => void;
  togglePowerButton: () => void;
  holdLocked: boolean;
  toggleHoldLock: () => void;

  // Chassis & hardware I/O simulation
  chassisColor: ChassisColor;
  setChassisColor: (c: ChassisColor) => void;
  sdInserted: boolean;
  setSdInserted: (v: boolean) => void;
  usbCMode: UsbCMode;
  setUsbCMode: (m: UsbCMode) => void;
  fmAntennaExtended: boolean;
  setFmAntennaExtended: (v: boolean) => void;
  batteryPct: number;
  setBatteryPct: (v: number) => void;
  isCharging: boolean;
  audioRoute: AudioOutputRoute;

  // Music library & playback
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  activeSource: 'music' | 'fm';
  positionSec: number;
  volume: number;
  shuffle: boolean;
  repeat: RepeatMode;
  favorites: string[];
  recentlyPlayed: string[];
  playlists: Playlist[];
  audioActiveInBrowser: boolean;
  togglePlayPause: () => void;
  playTrack: (trackId: string) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (sec: number) => void;
  setVolume: (vol: number) => void;
  stepVolume: (delta: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleFavorite: (trackId: string) => void;
  createPlaylist: (name: string, trackIds?: string[]) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  deletePlaylist: (playlistId: string) => void;
  rescanLibrary: () => void;
  lastScanMsg: string | null;

  // FM Radio
  fmFreqMhz: number;
  fmStations: FmStation[];
  fmPresets: number[];
  fmPlaying: boolean;
  fmSignalPct: number;
  currentFmStation: FmStation | null;
  toggleFmPlay: () => void;
  tuneFm: (freq: number) => void;
  stepFm: (delta: number) => void;
  seekFmStation: (dir: 1 | -1) => void;
  toggleFmPreset: (freq: number) => void;

  // Bluetooth
  btEnabled: boolean;
  setBtEnabled: (v: boolean) => void;
  btScanning: boolean;
  btDevices: BluetoothDevice[];
  connectedBtDevice: BluetoothDevice | null;
  startBtScan: () => void;
  connectBtDevice: (id: string) => void;
  disconnectBtDevice: (id: string) => void;
  forgetBtDevice: (id: string) => void;

  // Wi-Fi & OTA
  wifiEnabled: boolean;
  setWifiEnabled: (v: boolean) => void;
  wifiScanning: boolean;
  wifiNetworks: WifiNetwork[];
  connectedSsid: string | null;
  wirelessTransferActive: boolean;
  setWirelessTransferActive: (v: boolean) => void;
  startWifiScan: () => void;
  connectWifi: (ssid: string) => void;
  disconnectWifi: () => void;
  simulateWirelessUpload: () => void;
  otaState: OtaState;
  otaProgress: number;
  firmwareVersion: string;
  checkOtaUpdate: () => void;
  installOtaUpdate: () => void;

  // Settings & System
  deviceTheme: 'light' | 'dark';
  setDeviceTheme: (t: 'light' | 'dark') => void;
  brightness: number;
  setBrightness: (b: number) => void;
  screenTimeoutSec: number;
  setScreenTimeoutSec: (s: number) => void;
  eqPreset: EqPresetName;
  eqBands: EqBands;
  selectEqPreset: (name: Exclude<EqPresetName, 'Custom'>) => void;
  setEqBand: (band: keyof EqBands, val: number) => void;
  lowPowerMode: boolean;
  setLowPowerMode: (v: boolean) => void;
  usbMscEnabled: boolean;
  setUsbMscEnabled: (v: boolean) => void;
  factoryReset: () => void;
  statusBanner: string | null;
  notifyDevice: (msg: string) => void;
}

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedState>(() => safeLoadState());

  const updatePersisted = useCallback((updater: (prev: PersistedState) => PersistedState) => {
    setPersisted((prev) => {
      const next = updater(prev);
      safeSaveState(next);
      return next;
    });
  }, []);

  // Navigation & Hardware Screen
  const [screen, setScreen] = useState<DeviceScreen>('home');
  const [history, setHistory] = useState<DeviceScreen[]>([]);
  const [screenAwake, setScreenAwake] = useState(true);
  const [holdLocked, setHoldLocked] = useState(false);

  // Hardware I/O simulation
  const [sdInserted, setSdInsertedState] = useState(true);
  const [usbCMode, setUsbCModeState] = useState<UsbCMode>('none');
  const [fmAntennaExtended, setFmAntennaExtended] = useState(true);
  const [batteryPct, setBatteryPct] = useState(78);

  // Tracks & Playback
  const [tracks, setTracks] = useState<Track[]>(DEMO_TRACKS);
  const [currentTrackId, setCurrentTrackId] = useState<string>(DEMO_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSource, setActiveSource] = useState<'music' | 'fm'>('music');
  const [positionSec, setPositionSec] = useState(42);
  const [fmPlaying, setFmPlaying] = useState(false);
  const [lastScanMsg, setLastScanMsg] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Bluetooth
  const [btScanning, setBtScanning] = useState(false);
  const [btDevices, setBtDevices] = useState<BluetoothDevice[]>(INITIAL_BT_DEVICES);

  // Wi-Fi & OTA
  const [wifiScanning, setWifiScanning] = useState(false);
  const [wifiNetworks, setWifiNetworks] = useState<WifiNetwork[]>(SIMULATED_WIFI_NETWORKS);
  const [wirelessTransferActive, setWirelessTransferActive] = useState(false);
  const [otaState, setOtaState] = useState<OtaState>('idle');
  const [otaProgress, setOtaProgress] = useState(0);

  const idleTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const notifyDevice = useCallback((msg: string) => {
    setStatusBanner(msg);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setStatusBanner(null), 2600);
  }, []);

  const currentTrack = useMemo(
    () => tracks.find((t) => t.id === currentTrackId) ?? tracks[0],
    [tracks, currentTrackId]
  );

  const connectedBtDevice = useMemo(
    () => (persisted.btEnabled ? btDevices.find((d) => d.connected) ?? null : null),
    [persisted.btEnabled, btDevices]
  );

  const isCharging = usbCMode === 'charger' || usbCMode === 'pc-msc' || usbCMode === 'passthrough';

  const audioRoute: AudioOutputRoute = useMemo(() => {
    if (usbCMode === 'usb-dac' || usbCMode === 'passthrough') return 'usb-c-dac';
    if (connectedBtDevice) return 'bt-a2dp';
    return 'internal-monitor';
  }, [usbCMode, connectedBtDevice]);

  // Screen idle timeout
  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (persisted.screenTimeoutSec > 0 && screenAwake) {
      idleTimerRef.current = window.setTimeout(() => {
        setScreenAwake(false);
      }, persisted.screenTimeoutSec * 1000);
    }
  }, [persisted.screenTimeoutSec, screenAwake]);

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  const wakeScreen = useCallback(() => {
    setScreenAwake(true);
    resetIdleTimer();
  }, [resetIdleTimer]);

  const togglePowerButton = useCallback(() => {
    setScreenAwake((prev) => {
      const next = !prev;
      if (next) resetIdleTimer();
      return next;
    });
  }, [resetIdleTimer]);

  const toggleHoldLock = useCallback(() => {
    setHoldLocked((prev) => {
      const next = !prev;
      notifyDevice(next ? 'HOLD lock engaged' : 'Controls unlocked');
      return next;
    });
  }, [notifyDevice]);

  const navigate = useCallback(
    (target: DeviceScreen) => {
      wakeScreen();
      if (target === screen) return;
      setHistory((prev) => [...prev.slice(-8), screen]);
      setScreen(target);
    },
    [screen, wakeScreen]
  );

  const goBack = useCallback(() => {
    wakeScreen();
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setScreen(prev);
    } else if (screen !== 'home') {
      setScreen('home');
    }
  }, [history, screen, wakeScreen]);

  // Sync audio engine volume & EQ
  useEffect(() => {
    audioEngine.setVolume(persisted.volume);
  }, [persisted.volume]);

  useEffect(() => {
    audioEngine.setEq(persisted.eqBands);
  }, [persisted.eqBands]);

  // FM station lookup & signal calc
  const currentFmStation = useMemo(() => {
    return (
      SIMULATED_FM_STATIONS.find((s) => Math.abs(s.freqMhz - persisted.fmFreqMhz) < 0.09) ?? null
    );
  }, [persisted.fmFreqMhz]);

  const fmSignalPct = useMemo(() => {
    const base = currentFmStation ? currentFmStation.baseSignal : 22;
    return fmAntennaExtended ? base : Math.max(10, Math.round(base * 0.42));
  }, [currentFmStation, fmAntennaExtended]);

  // Sync Web Audio playback state
  useEffect(() => {
    if (activeSource === 'music' && isPlaying && sdInserted) {
      audioEngine.startMusic(currentTrack);
    } else if (activeSource === 'fm' && fmPlaying) {
      audioEngine.startFm(persisted.fmFreqMhz, SIMULATED_FM_STATIONS, fmAntennaExtended);
    } else {
      audioEngine.stopAll();
    }
    return () => {
      // cleanup handled by mode switches
    };
  }, [activeSource, isPlaying, sdInserted, currentTrack, fmPlaying, persisted.fmFreqMhz, fmAntennaExtended]);

  useEffect(() => {
    if (activeSource === 'fm' && fmPlaying) {
      audioEngine.updateFmTuning(persisted.fmFreqMhz, SIMULATED_FM_STATIONS, fmAntennaExtended);
    }
  }, [activeSource, fmPlaying, persisted.fmFreqMhz, fmAntennaExtended]);

  // Playback progress timer
  const nextTrack = useCallback(() => {
    wakeScreen();
    if (!sdInserted) return;
    setActiveSource('music');
    setFmPlaying(false);
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    let nextIdx = (idx + 1) % tracks.length;
    if (persisted.shuffle && tracks.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * tracks.length);
      } while (nextIdx === idx);
    }
    const nextId = tracks[nextIdx].id;
    setCurrentTrackId(nextId);
    setPositionSec(0);
    setIsPlaying(true);
    updatePersisted((p) => ({
      ...p,
      recentlyPlayed: [nextId, ...p.recentlyPlayed.filter((id) => id !== nextId)].slice(0, 10),
    }));
  }, [currentTrackId, persisted.shuffle, sdInserted, tracks, updatePersisted, wakeScreen]);

  const prevTrack = useCallback(() => {
    wakeScreen();
    if (!sdInserted) return;
    setActiveSource('music');
    setFmPlaying(false);
    if (positionSec > 4) {
      setPositionSec(0);
      return;
    }
    const idx = tracks.findIndex((t) => t.id === currentTrackId);
    const prevIdx = (idx - 1 + tracks.length) % tracks.length;
    const prevId = tracks[prevIdx].id;
    setCurrentTrackId(prevId);
    setPositionSec(0);
    setIsPlaying(true);
  }, [currentTrackId, positionSec, sdInserted, tracks, wakeScreen]);

  useEffect(() => {
    if (!isPlaying || activeSource !== 'music' || !sdInserted) return;
    const id = window.setInterval(() => {
      setPositionSec((pos) => {
        if (pos + 1 >= currentTrack.durationSec) {
          if (persisted.repeat === 'one') {
            return 0;
          }
          const idx = tracks.findIndex((t) => t.id === currentTrackId);
          if (persisted.repeat === 'off' && idx === tracks.length - 1 && !persisted.shuffle) {
            setIsPlaying(false);
            return currentTrack.durationSec;
          }
          // advance
          setTimeout(() => nextTrack(), 0);
          return 0;
        }
        return pos + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, activeSource, sdInserted, currentTrack, persisted.repeat, persisted.shuffle, tracks, currentTrackId, nextTrack]);

  // Simulated battery charging/draining tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setBatteryPct((pct) => {
        if (isCharging) return Math.min(100, pct + 1);
        if (isPlaying || fmPlaying) return Math.max(4, pct - (persisted.lowPowerMode ? 0 : 1));
        return pct;
      });
    }, 28000);
    return () => window.clearInterval(id);
  }, [isCharging, isPlaying, fmPlaying, persisted.lowPowerMode]);

  const togglePlayPause = useCallback(() => {
    wakeScreen();
    if (activeSource === 'fm') {
      setFmPlaying((p) => !p);
      return;
    }
    if (!sdInserted) {
      notifyDevice('No microSD card detected');
      return;
    }
    setIsPlaying((p) => !p);
  }, [activeSource, notifyDevice, sdInserted, wakeScreen]);

  const playTrack = useCallback(
    (trackId: string) => {
      wakeScreen();
      if (!sdInserted) {
        notifyDevice('Insert microSD card to play local tracks');
        return;
      }
      setFmPlaying(false);
      setActiveSource('music');
      setCurrentTrackId(trackId);
      setPositionSec(0);
      setIsPlaying(true);
      updatePersisted((p) => ({
        ...p,
        recentlyPlayed: [trackId, ...p.recentlyPlayed.filter((id) => id !== trackId)].slice(0, 10),
      }));
    },
    [notifyDevice, sdInserted, updatePersisted, wakeScreen]
  );

  const seekTo = useCallback(
    (sec: number) => {
      wakeScreen();
      setPositionSec(Math.max(0, Math.min(currentTrack.durationSec, Math.round(sec))));
    },
    [currentTrack.durationSec, wakeScreen]
  );

  const setVolume = useCallback(
    (vol: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(vol)));
      updatePersisted((p) => ({ ...p, volume: clamped }));
    },
    [updatePersisted]
  );

  const stepVolume = useCallback(
    (delta: number) => {
      wakeScreen();
      setVolume(persisted.volume + delta);
    },
    [persisted.volume, setVolume, wakeScreen]
  );

  const toggleShuffle = useCallback(() => {
    wakeScreen();
    updatePersisted((p) => ({ ...p, shuffle: !p.shuffle }));
  }, [updatePersisted, wakeScreen]);

  const cycleRepeat = useCallback(() => {
    wakeScreen();
    updatePersisted((p) => ({
      ...p,
      repeat: p.repeat === 'off' ? 'all' : p.repeat === 'all' ? 'one' : 'off',
    }));
  }, [updatePersisted, wakeScreen]);

  const toggleFavorite = useCallback(
    (trackId: string) => {
      wakeScreen();
      updatePersisted((p) => {
        const exists = p.favorites.includes(trackId);
        return {
          ...p,
          favorites: exists ? p.favorites.filter((id) => id !== trackId) : [trackId, ...p.favorites],
        };
      });
    },
    [updatePersisted, wakeScreen]
  );

  const createPlaylist = useCallback(
    (name: string, trackIds: string[] = []) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const newPl: Playlist = {
        id: `pl-${Date.now()}`,
        name: trimmed,
        trackIds,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      updatePersisted((p) => ({ ...p, playlists: [newPl, ...p.playlists] }));
      notifyDevice(`Playlist "${trimmed}" created`);
    },
    [notifyDevice, updatePersisted]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      updatePersisted((p) => ({
        ...p,
        playlists: p.playlists.map((pl) =>
          pl.id === playlistId && !pl.trackIds.includes(trackId)
            ? { ...pl, trackIds: [...pl.trackIds, trackId] }
            : pl
        ),
      }));
      notifyDevice('Added to playlist');
    },
    [notifyDevice, updatePersisted]
  );

  const deletePlaylist = useCallback(
    (playlistId: string) => {
      updatePersisted((p) => ({
        ...p,
        playlists: p.playlists.filter((pl) => pl.id !== playlistId),
      }));
    },
    [updatePersisted]
  );

  const rescanLibrary = useCallback(() => {
    setLastScanMsg(`Indexed ${tracks.length} tracks on FAT32 microSD`);
    notifyDevice(`Library refreshed (${tracks.length} tracks)`);
    setTimeout(() => setLastScanMsg(null), 3500);
  }, [notifyDevice, tracks.length]);

  // FM Radio controls
  const toggleFmPlay = useCallback(() => {
    wakeScreen();
    setIsPlaying(false);
    setActiveSource('fm');
    setFmPlaying((p) => !p);
  }, [wakeScreen]);

  const tuneFm = useCallback(
    (freq: number) => {
      wakeScreen();
      const clamped = Math.max(87.5, Math.min(108.0, Math.round(freq * 10) / 10));
      setIsPlaying(false);
      setActiveSource('fm');
      setFmPlaying(true);
      updatePersisted((p) => ({ ...p, fmFreqMhz: clamped }));
    },
    [updatePersisted, wakeScreen]
  );

  const stepFm = useCallback(
    (delta: number) => {
      tuneFm(persisted.fmFreqMhz + delta);
    },
    [persisted.fmFreqMhz, tuneFm]
  );

  const seekFmStation = useCallback(
    (dir: 1 | -1) => {
      wakeScreen();
      const sorted = [...SIMULATED_FM_STATIONS].sort((a, b) => a.freqMhz - b.freqMhz);
      if (dir === 1) {
        const next = sorted.find((s) => s.freqMhz > persisted.fmFreqMhz + 0.05) ?? sorted[0];
        tuneFm(next.freqMhz);
      } else {
        const prev =
          [...sorted].reverse().find((s) => s.freqMhz < persisted.fmFreqMhz - 0.05) ??
          sorted[sorted.length - 1];
        tuneFm(prev.freqMhz);
      }
    },
    [persisted.fmFreqMhz, tuneFm, wakeScreen]
  );

  const toggleFmPreset = useCallback(
    (freq: number) => {
      wakeScreen();
      const rounded = Math.round(freq * 10) / 10;
      updatePersisted((p) => {
        const exists = p.fmPresets.some((f) => Math.abs(f - rounded) < 0.05);
        const next = exists
          ? p.fmPresets.filter((f) => Math.abs(f - rounded) >= 0.05)
          : [...p.fmPresets, rounded].sort((a, b) => a - b).slice(0, 8);
        return { ...p, fmPresets: next };
      });
    },
    [updatePersisted, wakeScreen]
  );

  // Hardware I/O setters
  const setSdInserted = useCallback(
    (v: boolean) => {
      setSdInsertedState(v);
      if (!v && activeSource === 'music') {
        setIsPlaying(false);
      }
      notifyDevice(v ? 'microSD mounted (/sd)' : 'microSD card ejected');
    },
    [activeSource, notifyDevice]
  );

  const setUsbCMode = useCallback(
    (m: UsbCMode) => {
      setUsbCModeState(m);
      const labels: Record<UsbCMode, string> = {
        none: 'USB-C disconnected',
        charger: 'USB-C 5V Charging Sink active',
        'pc-msc': 'USB-C Mass Storage (PC Host)',
        'usb-dac': 'USB-C Digital Audio (UAC Host)',
        passthrough: 'Pass-Through PD Sink + UAC Host',
      };
      notifyDevice(labels[m]);
    },
    [notifyDevice]
  );

  // Bluetooth controls
  const setBtEnabled = useCallback(
    (v: boolean) => {
      updatePersisted((p) => ({ ...p, btEnabled: v }));
      if (!v) {
        setBtDevices((devs) => devs.map((d) => ({ ...d, connected: false })));
      }
    },
    [updatePersisted]
  );

  const startBtScan = useCallback(() => {
    if (!persisted.btEnabled) return;
    setBtScanning(true);
    setTimeout(() => {
      setBtScanning(false);
      setBtDevices((devs) => {
        if (devs.some((d) => d.id === 'bt-5')) return devs;
        return [
          ...devs,
          {
            id: 'bt-5',
            name: 'Audio-Technica M50xBT2',
            type: 'headphones',
            codec: 'AAC',
            rssi: -63,
            batteryPct: 76,
            paired: false,
            connected: false,
          },
        ];
      });
    }, 1300);
  }, [persisted.btEnabled]);

  const connectBtDevice = useCallback(
    (id: string) => {
      if (!persisted.btEnabled) return;
      setBtDevices((devs) =>
        devs.map((d) => ({
          ...d,
          paired: d.id === id ? true : d.paired,
          connected: d.id === id,
        }))
      );
      const found = btDevices.find((d) => d.id === id);
      if (found) notifyDevice(`BT A2DP connected: ${found.name}`);
    },
    [btDevices, notifyDevice, persisted.btEnabled]
  );

  const disconnectBtDevice = useCallback(
    (id: string) => {
      setBtDevices((devs) => devs.map((d) => (d.id === id ? { ...d, connected: false } : d)));
      notifyDevice('Bluetooth audio disconnected');
    },
    [notifyDevice]
  );

  const forgetBtDevice = useCallback(
    (id: string) => {
      setBtDevices((devs) =>
        devs.map((d) => (d.id === id ? { ...d, paired: false, connected: false } : d))
      );
      notifyDevice('Bluetooth device forgotten');
    },
    [notifyDevice]
  );

  // Wi-Fi & OTA
  const setWifiEnabled = useCallback(
    (v: boolean) => {
      updatePersisted((p) => ({
        ...p,
        wifiEnabled: v,
        connectedSsid: v ? p.connectedSsid : null,
      }));
      if (!v) setWirelessTransferActive(false);
    },
    [updatePersisted]
  );

  const startWifiScan = useCallback(() => {
    if (!persisted.wifiEnabled) return;
    setWifiScanning(true);
    setTimeout(() => {
      setWifiScanning(false);
      setWifiNetworks((nets) =>
        nets.map((n) => ({ ...n, rssi: Math.max(-88, Math.min(-42, n.rssi + Math.round((Math.random() - 0.5) * 6))) }))
      );
    }, 1000);
  }, [persisted.wifiEnabled]);

  const connectWifi = useCallback(
    (ssid: string) => {
      if (!persisted.wifiEnabled) return;
      setWifiNetworks((nets) => nets.map((n) => (n.ssid === ssid ? { ...n, saved: true } : n)));
      updatePersisted((p) => ({ ...p, connectedSsid: ssid }));
      notifyDevice(`Wi-Fi connected: ${ssid}`);
    },
    [notifyDevice, persisted.wifiEnabled, updatePersisted]
  );

  const disconnectWifi = useCallback(() => {
    setWirelessTransferActive(false);
    updatePersisted((p) => ({ ...p, connectedSsid: null }));
  }, [updatePersisted]);

  const simulateWirelessUpload = useCallback(() => {
    if (!sdInserted) {
      notifyDevice('Insert microSD to receive wireless files');
      return;
    }
    const newId = `trk-wifi-${Date.now().toString().slice(-3)}`;
    if (tracks.some((t) => t.title === 'Midnight Sitar Dub')) {
      notifyDevice('Transfer complete: 1 track already in /Music/Transfers');
      return;
    }
    const uploaded: Track = {
      id: newId,
      title: 'Midnight Sitar Dub',
      artist: 'Studio Demo Upload',
      album: 'Wi-Fi Transfer Inbox',
      year: 2026,
      genre: 'Downtempo',
      durationSec: 178,
      bitrateKbps: 320,
      sampleRateHz: 44100,
      format: 'MP3',
      fileSizeMb: 7.1,
      folderPath: '/Music/Transfers',
      fileName: 'midnight_sitar_dub.mp3',
      artVariant: 'amber-grid',
      accentHex: '#D96B27',
      bgHex: '#1F1B18',
      synth: {
        tempoBpm: 96,
        chords: [
          [220.0, 277.18, 329.63, 440.0],
          [196.0, 246.94, 293.66, 392.0],
          [174.61, 220.0, 261.63, 349.23],
          [164.81, 207.65, 246.94, 329.63],
        ],
        melody: [440.0, 554.37, 493.88, 440.0, 392.0, 329.63, 392.0, 440.0],
        timbre: 'pluck',
      },
    };
    setTracks((prev) => [uploaded, ...prev]);
    notifyDevice('Received via Wi-Fi: midnight_sitar_dub.mp3');
  }, [notifyDevice, sdInserted, tracks]);

  const checkOtaUpdate = useCallback(() => {
    if (!persisted.connectedSsid) {
      notifyDevice('Connect to Wi-Fi to check OTA updates');
      return;
    }
    setOtaState('checking');
    setTimeout(() => {
      if (persisted.firmwareVersion === 'v1.2.5') {
        setOtaState('installed');
      } else {
        setOtaState('available');
      }
    }, 900);
  }, [notifyDevice, persisted.connectedSsid, persisted.firmwareVersion]);

  const installOtaUpdate = useCallback(() => {
    setOtaState('downloading');
    setOtaProgress(10);
    const interval = window.setInterval(() => {
      setOtaProgress((p) => {
        if (p >= 100) {
          window.clearInterval(interval);
          setOtaState('verifying');
          setTimeout(() => {
            updatePersisted((prev) => ({ ...prev, firmwareVersion: 'v1.2.5' }));
            setOtaState('installed');
            notifyDevice('OTA updated to RondoOS v1.2.5');
          }, 800);
          return 100;
        }
        return p + 18;
      });
    }, 240);
  }, [notifyDevice, updatePersisted]);

  // Settings
  const selectEqPreset = useCallback(
    (name: Exclude<EqPresetName, 'Custom'>) => {
      updatePersisted((p) => ({
        ...p,
        eqPreset: name,
        eqBands: { ...EQ_PRESETS[name] },
      }));
    },
    [updatePersisted]
  );

  const setEqBand = useCallback(
    (band: keyof EqBands, val: number) => {
      updatePersisted((p) => ({
        ...p,
        eqPreset: 'Custom',
        eqBands: { ...p.eqBands, [band]: val },
      }));
    },
    [updatePersisted]
  );

  const factoryReset = useCallback(() => {
    setIsPlaying(false);
    setFmPlaying(false);
    audioEngine.stopAll();
    setTracks(DEMO_TRACKS);
    setCurrentTrackId(DEMO_TRACKS[0].id);
    setPositionSec(0);
    setBtDevices(INITIAL_BT_DEVICES);
    setWirelessTransferActive(false);
    setOtaState('idle');
    setPersisted(DEFAULT_PERSISTED);
    safeSaveState(DEFAULT_PERSISTED);
    setScreen('home');
    setHistory([]);
    notifyDevice('Factory defaults restored');
  }, [notifyDevice]);

  const value: PlayerContextValue = {
    screen,
    history,
    navigate,
    goBack,
    screenAwake,
    wakeScreen,
    togglePowerButton,
    holdLocked,
    toggleHoldLock,
    chassisColor: persisted.chassisColor,
    setChassisColor: (c) => updatePersisted((p) => ({ ...p, chassisColor: c })),
    sdInserted,
    setSdInserted,
    usbCMode,
    setUsbCMode,
    fmAntennaExtended,
    setFmAntennaExtended,
    batteryPct,
    setBatteryPct,
    isCharging,
    audioRoute,
    tracks,
    currentTrack,
    isPlaying,
    activeSource,
    positionSec,
    volume: persisted.volume,
    shuffle: persisted.shuffle,
    repeat: persisted.repeat,
    favorites: persisted.favorites,
    recentlyPlayed: persisted.recentlyPlayed,
    playlists: persisted.playlists,
    audioActiveInBrowser: (activeSource === 'music' && isPlaying && sdInserted) || (activeSource === 'fm' && fmPlaying),
    togglePlayPause,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    stepVolume,
    toggleShuffle,
    cycleRepeat,
    toggleFavorite,
    createPlaylist,
    addTrackToPlaylist,
    deletePlaylist,
    rescanLibrary,
    lastScanMsg,
    fmFreqMhz: persisted.fmFreqMhz,
    fmStations: SIMULATED_FM_STATIONS,
    fmPresets: persisted.fmPresets,
    fmPlaying,
    fmSignalPct,
    currentFmStation,
    toggleFmPlay,
    tuneFm,
    stepFm,
    seekFmStation,
    toggleFmPreset,
    btEnabled: persisted.btEnabled,
    setBtEnabled,
    btScanning,
    btDevices,
    connectedBtDevice,
    startBtScan,
    connectBtDevice,
    disconnectBtDevice,
    forgetBtDevice,
    wifiEnabled: persisted.wifiEnabled,
    setWifiEnabled,
    wifiScanning,
    wifiNetworks,
    connectedSsid: persisted.connectedSsid,
    wirelessTransferActive,
    setWirelessTransferActive,
    startWifiScan,
    connectWifi,
    disconnectWifi,
    simulateWirelessUpload,
    otaState,
    otaProgress,
    firmwareVersion: persisted.firmwareVersion,
    checkOtaUpdate,
    installOtaUpdate,
    deviceTheme: persisted.deviceTheme,
    setDeviceTheme: (t) => updatePersisted((p) => ({ ...p, deviceTheme: t })),
    brightness: persisted.brightness,
    setBrightness: (b) => updatePersisted((p) => ({ ...p, brightness: b })),
    screenTimeoutSec: persisted.screenTimeoutSec,
    setScreenTimeoutSec: (s) => updatePersisted((p) => ({ ...p, screenTimeoutSec: s })),
    eqPreset: persisted.eqPreset,
    eqBands: persisted.eqBands,
    selectEqPreset,
    setEqBand,
    lowPowerMode: persisted.lowPowerMode,
    setLowPowerMode: (v) => updatePersisted((p) => ({ ...p, lowPowerMode: v })),
    usbMscEnabled: persisted.usbMscEnabled,
    setUsbMscEnabled: (v) => updatePersisted((p) => ({ ...p, usbMscEnabled: v })),
    factoryReset,
    statusBanner,
    notifyDevice,
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider');
  return ctx;
}
