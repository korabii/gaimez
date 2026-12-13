// Procedural Web Audio Synthesizer for Silent Night Santa

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
  }

  _ready() {
    return !this.muted && this.ctx && this.ctx.state === 'running';
  }

  _tone(type, freqStart, freqEnd, duration, volume, delay = 0) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playStep({ tiptoe = false, onRug = false, sooty = false } = {}) {
    if (!this._ready()) return;
    const baseFreq = onRug ? 85 : tiptoe ? 165 : sooty ? 95 : 120;
    const vol = onRug ? (tiptoe ? 0.015 : 0.035) : (tiptoe ? 0.03 : sooty ? 0.12 : 0.085);
    this._tone('triangle', baseFreq + Math.random() * 25, 48, 0.07, vol);
  }

  playCreak(soft = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(soft ? 420 : 540, now);
    filter.Q.setValueAtTime(6, now);

    osc.frequency.setValueAtTime(soft ? 190 : 240, now);
    osc.frequency.linearRampToValueAtTime(soft ? 130 : 125, now + 0.14);
    osc.frequency.linearRampToValueAtTime(soft ? 155 : 210, now + 0.24);
    osc.frequency.linearRampToValueAtTime(95, now + 0.36);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(soft ? 0.06 : 0.18, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (soft ? 0.22 : 0.38));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playLegoYelp() {
    this._tone('sawtooth', 460, 740, 0.14, 0.12, 0);
    this._tone('triangle', 680, 320, 0.2, 0.1, 0.1);
  }

  playPaperCrinkle() {
    this._tone('square', 920 + Math.random() * 400, 340, 0.06, 0.045, 0);
  }

  playCookie() {
    this._tone('triangle', 320, 140, 0.07, 0.1, 0);
    this._tone('triangle', 420, 180, 0.07, 0.1, 0.08);
    this._tone('sine', 587, 880, 0.22, 0.08, 0.14);
  }

  playMilk() {
    this._tone('sine', 260, 520, 0.11, 0.09, 0);
    this._tone('sine', 340, 680, 0.14, 0.09, 0.11);
  }

  playCough() {
    this._tone('sawtooth', 190, 95, 0.14, 0.14, 0);
    this._tone('sawtooth', 175, 80, 0.16, 0.14, 0.16);
  }

  playCarrot() {
    this._tone('triangle', 520, 240, 0.06, 0.1, 0);
    this._tone('sine', 660, 990, 0.18, 0.09, 0.06);
  }

  playBark() {
    this._tone('sawtooth', 260, 140, 0.13, 0.14, 0);
    this._tone('sawtooth', 290, 130, 0.15, 0.14, 0.16);
  }

  playCatCrash() {
    this._tone('sine', 640, 920, 0.12, 0.08, 0);
    this._tone('square', 480, 110, 0.18, 0.11, 0.12);
    this._tone('triangle', 320, 85, 0.18, 0.1, 0.2);
  }

  playVacuumBeep() {
    this._tone('square', 880, 880, 0.09, 0.09, 0);
    this._tone('square', 660, 660, 0.12, 0.09, 0.11);
  }

  playSleighBells() {
    const freqs = [1567, 1760, 2093, 1760];
    freqs.forEach((f, i) => this._tone('sine', f, f * 1.02, 0.14, 0.055, i * 0.08));
  }

  playChimneyLanding(perfect) {
    if (perfect) {
      this._tone('sine', 523.25, 659.25, 0.16, 0.1, 0);
      this._tone('sine', 783.99, 1046.5, 0.28, 0.1, 0.12);
    } else {
      this._tone('triangle', 150, 42, 0.28, 0.18, 0);
      this._tone('sawtooth', 120, 55, 0.24, 0.1, 0.05);
    }
  }

  playHide(entering) {
    this._tone('sine', entering ? 440 : 330, entering ? 330 : 480, 0.1, 0.06, 0);
  }

  playStairs(goingUp) {
    const steps = goingUp ? [260, 330, 392, 523] : [480, 392, 330, 240];
    steps.forEach((f, i) => this._tone('triangle', f, f * 1.02, 0.09, 0.08, i * 0.055));
  }

  playSleepyDust() {
    if (!this._ready()) return;
    this._tone('square', 320, 220, 0.16, 0.08, 0);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      this._tone('sine', freq, freq, 0.38, 0.09, 0.14 + i * 0.075);
    });
  }

  playPresentPlaced(index) {
    const base = [523.25, 659.25, 783.99, 880, 1046.5][index % 5];
    this._tone('triangle', base, base, 0.25, 0.11, 0);
    this._tone('triangle', base * 1.25, base * 1.25, 0.28, 0.11, 0.08);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this._tone('triangle', f, f, 0.42, 0.12, i * 0.11));
  }

  playFail() {
    [330, 293.66, 246.94, 196].forEach((f, i) => this._tone('sawtooth', f, f, 0.28, 0.07, i * 0.14));
  }
}
