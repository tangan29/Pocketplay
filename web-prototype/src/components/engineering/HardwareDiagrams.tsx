import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type DiagramTab = 'pcb' | 'power' | 'usbc' | 'audio' | 'fm';

const DIAGRAM_TABS: { id: DiagramTab; label: string; desc: string }[] = [
  { id: 'pcb', label: 'PCB Block Diagram', desc: 'Complete ESP32-S31 SoC interconnect across storage, display, RF, audio, and power' },
  { id: 'power', label: 'Power & Charging', desc: 'BQ24075 power-path, DW01A protection, 3.3V buck, and 5V OTG boost for USB-C audio' },
  { id: 'usbc', label: 'USB-C Role Switching', desc: 'Single-port UFP Sink, PC MSC, UAC Host, and PD DR_Swap pass-through architecture' },
  { id: 'audio', label: 'Audio Signal Flow', desc: 'MP3/PCM decode -> DSP EQ -> I2S / BT A2DP / USB-C UAC / FM analog mix' },
  { id: 'fm', label: 'FM Receiver (RDA5807M)', desc: 'I2C control, independent antenna matching, and display noise isolation' },
];

export function HardwareDiagrams() {
  const [tab, setTab] = useState<DiagramTab>('pcb');
  const active = DIAGRAM_TABS.find((t) => t.id === tab)!;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">{active.label}</CardTitle>
            <CardDescription>{active.desc}</CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DIAGRAM_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                data-testid={`diagram-tab-${t.id}`}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  tab === t.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-border hover:bg-accent'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border bg-[#151412] text-[#EFE9DF] p-4 overflow-x-auto">
          <svg viewBox="0 0 780 340" className="w-full max-w-[780px] mx-auto block font-mono">
            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#D96B27" />
              </marker>
            </defs>

            {tab === 'pcb' && (
              <g>
                {/* Central SoC */}
                <rect x="275" y="96" width="230" height="148" rx="8" fill="#23201C" stroke="#D96B27" strokeWidth="2" />
                <text x="390" y="126" fill="#D96B27" fontSize="13" textAnchor="middle" fontWeight="bold">ESP32-S31-WROOM-3</text>
                <text x="390" y="146" fill="#F4EFE6" fontSize="10" textAnchor="middle">Dual RISC-V 320 MHz · 16MB PSRAM</text>
                <text x="390" y="164" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">Wi-Fi 6 · BT 5.4 + Classic BR/EDR</text>
                <text x="390" y="182" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">USB 2.0 HS OTG · SDIO · I2S · SPI</text>
                <text x="390" y="200" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">2D PPA + HW JPEG Decoder</text>
                <text x="390" y="224" fill="#D96B27" fontSize="9" textAnchor="middle">VDD = 3.3V Rail (Buck)</text>

                {/* Left peripherals */}
                <rect x="24" y="42" width="180" height="54" rx="5" fill="#1E2936" stroke="#6488B8" />
                <text x="114" y="65" fill="#F4EFE6" fontSize="11" textAnchor="middle">2.8" 480×320 IPS</text>
                <text x="114" y="81" fill="#A6C1E2" fontSize="9" textAnchor="middle">SPI / 8080 + GT911 I2C</text>
                <line x1="204" y1="69" x2="275" y2="122" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />

                <rect x="24" y="142" width="180" height="54" rx="5" fill="#202D27" stroke="#4D8A6B" />
                <text x="114" y="165" fill="#F4EFE6" fontSize="11" textAnchor="middle">microSDXC Slot</text>
                <text x="114" y="181" fill="#A6D1BA" fontSize="9" textAnchor="middle">4-bit SDIO (GPIO20–25)</text>
                <line x1="204" y1="169" x2="275" y2="169" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />

                <rect x="24" y="242" width="180" height="54" rx="5" fill="#2B241E" stroke="#B68B59" />
                <text x="114" y="265" fill="#F4EFE6" fontSize="11" textAnchor="middle">7× Tactile Keys</text>
                <text x="114" y="281" fill="#DFC7A9" fontSize="9" textAnchor="middle">LP_GPIO Wake + HOLD</text>
                <line x1="204" y1="269" x2="275" y2="218" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />

                {/* Right peripherals */}
                <rect x="576" y="42" width="180" height="54" rx="5" fill="#2E2326" stroke="#C46B7D" />
                <text x="666" y="65" fill="#F4EFE6" fontSize="11" textAnchor="middle">RDA5807M FM Tuner</text>
                <text x="666" y="81" fill="#E3A5B2" fontSize="9" textAnchor="middle">I2C + Ext/PCB Antenna</text>
                <line x1="505" y1="122" x2="576" y2="69" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />

                <rect x="576" y="142" width="180" height="54" rx="5" fill="#242733" stroke="#7A8BC7" />
                <text x="666" y="165" fill="#F4EFE6" fontSize="11" textAnchor="middle">ES8388 Codec / DAC</text>
                <text x="666" y="181" fill="#B8C4EB" fontSize="9" textAnchor="middle">I2S0 + FM Analog In</text>
                <line x1="505" y1="169" x2="576" y2="169" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />

                <rect x="576" y="242" width="180" height="54" rx="5" fill="#2B251D" stroke="#D96B27" />
                <text x="666" y="265" fill="#F4EFE6" fontSize="11" textAnchor="middle">USB-C + FUSB302B</text>
                <text x="666" y="281" fill="#F2B892" fontSize="9" textAnchor="middle">OTG_HS + BQ24075 PMIC</text>
                <line x1="505" y1="218" x2="576" y2="269" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
              </g>
            )}

            {tab === 'power' && (
              <g>
                <rect x="28" y="68" width="140" height="64" rx="6" fill="#2B241D" stroke="#D96B27" />
                <text x="98" y="96" fill="#F4EFE6" fontSize="11" textAnchor="middle">USB-C VBUS</text>
                <text x="98" y="114" fill="#B8B0A4" fontSize="9" textAnchor="middle">5V / ESD + OVP</text>

                <rect x="218" y="68" width="170" height="64" rx="6" fill="#23201C" stroke="#D96B27" strokeWidth="1.8" />
                <text x="303" y="94" fill="#D96B27" fontSize="11" textAnchor="middle" fontWeight="bold">BQ24075 PMIC</text>
                <text x="303" y="112" fill="#F4EFE6" fontSize="9" textAnchor="middle">Dynamic Power-Path + NTC</text>

                <rect x="218" y="210" width="170" height="72" rx="6" fill="#202D27" stroke="#4D8A6B" />
                <text x="303" y="236" fill="#CFE9DB" fontSize="11" textAnchor="middle">1800 mAh LiPo</text>
                <text x="303" y="253" fill="#A6D1BA" fontSize="9" textAnchor="middle">DW01A + FS8205A PCM</text>
                <text x="303" y="269" fill="#A6D1BA" fontSize="9" textAnchor="middle">+ MAX17048 Fuel Gauge</text>

                <rect x="460" y="46" width="145" height="58" rx="6" fill="#1E2936" stroke="#6488B8" />
                <text x="532" y="72" fill="#F4EFE6" fontSize="11" textAnchor="middle">3.3V Sync Buck</text>
                <text x="532" y="88" fill="#A6C1E2" fontSize="9" textAnchor="middle">TPS62203 (ESP32+TFT)</text>

                <rect x="460" y="142" width="145" height="58" rx="6" fill="#2D232A" stroke="#C46B7D" />
                <text x="532" y="168" fill="#F4EFE6" fontSize="11" textAnchor="middle">Low-Noise LDO</text>
                <text x="532" y="184" fill="#E3A5B2" fontSize="9" textAnchor="middle">3.3V Audio/FM Analog</text>

                <rect x="460" y="236" width="145" height="58" rx="6" fill="#2D241C" stroke="#D96B27" />
                <text x="532" y="262" fill="#F4EFE6" fontSize="11" textAnchor="middle">5V OTG Boost</text>
                <text x="532" y="278" fill="#F2B892" fontSize="9" textAnchor="middle">TPS61099 -&gt; USB-C DAC</text>

                <rect x="646" y="122" width="110" height="96" rx="6" fill="#23201C" stroke="#5A554E" />
                <text x="701" y="158" fill="#F4EFE6" fontSize="10" textAnchor="middle">Loads:</text>
                <text x="701" y="176" fill="#B8B0A4" fontSize="9" textAnchor="middle">SoC + Display</text>
                <text x="701" y="192" fill="#B8B0A4" fontSize="9" textAnchor="middle">FM + DAC</text>
                <text x="701" y="208" fill="#D96B27" fontSize="9" textAnchor="middle">USB Headphones</text>

                <line x1="168" y1="100" x2="218" y2="100" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="303" y1="132" x2="303" y2="210" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="388" y1="90" x2="460" y2="75" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="388" y1="106" x2="460" y2="168" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="388" y1="120" x2="460" y2="262" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="605" y1="75" x2="646" y2="148" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="605" y1="170" x2="646" y2="170" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="605" y1="265" x2="646" y2="196" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
              </g>
            )}

            {tab === 'usbc' && (
              <g>
                <rect x="28" y="122" width="150" height="96" rx="6" fill="#2B241D" stroke="#D96B27" strokeWidth="2" />
                <text x="103" y="156" fill="#F4EFE6" fontSize="12" textAnchor="middle" fontWeight="bold">SINGLE USB-C</text>
                <text x="103" y="176" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">VBUS · CC1/CC2 · D+/D-</text>
                <text x="103" y="194" fill="#D96B27" fontSize="9" textAnchor="middle">FUSB302B PD Controller</text>

                {[
                  { y: 34, title: '1. Wall Charger (UFP Sink)', sub: 'CC Rd=5.1k -> VBUS 5V -> BQ24075 Charge' },
                  { y: 108, title: '2. PC / Mac Data (UFP Device)', sub: 'OTG_HS Device -> USB MSC exposes microSD' },
                  { y: 182, title: '3. USB-C Headphones (DFP Host)', sub: '5V Boost ON -> OTG_HS Host -> UAC 1.0/2.0 Audio' },
                  { y: 256, title: '4. Pass-Through PD + Audio Hub (Verify HW)', sub: 'Power Sink + PD DR_Swap to DFP Host (Accessory Req.)' },
                ].map((mode) => (
                  <g key={mode.title}>
                    <rect x="260" y={mode.y} width="490" height="58" rx="6" fill="#201E1B" stroke="#4D473F" />
                    <text x="278" y={mode.y + 24} fill="#D96B27" fontSize="11" fontWeight="bold">{mode.title}</text>
                    <text x="278" y={mode.y + 43} fill="#EFE9DF" fontSize="10">{mode.sub}</text>
                    <line x1="178" y1="170" x2="260" y2={mode.y + 29} stroke="#D96B27" strokeWidth="1.4" markerEnd="url(#arr)" />
                  </g>
                ))}
              </g>
            )}

            {tab === 'audio' && (
              <g>
                <rect x="28" y="64" width="140" height="68" rx="6" fill="#202D27" stroke="#4D8A6B" />
                <text x="98" y="94" fill="#F4EFE6" fontSize="11" textAnchor="middle">microSD MP3</text>
                <text x="98" y="112" fill="#A6D1BA" fontSize="9" textAnchor="middle">libhelix / ESP-ADF</text>

                <rect x="28" y="204" width="140" height="68" rx="6" fill="#2E2326" stroke="#C46B7D" />
                <text x="98" y="234" fill="#F4EFE6" fontSize="11" textAnchor="middle">RDA5807M FM</text>
                <text x="98" y="252" fill="#E3A5B2" fontSize="9" textAnchor="middle">L/R Analog or I2S</text>

                <rect x="220" y="118" width="180" height="100" rx="6" fill="#23201C" stroke="#D96B27" strokeWidth="1.8" />
                <text x="310" y="148" fill="#D96B27" fontSize="11" textAnchor="middle" fontWeight="bold">DSP &amp; 5-Band EQ</text>
                <text x="310" y="168" fill="#F4EFE6" fontSize="9.5" textAnchor="middle">Biquad Filters + Soft Vol</text>
                <text x="310" y="186" fill="#B8B0A4" fontSize="9" textAnchor="middle">44.1 / 48 kHz ASRC</text>

                <rect x="466" y="48" width="280" height="64" rx="6" fill="#1E2936" stroke="#6488B8" />
                <text x="606" y="76" fill="#F4EFE6" fontSize="11" textAnchor="middle">Bluetooth Classic A2DP + AVRCP</text>
                <text x="606" y="94" fill="#A6C1E2" fontSize="9" textAnchor="middle">SBC / AAC Encode + HW BT Sync</text>

                <rect x="466" y="138" width="280" height="64" rx="6" fill="#2B241D" stroke="#D96B27" />
                <text x="606" y="166" fill="#F4EFE6" fontSize="11" textAnchor="middle">USB-C Digital Audio (UAC Host)</text>
                <text x="606" y="184" fill="#F2B892" fontSize="9" textAnchor="middle">Isochronous PCM over USB 2.0 OTG</text>

                <rect x="466" y="228" width="280" height="64" rx="6" fill="#242733" stroke="#7A8BC7" />
                <text x="606" y="256" fill="#F4EFE6" fontSize="11" textAnchor="middle">ES8388 Codec / Line-Headphone Out</text>
                <text x="606" y="274" fill="#B8C4EB" fontSize="9" textAnchor="middle">I2S0 -&gt; DAC -&gt; TPA6132A2 (Optional 3.5mm)</text>

                <line x1="168" y1="98" x2="220" y2="148" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="168" y1="238" x2="220" y2="188" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="400" y1="148" x2="466" y2="80" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="400" y1="168" x2="466" y2="170" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="400" y1="188" x2="466" y2="260" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
              </g>
            )}

            {tab === 'fm' && (
              <g>
                <rect x="34" y="96" width="168" height="130" rx="6" fill="#2B241D" stroke="#D96B27" />
                <text x="118" y="130" fill="#F4EFE6" fontSize="11" textAnchor="middle" fontWeight="bold">Independent FM Ant</text>
                <text x="118" y="152" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">75–100 cm Lanyard Wire</text>
                <text x="118" y="170" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">+ Internal PCB Loop</text>
                <text x="118" y="192" fill="#D96B27" fontSize="9" textAnchor="middle">LC Bandpass (76–108 MHz)</text>
                <text x="118" y="208" fill="#B8B0A4" fontSize="8.5" textAnchor="middle">ESD Clamp + Ferrite Isolation</text>

                <rect x="272" y="88" width="210" height="146" rx="6" fill="#2E2326" stroke="#C46B7D" strokeWidth="1.8" />
                <text x="377" y="122" fill="#F4EFE6" fontSize="12" textAnchor="middle" fontWeight="bold">RDA5807M Tuner IC</text>
                <text x="377" y="144" fill="#E3A5B2" fontSize="9.5" textAnchor="middle">32.768 kHz XTAL Reference</text>
                <text x="377" y="164" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">Digital Low-IF Demodulator</text>
                <text x="377" y="184" fill="#B8B0A4" fontSize="9.5" textAnchor="middle">RSSI + Stereo Blend + RDS</text>
                <text x="377" y="212" fill="#D96B27" fontSize="9" textAnchor="middle">Isolated 3.3V Analog LDO</text>

                <rect x="550" y="72" width="194" height="72" rx="6" fill="#23201C" stroke="#D96B27" />
                <text x="647" y="102" fill="#F4EFE6" fontSize="11" textAnchor="middle">ESP32-S31 Host</text>
                <text x="647" y="120" fill="#B8B0A4" fontSize="9" textAnchor="middle">I2C Tuning / RSSI Read</text>

                <rect x="550" y="176" width="194" height="72" rx="6" fill="#242733" stroke="#7A8BC7" />
                <text x="647" y="206" fill="#F4EFE6" fontSize="11" textAnchor="middle">Audio Output Path</text>
                <text x="647" y="224" fill="#B8C4EB" fontSize="9" textAnchor="middle">ES8388 ADC -&gt; USB-C / BT</text>

                <line x1="202" y1="160" x2="272" y2="160" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="482" y1="130" x2="550" y2="108" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
                <line x1="482" y1="194" x2="550" y2="212" stroke="#D96B27" strokeWidth="1.5" markerEnd="url(#arr)" />
              </g>
            )}
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}
