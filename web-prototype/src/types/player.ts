export type DeviceScreen =
  | 'home'
  | 'now-playing'
  | 'library'
  | 'radio'
  | 'bluetooth'
  | 'wifi'
  | 'storage'
  | 'settings';

export type ChassisColor = 'graphite' | 'silver' | 'cream' | 'black';

export type UsbCMode = 'none' | 'charger' | 'pc-msc' | 'usb-dac' | 'passthrough';

export type AudioOutputRoute = 'internal-monitor' | 'bt-a2dp' | 'usb-c-dac';

export type RepeatMode = 'off' | 'all' | 'one';

export type LibraryCategory =
  | 'all'
  | 'artists'
  | 'albums'
  | 'genres'
  | 'playlists'
  | 'recent'
  | 'favorites'
  | 'folders';

export type EqPresetName = 'Flat' | 'Warm Analog' | 'Vocal Clarity' | 'Bass Boost' | 'Late Night' | 'Custom';

export type ArtVariant =
  | 'bauhaus-sun'
  | 'blue-note'
  | 'tape-reel'
  | 'amber-grid'
  | 'slate-wave'
  | 'vinyl-rings';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  genre: string;
  durationSec: number;
  bitrateKbps: number;
  sampleRateHz: number;
  format: 'MP3' | 'FLAC';
  fileSizeMb: number;
  folderPath: string;
  fileName: string;
  artVariant: ArtVariant;
  accentHex: string;
  bgHex: string;
  /** Web Audio synthesis parameters for browser playback simulation */
  synth: {
    tempoBpm: number;
    chords: number[][];
    melody: number[];
    timbre: 'rhodes' | 'synth' | 'pluck' | 'pad';
  };
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
}

export interface FmStation {
  freqMhz: number;
  name: string;
  genre: string;
  baseSignal: number; // 0-100 when antenna extended
  toneHz: number;
}

export interface BluetoothDevice {
  id: string;
  name: string;
  type: 'headphones' | 'speaker' | 'earbuds' | 'car';
  codec: 'AAC' | 'SBC' | 'LC3';
  rssi: number;
  batteryPct?: number;
  paired: boolean;
  connected: boolean;
}

export interface WifiNetwork {
  ssid: string;
  rssi: number;
  security: 'WPA2' | 'WPA3' | 'Open';
  saved: boolean;
}

export type OtaState = 'idle' | 'checking' | 'available' | 'downloading' | 'verifying' | 'installed';

export interface EqBands {
  hz60: number;   // -6 to +6 dB
  hz230: number;
  hz910: number;
  khz3_6: number;
  khz14: number;
}
