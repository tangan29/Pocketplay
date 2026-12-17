export interface McuComparisonRow {
  criterion: string;
  s31: string;
  wrover: string;
  s3PlusBt: string;
}

export const MCU_COMPARISON: McuComparisonRow[] = [
  {
    criterion: 'CPU & Accelerators',
    s31: 'Dual-core 32-bit RISC-V @ 320 MHz, 128-bit SIMD, JPEG, PPA 2D-DMA, ULP-RISC-V',
    wrover: 'Dual-core Xtensa LX6 @ 240 MHz; no 2D display/JPEG accelerator',
    s3PlusBt: 'Dual-core Xtensa LX7 @ 240 MHz + external BT audio MCU',
  },
  {
    criterion: 'Bluetooth Audio',
    s31: 'Native BT Classic (BR/EDR A2DP/AVRCP) + BT 5.4 LE Audio (LC3) + HW I2S sync',
    wrover: 'Native BT 4.2 Classic (BR/EDR A2DP/AVRCP) + BLE',
    s3PlusBt: 'ESP32-S3 has NO BT Classic (BLE only); requires external QCC/JL BT module via I2S+UART',
  },
  {
    criterion: 'Wi-Fi',
    s31: '2.4 GHz Wi-Fi 6 (802.11ax, 1T1R, TWT low-power)',
    wrover: '2.4 GHz Wi-Fi 4 (802.11b/g/n)',
    s3PlusBt: '2.4 GHz Wi-Fi 4 (802.11b/g/n)',
  },
  {
    criterion: 'USB Host & Device',
    s31: 'Native USB 2.0 High-Speed OTG (480 Mbps) + separate USB Serial/JTAG',
    wrover: 'None native (external CP2102/CH340 UART only; no USB MSC/UAC)',
    s3PlusBt: 'USB 1.1 Full-Speed OTG (12 Mbps); slower microSD MSC transfers',
  },
  {
    criterion: 'USB-C Digital Audio',
    s31: 'Supported natively as USB UAC Host over OTG_HS',
    wrover: 'Not supported without external USB Host controller IC',
    s3PlusBt: 'Possible over FS OTG (UAC 1.0), 12 Mbps bandwidth limit',
  },
  {
    criterion: 'Flash & PSRAM',
    s31: '16 MB Quad SPI Flash + 16 MB Octal SPI PSRAM (up to 32 MB)',
    wrover: '4–8 MB Flash + 8 MB Quad SPI PSRAM',
    s3PlusBt: '16 MB Flash + 8 MB Octal SPI PSRAM (N16R8)',
  },
  {
    criterion: 'Display Support',
    s31: 'LCD_CAM (8–24-bit RGB / I8080 / SPI) + 2D PPA for smooth 480×320 LVGL',
    wrover: 'SPI DMA (~40 MHz max); suited to 320×240, modest FPS at 480×320',
    s3PlusBt: 'LCD_CAM (RGB / I8080 / SPI); good 480×320 LVGL performance',
  },
  {
    criterion: 'Power Consumption',
    s31: 'Wi-Fi 6 TWT + ULP-RISC-V; active mA specs preliminary (verify on EVK)',
    wrover: '~80 mA RX / ~160–240 mA Wi-Fi TX; older 40nm process',
    s3PlusBt: '~95 mA RX + extra 15–35 mA for external BT Classic co-processor',
  },
  {
    criterion: 'India Availability',
    s31: 'DigiKey India stocks WROOM-3-N16R16V (₹785.42/1pc); Robu/Evelta pending',
    wrover: 'Widely stocked at Evelta, Robu.in, DigiKey India (~₹518.84 module)',
    s3PlusBt: 'S3 widely stocked (₹336–₹569); external BT audio modules need LCSC/Mouser',
  },
  {
    criterion: 'Firmware Complexity',
    s31: 'Moderate (single SoC, newer ESP-IDF target, native USB OTG + BT Classic)',
    wrover: 'Low (mature ESP-IDF), but cannot meet USB-C audio/MSC spec',
    s3PlusBt: 'High (dual firmware images, UART AVRCP state sync, dual OTA paths)',
  },
  {
    criterion: 'Est. Core Silicon Cost',
    s31: '₹785 (1pc DigiKey) / ~₹480–₹580 est. 1ku (Verify distributor quote)',
    wrover: '₹519 (1pc DigiKey) / ~₹310–₹380 est. 1ku',
    s3PlusBt: '₹336–₹569 (S3) + ₹180–₹450 (BT module) = ₹520–₹1,020+',
  },
];

