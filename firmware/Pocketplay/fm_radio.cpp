#include "fm_radio.h"
#include "board_config.h"
#include <Wire.h>

FmRadio fmRadio;

bool FmRadio::begin() {
#if ENABLE_FM_RADIO
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  Wire.beginTransmission(I2C_ADDR_IDX);
  if (Wire.endTransmission() == 0) {
    _hwPresent = true;
    // Reg 0x02: DHIZ=1, DMUTE=1, MONO=0, BASS=0, SEEKUP=1, NEW_METHOD=1, ENABLE=1
    _regs[0] = 0xD201;
    // Reg 0x03: 98.3 MHz, 100 kHz spacing, Band 87-108 MHz
    uint16_t chan = (uint16_t)((_freqMhz - 87.0f) * 10.0f);
    _regs[1] = (chan << 6) | (1 << 4);
    _regs[2] = 0x0000;
    _regs[3] = 0x88AF; // LNA, Volume=15
    writeRegisters();
    Serial.println("[FM] RDA5807M detected on I2C (0x11)");
    return true;
  }
#endif
  _hwPresent = false;
  Serial.println("[FM] RDA5807M not detected on I2C — running virtual tuner simulation");
  return false;
}

void FmRadio::writeRegisters() {
  if (!_hwPresent) return;
  Wire.beginTransmission(I2C_ADDR_SEQ);
  for (int i = 0; i < 4; ++i) {
    Wire.write((uint8_t)(_regs[i] >> 8));
    Wire.write((uint8_t)(_regs[i] & 0xFF));
  }
  Wire.endTransmission();
}

uint16_t FmRadio::readRegister(uint8_t regAddr) {
  if (!_hwPresent) return 0;
  Wire.beginTransmission(I2C_ADDR_IDX);
  Wire.write(regAddr);
  Wire.endTransmission(false);
  Wire.requestFrom((int)I2C_ADDR_IDX, 2);
  if (Wire.available() >= 2) {
    uint16_t hi = Wire.read();
    uint16_t lo = Wire.read();
    return (hi << 8) | lo;
  }
  return 0;
}

void FmRadio::setEnabled(bool enabled) {
  _enabled = enabled;
  if (_hwPresent) {
    if (enabled) _regs[0] |= 0x0001;
    else         _regs[0] &= ~0x0001;
    writeRegisters();
  }
}

void FmRadio::tuneMhz(float freqMhz) {
  if (freqMhz < 87.0f) freqMhz = 87.0f;
  if (freqMhz > 108.0f) freqMhz = 108.0f;
  _freqMhz = roundf(freqMhz * 10.0f) / 10.0f;

  if (_hwPresent) {
    uint16_t chan = (uint16_t)((_freqMhz - 87.0f) * 10.0f);
    _regs[1] = (chan << 6) | (1 << 4); // TUNE=1
    writeRegisters();
  }
}

void FmRadio::seekUp() {
  tuneMhz(_freqMhz >= 108.0f ? 87.5f : _freqMhz + 0.2f);
}

void FmRadio::seekDown() {
  tuneMhz(_freqMhz <= 87.5f ? 108.0f : _freqMhz - 0.2f);
}

void FmRadio::setVolume(uint8_t level0to15) {
  _volume = level0to15 > 15 ? 15 : level0to15;
  if (_hwPresent) {
    _regs[3] = (_regs[3] & 0xFFF0) | _volume;
    writeRegisters();
  }
}

void FmRadio::setBassBoost(bool enable) {
  _bassBoost = enable;
  if (_hwPresent) {
    if (enable) _regs[0] |= (1 << 12);
    else        _regs[0] &= ~(1 << 12);
    writeRegisters();
  }
}

void FmRadio::setMute(bool mute) {
  _muted = mute;
  if (_hwPresent) {
    if (mute) _regs[0] &= ~(1 << 14);
    else      _regs[0] |= (1 << 14);
    writeRegisters();
  }
}

uint8_t FmRadio::getRssi() {
  if (_hwPresent) {
    uint16_t r0b = readRegister(0x0B);
    _rssi = (uint8_t)(r0b >> 9);
    uint16_t r0a = readRegister(0x0A);
    _stereo = (r0a & (1 << 10)) != 0;
    return _rssi;
  }
  // Simulated realistic signal strength around local presets
  if (fabsf(_freqMhz - 98.3f) < 0.2f || fabsf(_freqMhz - 104.0f) < 0.2f) return 56;
  if (fabsf(_freqMhz - 91.1f) < 0.2f || fabsf(_freqMhz - 93.5f) < 0.2f) return 48;
  return 22;
}

const char* FmRadio::getStationLabel() const {
  if (fabsf(_freqMhz - 91.1f) < 0.15f) return "Radio City 91.1";
  if (fabsf(_freqMhz - 93.5f) < 0.15f) return "Red FM 93.5";
  if (fabsf(_freqMhz - 98.3f) < 0.15f) return "Radio Mirchi";
  if (fabsf(_freqMhz - 104.0f) < 0.15f) return "Fever 104 FM";
  return "FM Broadcast";
}
