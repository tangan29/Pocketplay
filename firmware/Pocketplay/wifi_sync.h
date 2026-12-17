#pragma once
#include <Arduino.h>

class WifiSyncManager {
public:
  void begin();
  void handleClient();
  String getIpAddress() const;
  bool isConnected() const { return _active; }

private:
  void setupRoutes();
  bool _active = false;
  bool _isAp = true;
};

extern WifiSyncManager wifiSync;
