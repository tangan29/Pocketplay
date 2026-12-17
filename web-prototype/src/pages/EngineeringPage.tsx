import { useState } from 'react';
import { CheckCircle2, Cpu, FileCode2, IndianRupee, Layers, ShieldCheck, Wrench } from 'lucide-react';
import { HardwareDiagrams } from '@/components/engineering/HardwareDiagrams';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BOM_BUDGET_MVP,
  BOM_COMMERCIAL,
  DEVELOPMENT_ROADMAP,
  ESP32_S31_PIN_MAP,
  LVGL_MAPPING,
  MCU_COMPARISON,
  VALIDATION_MATRIX,
} from '@/data/engineeringData';

type EngTab = 'mcu' | 'bom' | 'diagrams' | 'firmware' | 'validation';

const ENG_TABS: { id: EngTab; label: string; icon: typeof Cpu }[] = [
  { id: 'mcu', label: 'MCU Comparison', icon: Cpu },
  { id: 'bom', label: 'Dual BOM (INR)', icon: IndianRupee },
  { id: 'diagrams', label: 'Diagrams & Pinout', icon: Layers },
  { id: 'firmware', label: 'Firmware & LVGL', icon: FileCode2 },
  { id: 'validation', label: 'Test Plan & Roadmap', icon: ShieldCheck },
];

