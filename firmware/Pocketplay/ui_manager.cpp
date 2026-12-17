#include "ui_manager.h"
#include "board_config.h"
#include "audio_engine.h"
#include "storage_manager.h"
#include "fm_radio.h"
#include "input_power.h"

#if ENABLE_TFT_DISPLAY
  #include <TFT_eSPI.h>
  static TFT_eSPI tft = TFT_eSPI();
#endif

UiManager uiManager;

void UiManager::begin() {
#if ENABLE_TFT_DISPLAY
  tft.init();
  tft.setRotation(1); // 480x320 or 320x240 landscape
  tft.fillScreen(TFT_BLACK);
  pinMode(PIN_TFT_BL, OUTPUT);
  digitalWrite(PIN_TFT_BL, HIGH);
  Serial.println("[UI] TFT_eSPI display initialized");
#else
  Serial.println("[UI] Headless DevKit mode: Serial + Web Companion UI active");
#endif
}

void UiManager::render() {
  const uint32_t now = millis();
  if (now - _lastRenderMs < 250) return;
  _lastRenderMs = now;

#if ENABLE_TFT_DISPLAY
  const TrackInfo& tr = storageManager.getTrack(storageManager.getCurrentIndex());
  tft.fillRect(0, 0, tft.width(), 28, 0x18E3);
  tft.setTextColor(TFT_WHITE, 0x18E3);
  tft.setTextSize(1);
  tft.setCursor(8, 10);
  tft.printf("POCKETPLAY  |  %s  |  VOL %u%%  |  BAT %u%%",
             audioEngine.getSourceName(),
             audioEngine.getVolume(),
             inputPower.getBatteryPercent());

  tft.fillRect(0, 32, tft.width(), 120, TFT_BLACK);
  tft.setTextColor(0xFD20, TFT_BLACK);
  tft.setTextSize(2);
  tft.setCursor(16, 48);
  tft.println(tr.title);
  tft.setTextColor(TFT_LIGHTGREY, TFT_BLACK);
  tft.setTextSize(1);
  tft.setCursor(16, 76);
  tft.println(tr.artist + " - " + tr.album);

  tft.setCursor(16, 106);
  tft.printf("%s  %02lu:%02lu / %02lu:%02lu   EQ: %s",
             audioEngine.isPlaying() ? "[PLAYING]" : "[PAUSED] ",
             (unsigned long)(audioEngine.getPositionSec() / 60),
             (unsigned long)(audioEngine.getPositionSec() % 60),
             (unsigned long)(audioEngine.getDurationSec() / 60),
             (unsigned long)(audioEngine.getDurationSec() % 60),
             audioEngine.getEqPresetName());
#endif
}

void UiManager::printSerialTelemetry() {
  const TrackInfo& tr = storageManager.getTrack(storageManager.getCurrentIndex());
  Serial.printf("\n--- POCKETPLAY STATUS (%s) ---\n", BOARD_NAME);
  Serial.printf("State  : %s | Source: %s | Vol: %u%% | EQ: %s\n",
                audioEngine.isPlaying() ? "PLAYING" : "PAUSED",
                audioEngine.getSourceName(),
                audioEngine.getVolume(),
                audioEngine.getEqPresetName());
  Serial.printf("Track  : [%u/%u] %s - %s (%02lu:%02lu / %02lu:%02lu)\n",
                (unsigned)(storageManager.getCurrentIndex() + 1),
                (unsigned)storageManager.getTrackCount(),
                tr.title.c_str(), tr.artist.c_str(),
                (unsigned long)(audioEngine.getPositionSec() / 60),
                (unsigned long)(audioEngine.getPositionSec() % 60),
                (unsigned long)(audioEngine.getDurationSec() / 60),
                (unsigned long)(audioEngine.getDurationSec() % 60));
  Serial.printf("FM     : %.1f MHz (%s) | RSSI: %u | HW: %s\n",
                fmRadio.getFreqMhz(), fmRadio.getStationLabel(),
                fmRadio.getRssi(), fmRadio.isHardwarePresent() ? "RDA5807M" : "Simulated");
  Serial.printf("Power  : %u%% (%.2fV) | Heap Free: %u KB\n",
                inputPower.getBatteryPercent(), inputPower.getBatteryVoltage(),
                (unsigned)(ESP.getFreeHeap() / 1024));
  Serial.println("Commands: play | pause | next | prev | vol <0-100> | eq <flat|warm|rock|vocal|bass> | fm <freq> | src <synth|sd|fm> | status");
}
