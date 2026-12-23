/**
 * Procedural Calming Ambient Audio Loop Engine
 * Generates continuous, seamless, high-quality calming soundscapes using Web Audio API.
 * No static looping artifacts, zero download latency, infinite duration, and ultra-low CPU.
 */

export interface SoundTrackConfig {
  id: string;
  name: string;
  category: 'nature' | 'noise' | 'drone';
  description: string;
  icon: string;
  defaultVolume: number;
}

export const AMBIENT_TRACK_CONFIGS: SoundTrackConfig[] = [
  {
    id: 'rain',
    name: 'Gentle Night Rain',
    category: 'nature',
    description: 'Soft rhythmic raindrops tapping gently on window panes',
    icon: 'CloudRain',
    defaultVolume: 0.4,
  },
  {
    id: 'crickets',
    name: 'Night Crickets & Breeze',
    category: 'nature',
    description: 'Soothing summer night crickets and soft nocturnal wind',
    icon: 'Moon',
    defaultVolume: 0.3,
  },
  {
    id: 'ocean',
    name: 'Ocean Waves & Tide',
    category: 'nature',
    description: 'Slow rhythmic 4-7-8 breathing swells of gentle ocean surf',
    icon: 'Waves',
    defaultVolume: 0.35,
  },
  {
    id: 'drone432',
    name: '432Hz Healing Drone',
    category: 'drone',
    description: 'Deep resonant warm harmonics designed for slow brainwave relaxation',
    icon: 'Sparkles',
    defaultVolume: 0.25,
  },
  {
    id: 'fireplace',
    name: 'Cozy Hearth Fire',
    category: 'nature',
    description: 'Warm low rumble with gentle wood crackles and embers',
    icon: 'Flame',
    defaultVolume: 0.3,
  },
  {
    id: 'brown-noise',
    name: 'Deep Brown Sleep Noise',
    category: 'noise',
    description: 'Warm, low-frequency sound blanket that masks outside disturbances',
    icon: 'Radio',
    defaultVolume: 0.3,
  },
];

interface ActiveTrack {
  gainNode: GainNode;
  cleanup: () => void;
}

class AmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeTracks: Map<string, ActiveTrack> = new Map();
  private analyser: AnalyserNode | null = null;
  private isMuted: boolean = false;
  private masterVolume: number = 0.8;

  public getAudioContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.8;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    if (!this.analyser) {
      this.getAudioContext();
    }
    return this.analyser;
  }

  public setMasterVolume(val: number) {
    this.masterVolume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
    }
    return this.isMuted;
  }

  public isTrackPlaying(id: string): boolean {
    return this.activeTracks.has(id);
  }

  public toggleTrack(id: string, targetVolume = 0.5): boolean {
    if (this.activeTracks.has(id)) {
      this.stopTrack(id);
      return false;
    } else {
      this.startTrack(id, targetVolume);
      return true;
    }
  }

  public setTrackVolume(id: string, volume: number) {
    const track = this.activeTracks.get(id);
    if (track && this.ctx) {
      track.gainNode.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime, 0.05);
    }
  }

  public stopTrack(id: string) {
    const track = this.activeTracks.get(id);
    if (track && this.ctx) {
      // Smooth fade out
      track.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
      setTimeout(() => {
        track.cleanup();
        this.activeTracks.delete(id);
      }, 150);
    }
  }

  public stopAll() {
    for (const id of Array.from(this.activeTracks.keys())) {
      this.stopTrack(id);
    }
  }

  public startTrack(id: string, volume: number) {
    if (this.activeTracks.has(id)) {
      this.setTrackVolume(id, volume);
      return;
    }

    const ctx = this.getAudioContext();
    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.001, ctx.currentTime);
    trackGain.gain.setTargetAtTime(volume, ctx.currentTime, 0.15);
    trackGain.connect(this.masterGain!);

    let cleanup = () => {};

    switch (id) {
      case 'rain':
        cleanup = this.createRainSynthesizer(ctx, trackGain);
        break;
      case 'crickets':
        cleanup = this.createCricketsSynthesizer(ctx, trackGain);
        break;
      case 'ocean':
        cleanup = this.createOceanSynthesizer(ctx, trackGain);
        break;
      case 'drone432':
        cleanup = this.createDrone432Synthesizer(ctx, trackGain);
        break;
      case 'fireplace':
        cleanup = this.createFireplaceSynthesizer(ctx, trackGain);
        break;
      case 'brown-noise':
        cleanup = this.createBrownNoiseSynthesizer(ctx, trackGain);
        break;
      default:
        cleanup = this.createBrownNoiseSynthesizer(ctx, trackGain);
    }

    this.activeTracks.set(id, { gainNode: trackGain, cleanup });
  }

  // --- Procedural Audio Generators ---

  private createNoiseBuffer(ctx: AudioContext, seconds = 5): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private createRainSynthesizer(ctx: AudioContext, destination: GainNode): () => void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 4);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    // Filter to soft rain hiss
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1400, ctx.currentTime);
    bandpass.Q.setValueAtTime(0.7, ctx.currentTime);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(2800, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.7, ctx.currentTime);

    noiseSource.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(rainGain);
    rainGain.connect(destination);

    noiseSource.start();

    // Random droplet impulses
    let isRunning = true;
    const scheduleDrop = () => {
      if (!isRunning || ctx.state === 'closed') return;
      const osc = ctx.createOscillator();
      const dropGain = ctx.createGain();
      const freq = 1200 + Math.random() * 1800;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.5, ctx.currentTime + 0.08);

      dropGain.gain.setValueAtTime(0.08 + Math.random() * 0.06, ctx.currentTime);
      dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);

      osc.connect(dropGain);
      dropGain.connect(destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);

      const nextDelay = 80 + Math.random() * 220;
      setTimeout(scheduleDrop, nextDelay);
    };

    scheduleDrop();

    return () => {
      isRunning = false;
      try {
        noiseSource.stop();
        noiseSource.disconnect();
      } catch {}
    };
  }

  private createCricketsSynthesizer(ctx: AudioContext, destination: GainNode): () => void {
    // Nocturnal wind base
    const noiseBuffer = this.createNoiseBuffer(ctx, 4);
    const windSource = ctx.createBufferSource();
    windSource.buffer = noiseBuffer;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.setValueAtTime(450, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.35, ctx.currentTime);

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(destination);
    windSource.start();

    // Gentle crickets periodic chirp
    let isRunning = true;
    const scheduleChirp = () => {
      if (!isRunning || ctx.state === 'closed') return;

      const osc = ctx.createOscillator();
      const chirpGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4600 + Math.random() * 300, ctx.currentTime);

      const now = ctx.currentTime;
      chirpGain.gain.setValueAtTime(0.001, now);
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.035;
        chirpGain.gain.setValueAtTime(0.03, t);
        chirpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
      }

      osc.connect(chirpGain);
      chirpGain.connect(destination);
      osc.start(now);
      osc.stop(now + 0.15);

      const nextChirp = 300 + Math.random() * 800;
      setTimeout(scheduleChirp, nextChirp);
    };

    scheduleChirp();

    return () => {
      isRunning = false;
      try {
        windSource.stop();
        windSource.disconnect();
      } catch {}
    };
  }

  private createOceanSynthesizer(ctx: AudioContext, destination: GainNode): () => void {
    const noiseBuffer = this.createNoiseBuffer(ctx, 6);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);

    // 0.12Hz slow tidal swell
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.1, ctx.currentTime); // 10 second wave cycle

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(220, ctx.currentTime);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const oceanGain = ctx.createGain();
    oceanGain.gain.setValueAtTime(0.9, ctx.currentTime);

    noiseSource.connect(filter);
    filter.connect(oceanGain);
    oceanGain.connect(destination);

    noiseSource.start();
    lfo.start();

    return () => {
      try {
        noiseSource.stop();
        lfo.stop();
        noiseSource.disconnect();
        lfo.disconnect();
      } catch {}
    };
  }

  private createDrone432Synthesizer(ctx: AudioContext, destination: GainNode): () => void {
    const freqs = [108, 216, 432, 434]; // 432Hz harmonic series with 2Hz warm binaural beat
    const oscillators: OscillatorNode[] = [];
    const masterDroneGain = ctx.createGain();
    masterDroneGain.gain.setValueAtTime(0.18, ctx.currentTime);
    masterDroneGain.connect(destination);

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(idx === 0 ? 0.4 : 0.2 / (idx + 1), ctx.currentTime);

      osc.connect(gain);
      gain.connect(masterDroneGain);
      osc.start();
      oscillators.push(osc);
    });

    return () => {
      oscillators.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {}
      });
    };
  }

  private createFireplaceSynthesizer(ctx: AudioContext, destination: GainNode): () => void {
    // Low rumble
    const noiseBuffer = this.createNoiseBuffer(ctx, 4);
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = noiseBuffer;
    rumbleSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(180, ctx.currentTime);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.7, ctx.currentTime);

    rumbleSource.connect(lowpass);
    lowpass.connect(rumbleGain);
    rumbleGain.connect(destination);
    rumbleSource.start();

    // Sporadic crackle snaps
    let isRunning = true;
    const scheduleCrackle = () => {
      if (!isRunning || ctx.state === 'closed') return;
      const snapNoise = this.createNoiseBuffer(ctx, 0.05);
      const snapSource = ctx.createBufferSource();
      snapSource.buffer = snapNoise;

      const snapFilter = ctx.createBiquadFilter();
      snapFilter.type = 'bandpass';
      snapFilter.frequency.setValueAtTime(2200 + Math.random() * 1800, ctx.currentTime);
      snapFilter.Q.setValueAtTime(3, ctx.currentTime);

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.12 + Math.random() * 0.1, ctx.currentTime);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);

      snapSource.connect(snapFilter);
      snapFilter.connect(snapGain);
      snapGain.connect(destination);

      snapSource.start();
      snapSource.stop(ctx.currentTime + 0.05);

      const delay = 40 + Math.random() * 280;
      setTimeout(scheduleCrackle, delay);
    };

    scheduleCrackle();

    return () => {
      isRunning = false;
      try {
        rumbleSource.stop();
        rumbleSource.disconnect();
      } catch {}
    };
  }

  private createBrownNoiseSynthesizer(ctx: AudioContext, destination: GainNode): () => void {
    // 60-second brown noise generator with 1/f^2 curve
    const bufferSize = ctx.sampleRate * 10;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      outputSample(white);
    }

    function outputSample(white: number) {
      // Integration filter for brownian noise
      lastOut = (lastOut + 0.02 * white) / 1.02;
    }

    // Populate data
    lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.5; // Gain compensation
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.65, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    source.start();

    return () => {
      try {
        source.stop();
        source.disconnect();
      } catch {}
    };
  }
}

export const ambientEngine = new AmbientEngine();