export interface BomItem {
  subsystem: string;
  part: string;
  purpose: string;
  unitInr: string;
  status: 'Verified Retail INR' | 'Distributor 1pc INR' | 'Est. Volume / Quote Req.';
  source: string;
}

export const BOM_BUDGET_MVP: BomItem[] = [
  {
    subsystem: 'Main MCU + BT Classic',
    part: 'ESP32-WROVER-E-N4R8 (or ESP32-S31 if USB-C audio needed in MVP)',
    purpose: 'Dual-core MCU, Wi-Fi, BT Classic A2DP/AVRCP, 8 MB PSRAM',
    unitInr: '₹519',
    status: 'Distributor 1pc INR',
    source: 'DigiKey India (N4R8)',
  },
  {
    subsystem: 'Display + Touch',
    part: '2.8" 240×320 SPI TFT (ILI9341) + Touch Module',
    purpose: 'Compact display with SPI interface (resistive or FT6236 cap variant)',
    unitInr: '₹885',
    status: 'Verified Retail INR',
    source: 'Robu.in (2.8" SPI TFT)',
  },
  {
    subsystem: 'Audio DAC',
    part: 'PCM5102A I2S Stereo DAC Module / IC',
    purpose: '32-bit/384 kHz I2S DAC for local line/headphone test output',
    unitInr: '₹269',
    status: 'Verified Retail INR',
    source: 'Robu.in (GY-PCM5102)',
  },
  {
    subsystem: 'FM Radio Receiver',
    part: 'RDA5807M Stereo FM Tuner Module (RRD-102 v2.0)',
    purpose: '76–108 MHz I2C digital FM receiver with RSSI & RDS',
    unitInr: '₹69',
    status: 'Verified Retail INR',
    source: 'Robu.in',
  },
  {
    subsystem: 'Battery Charger + Prot.',
    part: 'TP4056 + DW01A + FS8205A Circuit',
    purpose: '1A 1S Li-Ion linear charger + overcharge/overdischarge protection',
    unitInr: '₹42',
    status: 'Verified Retail INR',
    source: 'Evelta (TP4056 ₹13.57 + DW01A ₹13.57 + FET)',
  },
  {
    subsystem: 'LiPo Battery',
    part: '3.7V 1500 mAh 1S LiPo w/ PCM (WLY103443)',
    purpose: 'Compact rechargeable cell (~12–16 hr target playback)',
    unitInr: '₹289',
    status: 'Verified Retail INR',
    source: 'Robu.in',
  },
  {
    subsystem: 'USB-C & microSD Sockets',
    part: '16-pin SMD USB-C + Push-Push microSD Slot',
    purpose: 'Charging/UART bridge + expandable FAT32 music storage',
    unitInr: '₹45',
    status: 'Verified Retail INR',
    source: 'Evelta (USB-C ₹10.03) + LCSC TF-015 est.',
  },
  {
    subsystem: '4-Layer PCB + Passives + Tactile Switches',
    part: 'Custom FR4 4L PCB (proto qty) + LDO + SMD passives + 7× switches',
    purpose: 'Main interconnect, 3.3V regulation, hardware controls',
    unitInr: '₹390',
    status: 'Est. Volume / Quote Req.',
    source: 'Indian PCB fab / Evelta passives est.',
  },
  {
    subsystem: 'Enclosure (MVP)',
    part: '3D-Printed SLA Matte Resin / SLS Nylon Enclosure',
    purpose: 'Rapid mechanical validation without CNC/injection tooling',
    unitInr: '₹450',
    status: 'Est. Volume / Quote Req.',
    source: 'Local SLA/SLS prototype quote req.',
  },
];

