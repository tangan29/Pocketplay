#pragma once
#include <Arduino.h>
#include <stdint.h>

class FmRadio {
public:
  static constexpr uint8_t I2C_ADDR_SEQ = 0x10;
  static constexpr uint8_t I2C_ADDR_IDX = 0x11;

  bool begin();
  bool isHardwarePresent() const { return _hwPresent; }

  void setEnabled(bool enabled);
  bool isEnabled() const { return _enabled; }

  void tuneMhz(float freqMhz);
  float getFreqMhz() const { return _freqMhz; }

  void seekUp();
  void seekDown();
  void setVolume(uint8_t level0to15);
  void setBassBoost(bool enable);
  void setMute(bool mute);

  uint8_t getRssi();
  bool isStereo() const { return _stereo; }
  const char* getStationLabel() const;

private:
  void writeRegisters();
  uint16_t readRegister(uint8_t regAddr);

  bool _hwPresent = false;
  bool _enabled = false;
  bool _stereo = true;
  bool _bassBoost = false;
  bool _muted = false;
  float _freqMhz = 98.3f;
  uint8_t _volume = 10;
  uint8_t _rssi = 42;
  uint16_t _regs[6] = {0};
};

extern FmRadio fmRadio;
