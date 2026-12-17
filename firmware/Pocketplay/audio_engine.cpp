#include "audio_engine.h"
#include "board_config.h"
#include <math.h>

#if ENABLE_I2S_EXTERNAL_DAC || ENABLE_INTERNAL_DAC_TEST
  #include <driver/i2s.h>
#endif

AudioEngine audioEngine;
constexpr float AudioEngine::BAND_FREQS[AudioEngine::NUM_BANDS];

void BiquadFilter::configurePeaking(float sampleRate, float centerHz, float q, float gainDb) {
  if (fabsf(gainDb) < 0.05f) {
    b0 = 1.0f; b1 = 0.0f; b2 = 0.0f; a1 = 0.0f; a2 = 0.0f;
    return;
  }
  const float A = powf(10.0f, gainDb / 40.0f);
  const float omega = 2.0f * PI * centerHz / sampleRate;
  const float sn = sinf(omega);
  const float cs = cosf(omega);
  const float alpha = sn / (2.0f * q);

  const float b0_raw = 1.0f + alpha * A;
  const float b1_raw = -2.0f * cs;
  const float b2_raw = 1.0f - alpha * A;
  const float a0_raw = 1.0f + alpha / A;
  const float a1_raw = -2.0f * cs;
  const float a2_raw = 1.0f - alpha / A;

  b0 = b0_raw / a0_raw;
  b1 = b1_raw / a0_raw;
  b2 = b2_raw / a0_raw;
  a1 = a1_raw / a0_raw;
  a2 = a2_raw / a0_raw;
}

void AudioEngine::begin() {
  updateBiquads();
  initI2S();
}

void AudioEngine::initI2S() {
#if ENABLE_I2S_EXTERNAL_DAC
  i2s_config_t cfg = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX),
    .sample_rate = _sampleRate,
    .bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT,
    .channel_format = I2S_CHANNEL_FMT_RIGHT_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_I2S,
    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,
    .dma_buf_count = 8,
    .dma_buf_len = 256,
    .use_apll = true,
    .tx_desc_auto_clear = true,
    .fixed_mclk = 0
  };
  i2s_pin_config_t pins = {
    .mck_io_num = PIN_I2S_MCLK,
    .bck_io_num = PIN_I2S_BCLK,
    .ws_io_num = PIN_I2S_WS,
    .data_out_num = PIN_I2S_DOUT,
    .data_in_num = I2S_PIN_NO_CHANGE
  };
  if (i2s_driver_install(I2S_NUM_0, &cfg, 0, nullptr) == ESP_OK &&
      i2s_set_pin(I2S_NUM_0, &pins) == ESP_OK) {
    _i2sReady = true;
    Serial.println("[AUDIO] External I2S DAC initialized (44.1 kHz / 16-bit)");
  }
#elif ENABLE_INTERNAL_DAC_TEST && defined(BOARD_PROFILE_DEVKIT_TEST)
  i2s_config_t cfg = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX | I2S_MODE_DAC_BUILT_IN),
    .sample_rate = _sampleRate,
    .bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT,
    .channel_format = I2S_CHANNEL_FMT_RIGHT_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_MSB,
    .intr_alloc_flags = 0,
    .dma_buf_count = 6,
    .dma_buf_len = 256,
    .use_apll = false,
    .tx_desc_auto_clear = true,
    .fixed_mclk = 0
  };
  if (i2s_driver_install(I2S_NUM_0, &cfg, 0, nullptr) == ESP_OK) {
    i2s_set_dac_mode(I2S_DAC_CHANNEL_BOTH_EN);
    _i2sReady = true;
    Serial.println("[AUDIO] Internal ESP32 DAC test mode active on GPIO25/26");
  }
#else
  Serial.println("[AUDIO] Bench telemetry mode (DSP + EQ active; set ENABLE_I2S_EXTERNAL_DAC=1 for hardware out)");
#endif
}

void AudioEngine::updateBiquads() {
  for (int i = 0; i < NUM_BANDS; ++i) {
    _filters[i].configurePeaking((float)_sampleRate, BAND_FREQS[i], 1.1f, (float)_eqGainsDb[i]);
  }
}

void AudioEngine::play() { _playing = true; }
void AudioEngine::pause() { _playing = false; _peakLevel = 0.0f; }
void AudioEngine::togglePlayPause() { _playing ? pause() : play(); }
void AudioEngine::setPlaying(bool playing) { playing ? play() : pause(); }

void AudioEngine::setVolume(uint8_t volPct) {
  _volumePct = volPct > 100 ? 100 : volPct;
}

void AudioEngine::setSource(AudioSource src) {
  _source = src;
}

