import {
  ChevronLeft,
  Home,
  Lock,
  Minus,
  Pause,
  Play,
  Plus,
  Power,
  SkipBack,
  SkipForward,
  Unlock,
} from 'lucide-react';
import { BluetoothScreen } from '@/components/device/BluetoothScreen';
import { HomeScreen } from '@/components/device/HomeScreen';
import { LibraryScreen } from '@/components/device/LibraryScreen';
import { NowPlayingScreen } from '@/components/device/NowPlayingScreen';
import { RadioScreen } from '@/components/device/RadioScreen';
import { SettingsScreen } from '@/components/device/SettingsScreen';
import { StatusBar } from '@/components/device/StatusBar';
import { StorageScreen } from '@/components/device/StorageScreen';
import { WifiScreen } from '@/components/device/WifiScreen';
import { usePlayer } from '@/context/PlayerContext';
import type { ChassisColor } from '@/types/player';

const CHASSIS_STYLES: Record<
  ChassisColor,
  {
    name: string;
    bodyBg: string;
    bodyBorder: string;
    bezelBg: string;
    buttonBg: string;
    buttonText: string;
    silkText: string;
    swatch: string;
  }
> = {
  graphite: {
    name: 'Anodized Graphite',
    bodyBg: 'bg-gradient-to-b from-[#494A4D] via-[#3B3C3F] to-[#2E2F32]',
    bodyBorder: 'border-[#5B5D61]',
    bezelBg: 'bg-[#121213]',
    buttonBg: 'bg-[#2C2D30] border-[#525459] hover:bg-[#383A3E]',
    buttonText: 'text-[#DFDCD6]',
    silkText: 'text-[#CFCBC4]/75',
    swatch: '#3E3F42',
  },
  silver: {
    name: 'Brushed Silver',
    bodyBg: 'bg-gradient-to-b from-[#DFDFDC] via-[#CDCDC9] to-[#BCBCB7]',
    bodyBorder: 'border-[#ECECE9]',
    bezelBg: 'bg-[#161617]',
    buttonBg: 'bg-[#C4C4BF] border-[#A7A7A1] hover:bg-[#D1D1CC]',
    buttonText: 'text-[#242321]',
    silkText: 'text-[#2C2B28]/70',
    swatch: '#D4D4D0',
  },
  cream: {
    name: 'Warm Cream',
    bodyBg: 'bg-gradient-to-b from-[#EDE6D8] via-[#E1D8C7] to-[#D2C7B4]',
    bodyBorder: 'border-[#F5EFE3]',
    bezelBg: 'bg-[#171513]',
    buttonBg: 'bg-[#D7CCB8] border-[#BBAE98] hover:bg-[#DFD5C3]',
    buttonText: 'text-[#2D2823]',
    silkText: 'text-[#3B342D]/75',
    swatch: '#E4DBC9',
  },
  black: {
    name: 'Matte Obsidian',
    bodyBg: 'bg-gradient-to-b from-[#232324] via-[#19191A] to-[#111112]',
    bodyBorder: 'border-[#333336]',
    bezelBg: 'bg-[#09090A]',
    buttonBg: 'bg-[#1E1E20] border-[#343438] hover:bg-[#2A2A2D]',
    buttonText: 'text-[#DCDAD5]',
    silkText: 'text-[#A8A49E]/75',
    swatch: '#19191B',
  },
};