export const BOM_COMMERCIAL: BomItem[] = [
  {
    subsystem: 'Main SoC Module',
    part: 'ESP32-S31-WROOM-3-N16R16V (16MB Flash / 16MB PSRAM)',
    purpose: 'Wi-Fi 6, BT Classic A2DP + LE Audio, USB 2.0 HS OTG, 2D PPA',
    unitInr: '₹785 (1pc) / ~₹540 (1ku)',
    status: 'Distributor 1pc INR',
    source: 'DigiKey India (₹785.42 single-unit)',
  },
  {
    subsystem: 'Display + Cap Touch',
    part: '2.8" 480×320 IPS TFT (ST7796S) + GT911/FT6236 Glass Lens',
    purpose: 'Flush capacitive touchscreen, wide viewing angle, smooth LVGL UI',
    unitInr: '₹950 – ₹1,250 (1ku est.)',
    status: 'Est. Volume / Quote Req.',
    source: 'Custom panel + cover lens Shenzhen/India quote req.',
  },
  {
    subsystem: 'Audio Codec + HP Amp',
    part: 'ES8388 / PCM5102A + TI TPA6132A2 (or UAC via USB-C)',
    purpose: 'Low-noise I2S DAC + FM analog-in mixing + pop-free headphone stage',
    unitInr: '₹195',
    status: 'Est. Volume / Quote Req.',
    source: 'Mouser/LCSC 1ku quote req.',
  },
  {
    subsystem: 'FM Radio Receiver',
    part: 'RDA5807M Bare IC (QFN/MSOP) + RF Matching Network',
    purpose: 'Dedicated 76–108 MHz stereo FM tuner with independent antenna',
    unitInr: '₹38',
    status: 'Est. Volume / Quote Req.',
    source: 'LCSC / bulk distributor quote req.',
  },
  {
    subsystem: 'USB-C PD & Role Switch',
    part: 'FUSB302B TCPC + USB2.0 ESD (USBLC6-2SC6) + VBUS Load Switch',
    purpose: 'USB-C UFP/DFP + PD DR_Swap for simultaneous charge + UAC pass-through',
    unitInr: '₹115',
    status: 'Est. Volume / Quote Req.',
    source: 'DigiKey/Mouser 1ku quote req.',
  },
  {
    subsystem: 'Power Path & Boost PMIC',
    part: 'TI BQ24075 Power-Path Charger + TPS61099 5V OTG Boost + Buck 3.3V + Fuel Gauge (MAX17048)',
    purpose: 'Safe battery charging, accurate %, 5V VBUS for USB-C DAC headphones',
    unitInr: '₹280',
    status: 'Est. Volume / Quote Req.',
    source: 'TI / ADI distributor quote req.',
  },
  {
    subsystem: 'LiPo Battery Pack',
    part: '3.7V 1800 mAh 504052 Prismatic LiPo w/ NTC + Seiko Protection',
    purpose: '18–22 hr playback target, thermal-monitored cell',
    unitInr: '₹340',
    status: 'Est. Volume / Quote Req.',
    source: 'BIS-certified cell vendor quote req.',
  },
  {
    subsystem: 'PCB, Connectors & Tactile Deck',
    part: '4-Layer ENIG PCBA + USB-C 16P + Push-Push microSD + Alps Tactile Switches',
    purpose: 'High-reliability SMT assembly, crisp 160gf tactile feedback',
    unitInr: '₹420',
    status: 'Est. Volume / Quote Req.',
    source: 'EMS PCBA 1ku quote req.',
  },
  {
    subsystem: 'Industrial Chassis',
    part: 'CNC 6061-T6 Bead-Blasted Anodized Aluminum + PC RF Window + Torx T5',
    purpose: 'Premium matte housing (Graphite/Silver/Cream/Black) + repairable shell',
    unitInr: '₹720 – ₹950 (1ku est.)',
    status: 'Est. Volume / Quote Req.',
    source: 'CNC/Anodizing vendor India/CN quote req.',
  },
];

