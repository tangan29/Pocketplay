#include "input_power.h"
#include "board_config.h"

InputPowerManager inputPower;

void InputPowerManager::begin() {
  _btns[0] = {PIN_BTN_PLAY,   ButtonEvent::PLAY_PAUSE, true, true, 0};
  _btns[1] = {PIN_BTN_NEXT,   ButtonEvent::NEXT,       true, true, 0};
  _btns[2] = {PIN_BTN_PREV,   ButtonEvent::PREV,       true, true, 0};
  _btns[3] = {PIN_BTN_VOL_UP, ButtonEvent::VOL_UP,     true, true, 0};
  _btns[4] = {PIN_BTN_VOL_DN, ButtonEvent::VOL_DOWN,   true, true, 0};
  _btns[5] = {PIN_BTN_HOME,   ButtonEvent::HOME,       true, true, 0};

  for (auto& b : _btns) {
    if (b.pin >= 0 && b.pin < 34) {
      pinMode(b.pin, INPUT_PULLUP);
    } else if (b.pin >= 34) {
      pinMode(b.pin, INPUT);
    }
  }
  if (PIN_CHG_STAT >= 0) pinMode(PIN_CHG_STAT, INPUT_PULLUP);
  sampleBattery();
}

ButtonEvent InputPowerManager::pollButtons() {
  if (_holdLocked) return ButtonEvent::NONE;

  const uint32_t now = millis();
  for (auto& b : _btns) {
    if (b.pin < 0) continue;
    // Skip input-only pins 34..39 on DevKit unless externally pulled up (avoid floating noise)
#if defined(BOARD_PROFILE_DEVKIT_TEST)
    if (b.pin >= 34) continue;
#endif
    bool raw = digitalRead(b.pin);
    if (raw != b.lastRaw) {
      b.lastRaw = raw;
      b.lastChangeMs = now;
    }
    if ((now - b.lastChangeMs) > 25 && raw != b.stable) {
      b.stable = raw;
      if (!b.stable) { // Active LOW press
        return b.evt;
      }
    }
  }
  return ButtonEvent::NONE;
}

void InputPowerManager::sampleBattery() {
  const uint32_t now = millis();
  if (now - _lastBatSampleMs < 5000 && _lastBatSampleMs != 0) return;
  _lastBatSampleMs = now;

#if ENABLE_BATTERY_ADC
  uint32_t mv = analogReadMilliVolts(PIN_BAT_ADC);
  _batteryVolts = (mv * 2.0f) / 1000.0f; // 100k/100k divider
  float pct = (_batteryVolts - 3.30f) / (4.20f - 3.30f) * 100.0f;
  _batteryPct = (uint8_t)constrain((int)pct, 0, 100);
#else
  // Simulated gentle discharge curve for bench DevKit testing
  _batteryVolts = 4.02f;
  _batteryPct = 84;
#endif

  if (PIN_CHG_STAT >= 0) {
    _charging = (digitalRead(PIN_CHG_STAT) == LOW);
  }
}