const char* AudioEngine::getSourceName() const {
  switch (_source) {
    case AudioSource::SYNTH_DEMO: return "Synth Demo";
    case AudioSource::SD_WAV:     return "microSD";
    case AudioSource::FM_TUNER:   return "FM Radio";
    case AudioSource::BT_A2DP:    return "BT A2DP";
  }
  return "Unknown";
}

void AudioEngine::setEqBand(uint8_t bandIdx, int8_t gainDb) {
  if (bandIdx >= NUM_BANDS) return;
  if (gainDb < -12) gainDb = -12;
  if (gainDb > 12) gainDb = 12;
  _eqGainsDb[bandIdx] = gainDb;
  updateBiquads();
}

int8_t AudioEngine::getEqBand(uint8_t bandIdx) const {
  return (bandIdx < NUM_BANDS) ? _eqGainsDb[bandIdx] : 0;
}

void AudioEngine::setEqPreset(EqPreset preset) {
  _eqPreset = preset;
  static const int8_t kPresets[5][NUM_BANDS] = {
    { 0,  0,  0,  0,  0}, // FLAT
    { 4,  2,  0, -1, -2}, // WARM
    { 5,  2, -2,  3,  5}, // ROCK
    {-2,  0,  4,  3,  1}, // VOCAL
    { 7,  4,  0,  0,  1}, // BASS_BOOST
  };
  const int idx = (int)preset;
  for (int i = 0; i < NUM_BANDS; ++i) {
    _eqGainsDb[i] = kPresets[idx][i];
  }
  updateBiquads();
}

const char* AudioEngine::getEqPresetName() const {
  switch (_eqPreset) {
    case EqPreset::FLAT:       return "Flat";
    case EqPreset::WARM:       return "Warm";
    case EqPreset::ROCK:       return "Rock";
    case EqPreset::VOCAL:      return "Vocal";
    case EqPreset::BASS_BOOST: return "Bass Boost";
  }
  return "Custom";
}

void AudioEngine::setTrackDuration(uint32_t durationSec) {
  _durationSec = durationSec > 0 ? durationSec : 180;
  _positionMs = 0;
}

void AudioEngine::seekSeconds(uint32_t posSec) {
  if (posSec > _durationSec) posSec = _durationSec;
  _positionMs = posSec * 1000UL;
}

void AudioEngine::renderAudioBlock() {
  constexpr int FRAMES = 128;
  int16_t pcm[FRAMES * 2];
  // Perceptual log-like volume curve
  const float normVol = _volumePct / 100.0f;
  const float gain = normVol * normVol * 0.45f;

  // Gentle nostalgic chord frequencies (Cmaj9 shimmer)
  const float fL = 261.63f; // C4
  const float fR = 329.63f; // E4
  const float dL = 2.0f * PI * fL / _sampleRate;
  const float dR = 2.0f * PI * fR / _sampleRate;

  float blockPeak = 0.0f;
  for (int i = 0; i < FRAMES; ++i) {
    float sL = 0.55f * sinf(_phaseL) + 0.25f * sinf(_phaseL * 1.5f);
    float sR = 0.55f * sinf(_phaseR) + 0.25f * sinf(_phaseR * 1.5f);
    _phaseL += dL;
    _phaseR += dR;
    if (_phaseL > 2.0f * PI) _phaseL -= 2.0f * PI;
    if (_phaseR > 2.0f * PI) _phaseR -= 2.0f * PI;

    for (int b = 0; b < NUM_BANDS; ++b) {
      _filters[b].processStereo(sL, sR);
    }

    sL *= gain;
    sR *= gain;
    float absMax = fmaxf(fabsf(sL), fabsf(sR));
    if (absMax > blockPeak) blockPeak = absMax;

    int32_t qL = (int32_t)(sL * 32767.0f);
    int32_t qR = (int32_t)(sR * 32767.0f);
    pcm[2 * i]     = (int16_t)constrain(qL, -32767, 32767);
    pcm[2 * i + 1] = (int16_t)constrain(qR, -32767, 32767);
  }
  _peakLevel = blockPeak;

#if ENABLE_I2S_EXTERNAL_DAC || ENABLE_INTERNAL_DAC_TEST
  if (_i2sReady && _source != AudioSource::FM_TUNER) {
    size_t written = 0;
    i2s_write(I2S_NUM_0, pcm, sizeof(pcm), &written, pdMS_TO_TICKS(10));
  }
#endif
}

void AudioEngine::tick(uint32_t dtMs) {
  if (!_playing) return;

  _positionMs += dtMs;
  if (_positionMs >= _durationSec * 1000UL) {
    _positionMs = 0; // Loop/advance handled by main loop
  }
  renderAudioBlock();
}
