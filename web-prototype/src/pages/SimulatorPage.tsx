import {
  Battery,
  Bluetooth,
  Cpu,
  HardDrive,
  Info,
  Layers,
  Radio,
  Usb,
  Volume2,
  Wifi,
} from 'lucide-react';
import { DeviceChassis } from '@/components/device/DeviceChassis';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlayer } from '@/context/PlayerContext';
import type { ChassisColor, DeviceScreen, UsbCMode } from '@/types/player';

const SCREEN_QUICK_NAV: { id: DeviceScreen; label: string }[] = [
  { id: 'home', label: '1. Home' },
  { id: 'now-playing', label: '2. Now Playing' },
  { id: 'library', label: '3. Library' },
  { id: 'radio', label: '4. FM Radio' },
  { id: 'bluetooth', label: '5. Bluetooth' },
  { id: 'wifi', label: '6. Wi-Fi & OTA' },
  { id: 'storage', label: '7. Storage' },
  { id: 'settings', label: '8. Settings' },
];

const CHASSIS_OPTIONS: { id: ChassisColor; label: string; hex: string }[] = [
  { id: 'graphite', label: 'Graphite', hex: '#3E3F42' },
  { id: 'silver', label: 'Silver', hex: '#CFD0CC' },
  { id: 'cream', label: 'Cream', hex: '#E3DAC8' },
  { id: 'black', label: 'Black', hex: '#19191B' },
];

const USBC_OPTIONS: { id: UsbCMode; label: string }[] = [
  { id: 'none', label: 'Unplugged' },
  { id: 'charger', label: '5V Charger' },
  { id: 'pc-msc', label: 'PC MSC' },
  { id: 'usb-dac', label: 'USB-C DAC' },
  { id: 'passthrough', label: 'PD + DAC Hub' },
];

const LVGL_SCREEN_INSPECT: Record<DeviceScreen, string> = {
  home: 'lv_screen + 26px top status bar + 1× NowPlaying lv_obj card + 3×2 lv_grid launcher buttons',
  'now-playing': 'lv_image (JPEG->PSRAM 118×118) + lv_slider (seek & vol) + flex transport row',
  library: 'lv_tabview bar (8 categories) + virtualized lv_list (PSRAM index) + lv_keyboard filter',
  radio: 'lv_scale (87.5–108 MHz) + lv_slider tuner + lv_bar RSSI + preset button matrix',
  bluetooth: 'lv_switch (BR/EDR A2DP) + lv_spinner scan + paired/available lv_list rows',
  wifi: 'lv_switch + sub-view tabs (Networks / HTTP Drop Server / Dual-slot OTA progress bar)',
  storage: 'lv_bar capacity gauge + FAT32 directory lv_list + USB MSC toggle switch',
  settings: 'Brightness/Timeout controls + 5× vertical lv_slider EQ + Factory Reset lv_msgbox',
};

