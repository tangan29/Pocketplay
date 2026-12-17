#include "wifi_sync.h"
#include "board_config.h"
#include "audio_engine.h"
#include "storage_manager.h"
#include "fm_radio.h"
#include "input_power.h"

#if ENABLE_WIFI_DASHBOARD
  #include <WiFi.h>
  #include <WebServer.h>
  #if ENABLE_OTA_UPDATES
    #include <ArduinoOTA.h>
  #endif
  static WebServer server(80);
#endif

WifiSyncManager wifiSync;

static const char INDEX_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>PocketPlay · ESP32 DevKit Console</title>
<style>
  body{font-family:system-ui,-apple-system,sans-serif;background:#111317;color:#eef1f6;margin:0;padding:20px}
  .wrap{max-width:640px;margin:0 auto}
  .card{background:#1b1f27;border:1px solid #2b313d;border-radius:14px;padding:18px;margin-bottom:16px}
  h1{font-size:20px;margin:0 0 4px} .sub{color:#9aa4b2;font-size:13px;margin:0 0 14px}
  .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  button{background:#2a3140;color:#fff;border:1px solid #3c4659;border-radius:8px;padding:9px 14px;cursor:pointer;font-weight:600}
  button.primary{background:#e07a38;border-color:#e07a38;color:#111}
  input[type=range]{width:100%}
  .badge{display:inline-block;padding:3px 8px;border-radius:99px;background:#262d3a;font-size:12px;color:#cbd5e1}
  .meta{font-family:monospace;font-size:12px;color:#94a3b8}
</style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>PocketPlay Hardware Console</h1>
    <p class="sub">Live ESP32 Firmware Companion &amp; Telemetry</p>
    <div id="track" style="font-size:18px;font-weight:700">Loading...</div>
    <div id="artist" class="sub"></div>
    <div class="row" style="margin:12px 0">
      <button onclick="cmd('prev')">Prev</button>
      <button class="primary" onclick="cmd('toggle')" id="playBtn">Play / Pause</button>
      <button onclick="cmd('next')">Next</button>
      <span class="badge" id="srcBadge">Synth Demo</span>
      <span class="badge" id="batBadge">84%</span>
    </div>
    <label>Volume: <span id="volVal">68</span>%</label>
    <input type="range" min="0" max="100" value="68" id="vol" oninput="setVol(this.value)"/>
  </div>
  <div class="card">
    <div style="font-weight:700;margin-bottom:10px">5-Band Biquad Equalizer</div>
    <div class="row">
      <button onclick="setEq('flat')">Flat</button>
      <button onclick="setEq('warm')">Warm</button>
      <button onclick="setEq('rock')">Rock</button>
      <button onclick="setEq('vocal')">Vocal</button>
      <button onclick="setEq('bass')">Bass Boost</button>
    </div>
  </div>
  <div class="card">
    <div style="font-weight:700;margin-bottom:8px">FM Radio Tuner (RDA5807M)</div>
    <div class="row">
      <button onclick="fmStep(-0.2)">-0.2 MHz</button>
      <span id="fmFreq" style="font-size:18px;font-weight:700">98.3 MHz</span>
      <button onclick="fmStep(0.2)">+0.2 MHz</button>
      <span class="badge" id="fmRssi">RSSI 56</span>
    </div>
  </div>
  <div class="card meta" id="sysMeta">Heap: -- KB</div>
</div>
<script>
async function refresh(){
  const r = await fetch('/api/status'); const d = await r.json();
  document.getElementById('track').textContent = d.title;
  document.getElementById('artist').textContent = d.artist + ' · ' + d.pos + 's / ' + d.dur + 's';
  document.getElementById('playBtn').textContent = d.playing ? 'Pause' : 'Play';
  document.getElementById('srcBadge').textContent = d.source;
  document.getElementById('batBadge').textContent = d.bat + '%';
  document.getElementById('vol').value = d.vol;
  document.getElementById('volVal').textContent = d.vol;
  document.getElementById('fmFreq').textContent = d.fmFreq.toFixed(1) + ' MHz';
  document.getElementById('fmRssi').textContent = 'RSSI ' + d.fmRssi;
  document.getElementById('sysMeta').textContent = 'Board: ' + d.board + ' | EQ: ' + d.eq + ' | Free Heap: ' + d.heapKb + ' KB';
}
async function cmd(c){ await fetch('/api/control?cmd=' + c); refresh(); }
async function setVol(v){ document.getElementById('volVal').textContent = v; await fetch('/api/control?vol=' + v); }
async function setEq(p){ await fetch('/api/control?eq=' + p); refresh(); }
async function fmStep(d){ await fetch('/api/control?fmDelta=' + d); refresh(); }
setInterval(refresh, 1000); refresh();
</script>
</body>
</html>
)rawliteral";

void WifiSyncManager::begin() {
#if ENABLE_WIFI_DASHBOARD
  if (strlen(WIFI_STA_SSID) > 0) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_STA_SSID, WIFI_STA_PASS);
    uint32_t t0 = millis();
    while (WiFi.status() != WL_CONNECTED && millis() - t0 < 5000) {
      delay(100);
    }
    if (WiFi.status() == WL_CONNECTED) {
      _isAp = false;
      _active = true;
      Serial.printf("[WIFI] Connected to %s -> http://%s\n", WIFI_STA_SSID, WiFi.localIP().toString().c_str());
    }
  }

  if (!_active) {
    WiFi.mode(WIFI_AP);
    WiFi.softAP(WIFI_AP_SSID, WIFI_AP_PASS);
    _isAp = true;
    _active = true;
    Serial.printf("[WIFI] SoftAP '%s' (pass: %s) -> http://%s\n",
                  WIFI_AP_SSID, WIFI_AP_PASS, WiFi.softAPIP().toString().c_str());
  }

  setupRoutes();
  server.begin();

  #if ENABLE_OTA_UPDATES
  ArduinoOTA.setHostname("pocketplay-esp32");
  ArduinoOTA.begin();
  #endif
#endif
}

void WifiSyncManager::setupRoutes() {
#if ENABLE_WIFI_DASHBOARD
  server.on("/", HTTP_GET, []() {
    server.send_P(200, "text/html", INDEX_HTML);
  });

  server.on("/api/status", HTTP_GET, []() {
    const TrackInfo& tr = storageManager.getTrack(storageManager.getCurrentIndex());
    String json = "{";
    json += "\"board\":\"" + String(BOARD_NAME) + "\",";
    json += "\"playing\":" + String(audioEngine.isPlaying() ? "true" : "false") + ",";
    json += "\"source\":\"" + String(audioEngine.getSourceName()) + "\",";
    json += "\"vol\":" + String(audioEngine.getVolume()) + ",";
    json += "\"eq\":\"" + String(audioEngine.getEqPresetName()) + "\",";
    json += "\"title\":\"" + tr.title + "\",";
    json += "\"artist\":\"" + tr.artist + "\",";
    json += "\"pos\":" + String(audioEngine.getPositionSec()) + ",";
    json += "\"dur\":" + String(audioEngine.getDurationSec()) + ",";
    json += "\"fmFreq\":" + String(fmRadio.getFreqMhz(), 1) + ",";
    json += "\"fmRssi\":" + String(fmRadio.getRssi()) + ",";
    json += "\"bat\":" + String(inputPower.getBatteryPercent()) + ",";
    json += "\"heapKb\":" + String(ESP.getFreeHeap() / 1024);
    json += "}";
    server.send(200, "application/json", json);
  });

  server.on("/api/control", HTTP_GET, []() {
    if (server.hasArg("cmd")) {
      String c = server.arg("cmd");
      if (c == "toggle") audioEngine.togglePlayPause();
      else if (c == "play") audioEngine.play();
      else if (c == "pause") audioEngine.pause();
      else if (c == "next") {
        storageManager.nextTrack();
        audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
      } else if (c == "prev") {
        storageManager.prevTrack();
        audioEngine.setTrackDuration(storageManager.getTrack(storageManager.getCurrentIndex()).durationSec);
      }
    }
    if (server.hasArg("vol")) {
      audioEngine.setVolume((uint8_t)server.arg("vol").toInt());
    }
    if (server.hasArg("eq")) {
      String p = server.arg("eq");
      if (p == "flat") audioEngine.setEqPreset(EqPreset::FLAT);
      else if (p == "warm") audioEngine.setEqPreset(EqPreset::WARM);
      else if (p == "rock") audioEngine.setEqPreset(EqPreset::ROCK);
      else if (p == "vocal") audioEngine.setEqPreset(EqPreset::VOCAL);
      else if (p == "bass") audioEngine.setEqPreset(EqPreset::BASS_BOOST);
    }
    if (server.hasArg("fmDelta")) {
      float d = server.arg("fmDelta").toFloat();
      fmRadio.tuneMhz(fmRadio.getFreqMhz() + d);
    }
    server.send(200, "application/json", "{\"ok\":true}");
  });
#endif
}

void WifiSyncManager::handleClient() {
#if ENABLE_WIFI_DASHBOARD
  server.handleClient();
  #if ENABLE_OTA_UPDATES
  ArduinoOTA.handle();
  #endif
#endif
}

String WifiSyncManager::getIpAddress() const {
#if ENABLE_WIFI_DASHBOARD
  return _isAp ? WiFi.softAPIP().toString() : WiFi.localIP().toString();
#else
  return "0.0.0.0";
#endif
}
