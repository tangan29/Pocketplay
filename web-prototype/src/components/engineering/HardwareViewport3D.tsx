import { useEffect, useRef, useState } from 'react';
import { Eye, Layers, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ChassisColor } from '@/types/player';

interface HardwareViewport3DProps {
  color: ChassisColor;
  onSelectColor: (c: ChassisColor) => void;
}

const FINISH_PBR: Record<
  ChassisColor,
  { hex: number; metalness: number; roughness: number; btnHex: number; label: string; swatch: string }
> = {
  graphite: { hex: 0x3f4146, metalness: 0.72, roughness: 0.36, btnHex: 0x26272a, label: 'Graphite', swatch: '#3E3F42' },
  silver: { hex: 0xcfcfcb, metalness: 0.78, roughness: 0.28, btnHex: 0xb0b1ac, label: 'Silver', swatch: '#CFD0CC' },
  cream: { hex: 0xe3dac8, metalness: 0.18, roughness: 0.52, btnHex: 0xc5bba6, label: 'Warm Cream', swatch: '#E3DAC8' },
  black: { hex: 0x1b1b1d, metalness: 0.55, roughness: 0.44, btnHex: 0x2d2d31, label: 'Matte Black', swatch: '#19191B' },
};

function createScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Warm Paper RondoOS UI preview texture
  ctx.fillStyle = '#F3EEE4';
  ctx.fillRect(0, 0, 480, 320);

  // Status bar
  ctx.fillStyle = '#E9E2D4';
  ctx.fillRect(0, 0, 480, 26);
  ctx.fillStyle = '#292522';
  ctx.font = 'bold 11px monospace';
  ctx.fillText('RONDO M1', 12, 17);
  ctx.fillText('SD  BT  78%  10:42', 330, 17);

  // Now Playing card
  ctx.fillStyle = '#E9E2D4';
  ctx.strokeStyle = '#CFC5B4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 38, 452, 74, 8);
  ctx.fill();
  ctx.stroke();

  // Mini album art
  ctx.fillStyle = '#231E1A';
  ctx.fillRect(24, 48, 54, 54);
  ctx.fillStyle = '#D96B27';
  ctx.beginPath();
  ctx.arc(51, 75, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D96B27';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('NOW PLAYING · 0:42 / 3:34', 90, 62);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Monsoon Tape Loop', 90, 82);
  ctx.fillStyle = '#57534E';
  ctx.font = '12px sans-serif';
  ctx.fillText('Aarav Mehta — Glass Veranda', 90, 99);

  // 6 Launcher tiles
  const labels = ['Library', 'FM Radio', 'Bluetooth', 'Wi-Fi', 'Storage', 'Settings'];
  const subs = ['12 tracks', '94.3 MHz', 'Ready', 'Online', '32 GB SD', 'EQ & Disp'];
  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 14 + col * 154;
    const y = 124 + row * 92;
    ctx.fillStyle = '#E9E2D4';
    ctx.strokeStyle = '#CFC5B4';
    ctx.beginPath();
    ctx.roundRect(x, y, 144, 82, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D96B27';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`0${i + 1}`, x + 116, y + 20);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(labels[i], x + 12, y + 50);
    ctx.fillStyle = '#78716C';
    ctx.font = '11px monospace';
    ctx.fillText(subs[i], x + 12, y + 68);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HardwareViewport3D({ color, onSelectColor }: HardwareViewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(0);
  const [xray, setXray] = useState(false);

  const explodeRef = useRef(0);
  const xrayRef = useRef(false);
  const colorRef = useRef<ChassisColor>(color);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const chassisMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const btnMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  useEffect(() => {
    xrayRef.current = xray;
    chassisMatsRef.current.forEach((m) => {
      m.transparent = xray;
      m.opacity = xray ? 0.32 : 1.0;
      m.depthWrite = !xray;
      m.needsUpdate = true;
    });
  }, [xray]);

  useEffect(() => {
    colorRef.current = color;
    const pbr = FINISH_PBR[color];
    chassisMatsRef.current.forEach((m) => {
      m.color.setHex(pbr.hex);
      m.metalness = pbr.metalness;
      m.roughness = pbr.roughness;
    });
    btnMatsRef.current.forEach((m) => {
      m.color.setHex(pbr.btnHex);
    });
  }, [color]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x161513);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 1000);
    camera.position.set(11.5, 8.2, 13.5);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 7;
    controls.maxDistance = 30;
    controlsRef.current = controls;

    // Studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.0);
    keyLight.position.set(10, 14, 12);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x9bc4ff, 0.9);
    rimLight.position.set(-12, -6, -10);
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(0xffd2a6, 0.7);
    fillLight.position.set(-8, 6, 10);
    scene.add(fillLight);

    // Subtle workbench grid (1 unit = 10 mm -> 9.6 x 6.0 x 1.24)
    const grid = new THREE.GridHelper(28, 28, 0x3b3630, 0x24211e);
    grid.position.y = -3.8;
    scene.add(grid);

    const pbr = FINISH_PBR[colorRef.current];
    const chassisMat = new THREE.MeshStandardMaterial({
      color: pbr.hex,
      metalness: pbr.metalness,
      roughness: pbr.roughness,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: pbr.hex,
      metalness: pbr.metalness,
      roughness: pbr.roughness + 0.04,
    });
    chassisMatsRef.current = [chassisMat, backMat];

    const darkBtnMat = new THREE.MeshStandardMaterial({
      color: pbr.btnHex,
      metalness: 0.45,
      roughness: 0.4,
    });
    btnMatsRef.current = [darkBtnMat];

    const amberMat = new THREE.MeshStandardMaterial({
      color: 0xd96b27,
      metalness: 0.25,
      roughness: 0.35,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xa2a5aa,
      metalness: 0.85,
      roughness: 0.25,
    });

    // Helper for rounded box geometry (scale: 1 unit = 10 mm)
    const makeRoundedBox = (w: number, h: number, d: number, r: number) => {
      const shape = new THREE.Shape();
      const hw = w / 2;
      const hh = h / 2;
      shape.moveTo(-hw + r, -hh);
      shape.lineTo(hw - r, -hh);
      shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
      shape.lineTo(hw, hh - r);
      shape.quadraticCurveTo(hw, hh, hw - r, hh);
      shape.lineTo(-hw + r, hh);
      shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
      shape.lineTo(-hw, -hh + r);
      shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      const geom = new THREE.ExtrudeGeometry(shape, {
        depth: d,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
      });
      geom.center();
      return geom;
    };

    // Layer groups with base Z and explode Z multiplier
    const layers: { group: THREE.Group; baseZ: number; explodeZ: number }[] = [];

    // 1. Rear Backplate + RF Window + Screws (baseZ = -0.54)
    const rearGroup = new THREE.Group();
    const backplate = new THREE.Mesh(makeRoundedBox(9.52, 5.92, 0.14, 0.56), backMat);
    rearGroup.add(backplate);

    const rfWin = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.8, 0.16),
      new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.75, metalness: 0.05 })
    );
    rfWin.position.set(1.6, 1.2, -0.01);
    rearGroup.add(rfWin);

    [
      [-4.2, -2.4],
      [4.2, -2.4],
      [-4.2, 2.4],
      [4.2, 2.4],
    ].forEach(([sx, sy]) => {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 16), metalMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx, sy, -0.01);
      rearGroup.add(screw);
    });
    scene.add(rearGroup);
    layers.push({ group: rearGroup, baseZ: -0.54, explodeZ: -3.2 });

    // 2. Internal Battery + 4-Layer PCBA + ESP32-S31 + USB-C + microSD (baseZ = -0.18)
    const pcbGroup = new THREE.Group();
    const battery = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 4.0, 0.5),
      new THREE.MeshStandardMaterial({ color: 0x355042, roughness: 0.5, metalness: 0.25 })
    );
    battery.position.set(-2.3, 0, 0);
    pcbGroup.add(battery);

    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 4.4, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x164a32, roughness: 0.45, metalness: 0.2 })
    );
    pcb.position.set(2.15, 0, -0.16);
    pcbGroup.add(pcb);

    const s31Shield = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.35), metalMat);
    s31Shield.position.set(1.6, 0.6, 0.06);
    pcbGroup.add(s31Shield);

    const usbc = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.72, 0.31), metalMat);
    usbc.position.set(2.15, -2.56, 0.04);
    pcbGroup.add(usbc);

    const sdSlot = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.26, 0.18), metalMat);
    sdSlot.position.set(3.5, -1.4, -0.02);
    pcbGroup.add(sdSlot);

    scene.add(pcbGroup);
    layers.push({ group: pcbGroup, baseZ: -0.18, explodeZ: -1.5 });

    // 3. CNC Unibody Midframe + Perimeter Edge Buttons (baseZ = 0.05)
    const frameGroup = new THREE.Group();
    const frame = new THREE.Mesh(makeRoundedBox(9.6, 6.0, 1.0, 0.6), chassisMat);
    frameGroup.add(frame);

    // Top edge buttons (Vol-, Vol+, Hold, Power)
    [
      { x: 0.8, mat: darkBtnMat },
      { x: 1.7, mat: darkBtnMat },
      { x: 2.7, mat: darkBtnMat },
      { x: 3.7, mat: amberMat },
    ].forEach((b) => {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.2, 0.23), b.mat);
      btn.position.set(b.x, 3.06, 0.0);
      frameGroup.add(btn);
    });
    scene.add(frameGroup);
    layers.push({ group: frameGroup, baseZ: 0.05, explodeZ: 0.0 });

    // 4. Tactile Front Keycaps (baseZ = 0.56)
    const keysGroup = new THREE.Group();
    const homeBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24), darkBtnMat);
    homeBtn.rotation.x = Math.PI / 2;
    homeBtn.position.set(3.45, 1.6, 0);
    keysGroup.add(homeBtn);

    const backBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 24), darkBtnMat);
    backBtn.rotation.x = Math.PI / 2;
    backBtn.position.set(4.15, 1.6, 0);
    keysGroup.add(backBtn);

    const prevBtn = new THREE.Mesh(makeRoundedBox(0.89, 0.49, 0.12, 0.12), darkBtnMat);
    prevBtn.position.set(3.8, 0.6, 0);
    keysGroup.add(prevBtn);

    const playBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.16, 32), amberMat);
    playBtn.rotation.x = Math.PI / 2;
    playBtn.position.set(3.8, -0.4, 0.02);
    keysGroup.add(playBtn);

    const nextBtn = new THREE.Mesh(makeRoundedBox(0.89, 0.49, 0.12, 0.12), darkBtnMat);
    nextBtn.position.set(3.8, -1.4, 0);
    keysGroup.add(nextBtn);

    scene.add(keysGroup);
    layers.push({ group: keysGroup, baseZ: 0.56, explodeZ: 1.4 });

    // 5. 2.8" 480x320 IPS Display + Live Screen Texture (baseZ = 0.48)
    const displayGroup = new THREE.Group();
    const lcmBody = new THREE.Mesh(
      new THREE.BoxGeometry(6.88, 4.88, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.4, metalness: 0.3 })
    );
    lcmBody.position.set(-0.85, 0, 0);
    displayGroup.add(lcmBody);

    const screenTex = createScreenTexture();
    const activeLcd = new THREE.Mesh(
      new THREE.PlaneGeometry(5.92, 3.95),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    activeLcd.position.set(-0.85, 0, 0.125);
    displayGroup.add(activeLcd);

    scene.add(displayGroup);
    layers.push({ group: displayGroup, baseZ: 0.48, explodeZ: 2.3 });

    // 6. Flush Cover Glass Lens (baseZ = 0.61)
    const glassGroup = new THREE.Group();
    const bezelBorder = new THREE.Mesh(
      makeRoundedBox(7.1, 5.1, 0.06, 0.25),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0c0e,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.28,
        clearcoat: 1.0,
      })
    );
    bezelBorder.position.set(-0.85, 0, 0);
    glassGroup.add(bezelBorder);
    scene.add(glassGroup);
    layers.push({ group: glassGroup, baseZ: 0.61, explodeZ: 3.5 });

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = explodeRef.current / 100;
      layers.forEach((l) => {
        const targetZ = l.baseZ + l.explodeZ * t;
        l.group.position.z += (targetZ - l.group.position.z) * 0.18;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      screenTex.dispose();
      renderer.dispose();
    };
  }, []);

  const setPresetCam = (pos: [number, number, number]) => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(...pos);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base flex items-center gap-2">
            <span>Interactive 3D Hardware Viewport (WebGL)</span>
            <Badge variant="outline" className="font-mono text-[11px]">
              Orbit · Zoom · Live Explode
            </Badge>
          </CardTitle>
          <CardDescription>
            Drag to orbit 360°, scroll to zoom, toggle X-Ray cutaway, or drag Explode Assembly to inspect internal ESP32-S31 &amp; LiPo packaging.
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(FINISH_PBR) as ChassisColor[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onSelectColor(c)}
              data-testid={`3d-color-${c}`}
              className={`w-6 h-6 rounded-full border-2 ${
                color === c ? 'border-primary scale-110' : 'border-border'
              }`}
              style={{ backgroundColor: FINISH_PBR[c].swatch }}
              title={FINISH_PBR[c].label}
            />
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div
          ref={mountRef}
          data-testid="hardware-3d-canvas"
          className="w-full h-[400px] sm:h-[440px] rounded-md border bg-[#161513] overflow-hidden cursor-grab active:cursor-grabbing"
        />

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <span className="text-xs font-mono font-medium flex items-center gap-1.5 whitespace-nowrap">
              <Layers className="w-3.5 h-3.5 text-primary" /> Explode: {explode}%
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={explode}
              onChange={(e) => setExplode(Number(e.target.value))}
              data-testid="3d-explode-slider"
              className="flex-1 h-1.5 accent-[#D96B27] cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setXray((x) => !x)}
              data-testid="3d-btn-xray"
              className={`px-2.5 py-1 rounded text-xs font-medium border flex items-center gap-1 ${
                xray ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:bg-accent'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>X-Ray Cutaway</span>
            </button>

            {[
              { label: 'Iso', pos: [11.5, 8.2, 13.5] as [number, number, number] },
              { label: 'Front', pos: [0, 0, 16] as [number, number, number] },
              { label: 'Rear', pos: [0, 0, -16] as [number, number, number] },
              { label: 'Ports', pos: [8, -11, 9] as [number, number, number] },
            ].map((cam) => (
              <button
                key={cam.label}
                type="button"
                onClick={() => setPresetCam(cam.pos)}
                className="px-2.5 py-1 rounded text-xs font-mono border border-border bg-background hover:bg-accent"
              >
                {cam.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setExplode(0);
                setXray(false);
                setPresetCam([11.5, 8.2, 13.5]);
              }}
              className="px-2.5 py-1 rounded text-xs border border-border bg-background hover:bg-accent flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
