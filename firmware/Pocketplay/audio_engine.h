#pragma once
#include <Arduino.h>
#include <stdint.h>

enum class AudioSource {
  SYNTH_DEMO,
  SD_WAV,
  FM_TUNER,
  BT_A2DP
};

enum class EqPreset {
  FLAT = 0,
  WARM,
  ROCK,
  VOCAL,
  BASS_BOOST
};

struct BiquadFilter {
  float b0 = 1.0f, b1 = 0.0f, b2 = 0.0f;
  float a1 = 0.0f, a2 = 0.0f;
  float z1L = 0.0f, z2L = 0.0f;
  float z1R = 0.0f, z2R = 0.0f;

  void configurePeaking(float sampleRate, float centerHz, float q, float gainDb);
  inline void processStereo(float& left, float& right) {
    float outL = b0 * left + z1L;
    z1L = b1 * left - a1 * outL + z2L;
    z2L = b2 * left - a2 * outL;
    left = outL;

    float outR = b0 * right + z1R;
    z1R = b1 * right - a1 * outR + z2R;
    z2R = b2 * right - a2 * outR;
    right = outR;
  }
};

class AudioEngine {
public:
  static constexpr int NUM_BANDS = 5;
  static constexpr float BAND_FREQS[NUM_BANDS] = {60.0f, 230.0f, 910.0f, 3600.0f, 14000.0f};

  void begin();
  void tick(uint32_t dtMs);

  void play();
  void pause();
  void togglePlayPause();
  void setPlaying(bool playing);
  bool isPlaying() const { return _playing; }

  void setVolume(uint8_t volPct);
  uint8_t getVolume() const { return _volumePct; }

  void setSource(AudioSource src);
  AudioSource getSource() const { return _source; }
  const char* getSourceName() const;

  void setEqBand(uint8_t bandIdx, int8_t gainDb);
  int8_t getEqBand(uint8_t bandIdx) const;
  void setEqPreset(EqPreset preset);
  const char* getEqPresetName() const;

  void setTrackDuration(uint32_t durationSec);
  void seekSeconds(uint32_t posSec);
  uint32_t getPositionSec() const { return _positionMs / 1000; }
  uint32_t getDurationSec() const { return _durationSec; }
  float getPeakLevel() const { return _peakLevel; }
  uint32_t getSampleRate() const { return _sampleRate; }

private:
  void initI2S();
  void renderAudioBlock();
  void updateBiquads();

  bool _playing = false;
  bool _i2sReady = false;
  uint8_t _volumePct = 68;
  AudioSource _source = AudioSource::SYNTH_DEMO;
  EqPreset _eqPreset = EqPreset::FLAT;
  int8_t _eqGainsDb[NUM_BANDS] = {0, 0, 0, 0, 0};
  BiquadFilter _filters[NUM_BANDS];

  uint32_t _sampleRate = 44100;
  uint32_t _positionMs = 0;
  uint32_t _durationSec = 214;
  float _phaseL = 0.0f;
  float _phaseR = 0.0f;
  float _peakLevel = 0.0f;
};

extern AudioEngine audioEngine;