export function DeviceChassis() {
  const {
    screen,
    navigate,
    goBack,
    screenAwake,
    wakeScreen,
    togglePowerButton,
    holdLocked,
    toggleHoldLock,
    chassisColor,
    deviceTheme,
    brightness,
    isPlaying,
    fmPlaying,
    activeSource,
    togglePlayPause,
    nextTrack,
    prevTrack,
    seekFmStation,
    stepVolume,
    sdInserted,
    setSdInserted,
    usbCMode,
    setUsbCMode,
    isCharging,
    fmAntennaExtended,
    setFmAntennaExtended,
    statusBanner,
  } = usePlayer();

  const style = CHASSIS_STYLES[chassisColor];
  const isDark = deviceTheme === 'dark';

  const handlePhysicalPrev = () => {
    if (holdLocked) return;
    if (activeSource === 'fm') seekFmStation(-1);
    else prevTrack();
  };

  const handlePhysicalNext = () => {
    if (holdLocked) return;
    if (activeSource === 'fm') seekFmStation(1);
    else nextTrack();
  };

  const handlePhysicalPlay = () => {
    if (holdLocked) return;
    togglePlayPause();
  };

  const cycleUsbSim = () => {
    const order: typeof usbCMode[] = ['none', 'charger', 'pc-msc', 'usb-dac', 'passthrough'];
    const next = order[(order.indexOf(usbCMode) + 1) % order.length];
    setUsbCMode(next);
  };

  return (
    <div className="flex flex-col items-center select-none">
      {/* Top Edge Hardware Buttons & Antenna Lug */}
      <div className="w-full max-w-[660px] flex items-end justify-between px-12 mb-0 z-10">
        {/* FM Antenna / Lanyard Pin */}
        <button
          type="button"
          onClick={() => setFmAntennaExtended(!fmAntennaExtended)}
          data-testid="hw-fm-antenna"
          title="Click to toggle FM antenna / lanyard wire extension"
          className="flex items-end gap-1.5 group cursor-pointer"
        >
          <div
            className={`w-5 rounded-t-sm border border-b-0 transition-all ${
              fmAntennaExtended ? 'h-5 bg-[#D96B27] border-[#B45318]' : 'h-2 bg-[#6A6B6E] border-[#4E4F52]'
            }`}
          />
          <span className="text-[10px] font-mono text-muted-foreground pb-0.5 group-hover:text-foreground">
            FM ANT {fmAntennaExtended ? 'EXT' : 'RET'}
          </span>
        </button>

        {/* Top Volume Rocker & Power/Wake */}
        <div className="flex items-end gap-3">
          <div className="flex items-end gap-0.5">
            <button
              type="button"
              onClick={() => !holdLocked && stepVolume(-6)}
              data-testid="hw-vol-down"
              title="Hardware Volume -"
              className="h-2.5 w-8 rounded-t-sm bg-[#3C3D40] border border-b-0 border-[#5E6066] hover:bg-[#525459] active:translate-y-[1px] flex items-center justify-center text-white/80"
            >
              <Minus className="w-2.5 h-2.5" />
            </button>
            <button
              type="button"
              onClick={() => !holdLocked && stepVolume(6)}
              data-testid="hw-vol-up"
              title="Hardware Volume +"
              className="h-2.5 w-8 rounded-t-sm bg-[#3C3D40] border border-b-0 border-[#5E6066] hover:bg-[#525459] active:translate-y-[1px] flex items-center justify-center text-white/80"
            >
              <Plus className="w-2.5 h-2.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleHoldLock}
            data-testid="hw-hold-switch"
            title="Toggle HOLD button lock"
            className={`h-2.5 w-8 rounded-t-sm border border-b-0 flex items-center justify-center transition-colors ${
              holdLocked
                ? 'bg-[#D96B27] border-[#B45318] text-white'
                : 'bg-[#3C3D40] border-[#5E6066] text-white/75 hover:bg-[#525459]'
            }`}
          >
            {holdLocked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
          </button>

          <button
            type="button"
            onClick={togglePowerButton}
            data-testid="hw-power-btn"
            title="Power / Screen Sleep-Wake"
            className="h-3 w-10 rounded-t-sm bg-[#D96B27] border border-b-0 border-[#A64D16] hover:bg-[#E47832] active:translate-y-[1px] flex items-center justify-center text-white"
          >
            <Power className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Main Machined Unibody Enclosure (96 x 60 mm aspect ~ 1.6:1) */}
      <div
        className={`relative rounded-[26px] border-2 p-4 sm:p-5 shadow-2xl brushed-metal transition-colors duration-300 ${style.bodyBg} ${style.bodyBorder}`}
      >
        {/* Left Edge: microSD Push-Push Tray */}
        <button
          type="button"
          onClick={() => setSdInserted(!sdInserted)}
          data-testid="hw-sd-slot"
          title="Click to simulate inserting/ejecting microSD card"
          className={`hidden sm:flex absolute -left-[7px] top-1/2 -translate-y-1/2 w-[7px] h-16 rounded-l-sm border border-r-0 items-center justify-center transition-colors ${
            sdInserted
              ? 'bg-[#323336] border-[#525459]'
              : 'bg-[#D96B27] border-[#B45318]'
          }`}
        >
          <span className="sr-only">microSD Slot</span>
        </button>

        {/* Inner Faceplate: Flush 480x320 Glass Screen + Tactile Right Deck */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4">
          {/* Flush Black Cover Glass Bezel */}
          <div className={`rounded-[14px] p-2.5 sm:p-3 border border-black/40 shadow-inner ${style.bezelBg}`}>
            {/* Exact 480x320 Logical Pixel Touchscreen */}
            <div
              className="relative w-[336px] h-[224px] sm:w-[480px] sm:h-[320px] rounded-[6px] overflow-hidden"
              style={{ containerType: 'inline-size' }}
            >
              {/* Scale wrapper on narrow mobile screens so 480x320 layout stays pixel-exact */}
              <div
                className={`w-[480px] h-[320px] origin-top-left scale-[0.7] sm:scale-100 flex flex-col overflow-hidden transition-colors ${
                  isDark ? 'bg-[#151412] text-[#F4EFE6]' : 'bg-[#F3EEE4] text-[#1C1917]'
                }`}
                style={{
                  filter: screenAwake ? `brightness(${Math.max(0.35, brightness / 100)})` : 'brightness(0)',
                }}
              >
                <StatusBar />

                <main className="flex-1 min-h-0 relative overflow-hidden">
                  {screen === 'home' && <HomeScreen />}
                  {screen === 'now-playing' && <NowPlayingScreen />}
                  {screen === 'library' && <LibraryScreen />}
                  {screen === 'radio' && <RadioScreen />}
                  {screen === 'bluetooth' && <BluetoothScreen />}
                  {screen === 'wifi' && <WifiScreen />}
                  {screen === 'storage' && <StorageScreen />}
                  {screen === 'settings' && <SettingsScreen />}

                  {/* Firmware Toast / Notification Banner */}
                  {statusBanner && (
                    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#1C1917]/92 text-[#F4EFE6] text-[9.5px] font-mono shadow-md pointer-events-none whitespace-nowrap z-40 border border-white/15">
                      {statusBanner}
                    </div>
                  )}
                </main>
              </div>

              {/* Screen Timeout / Sleep Overlay */}
              {!screenAwake && (
                <button
                  type="button"
                  onClick={wakeScreen}
                  data-testid="device-sleep-overlay"
                  className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center text-white/60 gap-1.5 z-50 cursor-pointer"
                >
                  <span className="text-[11px] font-mono uppercase tracking-[0.2em]">Display Sleeping</span>
                  <span className="text-[10px] opacity-65">Tap screen or press Power to wake</span>
                </button>
              )}
            </div>
          </div>

          {/* Tactile Control Deck (Right side on desktop, bottom bar on mobile) */}
          <div className="flex sm:flex-col items-center justify-between sm:h-[344px] w-full sm:w-[76px] py-1">
            {/* Minimal Silk-Screen Branding & Single Amber/Green Status Pinhole */}
            <div className="flex sm:flex-col items-center gap-2 sm:gap-1.5">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full transition-colors ${
                    isCharging
                      ? 'bg-[#D96B27] shadow-[0_0_6px_#D96B27]'
                      : isPlaying || fmPlaying
                      ? 'bg-emerald-500'
                      : 'bg-black/25'
                  }`}
                  title={isCharging ? 'Charging LED' : 'Power LED'}
                />
                <span className={`text-[9px] font-mono tracking-[0.18em] font-semibold ${style.silkText}`}>
                  RONDO
                </span>
              </div>
              <span className={`text-[8px] font-mono tracking-[0.22em] opacity-60 ${style.silkText}`}>
                M1
              </span>
            </div>

            {/* Tactile Transport & Nav Cluster */}
            <div className="flex sm:flex-col items-center gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => !holdLocked && navigate('home')}
                  data-testid="hw-btn-home"
                  title="Physical Home Key"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center active:scale-95 transition-transform shadow-sm ${style.buttonBg} ${style.buttonText}`}
                >
                  <Home className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => !holdLocked && goBack()}
                  data-testid="hw-btn-back"
                  title="Physical Back Key"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center active:scale-95 transition-transform shadow-sm ${style.buttonBg} ${style.buttonText}`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handlePhysicalPrev}
                data-testid="hw-btn-prev"
                title="Physical Previous Track / Seek -"
                className={`w-11 h-9 rounded-lg border flex items-center justify-center active:scale-95 transition-transform shadow-sm ${style.buttonBg} ${style.buttonText}`}
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handlePhysicalPlay}
                data-testid="hw-btn-playpause"
                title="Physical Play / Pause (with tactile index bump)"
                className="relative w-12 h-12 rounded-full bg-[#D96B27] border border-[#A64D16] text-white flex items-center justify-center active:scale-95 transition-transform shadow-md"
              >
                {(activeSource === 'fm' ? fmPlaying : isPlaying) ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
                {/* Tactile blind-indexing dot */}
                <span className="absolute bottom-1.5 w-1 h-1 rounded-full bg-white/75" />
              </button>

              <button
                type="button"
                onClick={handlePhysicalNext}
                data-testid="hw-btn-next"
                title="Physical Next Track / Seek +"
                className={`w-11 h-9 rounded-lg border flex items-center justify-center active:scale-95 transition-transform shadow-sm ${style.buttonBg} ${style.buttonText}`}
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            <div className={`hidden sm:block text-[8px] font-mono tracking-wider opacity-50 ${style.silkText}`}>
              2.8&quot; IPS
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Edge: Recessed USB-C Port & Screw/Port Callouts */}
      <div className="w-full max-w-[660px] flex items-center justify-between px-10 -mt-[1px] z-10">
        <button
          type="button"
          onClick={() => setSdInserted(!sdInserted)}
          className="text-[10px] font-mono text-muted-foreground hover:text-foreground pt-1"
        >
          microSD: {sdInserted ? '32GB Mounted' : 'Ejected'}
        </button>

        <button
          type="button"
          onClick={cycleUsbSim}
          data-testid="hw-usbc-port"
          title="Click to cycle simulated USB-C connection"
          className="flex flex-col items-center group cursor-pointer"
        >
          <div
            className={`w-12 h-2.5 rounded-b-md border border-t-0 transition-colors ${
              usbCMode !== 'none'
                ? 'bg-[#D96B27] border-[#B45318]'
                : 'bg-[#2A2B2E] border-[#4E5056]'
            }`}
          />
          <span className="text-[10px] font-mono text-muted-foreground pt-1 group-hover:text-foreground">
            USB-C: {usbCMode === 'none' ? 'Unplugged' : usbCMode.toUpperCase()}
          </span>
        </button>
      </div>
    </div>
  );
}