export interface PinMappingRow {
  functionGroup: string;
  signal: string;
  modulePin: string;
  targetIc: string;
  verification: 'Datasheet Fixed' | 'GPIO Matrix (Verify Rev A)';
}

export const ESP32_S31_PIN_MAP: PinMappingRow[] = [
  {
    functionGroup: 'USB-C High-Speed OTG',
    signal: 'USB_DP / USB_DM (480 Mbps)',
    modulePin: 'Pin 40 (USB_DP), Pin 41 (USB_DM)',
    targetIc: 'USB-C Receptacle + USBLC6-2SC6 ESD',
    verification: 'Datasheet Fixed',
  },
  {
    functionGroup: 'USB Serial/JTAG (Debug)',
    signal: 'USB1P1_N0 / USB1P1_P0',
    modulePin: 'Pin 42 (GPIO33), Pin 43 (GPIO34)',
    targetIc: 'Internal Tag-Connect / Test Pads',
    verification: 'Datasheet Fixed',
  },
  {
    functionGroup: 'microSD (4-bit SDIO)',
    signal: 'SD_DATA0..3, SD_CLK, SD_CMD',
    modulePin: 'GPIO20..GPIO25 (Pins 27–32)',
    targetIc: 'Push-Push microSD Socket + Card Detect',
    verification: 'Datasheet Fixed',
  },
  {
    functionGroup: 'Display (2.8" SPI / 8080)',
    signal: 'SPI2_CK, MOSI, CS, DC, RST, BL_PWM',
    modulePin: 'GPIO10–14, GPIO15–16 (LCD_CAM / SPI2)',
    targetIc: 'ST7796S / ILI9341 TFT Panel',
    verification: 'GPIO Matrix (Verify Rev A)',
  },
  {
    functionGroup: 'Shared I2C Bus (400 kHz)',
    signal: 'I2C0_SCL, I2C0_SDA + INT lines',
    modulePin: 'GPIO6 (LP_I2C_SCL), GPIO7 (LP_I2C_SDA)',
    targetIc: 'FT6236/GT911 Touch, RDA5807M FM, FUSB302B PD, MAX17048 Gauge',
    verification: 'GPIO Matrix (Verify Rev A)',
  },
  {
    functionGroup: 'Audio I2S0 (DAC / Codec)',
    signal: 'I2S_MCLK, BCLK, WS, DOUT, DIN',
    modulePin: 'GPIO42–46 (GPIO Matrix I2S0)',
    targetIc: 'ES8388 / PCM5102A Audio Stage',
    verification: 'GPIO Matrix (Verify Rev A)',
  },
  {
    functionGroup: 'Tactile Controls & Power',
    signal: 'BTN_PLAY, NEXT, PREV, HOME, VOL+/-, HOLD, CHG_STAT',
    modulePin: 'GPIO0–5 (LP_GPIO wakeup capable), GPIO47–53',
    targetIc: 'Alps Tactile Switches + BQ24075 Status',
    verification: 'GPIO Matrix (Verify Rev A)',
  },
];

