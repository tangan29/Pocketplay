# PocketPlay (RONDO M1) — Embedded Digital Audio Player

**PocketPlay (RONDO M1)** is an end-to-end embedded systems, hardware, and industrial design portfolio project for a tactile pocket digital audio player. It combines **dual-core ESP32 Arduino IDE firmware**, a **KiCad 4-layer PCBA & BOM**, **five system/power/wiring engineering diagrams**, a **23-part parametric `build123d` STEP CAD assembly**, and a **live browser-based WebAudio + Three.js hardware simulator**.

> **Live Interactive Prototype:** [https://wqqmthozy9.adam.site](https://wqqmthozy9.adam.site)

![PocketPlay System Architecture](diagrams/01_system_architecture.png)

---

## 1. Embedded Firmware Architecture (`firmware/Pocketplay/`)

The firmware is built as a modular **Arduino IDE** project (`Pocketplay.ino`) engineered around **FreeRTOS dual-core task isolation** so network, display, and storage I/O never starve the real-time audio pipeline.

| Core | Task / Module | Responsibilities |
|---|---|---|
| **Core 1** (Priority 3) | `audioTask()` (`audio_engine.cpp`) | Deterministic `5 ms` DSP loop, 128-frame stereo blocks @ `44.1 kHz / 16-bit`, **5-band biquad IIR equalizer** (60 Hz, 230 Hz, 910 Hz, 3.6 kHz, 14 kHz, Direct Form II Transposed), perceptual volume curve, and **I2S0 DMA** output (`PCM5102A` / `ES8388` or ESP32 internal DAC). |
| **Core 0** | `loop()` + `WifiSyncManager` | Wi-Fi SoftAP/STA **HTTP Companion Dashboard** (`192.168.4.1`), REST `/api/status` & `/api/control`, `ArduinoOTA` wireless flashing. |
| **Core 0** | `FmRadio` (`fm_radio.cpp`) | Register-level **RDA5807M** I2C driver (`0x10`/`0x11`) with tune, seek, RSSI, stereo status, bass boost, and automatic virtual simulation when absent. |
| **Core 0** | `StorageManager` (`storage_manager.cpp`) | FAT32 microSD scanner (`.mp3`, `.wav`, `.flac`) with built-in demo catalog fallback. |
| **Core 0** | `InputPowerManager` (`input_power.cpp`) | `25 ms` debounced tactile switch state machine, `HOLD` lock, and LiPo battery ADC telemetry. |

![Dual-Core FreeRTOS Firmware Architecture](diagrams/03_firmware_rtos_tasks.png)

---

## 2. Quick-Start: Run on an ESP32 DevKit Right Now

You do **not** need the custom PCB or external modules to test the firmware. `board_config.h` defaults to `BOARD_PROFILE_DEVKIT_TEST`, which runs out-of-the-box on any standard **ESP32 DevKit v1**:

1. Open `firmware/Pocketplay/Pocketplay.ino` in **Arduino IDE**.
2. Select **Tools → Board → ESP32 Dev Module** and your USB COM port, then click **Upload**.
3. Open **Serial Monitor** at `115200 baud` for live telemetry and CLI commands (`play`, `pause`, `next`, `prev`, `vol 75`, `eq rock`, `fm 98.3`, `status`).
4. Connect to Wi-Fi AP **`PocketPlay-DevKit`** (password: `pocketplay123`) and open **`http://192.168.4.1`** in your browser to control playback, 5-band EQ, and FM tuner live.
5. As you wire external modules (`PCM5102A`, `ILI9341/ST7796` TFT, `RDA5807M`, `microSD`), flip the `#define ENABLE_*` flags in `board_config.h` to `1`.

![ESP32 DevKit Bench Wiring Guide](diagrams/04_devkit_wiring_guide.png)

---

## 3. Hardware Design, Power Tree & KiCad (`hardware/`)

- **KiCad 10 Project (`hardware/kicad/`)**: Schematic (`Pocketplay.kicad_sch`) and 4-layer `38.0 × 44.0 mm` PCB (`Pocketplay.kicad_pcb`) with `ESP32-S31-WROOM-3`, `USB-C 16P`, `TI BQ24075` power-path charger, `AMS1117-3.3`, `PCM5102A` I2S DAC, `TF-015` microSD, `RDA5807M` FM header, `2.8"` TFT header, and 6× tactile switches.
- **Exports (`hardware/exports/`)**: Vector schematic PDF (`Pocketplay-schematic.pdf`), SVG, board layout SVG, and ERC report (`erc.json`).
- **BOMs (`hardware/bom/`)**: Dual-tier BOMs for single-unit MVP bench prototype (`bom_mvp_prototype.csv`) and 1k-unit commercial target (`bom_commercial_1ku.csv`).
- **Pinout (`hardware/pinout/esp32_pin_allocation.md`)**: Complete GPIO tables for both `ESP32 DevKit` and `ESP32-S31 Rev A`.

![Power Path, Charging & Thermal Budget](diagrams/02_power_tree.png)

---

## 4. Parametric 3D CAD & Mechanical Stackup (`cad/`)

- **23-Part Parametric Assembly (`cad/rondo_m1_cad.py`, `cad/rondo_m1_assembly.step`)**: Generated in `build123d` to a `96.0 × 60.0 × 12.4 mm` CNC `6061-T6` aluminum unibody envelope with `0.8 mm` flush cover glass, `2.8"` IPS TFT, `1800 mAh` LiPo bay, `38 × 44 mm` 4-layer PCBA, polycarbonate `2.4 GHz` RF window, and `4× M1.4 Torx T5` fasteners.
- **Verified Clean**: Passed `0` solid interferences and `0` floating parts across isometric, front, rear, bottom, and Y/Z section cuts (`cad/renders/`).

![Mechanical Enclosure Z-Stackup](diagrams/05_mechanical_stackup.png)

---

## 5. Interactive Web Prototype (`web-prototype/`)

Built with **React 18 + TypeScript + Three.js + Web Audio API**:
- **Device Simulator**: Interactive `480 × 320` UI with real-time Web Audio synthesizer, 5-band EQ, FM radio tuner, Wi-Fi/BT settings, and tactile hardware buttons.
- **3D Hardware Viewport**: Orbit/zoom Three.js assembly with 4 anodized colorways, X-ray cutaway, and `0%–100%` exploded layer view.

```bash
cd web-prototype
pnpm install
pnpm dev
```

---

## Repository Structure

```text
Pocketplay/
├── README.md
├── firmware/Pocketplay/       # Arduino IDE sketch (.ino + modular C++ drivers)
├── hardware/
│   ├── kicad/                 # KiCad schematic, 4-layer PCB, and project files
│   ├── exports/               # Schematic PDF/SVG, PCB SVG, ERC JSON
│   ├── bom/                   # MVP & 1ku Commercial BOM CSVs
│   └── pinout/                # ESP32 DevKit & ESP32-S31 GPIO allocation tables
├── diagrams/                  # 5 high-res SVG + PNG architecture/power/wiring diagrams
├── cad/                       # build123d source, 23-part STEP assembly, and renders
└── web-prototype/             # React + Three.js + Web Audio interactive simulator
```
