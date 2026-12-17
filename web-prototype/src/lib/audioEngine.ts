import type { EqBands, FmStation, Track } from '@/types/player';

/**
 * Browser-simulated Web Audio synthesizer & 5-band graphic EQ.
 * Produces real audible music/chords for MP3 playback simulation and
 * simulated FM carrier + static noise for FM Radio tuning.
 * Clearly identified as a browser simulation (not real ESP32 I2S hardware).
 */
class RondoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private stepTimer: number | null = null;
  private fmGain: GainNode | null = null;
  private fmNoiseGain: GainNode | null = null;
  private fmOsc: OscillatorNode | null = null;
  private fmOsc2: OscillatorNode | null = null;
  private fmNoiseSource: AudioBufferSourceNode | null = null;

  private mode: 'none' | 'music' | 'fm' = 'none';
  private stepIdx = 0;
  private currentTrack: Track | null = null;
  private volume = 68;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const freqs = [60, 230, 910, 3600, 14000];
      this.eqFilters = freqs.map((f, i) => {
        const filter = this.ctx!.createBiquadFilter();
        filter.type = i === 0 ? 'lowshelf' : i === freqs.length - 1 ? 'highshelf' : 'peaking';
        filter.frequency.value = f;
        filter.Q.value = 1.0;
        filter.gain.value = 0;
        return filter;
      });

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : (this.volume / 100) * 0.25;

      for (let i = 0; i < this.eqFilters.length - 1; i++) {
        this.eqFilters[i].connect(this.eqFilters[i + 1]);
      }
      this.eqFilters[this.eqFilters.length - 1].connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number, muted = false) {
    this.volume = vol;
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const target = muted ? 0 : Math.pow(vol / 100, 1.4) * 0.24;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.03);
    }
  }

  public setEq(bands: EqBands) {
    if (!this.eqFilters.length || !this.ctx) return;
    const vals = [bands.hz60, bands.hz230, bands.hz910, bands.khz3_6, bands.khz14];
    vals.forEach((db, idx) => {
      if (this.eqFilters[idx]) {
        this.eqFilters[idx].gain.setTargetAtTime(db, this.ctx!.currentTime, 0.04);
      }
    });
  }

  public startMusic(track: Track) {
    const ctx = this.ensureContext();
    this.stopFm();
    this.stopMusicTimer();
    this.currentTrack = track;
    this.mode = 'music';
    if (!ctx || !this.eqFilters[0]) return;

    const beatMs = Math.round((60 / track.synth.tempoBpm) * 500); // eighth-note pulse
    this.triggerMusicStep();
    this.stepTimer = window.setInterval(() => {
      this.triggerMusicStep();
    }, beatMs);
  }

  private triggerMusicStep() {
    if (!this.ctx || !this.currentTrack || !this.eqFilters[0] || this.mode !== 'music') return;
    const now = this.ctx.currentTime;
    const { chords, melody, timbre } = this.currentTrack.synth;
    const barIndex = Math.floor(this.stepIdx / 8) % chords.length;
    const stepInBar = this.stepIdx % 8;

    // Warm chord pad on beat 0 and 4
    if (stepInBar === 0 || stepInBar === 4) {
      const chord = chords[barIndex];
      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.eqFilters[0]) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = timbre === 'pad' ? 'sine' : timbre === 'synth' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const peak = timbre === 'pad' ? 0.09 : 0.075 / (idx * 0.25 + 1);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
        osc.connect(g);
        g.connect(this.eqFilters[0]);
        osc.start(now);
        osc.stop(now + 1.2);
      });
    }

    // Gentle melodic voice on selected steps
    if (stepInBar % 2 === 0 || stepInBar === 3 || stepInBar === 7) {
      const noteFreq = melody[(this.stepIdx + barIndex) % melody.length];
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = timbre === 'synth' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);
      const dur = timbre === 'pluck' ? 0.35 : 0.55;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.eqFilters[0]);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    this.stepIdx = (this.stepIdx + 1) % 64;
  }

  public startFm(freqMhz: number, stations: FmStation[], antennaExtended: boolean) {
    const ctx = this.ensureContext();
    this.stopMusicTimer();
    this.mode = 'fm';
    if (!ctx || !this.eqFilters[0]) return;

    if (!this.fmGain) {
      this.fmGain = ctx.createGain();
      this.fmGain.gain.value = 0;
      this.fmGain.connect(this.eqFilters[0]);

      this.fmOsc = ctx.createOscillator();
      this.fmOsc.type = 'sine';
      this.fmOsc2 = ctx.createOscillator();
      this.fmOsc2.type = 'triangle';
      const subGain = ctx.createGain();
      subGain.gain.value = 0.25;
      this.fmOsc.connect(subGain);
      this.fmOsc2.connect(subGain);
      subGain.connect(this.fmGain);
      this.fmOsc.start();
      this.fmOsc2.start();

      // White/pink FM hiss buffer
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.92 * b0 + white * 0.08;
        output[i] = b0 * 0.6;
      }
      this.fmNoiseSource = ctx.createBufferSource();
      this.fmNoiseSource.buffer = noiseBuffer;
      this.fmNoiseSource.loop = true;
      this.fmNoiseGain = ctx.createGain();
      this.fmNoiseGain.gain.value = 0.05;
      this.fmNoiseSource.connect(this.fmNoiseGain);
      this.fmNoiseGain.connect(this.eqFilters[0]);
      this.fmNoiseSource.start();
    }

    this.updateFmTuning(freqMhz, stations, antennaExtended);
  }

  public updateFmTuning(freqMhz: number, stations: FmStation[], antennaExtended: boolean) {
    if (!this.ctx || !this.fmGain || !this.fmNoiseGain || !this.fmOsc || !this.fmOsc2) return;
    const nearest = stations.reduce<{ station: FmStation | null; diff: number }>(
      (acc, st) => {
        const d = Math.abs(st.freqMhz - freqMhz);
        return d < acc.diff ? { station: st, diff: d } : acc;
      },
      { station: null, diff: 999 }
    );

    const locked = nearest.station && nearest.diff <= 0.15;
    const now = this.ctx.currentTime;
    const antennaFactor = antennaExtended ? 1.0 : 0.45;

    if (locked && nearest.station) {
      const clarity = Math.max(0.15, (1 - nearest.diff / 0.2) * antennaFactor);
      this.fmOsc.frequency.setTargetAtTime(nearest.station.toneHz, now, 0.05);
      this.fmOsc2.frequency.setTargetAtTime(nearest.station.toneHz * 1.5, now, 0.05);
      this.fmGain.gain.setTargetAtTime(0.18 * clarity, now, 0.06);
      this.fmNoiseGain.gain.setTargetAtTime(0.02 + (1 - clarity) * 0.07, now, 0.06);
    } else {
      this.fmGain.gain.setTargetAtTime(0.002, now, 0.05);
      this.fmNoiseGain.gain.setTargetAtTime(antennaExtended ? 0.075 : 0.095, now, 0.05);
    }
  }

  private stopMusicTimer() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private stopFm() {
    if (this.fmOsc) {
      try { this.fmOsc.stop(); } catch { /* ignore */ }
      this.fmOsc.disconnect();
      this.fmOsc = null;
    }
    if (this.fmOsc2) {
      try { this.fmOsc2.stop(); } catch { /* ignore */ }
      this.fmOsc2.disconnect();
      this.fmOsc2 = null;
    }
    if (this.fmNoiseSource) {
      try { this.fmNoiseSource.stop(); } catch { /* ignore */ }
      this.fmNoiseSource.disconnect();
      this.fmNoiseSource = null;
    }
    if (this.fmGain) {
      this.fmGain.disconnect();
      this.fmGain = null;
    }
    if (this.fmNoiseGain) {
      this.fmNoiseGain.disconnect();
      this.fmNoiseGain = null;
    }
  }

  public stopAll() {
    this.mode = 'none';
    this.stopMusicTimer();
    this.stopFm();
  }
}

export const audioEngine = new RondoAudioEngine();