export const LVGL_MAPPING = [
  {
    uiModule: 'Screen Navigation & Shell',
    reactComponent: 'PlayerContext + StatusBar',
    lvglWidgets: 'lv_screen_load_anim(SCR_OVER_LEFT), top lv_obj status bar (26px) + lv_label/lv_img icons',
    memoryStrategy: 'Keep only active screen + Home cached in PSRAM; destroy off-screen list containers',
  },
  {
    uiModule: 'Album Artwork',
    reactComponent: 'AlbumArt.tsx',
    lvglWidgets: 'lv_image fed by ESP32-S31 HW JPEG decoder -> RGB565 buffer in Octal PSRAM + PPA scale',
    memoryStrategy: 'Decode ID3 APIC / folder.jpg once per track change into 120×120 RGB565 buffer (~28 KB)',
  },
  {
    uiModule: 'Track / Folder Lists',
    reactComponent: 'LibraryScreen / StorageScreen',
    lvglWidgets: 'lv_list / virtualized lv_obj flex container recycling 8 visible row widgets on scroll',
    memoryStrategy: 'Store track index table in PSRAM; render only visible viewport rows to maintain 60 fps',
  },
  {
    uiModule: 'Playback Controls & Seek',
    reactComponent: 'NowPlayingScreen',
    lvglWidgets: 'lv_slider (seek & volume), lv_btn + lv_label symbols, lv_anim_t for smooth needle/progress',
    memoryStrategy: 'Update progress slider at 2 Hz via LVGL timer synchronized to I2S/UAC DMA byte counter',
  },
  {
    uiModule: 'FM Radio Tuner Dial',
    reactComponent: 'RadioScreen',
    lvglWidgets: 'lv_scale (87.5–108.0 MHz ticks) + lv_slider overlay + lv_bar RSSI meter',
    memoryStrategy: 'Poll RDA5807M I2C RSSI register every 250 ms while Radio screen is active',
  },
  {
    uiModule: 'Bluetooth & Wi-Fi Lists',
    reactComponent: 'BluetoothScreen / WifiScreen',
    lvglWidgets: 'lv_switch (radio enable), lv_spinner (scan), lv_obj list rows + lv_keyboard (WPA2)',
    memoryStrategy: 'Event-driven queue from Bluedroid/NimBLE & esp_wifi tasks -> lv_async_call()',
  },
  {
    uiModule: '5-Band Equalizer & Settings',
    reactComponent: 'SettingsScreen',
    lvglWidgets: '5× vertical lv_slider + lv_dropdown presets + lv_msgbox (Factory Reset)',
    memoryStrategy: 'Persist settings struct to NVS flash partition; update ESP-ADF biquad coefficients live',
  },
];

export interface ValidationItem {
  id: string;
  testArea: string;
  procedure: string;
  passCriteria: string;
  status: 'Browser Simulated' | 'Firmware Architected' | 'Bench Validation Req.';
}

export const VALIDATION_MATRIX: ValidationItem[] = [
  {
    id: 'VAL-01',
    testArea: 'microSD Compatibility',
    procedure: 'Test 8/16/32/64/128 GB UHS-I cards (FAT32 & exFAT), hot-eject during playback.',
    passCriteria: 'Clean mount <400 ms, graceful pause on hot-eject, zero FS corruption.',
    status: 'Browser Simulated',
  },
  {
    id: 'VAL-02',
    testArea: 'MP3 & ID3 Decoding',
    procedure: 'Play CBR/VBR 128–320 kbps MP3s with embedded ID3v2.3/v2.4 APIC album art.',
    passCriteria: 'Gapless buffer underruns = 0; CPU load <35% on dual-core 320 MHz.',
    status: 'Browser Simulated',
  },
  {
    id: 'VAL-03',
    testArea: 'Bluetooth A2DP + AVRCP',
    procedure: 'Pair 5+ headphone/speaker models (Sony, Sennheiser, JBL); test play/pause/next/vol sync.',
    passCriteria: 'Zero audio dropouts at 8 m line-of-sight; AVRCP metadata updates <500 ms.',
    status: 'Browser Simulated',
  },
  {
    id: 'VAL-04',
    testArea: 'USB-C Digital Audio (UAC)',
    procedure: 'Connect USB-C DAC dongles/headphones; verify 5V OTG VBUS boost & UAC 1.0/2.0 enumeration.',
    passCriteria: 'Enumerates <1.2 s; clean 44.1/48 kHz streaming without click/pop.',
    status: 'Firmware Architected',
  },
  {
    id: 'VAL-05',
    testArea: 'USB-C Charging (BQ24075)',
    procedure: 'Charge 1800 mAh LiPo from 3.1V to 4.2V via 5V/1A and PD 5V/3A bricks.',
    passCriteria: 'CC/CV termination at 4.20V ±1%, NTC thermal cutoff works, <42°C PCB rise.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-06',
    testArea: 'Simultaneous Charge + Audio',
    procedure: 'Test pass-through PD+Audio splitter dongles for FUSB302B PD DR_Swap (Power Sink + Data Host).',
    passCriteria: 'Battery charges while UAC headphones stream stably across 3+ certified adapters.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-07',
    testArea: 'FM Reception (RDA5807M)',
    procedure: 'Sweep 87.5–108.0 MHz indoors/outdoors; measure SNR with PCB loop vs external lanyard antenna.',
    passCriteria: '≥50 dB SNR on local stations; switching noise from display backlight isolated.',
    status: 'Browser Simulated',
  },
  {
    id: 'VAL-08',
    testArea: 'Wi-Fi Transfer & OTA',
    procedure: 'Upload 50 MB album over HTTP LAN server; flash signed OTA delta and interrupt power mid-flash.',
    passCriteria: '≥1.5 MB/s LAN write to SD; dual-slot OTA rolls back cleanly on interrupted power.',
    status: 'Browser Simulated',
  },
  {
    id: 'VAL-09',
    testArea: 'Capacitive Touch & LVGL FPS',
    procedure: 'Measure touch latency, edge accuracy, and list scroll frame rate on 480×320 panel.',
    passCriteria: '≥45–60 fps scroll via 2D PPA; <30 ms touch-to-pixel response.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-10',
    testArea: 'Battery Endurance',
    procedure: 'Continuous MP3 playback (screen off, BT A2DP vs USB-C DAC) on 1800 mAh pack.',
    passCriteria: '≥16 hrs BT A2DP / ≥18 hrs wired DAC; <150 µA deep-sleep standby.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-11',
    testArea: 'Thermal Soak',
    procedure: 'Run simultaneous charging + Wi-Fi file transfer + screen at 100% for 60 min at 35°C ambient.',
    passCriteria: 'Aluminum chassis skin temperature ≤43°C; battery <45°C.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-12',
    testArea: 'Mechanical & Button Life',
    procedure: '10,000+ actuations on tactile switches, 5,000 USB-C insertions, 1,000 microSD cycles.',
    passCriteria: 'No switch double-bounce, solder crack, or cover-lens delamination.',
    status: 'Bench Validation Req.',
  },
  {
    id: 'VAL-13',
    testArea: 'Firmware Recovery',
    procedure: 'Force corrupt app image; hold Power+Back boot strap into USB Serial/JTAG ROM bootloader.',
    passCriteria: 'Re-flashes cleanly over USB-C without opening enclosure.',
    status: 'Firmware Architected',
  },
];

