import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ChassisColor } from '@/types/player';

type CadViewId =
  | 'front'
  | 'rear'
  | 'side'
  | 'ports'
  | 'buttons'
  | 'internal'
  | 'exploded';

const CAD_VIEWS: { id: CadViewId; label: string; summary: string }[] = [
  { id: 'front', label: '1. Front View', summary: '96.0 × 60.0 mm face, 2.8" flush glass & tactile deck' },
  { id: 'rear', label: '2. Rear View', summary: 'Bead-blasted aluminum shell, PC RF window & Torx T5' },
  { id: 'side', label: '3. Side Profile', summary: '12.4 mm thickness, 0.8 mm chamfers, top/left controls' },
  { id: 'ports', label: '4. Port Layout', summary: 'USB-C 16P bottom receptacle, push-push microSD, FM lug' },
  { id: 'buttons', label: '5. Button Layout', summary: 'Alps 160gf tactile switches + tactile blind-index dot' },
  { id: 'internal', label: '6. Internal Layout', summary: 'Side-by-side 1800mAh LiPo & 4L PCBA stack-up' },
  { id: 'exploded', label: '7. Exploded View', summary: '7-layer repairable mechanical assembly stack' },
];

const FINISH_HEX: Record<ChassisColor, { body: string; dark: string; light: string; ink: string; label: string }> = {
  graphite: { body: '#3E3F42', dark: '#27282B', light: '#66686D', ink: '#EFE9DF', label: 'Anodized Graphite' },
  silver: { body: '#CFD0CC', dark: '#9B9C97', light: '#EAEAE6', ink: '#1E1D1B', label: 'Brushed Silver' },
  cream: { body: '#E3DAC8', dark: '#B7AC97', light: '#F4EFE4', ink: '#26221D', label: 'Warm Cream' },
  black: { body: '#1D1D1F', dark: '#0E0E10', light: '#3A3A3E', ink: '#EFE9DF', label: 'Matte Obsidian' },
};

