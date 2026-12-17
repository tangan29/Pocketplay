#pragma once
#include <Arduino.h>

enum class UiScreen {
  HOME = 0,
  NOW_PLAYING,
  LIBRARY,
  RADIO,
  SETTINGS
};

class UiManager {
public:
  void begin();
  void render();
  void setScreen(UiScreen scr) { _screen = scr; }
  UiScreen getScreen() const { return _screen; }
  void printSerialTelemetry();

private:
  UiScreen _screen = UiScreen::NOW_PLAYING;
  uint32_t _lastRenderMs = 0;
};

extern UiManager uiManager;
