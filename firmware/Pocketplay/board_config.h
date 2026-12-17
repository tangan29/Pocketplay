#pragma once
/**
 * @file board_config.h
 * @brief PocketPlay (RONDO M1) Hardware Abstraction & Pinout Configuration
 *
 * Switch between:
 *   - BOARD_PROFILE_DEVKIT_TEST: Standard 30/38-pin ESP32 DevKit v1 (WROOM-32 / WROVER)
 *     Runs immediately out-of-the-box over USB Serial + Wi-Fi Web Dashboard with zero
 *     external peripherals required, and supports optional breadboard modules.
 *   - BOARD_PROFILE_RONDO_REV_A: Custom 4-layer PCBA (ESP32-S31-WROOM-3-N16R16V)
 *     Matches the KiCad schematic and 23-part STEP CAD assembly.
 */

// ============================================================================
// 1. SELECT TARGET BOARD PROFILE (Uncomment ONE)
// ============================================================================
#define BOARD_PROFILE_DEVKIT_TEST   1
// #define BOARD_PROFILE_RONDO_REV_A 1

// ============================================================================
// 2. FEATURE FLAGS (Toggle based on what you have wired on your bench)
// ============================================================================
#define ENABLE_SERIAL_CLI           1   // Interactive USB Serial CLI & telemetry
#define ENABLE_WIFI_DASHBOARD       1   // SoftAP / STA HTTP control & file upload
#define ENABLE_OTA_UPDATES          1   // ArduinoOTA wireless flashing

#define ENABLE_TFT_DISPLAY          0   // Set 1 if ILI9341 / ST7796 SPI TFT is wired
#define ENABLE_I2S_EXTERNAL_DAC     0   // Set 1 if PCM5102A / ES8388 I2S DAC is wired
#define ENABLE_INTERNAL_DAC_TEST    0   // Set 1 on classic ESP32 to output audio on GPIO25/26
#define ENABLE_SD_CARD              0   // Set 1 if SPI/SDIO microSD module is wired
#define ENABLE_FM_RADIO             1   // Auto-probes RDA5807M on I2C; simulates if absent
#define ENABLE_BATTERY_ADC          0   // Set 1 if LiPo voltage divider is wired

// ============================================================================
// 3. WI-FI CREDENTIALS (Fallback to SoftAP "PocketPlay-DevKit" if blank/unreachable)
// ============================================================================
#define WIFI_STA_SSID               ""
#define WIFI_STA_PASS               ""
#define WIFI_AP_SSID                "PocketPlay-DevKit"
#define WIFI_AP_PASS                "pocketplay123"

// ============================================================================
// 4. PIN DEFINITIONS
// ============================================================================
#if defined(BOARD_PROFILE_DEVKIT_TEST)
  #define BOARD_NAME                "ESP32-DevKit-Bench"
  #define LED_STATUS_PIN            2     // Standard ESP32 DevKit onboard blue LED

  // I2S Audio (PCM5102A / MAX98357A)
  #define PIN_I2S_BCLK              26
  #define PIN_I2S_WS                25    // LRCK / WS
  #define PIN_I2S_DOUT              22
  #define PIN_I2S_MCLK              0     // Optional for ES8388

  // Shared I2C Bus (RDA5807M FM + FT6236 Touch + MAX17048 Fuel Gauge)
  #define PIN_I2C_SDA               21
  #define PIN_I2C_SCL               19    // Moved off 22 so I2S_DOUT can use 22

  // SPI Display (ILI9341 / ST7796S)
  #define PIN_TFT_MOSI              23
  #define PIN_TFT_MISO              -1
  #define PIN_TFT_SCLK              18
  #define PIN_TFT_CS                5
  #define PIN_TFT_DC                16
  #define PIN_TFT_RST               17
  #define PIN_TFT_BL                4

  // SPI microSD Card (shares VSPI or uses HSPI)
  #define PIN_SD_CS                 15
  #define PIN_SD_MOSI               13
  #define PIN_SD_MISO               12
  #define PIN_SD_SCLK               14

  // Tactile Buttons (Active LOW with internal INPUT_PULLUP)
  #define PIN_BTN_PLAY              32
  #define PIN_BTN_NEXT              33
  #define PIN_BTN_PREV              27
  #define PIN_BTN_VOL_UP            34    // Input-only GPIO (external 10k pull-up req if used)
  #define PIN_BTN_VOL_DN            35    // Input-only GPIO
  #define PIN_BTN_HOME              36    // VP
  #define PIN_BTN_HOLD              39    // VN

  // Battery & Charger Telemetry
  #define PIN_BAT_ADC               34
  #define PIN_CHG_STAT              -1

#elif defined(BOARD_PROFILE_RONDO_REV_A)
  #define BOARD_NAME                "RONDO-M1-RevA-ESP32S31"
  #define LED_STATUS_PIN            48

  // I2S0 Audio (ES8388 / PCM5102A)
  #define PIN_I2S_MCLK              42
  #define PIN_I2S_BCLK              43
  #define PIN_I2S_WS                44
  #define PIN_I2S_DOUT              45
  #define PIN_I2S_DIN               46

  // Shared LP_I2C0 Bus (400 kHz: FT6236 Touch, RDA5807M FM, FUSB302B PD, MAX17048)
  #define PIN_I2C_SCL               6
  #define PIN_I2C_SDA               7

  // Display (2.8" 480x320 ST7796S SPI2 / LCD_CAM)
  #define PIN_TFT_SCLK              10
  #define PIN_TFT_MOSI              11
  #define PIN_TFT_CS                12
  #define PIN_TFT_DC                13
  #define PIN_TFT_RST               14
  #define PIN_TFT_BL                15

  // 4-bit SDIO microSD (Hardware Fixed on ESP32-S31-WROOM-3)
  #define PIN_SDIO_D0               20
  #define PIN_SDIO_D1               21
  #define PIN_SDIO_D2               22
  #define PIN_SDIO_D3               23
  #define PIN_SDIO_CLK              24
  #define PIN_SDIO_CMD              25

  // Tactile Controls (LP_GPIO wakeup capable)
  #define PIN_BTN_PLAY              0
  #define PIN_BTN_NEXT              1
  #define PIN_BTN_PREV              2
  #define PIN_BTN_HOME              3
  #define PIN_BTN_VOL_UP            4
  #define PIN_BTN_VOL_DN            5
  #define PIN_BTN_HOLD              47
  #define PIN_CHG_STAT              49
  #define PIN_BAT_ADC               8
#endif