export const DEVELOPMENT_ROADMAP = [
  {
    phase: 'Phase 1 · EVT (Weeks 1–5)',
    focus: 'Breadboard & DevKit Bring-up',
    deliverables: [
      'ESP32-S31 Coreboard + ST7796S 480×320 + RDA5807M + microSD wiring bring-up',
      'Validate ESP-IDF USB 2.0 OTG UAC Host + BT Classic A2DP coexistence',
      'Port this React/LVGL UI layout directly into C LVGL 9.2 prototype',
    ],
  },
  {
    phase: 'Phase 2 · DVT1 (Weeks 6–11)',
    focus: 'Custom 4-Layer PCBA & Power Path',
    deliverables: [
      '4-layer PCB integrating ESP32-S31-WROOM-3, BQ24075, TPS61099, FUSB302B, ES8388',
      'Bench test pass-through charging + USB-C audio DR_Swap accessories',
      'RF tuning for 2.4 GHz Wi-Fi/BT clearance & independent FM antenna matching',
    ],
  },
  {
    phase: 'Phase 3 · DVT2 / PVT (Weeks 12–18)',
    focus: 'CNC Enclosure & Compliance',
    deliverables: [
      'CNC 6061-T6 aluminum housings (4 finishes) + polycarbonate RF window fitment',
      '10-unit pilot run for thermal soak, 16-hr battery endurance, and drop tests',
      'BIS (India battery/safety) & WPC/CE/FCC pre-compliance RF emissions scan',
    ],
  },
  {
    phase: 'Phase 4 · MP (Weeks 19–24)',
    focus: 'Production Tooling & Launch',
    deliverables: [
      'Lock 1ku BOM contracts, bed-of-nails factory test jig, and automated OTA signing',
      'First commercial batch (500–1,000 units) with repairable Torx T5 service manual',
    ],
  },
];
