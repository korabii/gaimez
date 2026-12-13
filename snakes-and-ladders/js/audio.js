class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, duration = 0.12, type = 'sine', volume = 0.14, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  slide(startFreq, endFreq, duration = 0.35, type = 'triangle', volume = 0.14) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  diceRoll() {
    for (let i = 0; i < 6; i++) {
      this.tone(180 + Math.random() * 240, 0.05, 'triangle', 0.1, i * 0.055);
    }
  }

  hop(stepIndex = 0) {
    const pitch = 340 + (stepIndex % 6) * 32;
    this.slide(pitch, pitch * 1.25, 0.09, 'sine', 0.12);
  }

  ladderClimb() {
    const notes = [392, 494, 587, 784];
    notes.forEach((n, i) => this.tone(n, 0.16, 'triangle', 0.14, i * 0.09));
  }

  snakeHiss() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.38);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, ctx.currentTime);
    filter.Q.setValueAtTime(3.2, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.slide(360, 110, 0.45, 'sawtooth', 0.09);
  }

  hit() {
    this.tone(660, 0.09, 'sine', 0.15);
    this.tone(880, 0.11, 'sine', 0.12, 0.05);
  }

  miss() {
    this.tone(180, 0.16, 'sawtooth', 0.14);
    this.tone(130, 0.2, 'sawtooth', 0.12, 0.08);
  }

  beep(high = false) {
    this.tone(high ? 880 : 520, 0.09, 'square', 0.09);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.16, i * 0.1));
  }

  lose() {
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((n, i) => this.tone(n, 0.2, 'sawtooth', 0.1, i * 0.11));
  }

  duelHorn() {
    this.tone(392, 0.16, 'sawtooth', 0.11, 0);
    this.tone(523.25, 0.28, 'sawtooth', 0.13, 0.16);
  }

  shieldBlock() {
    this.tone(587, 0.12, 'triangle', 0.16, 0);
    this.tone(880, 0.18, 'sine', 0.16, 0.08);
  }

  earthquake() {
    this.slide(120, 55, 0.6, 'sawtooth', 0.16);
  }

  victoryFanfare() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.56, 0.68];
    melody.forEach((n, i) => this.tone(n, 0.28, 'triangle', 0.17, times[i]));
  }
}

export const sfx = new SoundFX();
