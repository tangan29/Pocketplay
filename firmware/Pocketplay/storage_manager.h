#pragma once
#include <Arduino.h>
#include <vector>

struct TrackInfo {
  String path;
  String title;
  String artist;
  String album;
  uint32_t durationSec;
  uint16_t bitrateKbps;
};

class StorageManager {
public:
  bool begin();
  bool isSdMounted() const { return _sdMounted; }
  size_t getTrackCount() const { return _tracks.size(); }
  const TrackInfo& getTrack(size_t index) const;
  size_t getCurrentIndex() const { return _currentIdx; }
  void setCurrentIndex(size_t idx);
  void nextTrack();
  void prevTrack();
  uint32_t getUsedMb() const { return _usedMb; }
  uint32_t getTotalMb() const { return _totalMb; }

private:
  void loadDemoCatalog();
  void scanDirectory(const char* dirPath);

  bool _sdMounted = false;
  uint32_t _usedMb = 128;
  uint32_t _totalMb = 16384;
  size_t _currentIdx = 0;
  std::vector<TrackInfo> _tracks;
};

extern StorageManager storageManager;
