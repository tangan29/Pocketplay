import { HardwareViewport3D } from '@/components/engineering/HardwareViewport3D';
import { IndustrialDesignViews } from '@/components/engineering/IndustrialDesignViews';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlayer } from '@/context/PlayerContext';

const MECHANICAL_ASSUMPTIONS = [
  {
    parameter: 'External Envelope',
    value: '96.0 × 60.0 × 12.4 mm',
    basis: 'Sized around 2.8" 3:2 TFT (active 59.2 × 39.5 mm) + 18 mm right tactile deck + 4.5 mm left bezel',
  },
  {
    parameter: 'Display Stack Thickness',
    value: '3.6 mm total (0.8 mm glass + 2.8 mm LCM)',
    basis: 'Typical 2.8" IPS TFT module + OCA bonded chemically strengthened cover lens',
  },
  {
    parameter: 'Battery Compartment',
    value: '50.0 × 40.0 × 5.2 mm (1800 mAh 1S LiPo)',
    basis: 'Placed side-by-side with main PCBA rather than stacked over ESP32-S31 shield to keep Z ≤ 12.4 mm',
  },
  {
    parameter: 'Main PCBA + RF Module',
    value: '38.0 × 52.0 × 4.5 mm max height',
    basis: '1.0 mm 4-layer FR4 PCB + 3.5 mm ESP32-S31-WROOM-3 (22.0 × 30.0 × 3.5 mm per datasheet v0.7)',
  },
  {
    parameter: '2.4 GHz RF Keep-Out',
    value: '26.0 × 16.0 mm matte PC window on rear',
    basis: 'Unibody CNC 6061-T6 aluminum blocks 2.4 GHz; rear polycarbonate window clears PCB trace antenna',
  },
  {
    parameter: 'Repairability & Ingress',
    value: '4× Torx T5 screws, pull-tab battery, socketed FPCs',
    basis: 'Zero structural glue on rear plate; battery & display replaceable in <5 minutes',
  },
];

export default function IndustrialDesignPage() {
  const { chassisColor, setChassisColor } = usePlayer();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Industrial Design &amp; Mechanical Architecture</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            7 orthographic, port, button, internal layout, and exploded assembly views with explicit Z-axis stack-up assumptions.
          </p>
        </div>
        <Badge variant="outline" className="font-mono text-xs">
          CNC 6061-T6 + PC RF Window
        </Badge>
      </div>

      <HardwareViewport3D color={chassisColor} onSelectColor={setChassisColor} />

      <IndustrialDesignViews color={chassisColor} onSelectColor={setChassisColor} />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Dimensional &amp; Mechanical Stack-Up Assumptions</CardTitle>
          <CardDescription>
            Every internal dimension is derived from component datasheet envelopes and explicitly flagged before DVT CAD tooling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {MECHANICAL_ASSUMPTIONS.map((item) => (
              <div key={item.parameter} className="rounded-md border p-3 bg-background space-y-1">
                <div className="text-xs font-semibold text-primary">{item.parameter}</div>
                <div className="text-sm font-mono font-semibold">{item.value}</div>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.basis}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
