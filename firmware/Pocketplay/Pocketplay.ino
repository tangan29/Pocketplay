/**
 * @file Pocketplay.ino
 * @brief PocketPlay (RONDO M1) — Dual-Core ESP32 Digital Audio Player Firmware
 *
 * Designed for Arduino IDE:
 *   1. Open Pocketplay/firmware/Pocketplay/Pocketplay.ino in Arduino IDE.
 *   2. Select your board (default: "ESP32 Dev Module" for immediate bench testing).
 *   3. Flash over USB-C and open Serial Monitor at 115200 baud, OR connect to
 *      Wi-Fi AP "PocketPlay-DevKit" (pass: pocketplay123) -> http://192.168.4.1
 */

#include "board_config.h"
#include "audio_engine.h"
#include "fm_radio.h"
#include "storage_manager.h"
#include "input_power.h"
#include "ui_manager.h"
#include "wifi_sync.h"

TaskHandle_t audioTaskHandle = nullptr;

// Core 1: Real-time Audio DSP + I2S DMA Loop
void audioTask(void* pvParameters) {
  (void)pvParameters;
  uint32_t lastMs = millis();
  for (;;) {
    uint32_t now = millis();
    uint32_t dt = now - lastMs;
    lastMs = now;

    audioEngine.tick(dt);
    vTaskDelay(pdMS_TO_TICKS(5));
  }
}

void processSerialCommand(String line) {
  line.trim();
  if (line.isEmpty()) return;

  if (line == "play") {
    audioEngine.play();
    Serial.println("[CMD] Playing");
  } else if (line == "pause") {
    audioEngine.pause();
    Serial.println("[CMD] Paused");
  } else if (line == "next") {
    storageManager.nextTrack();
    audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
    Serial.printf("[CMD] Next -> %s\n", storageManager.getTrack(storageManager.getCurrentIndex()).title.c_str());
  } else if (line == "prev") {
    storageManager.prevTrack();
    audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
    Serial.printf("[CMD] Prev -> %s\n", storageManager.getTrack(storageManager.getCurrentIndex()).title.c_str());
  } else if (line.startsWith("vol ")) {
    int v = line.substring(4).toInt();
    audioEngine.setVolume((uint8_t)constrain(v, 0, 100));
    Serial.printf("[CMD] Volume -> %u%%\n", audioEngine.getVolume());
  } else if (line.startsWith("eq ")) {
    String p = line.substring(3);
    p.trim();
    if (p == "flat") audioEngine.setEqPreset(EqPreset::FLAT);
    else if (p == "warm") audioEngine.setEqPreset(EqPreset::WARM);
    else if (p == "rock") audioEngine.setEqPreset(EqPreset::ROCK);
    else if (p == "vocal") audioEngine.setEqPreset(EqPreset::VOCAL);
    else if (p == "bass") audioEngine.setEqPreset(EqPreset::BASS_BOOST);
    Serial.printf("[CMD] EQ Preset -> %s\n", audioEngine.getEqPresetName());
  } else if (line.startsWith("fm ")) {
    float f = line.substring(3).toFloat();
    fmRadio.setEnabled(true);
    fmRadio.tuneMhz(f);
    audioEngine.setSource(AudioSource::FM_TUNER);
    Serial.printf("[CMD] FM Tuned -> %.1f MHz (RSSI %u)\n", fmRadio.getFreqMhz(), fmRadio.getRssi());
  } else if (line.startsWith("src ")) {
    String s = line.substring(4);
    s.trim();
    if (s == "synth") audioEngine.setSource(AudioSource::SYNTH_DEMO);
    else if (s == "sd") audioEngine.setSource(AudioSource::SD_WAV);
    else if (s == "fm") audioEngine.setSource(AudioSource::FM_TUNER);
    Serial.printf("[CMD] Source -> %s\n", audioEngine.getSourceName());
  } else if (line == "status") {
    uiManager.printSerialTelemetry();
  } else {
    Serial.println("[CMD] Unknown command. Type 'status' for help.");
  }
}

void setup() {
  Serial.begin(115200);
  delay(250);
  Serial.println("\n========================================");
  Serial.printf("  PocketPlay (RONDO M1) Firmware v1.0\n");
  Serial.printf("  Board Profile: %s\n", BOARD_NAME);
  Serial.println("========================================");

  pinMode(LED_STATUS_PIN, OUTPUT);
  digitalWrite(LED_STATUS_PIN, LOW);

  storageManager.begin();
  inputPower.begin();
  fmRadio.begin();
  audioEngine.begin();
  audioEngine.setTrackDuration(storageManager.getTrack(0).durationSec);
  audioEngine.play();
  uiManager.begin();
  wifiSync.begin();

  // Pin real-time audio DSP to Core 1 so Wi-Fi/WebServer on Core 0 never causes dropouts
  xTaskCreatePinnedToCore(
    audioTask,
    "PocketPlayAudio",
    8192,
    nullptr,
    3,
    &audioTaskHandle,
    1
  );

  uiManager.printSerialTelemetry();
}

void loop() {
  // Handle tactile buttons
  ButtonEvent evt = inputPower.pollButtons();
  switch (evt) {
    case ButtonEvent::PLAY_PAUSE: audioEngine.togglePlayPause(); break;
    case ButtonEvent::NEXT:
      storageManager.nextTrack();
      audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
      break;
    case ButtonEvent::PREV:
      storageManager.prevTrack();
      audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
      break;
    case ButtonEvent::VOL_UP:   audioEngine.setVolume(audioEngine.getVolume() + 5); break;
    case ButtonEvent::VOL_DOWN: audioEngine.setVolume(audioEngine.getVolume() >= 5 ? audioEngine.getVolume() - 5 : 0); break;
    case ButtonEvent::HOME:     uiManager.setScreen(UiScreen::HOME); break;
    case ButtonEvent::NONE:     break;
  }

  // Handle Serial CLI
#if ENABLE_SERIAL_CLI
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    processSerialCommand(cmd);
  }
#endif

  // Handle Wi-Fi HTTP Dashboard + OTA
  wifiSync.handleClient();

  // Update Display + Battery + Status LED
  inputPower.sampleBattery();
  uiManager.render();
  digitalWrite(LED_STATUS_PIN, audioEngine.isPlaying() ? ((millis() / 500) % 2) : LOW);

  delay(10);
}