export default function EngineeringPage() {
  const [tab, setTab] = useState<EngTab>('mcu');

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Hardware, Firmware &amp; Manufacturing Blueprint</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Grounded in Espressif ESP32-S31 Preliminary Datasheet v0.7, RDA5807M specs, and verified Indian distributor pricing.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ENG_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                data-testid={`eng-tab-${t.id}`}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border flex items-center gap-1.5 ${
                  tab === t.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-border hover:bg-accent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: MCU COMPARISON */}
      {tab === 'mcu' && (
        <div className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-base">Architectural Decision: ESP32-S31 Recommended</CardTitle>
                  <CardDescription>
                    Why ESP32-S3 alone fails (no BT Classic BR/EDR), why ESP32-WROVER fails USB-C audio/MSC, and why ESP32-S31 solves all three.
                  </CardDescription>
                </div>
                <Badge className="font-mono text-xs">Winner: ESP32-S31-WROOM-3-N16R16V</Badge>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="p-2.5 font-semibold w-44">Criterion</th>
                    <th className="p-2.5 font-semibold text-primary">A. ESP32-S31 (Recommended)</th>
                    <th className="p-2.5 font-semibold">B. ESP32-WROVER-E</th>
                    <th className="p-2.5 font-semibold">C. ESP32-S3 + BT Co-Processor</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {MCU_COMPARISON.map((row) => (
                    <tr key={row.criterion} className="align-top hover:bg-muted/30">
                      <td className="p-2.5 font-medium">{row.criterion}</td>
                      <td className="p-2.5 bg-primary/5">{row.s31}</td>
                      <td className="p-2.5 text-muted-foreground">{row.wrover}</td>
                      <td className="p-2.5 text-muted-foreground">{row.s3PlusBt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-primary">Why ESP32-S3 Alone Is Disqualified</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                ESP32-S3 supports Bluetooth 5.0 LE only—it has zero Bluetooth Classic (BR/EDR) radio or baseband. Virtually all consumer Bluetooth headphones and speakers require A2DP/AVRCP over BR/EDR.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Where ESP32-WROVER-E Fits</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                Excellent low-cost MVP fallback (~₹519 module in India) for validating BT Classic A2DP, local microSD playback, and FM radio—at the cost of omitting native USB-C UAC headphones and USB MSC.
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">ESP32-S31 Risk &amp; Mitigation</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground leading-relaxed">
                ESP32-S31 datasheet is Preliminary v0.7 and local Indian retail stocking (Robu/Evelta) lags DigiKey India (₹785.42/1pc). Mitigate by ordering EVKs early and keeping pin muxing flexible until Rev A bring-up.
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: DUAL BOM & COST OPTIMIZATION */}
      {tab === 'bom' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Version A: Budget MVP Prototype (~₹2,958 Est.)</CardTitle>
                <CardDescription>
                  Lowest expenditure using locally stocked Robu.in / Evelta / DigiKey India parts + 3D-printed housing.
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left">
                      <th className="p-2">Subsystem &amp; Part</th>
                      <th className="p-2">Est. INR</th>
                      <th className="p-2">Status / Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {BOM_BUDGET_MVP.map((b) => (
                      <tr key={b.subsystem} className="align-top">
                        <td className="p-2">
                          <div className="font-semibold">{b.subsystem}</div>
                          <div className="text-muted-foreground">{b.part}</div>
                        </td>
                        <td className="p-2 font-mono whitespace-nowrap">{b.unitInr}</td>
                        <td className="p-2">
                          <Badge variant="outline" className="text-[10px] mb-1">
                            {b.status}
                          </Badge>
                          <div className="text-[11px] text-muted-foreground">{b.source}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Version B: Commercial Edition (~₹3,580–₹4,120 @ 1ku Est.)</CardTitle>
                <CardDescription>
                  ESP32-S31 single-SoC, USB-C UAC + PD DR_Swap, 480×320 IPS capacitive touch, and CNC 6061-T6 housing.
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left">
                      <th className="p-2">Subsystem &amp; Part</th>
                      <th className="p-2">Est. INR</th>
                      <th className="p-2">Status / Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {BOM_COMMERCIAL.map((b) => (
                      <tr key={b.subsystem} className="align-top">
                        <td className="p-2">
                          <div className="font-semibold">{b.subsystem}</div>
                          <div className="text-muted-foreground">{b.part}</div>
                        </td>
                        <td className="p-2 font-mono whitespace-nowrap">{b.unitInr}</td>
                        <td className="p-2">
                          <Badge variant="outline" className="text-[10px] mb-1">
                            {b.status}
                          </Badge>
                          <div className="text-[11px] text-muted-foreground">{b.source}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Cost-Optimization Discipline: Intentionally Deferred Features (Post-v1)</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {[
                { name: 'OLED Display', reason: 'Adds ₹900+ BOM, burn-in risk on static playback bars, and custom MOQ glass.' },
                { name: 'Balanced 4.4 mm Pentaconn', reason: 'Requires differential amp stage + thick jack; USB-C DAC handles audiophile upgrades.' },
                { name: 'Qi Wireless Charging', reason: 'Adds RX coil, ferrite sheet, thermal rise inside aluminum shell, and ~₹350 BOM.' },
                { name: 'Internet Radio / Cloud Sync', reason: 'Keep Wi-Fi purely for LAN drag-and-drop + signed OTA first; add shoutcast via OTA later.' },
              ].map((d) => (
                <div key={d.name} className="rounded border p-2.5 bg-background">
                  <div className="font-semibold">{d.name}</div>
                  <p className="text-muted-foreground mt-1 leading-relaxed">{d.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: DIAGRAMS & PIN MAPPING */}
      {tab === 'diagrams' && (
        <div className="space-y-6">
          <HardwareDiagrams />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">ESP32-S31-WROOM-3 Pin Mapping Plan</CardTitle>
              <CardDescription>
                Fixed hardware pins verified against Espressif Preliminary Datasheet v0.7; GPIO-matrix assignments flagged for Rev A bring-up verification.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="p-2.5">Subsystem</th>
                    <th className="p-2.5">Signals</th>
                    <th className="p-2.5">ESP32-S31 Pin / GPIO</th>
                    <th className="p-2.5">Connected IC / Load</th>
                    <th className="p-2.5">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {ESP32_S31_PIN_MAP.map((row) => (
                    <tr key={row.functionGroup}>
                      <td className="p-2.5 font-semibold">{row.functionGroup}</td>
                      <td className="p-2.5 font-mono">{row.signal}</td>
                      <td className="p-2.5 font-mono">{row.modulePin}</td>
                      <td className="p-2.5 text-muted-foreground">{row.targetIc}</td>
                      <td className="p-2.5">
                        <Badge
                          variant={row.verification === 'Datasheet Fixed' ? 'default' : 'outline'}
                          className="text-[10px]"
                        >
                          {row.verification}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: FIRMWARE & LVGL */}
      {tab === 'firmware' && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">ESP-IDF FreeRTOS Firmware Task Architecture</CardTitle>
              <CardDescription>
                Deterministic dual-core partitioning: Core 0 handles wireless/USB stacks; Core 1 handles real-time audio decode &amp; 60 fps LVGL rendering.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {[
                {
                  task: 'audio_decode_task (Core 1, Prio 20)',
                  detail: 'Streams 32 KB ring buffers from FAT32 SDIO -> libhelix MP3 decode -> 5-band biquad EQ -> I2S DMA / UAC ISO TX / BT A2DP source.',
                },
                {
                  task: 'lvgl_ui_task (Core 1, Prio 10)',
                  detail: 'Runs lv_timer_handler() at 16 ms cadence, PPA 2D blit to ST7796S SPI/8080 DMA, FT6236/GT911 I2C touch input driver.',
                },
                {
                  task: 'bt_a2dp_task (Core 0, Prio 18)',
                  detail: 'Manages BR/EDR Classic pairing, A2DP source SBC/AAC media stream, and AVRCP 1.6 play/pause/metadata sync.',
                },
                {
                  task: 'usb_otg_task (Core 0, Prio 16)',
                  detail: 'TinyUSB dual-role manager: UAC 1.0/2.0 Host for USB-C DACs; USB MSC Device exposing microSD to PC; FUSB302B PD DR_Swap state machine.',
                },
                {
                  task: 'wifi_ota_http_task (Core 0, Prio 8)',
                  detail: 'On-demand 802.11ax STA/SoftAP, local HTTP upload server (mDNS rondo.local), and signed dual-partition esp_ota rollback updater.',
                },
                {
                  task: 'power_pmic_task (LP / Core 0, Prio 5)',
                  detail: 'Polls MAX17048 SoC & BQ24075 charge status, manages screen backlight timeout, Hold lock, and ULP-RISC-V deep sleep.',
                },
              ].map((t) => (
                <div key={t.task} className="rounded-md border p-3 bg-background space-y-1">
                  <div className="font-mono font-semibold text-primary">{t.task}</div>
                  <p className="text-muted-foreground leading-relaxed">{t.detail}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">React Prototype → Embedded LVGL 9.x Translation Matrix</CardTitle>
              <CardDescription>
                Every screen and component in this simulator maps 1-to-1 to LVGL widgets and PSRAM buffer budgets.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="p-2.5">UI Module</th>
                    <th className="p-2.5">Prototype Component</th>
                    <th className="p-2.5">LVGL 9.x Primitives</th>
                    <th className="p-2.5">PSRAM / DMA Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {LVGL_MAPPING.map((m) => (
                    <tr key={m.uiModule} className="align-top">
                      <td className="p-2.5 font-semibold">{m.uiModule}</td>
                      <td className="p-2.5 font-mono text-primary">{m.reactComponent}</td>
                      <td className="p-2.5 font-mono text-[11px]">{m.lvglWidgets}</td>
                      <td className="p-2.5 text-muted-foreground">{m.memoryStrategy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: VALIDATION & ROADMAP */}
      {tab === 'validation' && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">13-Point Verification &amp; Bench Validation Matrix</CardTitle>
              <CardDescription>
                Explicitly separates browser-simulated interactions from firmware architecture and physical EVT/DVT bench validation.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-xs border-collapse min-w-[720px]">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="p-2.5">ID</th>
                    <th className="p-2.5">Test Area</th>
                    <th className="p-2.5">Test Procedure</th>
                    <th className="p-2.5">Pass Criteria</th>
                    <th className="p-2.5">Current Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {VALIDATION_MATRIX.map((v) => (
                    <tr key={v.id} className="align-top">
                      <td className="p-2.5 font-mono font-semibold">{v.id}</td>
                      <td className="p-2.5 font-semibold">{v.testArea}</td>
                      <td className="p-2.5 text-muted-foreground">{v.procedure}</td>
                      <td className="p-2.5">{v.passCriteria}</td>
                      <td className="p-2.5 whitespace-nowrap">
                        <Badge
                          variant={
                            v.status === 'Browser Simulated'
                              ? 'secondary'
                              : v.status === 'Firmware Architected'
                              ? 'outline'
                              : 'destructive'
                          }
                          className="text-[10px]"
                        >
                          {v.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {DEVELOPMENT_ROADMAP.map((r) => (
              <Card key={r.phase}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-primary flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" />
                    <span>{r.phase}</span>
                  </CardTitle>
                  <CardDescription className="text-xs font-medium text-foreground">{r.focus}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-1.5 text-xs text-muted-foreground">
                  {r.deliverables.map((d) => (
                    <div key={d} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
