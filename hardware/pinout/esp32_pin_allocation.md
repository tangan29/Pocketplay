# PocketPlay (RONDO M1) — GPIO & Peripheral Pin Allocation

This project supports two hardware profiles selectable in `firmware/Pocketplay/board_config.h`:

1. **`BOARD_PROFILE_DEVKIT_TEST`** — For immediate bench testing on any standard 30/38-pin **ESP32 DevKit v1** (`ESP32-WROOM-32` / `ESP32-WROVER`).
2. **`BOARD_PROFILE_RONDO_REV_A`** — Target custom 4-layer PCBA (`38.0 × 44.0 mm`) using **ESP32-S31-WROOM-3-N16R16V**.

---

## Profile A: ESP32 DevKit Bench Test Pinout (`BOARD_PROFILE_DEVKIT_TEST`)

| Subsystem | Signal | ESP32 DevKit GPIO | Notes |
|---|---|---|---|
| **Status LED** | `LED_STATUS` | `GPIO2` | Onboard blue LED (blinks when playing) |
| **I2S DAC (PCM5102A)** | `I2S_BCLK` | `GPIO26` | Also internal DAC Ch2 if `ENABLE_INTERNAL_DAC_TEST=1` |
| **I2S DAC (PCM5102A)** | `I2S_WS` (LRCK) | `GPIO25` | Also internal DAC Ch1 if `ENABLE_INTERNAL_DAC_TEST=1` |
| **I2S DAC (PCM5102A)** | `I2S_DOUT` | `GPIO22` | Connect PCM5102A `DIN` here; tie `SCK` to `GND` |
| **I2C Bus (FM / Touch)** | `I2C_SDA` | `GPIO21` | 4.7 kΩ pull-up to 3.3V |
| **I2C Bus (FM / Touch)** | `I2C_SCL` | `GPIO19` | Moved off GPIO22 so I2S_DOUT uses GPIO22 cleanly |
| **SPI TFT (ILI9341/ST7796)** | `MOSI / SCLK` | `GPIO23 / GPIO18` | Standard VSPI pins |
| **SPI TFT Control** | `CS / DC / RST / BL` | `GPIO5 / 16 / 17 / 4` | Set `ENABLE_TFT_DISPLAY=1` in `board_config.h` |
| **SPI microSD** | `CS / MOSI / MISO / SCLK` | `GPIO15 / 13 / 12 / 14` | Standard HSPI pins (`ENABLE_SD_CARD=1`) |
| **Tactile Buttons** | `PLAY / NEXT / PREV` | `GPIO32 / 33 / 27` | Active LOW (`INPUT_PULLUP`) |

---

## Profile B: RONDO M1 Rev A Custom PCBA (`BOARD_PROFILE_RONDO_REV_A`)

| Function Group | Signal | ESP32-S31-WROOM-3 Pin | Target IC / Connector | Verification |
|---|---|---|---|---|
| **USB-C HS OTG** | `USB_DP / USB_DM` | Pin 40 (`USB_DP`), Pin 41 (`USB_DM`) | USB-C 16P + `USBLC6-2SC6` ESD | Datasheet Fixed |
| **USB Serial/JTAG** | `USB1P1_N0 / P0` | Pin 42 (`GPIO33`), Pin 43 (`GPIO34`) | Tag-Connect / Test Pads | Datasheet Fixed |
| **microSD (4-bit SDIO)** | `SD_D0..D3, CLK, CMD` | `GPIO20..GPIO25` (Pins 27–32) | `TF-015` Push-Push microSD | Datasheet Fixed |
| **Display (480×320)** | `SPI2_CK, MOSI, CS, DC, RST, BL` | `GPIO10–GPIO15` | `ST7796S` 2.8" IPS TFT | GPIO Matrix |
| **Shared I2C (400 kHz)** | `LP_I2C_SCL / SDA` | `GPIO6 / GPIO7` | `FT6236`, `RDA5807M`, `FUSB302B`, `MAX17048` | GPIO Matrix |
| **Audio I2S0** | `MCLK, BCLK, WS, DOUT, DIN` | `GPIO42–GPIO46` | `ES8388` + `TPA6132A2` | GPIO Matrix |
| **Tactile & Power** | `BTN_PLAY..HOME, HOLD, CHG_STAT` | `GPIO0–GPIO5`, `GPIO47`, `GPIO49` | Alps Tactile + `BQ24075` | GPIO Matrix |
