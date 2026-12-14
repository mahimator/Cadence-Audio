import { EQ_FREQUENCIES_HZ } from '../data/catalog';
import { Track } from '../types/music';

/**
 * Real Web Audio API engine supporting:
 * 1. Local audio files uploaded by the user (HTMLAudioElement -> MediaElementAudioSourceNode)
 * 2. A small demo synthesizer for placeholder tracks in the browser preview
 * 3. Live 10-band BiquadFilterNode Equalizer & Master Gain volume control
 */
class CadenceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private eqFilters: BiquadFilterNode[] = [];
  private synthGain: GainNode | null = null;
  private synthTimer: number | null = null;
  private activeOscs: OscillatorNode[] = [];
  private htmlAudio: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private currentMode: 'none' | 'synth' | 'file' = 'none';
  private stepIndex = 0;

  private ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.78 * 0.45;

    // Create 10-band peaking EQ chain
    this.eqFilters = EQ_FREQUENCIES_HZ.map((freq, idx) => {
      const filter = this.ctx!.createBiquadFilter();
      if (idx === 0) {
        filter.type = 'lowshelf';
      } else if (idx === EQ_FREQUENCIES_HZ.length - 1) {
        filter.type = 'highshelf';
      } else {
        filter.type = 'peaking';
        filter.Q.value = 1.4;
      }
      filter.frequency.value = freq;
      filter.gain.value = 0;
      return filter;
    });

    for (let i = 0; i < this.eqFilters.length - 1; i++) {
      this.eqFilters[i].connect(this.eqFilters[i + 1]);
    }
    this.eqFilters[this.eqFilters.length - 1].connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.synthGain = this.ctx.createGain();
    this.synthGain.gain.value = 0.35;
    this.synthGain.connect(this.eqFilters[0]);

    return this.ctx;
  }

  public async resumeIfSuspended() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignore browser autoplay restrictions prior to interaction
      }
    }
  }

  public setVolume(percent: number) {
    const clamped = Math.max(0, Math.min(100, percent));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime((clamped / 100) * 0.5, this.ctx.currentTime, 0.04);
    }
  }

  public setEqBands(bandsDb: number[]) {
    this.ensureContext();
    if (!this.ctx || !this.eqFilters.length) return;
    bandsDb.forEach((db, idx) => {
      if (this.eqFilters[idx]) {
        this.eqFilters[idx].gain.setTargetAtTime(db, this.ctx!.currentTime, 0.05);
      }
    });
  }

  public stopAll() {
    if (this.synthTimer !== null) {
      window.clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    this.activeOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Already stopped
      }
    });
    this.activeOscs = [];
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    this.currentMode = 'none';
  }

  public async playTrack(track: Track, seekSec = 0) {
    await this.resumeIfSuspended();
    this.stopAll();

    const localUrl = track.localFilePath && window.cadence
      ? await window.cadence.getAudioUrl(track.localFilePath)
      : track.localObjectUrl;

    if (localUrl) {
      this.currentMode = 'file';
      if (!this.htmlAudio) {
        this.htmlAudio = new Audio();
        this.htmlAudio.crossOrigin = 'anonymous';
        this.htmlAudio.preload = 'auto';
        const ctx = this.ensureContext();
        if (ctx && this.eqFilters.length > 0) {
          this.mediaSource = ctx.createMediaElementSource(this.htmlAudio);
          this.mediaSource.connect(this.eqFilters[0]);
        }
      }
      this.htmlAudio.src = localUrl;
      if (seekSec > 0) {
        await new Promise<void>((resolve) => {
          if (this.htmlAudio && this.htmlAudio.readyState >= 1) {
            resolve();
          } else if (this.htmlAudio) {
            this.htmlAudio.addEventListener('loadedmetadata', () => resolve(), { once: true });
            this.htmlAudio.addEventListener('error', () => resolve(), { once: true });
          } else {
            resolve();
          }
        });
        if (this.htmlAudio && Number.isFinite(this.htmlAudio.duration)) {
          this.htmlAudio.currentTime = Math.min(seekSec, this.htmlAudio.duration);
        }
      }
      await this.htmlAudio.play();
      return;
    }

    // Play the demo synthesizer used by the browser preview
    this.currentMode = 'synth';
    const ctx = this.ensureContext();
    if (!ctx || !this.synthGain || ctx.state !== 'running') return;

    this.stepIndex = 0;
    const playPulse = () => {
      if (!this.ctx || !this.synthGain || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const root = track.synthRootHz || 146.83;

      // Ambient minor9 / maj7 intervals depending on mood
      const intervals =
        track.synthMood === 'bright'
          ? [1, 1.25, 1.5, 1.875]
          : track.synthMood === 'jazz'
            ? [1, 1.189, 1.498, 1.781, 2.245]
            : [1, 1.189, 1.5, 1.781];

      const chordShift = [1, 1, 0.89, 1.122][Math.floor(this.stepIndex / 2) % 4];
      const interval = intervals[this.stepIndex % intervals.length];
      const freq = root * chordShift * interval;

      // Warm pad voice
      const osc = this.ctx.createOscillator();
      const voiceGain = this.ctx.createGain();
      const voiceFilter = this.ctx.createBiquadFilter();

      osc.type = track.synthMood === 'deep' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      voiceFilter.type = 'lowpass';
      voiceFilter.frequency.setValueAtTime(track.synthMood === 'bright' ? 1800 : 950, now);

      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.exponentialRampToValueAtTime(0.16, now + 0.35);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(voiceFilter);
      voiceFilter.connect(voiceGain);
      voiceGain.connect(this.synthGain);

      osc.start(now);
      osc.stop(now + 2.5);
      this.activeOscs.push(osc);
      if (this.activeOscs.length > 16) {
        this.activeOscs = this.activeOscs.slice(-12);
      }

      // Subtle sub-pulse on even steps
      if (this.stepIndex % 2 === 0) {
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime((root * chordShift) / 2, now);
        subGain.gain.setValueAtTime(0.0001, now);
        subGain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
        subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
        subOsc.connect(subGain);
        subGain.connect(this.synthGain);
        subOsc.start(now);
        subOsc.stop(now + 1.45);
        this.activeOscs.push(subOsc);
      }

      this.stepIndex++;
    };

    playPulse();
    this.synthTimer = window.setInterval(playPulse, 1450);
  }

  public getCurrentTime(): number {
    return this.currentMode === 'file' && this.htmlAudio ? this.htmlAudio.currentTime || 0 : 0;
  }

  public getDuration(): number {
    return this.currentMode === 'file' && this.htmlAudio && Number.isFinite(this.htmlAudio.duration)
      ? this.htmlAudio.duration
      : 0;
  }

  public isFileTrack(): boolean {
    return this.currentMode === 'file';
  }

  public seek(sec: number) {
    if (this.currentMode === 'file' && this.htmlAudio) {
      this.htmlAudio.currentTime = sec;
    }
  }
}

export const audioEngine = new CadenceAudioEngine();
