#include "storage_manager.h"
#include "board_config.h"

#if ENABLE_SD_CARD
  #include <SD.h>
  #include <SPI.h>
#endif

StorageManager storageManager;

bool StorageManager::begin() {
  _tracks.clear();

#if ENABLE_SD_CARD && defined(BOARD_PROFILE_DEVKIT_TEST)
  SPI.begin(PIN_SD_SCLK, PIN_SD_MISO, PIN_SD_MOSI, PIN_SD_CS);
  if (SD.begin(PIN_SD_CS)) {
    _sdMounted = true;
    _totalMb = (uint32_t)(SD.cardSize() / (1024ULL * 1024ULL));
    _usedMb = (uint32_t)(SD.usedBytes() / (1024ULL * 1024ULL));
    scanDirectory("/");
    Serial.printf("[SD] Mounted FAT32 (%u MB total, %u tracks found)\n", _totalMb, (unsigned)_tracks.size());
  }
#endif

  if (_tracks.empty()) {
    _sdMounted = false;
    loadDemoCatalog();
    Serial.printf("[SD] No SD card detected — loaded %u built-in demo tracks\n", (unsigned)_tracks.size());
  }
  return true;
}

void StorageManager::loadDemoCatalog() {
  _tracks.push_back({"/demo/01_midnight_cassette.mp3", "Midnight Cassette", "Kensuke Watanabe", "Tokyo 1989", 214, 320});
  _tracks.push_back({"/demo/02_monsoon_fm.mp3", "Monsoon FM", "Ananya Rao", "Marine Drive", 198, 320});
  _tracks.push_back({"/demo/03_amber_oscillator.mp3", "Amber Oscillator", "Rondo Labs", "Warm Analog", 242, 256});
  _tracks.push_back({"/demo/04_neon_walkman.mp3", "Neon Walkman", "Sora Takahashi", "Shibuya Loop", 185, 320});
  _tracks.push_back({"/demo/05_velvet_static.mp3", "Velvet Static", "Meera & The Tape", "B-Sides", 229, 192});
}

void StorageManager::scanDirectory(const char* dirPath) {
#if ENABLE_SD_CARD
  File root = SD.open(dirPath);
  if (!root || !root.isDirectory()) return;

  File entry = root.openNextFile();
  while (entry) {
    if (!entry.isDirectory()) {
      String name = String(entry.name());
      String lower = name;
      lower.toLowerCase();
      if (lower.endsWith(".mp3") || lower.endsWith(".wav") || lower.endsWith(".flac")) {
        TrackInfo info;
        info.path = String(dirPath) + "/" + name;
        int slash = name.lastIndexOf('/');
        String base = (slash >= 0) ? name.substring(slash + 1) : name;
        int dot = base.lastIndexOf('.');
        info.title = (dot > 0) ? base.substring(0, dot) : base;
        info.artist = "microSD Library";
        info.album = "PocketPlay SD";
        info.durationSec = 200;
        info.bitrateKbps = lower.endsWith(".wav") ? 1411 : 320;
        _tracks.push_back(info);
      }
    }
    entry = root.openNextFile();
  }
#else
  (void)dirPath;
#endif
}

const TrackInfo& StorageManager::getTrack(size_t index) const {
  return _tracks[index % _tracks.size()];
}

void StorageManager::setCurrentIndex(size_t idx) {
  if (!_tracks.empty()) _currentIdx = idx % _tracks.size();
}

void StorageManager::nextTrack() {
  if (!_tracks.empty()) _currentIdx = (_currentIdx + 1) % _tracks.size();
}

void StorageManager::prevTrack() {
  if (!_tracks.empty()) _currentIdx = (_currentIdx == 0) ? _tracks.size() - 1 : _currentIdx - 1;
}