export function IndustrialDesignViews({
  color,
  onSelectColor,
}: {
  color: ChassisColor;
  onSelectColor: (c: ChassisColor) => void;
}) {
  const [view, setView] = useState<CadViewId>('front');
  const finish = FINISH_HEX[color];
  const activeMeta = CAD_VIEWS.find((v) => v.id === view)!;

  return (
    <div className="space-y-4">
      {/* Colorway + View Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CAD_VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setView(v.id)}
              data-testid={`cad-view-${v.id}`}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border ${
                view === v.id
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card border-border text-foreground hover:bg-accent'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-mono">Finish:</span>
          {(Object.keys(FINISH_HEX) as ChassisColor[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onSelectColor(c)}
              title={FINISH_HEX[c].label}
              data-testid={`cad-color-${c}`}
              className={`w-6 h-6 rounded-full border-2 transition-transform ${
                color === c ? 'border-primary scale-110' : 'border-border'
              }`}
              style={{ backgroundColor: FINISH_HEX[c].body }}
            />
          ))}
        </div>
      </div>

      {/* Main CAD Drawing Viewport */}
      <Card>
        <CardHeader className="pb-2 flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">{activeMeta.label} — {finish.label}</CardTitle>
            <CardDescription>{activeMeta.summary}</CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-[11px]">
            Envelope: 96.0 × 60.0 × 12.4 mm (Assumed Target)
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border bg-[#161513] text-[#EFE9DF] p-4 overflow-x-auto">
            <svg viewBox="0 0 760 400" className="w-full max-w-[760px] mx-auto block font-mono">
              {/* Blueprint subtle grid */}
              <defs>
                <pattern id="cad-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#ffffff" strokeOpacity="0.045" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="760" height="400" fill="url(#cad-grid)" rx="6" />

              {view === 'front' && (
                <g>
                  {/* Overall width dimension */}
                  <line x1="150" y1="52" x2="610" y2="52" stroke="#D96B27" strokeWidth="1.2" />
                  <line x1="150" y1="44" x2="150" y2="68" stroke="#D96B27" strokeWidth="1" />
                  <line x1="610" y1="44" x2="610" y2="68" stroke="#D96B27" strokeWidth="1" />
                  <text x="380" y="45" fill="#D96B27" fontSize="12" textAnchor="middle">96.0 mm (Overall Width)</text>

                  {/* Overall height dimension */}
                  <line x1="112" y1="78" x2="112" y2="338" stroke="#D96B27" strokeWidth="1.2" />
                  <line x1="104" y1="78" x2="132" y2="78" stroke="#D96B27" strokeWidth="1" />
                  <line x1="104" y1="338" x2="132" y2="338" stroke="#D96B27" strokeWidth="1" />
                  <text x="98" y="208" fill="#D96B27" fontSize="12" textAnchor="middle" transform="rotate(-90 98 208)">
                    60.0 mm (Height)
                  </text>

                  {/* Chassis */}
                  <rect x="150" y="78" width="460" height="260" rx="22" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  {/* Top buttons */}
                  <rect x="415" y="70" width="38" height="8" rx="2" fill="#525459" />
                  <rect x="462" y="70" width="38" height="8" rx="2" fill="#525459" />
                  <rect x="520" y="68" width="46" height="10" rx="2" fill="#D96B27" />
                  <text x="454" y="64" fill="#CFC7BC" fontSize="10" textAnchor="middle">VOL - / +</text>
                  <text x="543" y="62" fill="#D96B27" fontSize="10" textAnchor="middle">PWR</text>

                  {/* Flush Cover Glass */}
                  <rect x="172" y="96" width="320" height="224" rx="10" fill="#101011" stroke="#2D2D30" strokeWidth="1.5" />
                  {/* Active 480x320 LCD (59.2 x 39.5 mm) */}
                  <rect x="188" y="114" width="288" height="188" rx="3" fill="#211E1A" stroke="#D96B27" strokeDasharray="4 3" />
                  <text x="332" y="198" fill="#F4EFE6" fontSize="13" textAnchor="middle" fontWeight="bold">
                    2.8" IPS CAPACITIVE TFT
                  </text>
                  <text x="332" y="218" fill="#B8B0A4" fontSize="11" textAnchor="middle">
                    Active Area: 59.2 × 39.5 mm (480 × 320 px)
                  </text>

                  {/* Tactile Deck */}
                  <circle cx="551" cy="120" r="3" fill="#D96B27" />
                  <text x="551" y="142" fill="#EFE9DF" fontSize="10" textAnchor="middle" opacity="0.8">RONDO M1</text>
                  <circle cx="534" cy="175" r="13" fill={finish.dark} stroke={finish.light} />
                  <circle cx="568" cy="175" r="13" fill={finish.dark} stroke={finish.light} />
                  <rect x="526" y="202" width="50" height="26" rx="7" fill={finish.dark} stroke={finish.light} />
                  <circle cx="551" cy="256" r="20" fill="#D96B27" stroke="#F4EFE6" strokeOpacity="0.4" />
                  <rect x="526" y="286" width="50" height="26" rx="7" fill={finish.dark} stroke={finish.light} />
                  <text x="635" y="179" fill="#CFC7BC" fontSize="10">HOME / BACK</text>
                  <text x="635" y="219" fill="#CFC7BC" fontSize="10">PREV</text>
                  <text x="635" y="260" fill="#D96B27" fontSize="10">PLAY/PAUSE</text>
                  <text x="635" y="303" fill="#CFC7BC" fontSize="10">NEXT</text>
                </g>
              )}

              {view === 'rear' && (
                <g>
                  <rect x="150" y="78" width="460" height="260" rx="22" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  {/* Polycarbonate RF Window for 2.4 GHz Wi-Fi / BT PCB antenna */}
                  <rect x="174" y="96" width="130" height="58" rx="8" fill="#232220" stroke="#D96B27" strokeWidth="1.2" />
                  <text x="239" y="122" fill="#F4EFE6" fontSize="10" textAnchor="middle">MATTE PC RF WINDOW</text>
                  <text x="239" y="138" fill="#D96B27" fontSize="9" textAnchor="middle">2.4 GHz Wi-Fi/BT Clearance</text>

                  {/* Torx T5 Screws for Repairability */}
                  {[
                    [172, 316],
                    [588, 316],
                    [588, 100],
                    [325, 100],
                  ].map(([cx, cy], idx) => (
                    <g key={idx}>
                      <circle cx={cx} cy={cy} r="7" fill={finish.dark} stroke="#9A968E" strokeWidth="1" />
                      <polygon
                        points={`${cx},${cy - 4} ${cx + 3.5},${cy + 2} ${cx - 3.5},${cy + 2}`}
                        fill="none"
                        stroke="#CFC7BC"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                  {/* Minimal Laser Etching */}
                  <text x="380" y="205" fill={finish.ink} fontSize="18" textAnchor="middle" fontWeight="bold" letterSpacing="4">
                    RONDO M1
                  </text>
                  <text x="380" y="226" fill={finish.ink} fontSize="10" textAnchor="middle" opacity="0.82">
                    POCKET AUDIO PLAYER · 5V ⎓ 1A · MODEL RM1-A
                  </text>
                  <text x="380" y="244" fill={finish.ink} fontSize="9" textAnchor="middle" opacity="0.68">
                    DESIGNED FOR REPAIRABILITY · 4× TORX T5
                  </text>
                  <text x="588" y="356" fill="#CFC7BC" fontSize="10" textAnchor="end">
                    Serviceable Backplate (Zero Glue Battery Access)
                  </text>
                </g>
              )}

              {view === 'side' && (
                <g>
                  {/* Top Edge Profile */}
                  <text x="120" y="66" fill="#D96B27" fontSize="11">TOP EDGE VIEW (96.0 × 12.4 mm)</text>
                  <rect x="120" y="88" width="520" height="58" rx="12" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  <line x1="120" y1="117" x2="640" y2="117" stroke={finish.dark} strokeWidth="1.5" strokeDasharray="6 3" />
                  <rect x="155" y="102" width="26" height="24" rx="4" fill="#D96B27" />
                  <text x="168" y="168" fill="#CFC7BC" fontSize="10" textAnchor="middle">FM Antenna / Lanyard Lug</text>

                  <rect x="380" y="80" width="76" height="8" rx="2" fill="#686A70" />
                  <text x="418" y="72" fill="#CFC7BC" fontSize="10" textAnchor="middle">VOL - / +</text>

                  <rect x="478" y="80" width="38" height="8" rx="2" fill="#D96B27" />
                  <text x="497" y="72" fill="#D96B27" fontSize="10" textAnchor="middle">HOLD</text>

                  <rect x="540" y="78" width="48" height="10" rx="2" fill="#E4E0D8" />
                  <text x="564" y="72" fill="#EFE9DF" fontSize="10" textAnchor="middle">POWER</text>

                  {/* Left Edge Profile */}
                  <text x="120" y="232" fill="#D96B27" fontSize="11">LEFT EDGE VIEW (60.0 × 12.4 mm)</text>
                  <rect x="120" y="254" width="340" height="58" rx="12" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  <rect x="220" y="274" width="94" height="18" rx="3" fill="#181715" stroke="#8C877E" />
                  <text x="267" y="334" fill="#CFC7BC" fontSize="10" textAnchor="middle">Push-Push microSD Slot (Dust-Recessed)</text>

                  {/* Thickness dimension */}
                  <line x1="490" y1="254" x2="490" y2="312" stroke="#D96B27" strokeWidth="1.2" />
                  <line x1="482" y1="254" x2="498" y2="254" stroke="#D96B27" />
                  <line x1="482" y1="312" x2="498" y2="312" stroke="#D96B27" />
                  <text x="510" y="287" fill="#D96B27" fontSize="12">12.4 mm (0.8 mm chamfer)</text>
                </g>
              )}

              {view === 'ports' && (
                <g>
                  <text x="380" y="45" fill="#D96B27" fontSize="12" textAnchor="middle">
                    PORT &amp; I/O PERIMETER ARCHITECTURE
                  </text>
                  <rect x="140" y="80" width="480" height="240" rx="22" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  {/* USB-C Bottom Center */}
                  <rect x="342" y="310" width="76" height="18" rx="6" fill="#151412" stroke="#D96B27" strokeWidth="1.5" />
                  <rect x="355" y="317" width="50" height="4" rx="2" fill="#D96B27" />
                  <text x="380" y="352" fill="#F4EFE6" fontSize="11" textAnchor="middle">
                    USB-C 16-Pin (5V Charge / USB 2.0 HS MSC / UAC DAC Host)
                  </text>

                  {/* Left microSD */}
                  <rect x="130" y="160" width="16" height="74" rx="3" fill="#151412" stroke="#D96B27" strokeWidth="1.5" />
                  <text x="80" y="200" fill="#F4EFE6" fontSize="10" textAnchor="end">microSDXC</text>
                  <text x="80" y="214" fill="#B8B0A4" fontSize="9" textAnchor="end">4-bit SDIO</text>

                  {/* Top Left FM Antenna Pin / Lanyard */}
                  <circle cx="176" cy="80" r="10" fill="#151412" stroke="#D96B27" strokeWidth="1.5" />
                  <text x="176" y="60" fill="#F4EFE6" fontSize="10" textAnchor="middle">FM Antenna / Lanyard Loop</text>

                  {/* Single Status LED Pinhole */}
                  <circle cx="566" cy="110" r="4" fill="#D96B27" />
                  <text x="640" y="114" fill="#CFC7BC" fontSize="10">0.8 mm Amber/Green Pinhole (No RGB)</text>
                </g>
              )}

              {view === 'buttons' && (
                <g>
                  <text x="380" y="45" fill="#D96B27" fontSize="12" textAnchor="middle">
                    TACTILE HUMAN-INTERFACE &amp; SWITCH SPECIFICATION
                  </text>
                  <rect x="140" y="80" width="320" height="250" rx="18" fill={finish.body} stroke={finish.light} strokeWidth="2" />
                  {/* Switch Callouts */}
                  <g>
                    <circle cx="230" cy="145" r="18" fill={finish.dark} stroke={finish.light} />
                    <text x="230" y="149" fill="#F4EFE6" fontSize="10" textAnchor="middle">HOME</text>
                    <circle cx="290" cy="145" r="18" fill={finish.dark} stroke={finish.light} />
                    <text x="290" y="149" fill="#F4EFE6" fontSize="10" textAnchor="middle">BACK</text>
                    <rect x="212" y="182" width="96" height="34" rx="8" fill={finish.dark} stroke={finish.light} />
                    <text x="260" y="203" fill="#F4EFE6" fontSize="11" textAnchor="middle">PREVIOUS</text>
                    <circle cx="260" cy="252" r="26" fill="#D96B27" />
                    <text x="260" y="256" fill="#FFFFFF" fontSize="11" textAnchor="middle" fontWeight="bold">PLAY</text>
                    <circle cx="260" cy="269" r="2.2" fill="#FFFFFF" />
                    <rect x="212" y="290" width="96" height="34" rx="8" fill={finish.dark} stroke={finish.light} />
                    <text x="260" y="311" fill="#F4EFE6" fontSize="11" textAnchor="middle">NEXT</text>
                  </g>

                  {/* Spec Panel */}
                  <rect x="490" y="88" width="240" height="232" rx="8" fill="#1F1D1A" stroke="#36322D" />
                  <text x="506" y="114" fill="#D96B27" fontSize="11" fontWeight="bold">SWITCH SPEC (EST.)</text>
                  <text x="506" y="138" fill="#EFE9DF" fontSize="10">• Type: Alps SKQGAFE010 / equiv</text>
                  <text x="506" y="158" fill="#EFE9DF" fontSize="10">• Travel: 0.25 mm metal dome</text>
                  <text x="506" y="178" fill="#EFE9DF" fontSize="10">• Force: 160 gf crisp click</text>
                  <text x="506" y="198" fill="#EFE9DF" fontSize="10">• Play button: raised 0.4 mm dot</text>
                  <text x="506" y="218" fill="#EFE9DF" fontSize="10">• Pocket safety: HW HOLD toggle</text>
                  <text x="506" y="238" fill="#EFE9DF" fontSize="10">• Keycaps: CNC anodized w/ POM</text>
                  <text x="506" y="254" fill="#B8B0A4" fontSize="9">  anti-rattle stabilizer stem</text>
                  <text x="506" y="282" fill="#D96B27" fontSize="10">• Life target: 100,000+ cycles</text>
                </g>
              )}

              {view === 'internal' && (
                <g>
                  <text x="380" y="36" fill="#D96B27" fontSize="12" textAnchor="middle">
                    INTERNAL COMPONENT LAYOUT &amp; Z-AXIS STACK-UP (ASSUMPTIONS SHOWN)
                  </text>
                  {/* Plan View (Left) */}
                  <rect x="40" y="56" width="380" height="240" rx="18" fill="#1E1D1B" stroke="#5A5650" strokeWidth="1.5" />
                  <text x="230" y="76" fill="#B8B0A4" fontSize="10" textAnchor="middle">PLAN VIEW (REAR COVER REMOVED)</text>

                  {/* Battery 50x40x5.2mm */}
                  <rect x="64" y="96" width="165" height="170" rx="6" fill="#2A3A32" stroke="#4D8A6B" strokeWidth="1.5" />
                  <text x="146" y="170" fill="#CFE9DB" fontSize="11" textAnchor="middle" fontWeight="bold">1800 mAh LiPo</text>
                  <text x="146" y="188" fill="#A6D1BA" fontSize="9" textAnchor="middle">50 × 40 × 5.2 mm</text>
                  <text x="146" y="204" fill="#A6D1BA" fontSize="9" textAnchor="middle">(Side-by-side w/ MCU)</text>

                  {/* Main 4-Layer PCB */}
                  <rect x="240" y="92" width="158" height="184" rx="5" fill="#172A24" stroke="#D96B27" strokeWidth="1.5" />
                  <text x="319" y="110" fill="#D96B27" fontSize="9" textAnchor="middle">4-LAYER MAIN PCBA</text>

                  {/* ESP32-S31-WROOM-3 */}
                  <rect x="255" y="122" width="88" height="62" rx="3" fill="#2D2B28" stroke="#CFC7BC" />
                  <text x="299" y="148" fill="#F4EFE6" fontSize="9" textAnchor="middle" fontWeight="bold">ESP32-S31</text>
                  <text x="299" y="162" fill="#B8B0A4" fontSize="8" textAnchor="middle">22 × 30 × 3.5 mm</text>
                  <text x="299" y="174" fill="#D96B27" fontSize="8" textAnchor="middle">ANT Keep-out ↑</text>

                  {/* PMIC + Audio + FM */}
                  <rect x="255" y="196" width="56" height="32" rx="2" fill="#322820" stroke="#D96B27" />
                  <text x="283" y="215" fill="#F4EFE6" fontSize="8" textAnchor="middle">BQ24075</text>

                  <rect x="320" y="196" width="64" height="32" rx="2" fill="#232934" stroke="#6488B8" />
                  <text x="352" y="215" fill="#F4EFE6" fontSize="8" textAnchor="middle">ES8388+FM</text>

                  <rect x="282" y="248" width="58" height="22" rx="2" fill="#222" stroke="#D96B27" />
                  <text x="311" y="263" fill="#F4EFE6" fontSize="8" textAnchor="middle">USB-C</text>

                  {/* Side Z-Stack Cross Section (Right) */}
                  <rect x="448" y="56" width="280" height="240" rx="8" fill="#1F1D1A" stroke="#3A3631" />
                  <text x="588" y="78" fill="#D96B27" fontSize="11" textAnchor="middle" fontWeight="bold">Z-AXIS STACK-UP (12.4 mm)</text>

                  {[
                    { y: 94, h: 14, col: '#2D343E', txt: 'Cover Glass (0.8 mm)' },
                    { y: 112, h: 28, col: '#2B4257', txt: '2.8" IPS TFT + Touch (2.8 mm)' },
                    { y: 144, h: 16, col: '#4A4946', txt: 'CNC Mid-Frame Web (1.0 mm)' },
                    { y: 164, h: 52, col: '#2E4739', txt: '1800 mAh LiPo (5.2 mm) || PCB+S31 (4.5 mm)' },
                    { y: 220, h: 16, col: '#3B3935', txt: 'Thermal Pad + Gap (0.8 mm)' },
                    { y: 240, h: 20, col: '#555450', txt: 'Rear Shell / RF Window (1.8 mm)' },
                  ].map((layer) => (
                    <g key={layer.txt}>
                      <rect x="466" y={layer.y} width="244" height={layer.h} rx="3" fill={layer.col} stroke="#888" strokeOpacity="0.4" />
                      <text x="588" y={layer.y + layer.h / 2 + 4} fill="#F4EFE6" fontSize="9.5" textAnchor="middle">
                        {layer.txt}
                      </text>
                    </g>
                  ))}
                  <text x="588" y="282" fill="#B8B0A4" fontSize="9" textAnchor="middle">
                    Total = 0.8 + 2.8 + 1.0 + 5.2 + 0.8 + 1.8 = 12.4 mm
                  </text>
                  <text x="380" y="328" fill="#B8B0A4" fontSize="10" textAnchor="middle">
                    Key Assumption: Side-by-side battery &amp; ESP32-S31 avoids stacking 3.5 mm RF module under 5.2 mm cell.
                  </text>
                </g>
              )}

              {view === 'exploded' && (
                <g>
                  <text x="380" y="32" fill="#D96B27" fontSize="12" textAnchor="middle">
                    7-LAYER EXPLODED ASSEMBLY CONCEPT
                  </text>
                  {[
                    { y: 54, w: 220, col: '#1C222B', stroke: '#7A8FA8', short: 'COVER GLASS', title: '1. Chemically Strengthened Cover Glass (0.8 mm)' },
                    { y: 100, w: 220, col: '#27394A', stroke: '#8AB4D8', short: '2.8" IPS + TOUCH', title: '2. 2.8" 480×320 IPS TFT + GT911 Cap Touch FPC' },
                    { y: 146, w: 250, col: finish.body, stroke: finish.light, short: 'CNC MID-FRAME', title: '3. CNC 6061-T6 Unibody Mid-Frame + Tactile Keycaps', ink: finish.ink },
                    { y: 192, w: 230, col: '#1D332B', stroke: '#4A9C7D', short: '4L MAIN PCBA', title: '4. 4-Layer Main PCBA (ESP32-S31, USB-C, SD, ES8388, FM)' },
                    { y: 238, w: 160, col: '#353C2A', stroke: '#8BA85A', short: '1800 mAh LiPo', title: '5. 3.7V 1800 mAh Prismatic LiPo (Pull-tab Adhesive)' },
                    { y: 284, w: 245, col: finish.dark, stroke: finish.light, short: 'REAR + RF WINDOW', title: '6. Rear Aluminum Cover + Matte PC 2.4 GHz RF Window', ink: finish.ink },
                    { y: 330, w: 190, col: '#262422', stroke: '#D96B27', short: '4× TORX T5', title: '7. 4× Torx T5 M1.4 Stainless Fasteners (Zero-Glue)' },
                  ].map((item, idx) => (
                    <g key={item.title}>
                      <rect
                        x={48}
                        y={item.y}
                        width={item.w}
                        height="26"
                        rx="5"
                        fill={item.col}
                        stroke={item.stroke}
                        strokeWidth="1.4"
                      />
                      <text
                        x={48 + item.w / 2}
                        y={item.y + 17}
                        fill={item.ink ?? '#F4EFE6'}
                        fontSize="9.5"
                        textAnchor="middle"
                        fontWeight="bold"
                      >
                        {item.short}
                      </text>
                      <line
                        x1={48 + item.w + 4}
                        y1={item.y + 13}
                        x2={326}
                        y2={item.y + 13}
                        stroke="#D96B27"
                        strokeOpacity="0.65"
                        strokeDasharray="3 3"
                      />
                      <text x={336} y={item.y + 17} fill="#EFE9DF" fontSize="10.5">
                        {item.title}
                      </text>
                      {idx < 6 && (
                        <line x1="34" y1={item.y + 13} x2="34" y2={item.y + 59} stroke="#D96B27" strokeDasharray="3 3" />
                      )}
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
