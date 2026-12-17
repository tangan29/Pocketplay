#pragma once
#include <Arduino.h>
#include <stdint.h>

enum class ButtonEvent {
  NONE = 0,
  PLAY_PAUSE,
  NEXT,
  PREV,
  VOL_UP,
  VOL_DOWN,
  HOME
};

class InputPowerManager {
public:
  void begin();
  ButtonEvent pollButtons();

  bool isHoldLocked() const { return _holdLocked; }
  void setHoldLocked(bool locked) { _holdLocked = locked; }

  uint8_t getBatteryPercent() const { return _batteryPct; }
  float getBatteryVoltage() const { return _batteryVolts; }
  bool isCharging() const { return _charging; }

  void sampleBattery();

private:
  struct DebouncedPin {
    int pin;
    ButtonEvent evt;
    bool lastRaw;
    bool stable;
    uint32_t lastChangeMs;
  };

  bool _holdLocked = false;
  uint8_t _batteryPct = 86;
  float _batteryVolts = 4.04f;
  bool _charging = false;
  uint32_t _lastBatSampleMs = 0;
  DebouncedPin _btns[6];
};

extern InputPowerManager inputPower;