export default function SimulatorPage() {
  const {
    screen,
    navigate,
    chassisColor,
    setChassisColor,
    sdInserted,
    setSdInserted,
    usbCMode,
    setUsbCMode,
    fmAntennaExtended,
    setFmAntennaExtended,
    batteryPct,
    setBatteryPct,
    audioActiveInBrowser,
    audioRoute,
    activeSource,
  } = usePlayer();

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 space-y-5">
      {/* Compact Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">RONDO M1 Interactive Prototype</h1>
            <Badge variant="outline" className="font-mono text-[11px]">
              2.8&quot; 480×320 Touch · ESP32-S31 Target
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Click directly on the 480×320 touchscreen or use the machined chassis buttons, USB-C port, and microSD tray.
          </p>
        </div>

        {/* Finish Swatches */}
        <div className="flex items-center gap-2 bg-card border border-card-border px-3 py-1.5 rounded-md">
          <span className="text-xs font-mono text-muted-foreground">Chassis:</span>
          {CHASSIS_OPTIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setChassisColor(c.id)}
              data-testid={`sim-color-${c.id}`}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium border transition-colors ${
                chassisColor === c.id
                  ? 'border-primary bg-primary/10 text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/25"
                style={{ backgroundColor: c.hex }}
              />
              <span className="hidden sm:inline">{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Hardware Device Stage + I/O Dock */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Device Stage */}
        <div className="rounded-xl border border-border bg-card/60 p-4 sm:p-8 flex flex-col items-center justify-center min-h-[480px]">
          <DeviceChassis />

          {/* Audio Engine Status Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-background font-mono text-[11px]">
              <Volume2 className={`w-3.5 h-3.5 ${audioActiveInBrowser ? 'text-primary' : 'opacity-50'}`} />
              <span>
                Web Audio Synth: {audioActiveInBrowser ? (activeSource === 'fm' ? 'FM Tuner Live' : 'Playing') : 'Idle'}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border bg-background font-mono text-[11px]">
              <Cpu className="w-3.5 h-3.5 text-primary" />
              <span>Route: {audioRoute}</span>
            </span>
          </div>
        </div>

        {/* Hardware I/O Simulation & Screen Inspector Dock */}
        <div className="space-y-4">
          {/* Quick Screen Switcher */}
          <Card>
            <CardHeader className="pb-2.5">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-primary" />
                <span>Firmware Screens (8/8)</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Navigate via touchscreen or jump directly to inspect any screen.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-1.5">
              {SCREEN_QUICK_NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  data-testid={`quicknav-${item.id}`}
                  className={`px-2.5 py-1.5 rounded text-xs font-medium text-left border ${
                    screen === item.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-border hover:bg-accent'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Hardware I/O Bench Controls */}
          <Card>
            <CardHeader className="pb-2.5">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Usb className="w-4 h-4 text-primary" />
                <span>Simulated Hardware I/O</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Inject physical port, storage, antenna, and battery events.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs">
              {/* USB-C Role */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium flex items-center gap-1.5">
                    <Usb className="w-3.5 h-3.5 text-muted-foreground" /> USB-C Receptacle
                  </span>
                  <span className="font-mono text-[11px] text-primary">{usbCMode}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {USBC_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUsbCMode(opt.id)}
                      data-testid={`io-usbc-${opt.id}`}
                      className={`px-2 py-1 rounded text-[11px] border ${
                        usbCMode === opt.id
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-background border-border hover:bg-accent'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* microSD & FM Antenna */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSdInserted(!sdInserted)}
                  data-testid="io-toggle-sd"
                  className={`p-2 rounded border text-left transition-colors ${
                    sdInserted ? 'border-emerald-600/40 bg-emerald-500/10' : 'border-destructive/50 bg-destructive/10'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <HardDrive className="w-3.5 h-3.5" />
                    <span>microSD</span>
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                    {sdInserted ? 'Inserted (32GB)' : 'Ejected'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFmAntennaExtended(!fmAntennaExtended)}
                  data-testid="io-toggle-antenna"
                  className={`p-2 rounded border text-left transition-colors ${
                    fmAntennaExtended ? 'border-primary/40 bg-primary/10' : 'border-border bg-background'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-medium">
                    <Radio className="w-3.5 h-3.5" />
                    <span>FM Antenna</span>
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                    {fmAntennaExtended ? 'Extended (Hi-SNR)' : 'Retracted (Low)'}
                  </div>
                </button>
              </div>

              {/* Battery Level */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium flex items-center gap-1.5">
                    <Battery className="w-3.5 h-3.5 text-muted-foreground" /> LiPo State of Charge
                  </span>
                  <span className="font-mono text-[11px] tabular-nums">{batteryPct}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={batteryPct}
                  onChange={(e) => setBatteryPct(Number(e.target.value))}
                  data-testid="io-battery-slider"
                  className="w-full h-1.5 accent-[#D96B27] cursor-pointer"
                />
              </div>
            </CardContent>
          </Card>

          {/* LVGL Target Mapping + Simulation Disclosure */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-1.5">
                <Info className="w-4 h-4 text-primary" />
                <span>LVGL Mapping &amp; Sim Boundary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              <div className="p-2 rounded border bg-background font-mono text-[11px] leading-relaxed">
                <span className="text-primary font-semibold">Active LVGL ({screen}):</span>{' '}
                {LVGL_SCREEN_INSPECT[screen]}
              </div>
              <div className="text-[11px] text-muted-foreground leading-relaxed space-y-1">
                <p>
                  <strong>Browser-Simulated:</strong> Audio synthesis &amp; 5-band EQ run on Web Audio API; BT A2DP,
                  Wi-Fi OTA, RDA5807M FM RSSI, USB-C role switching, and FAT32 microSD state are simulated in React.
                </p>
                <p className="flex items-center gap-1.5 text-foreground/80">
                  <Bluetooth className="w-3 h-3 text-primary shrink-0" />
                  <Wifi className="w-3 h-3 text-primary shrink-0" />
                  <span>No claim of live hardware attachment is made in this browser prototype.</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
