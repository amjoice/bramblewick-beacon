// Every sound in Bramblewick Beacon is synthesised with the Web Audio API:
// the fog bell, Biscuit the cat, the kettle, the stiff crank and the sea
// outside. No audio files ship with the game, so it plays offline and the
// screenshots stay silent. Sound starts on the first click, as browsers
// require, and the M key mutes it.

export class SoundKit {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.seaGain = null;
  }

  wake() {
    if (this.ctx || typeof window === 'undefined') return;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.startSea();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.seaGain) this.seaGain.gain.value = this.muted ? 0 : 0.05;
    return this.muted;
  }

  startSea() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    this.seaGain = ctx.createGain();
    this.seaGain.gain.value = this.muted ? 0 : 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    src.connect(filter);
    filter.connect(this.seaGain);
    this.seaGain.connect(ctx.destination);
    src.start();
    lfo.start();
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  bell() {
    if (!this.ctx || this.muted) return;
    const partials = [196, 294, 392, 523, 784];
    partials.forEach((f, i) => this.tone(f, 2.6 - i * 0.3, 'sine', 0.16 / (i + 1)));
    this.tone(98, 2.8, 'sine', 0.12);
  }

  dullThud() {
    this.tone(110, 0.25, 'sine', 0.18, 60);
  }

  meow() {
    this.tone(620, 0.32, 'sawtooth', 0.05, 980);
    setTimeout(() => this.tone(980, 0.3, 'sawtooth', 0.045, 540), 180);
  }

  purr() {
    for (let i = 0; i < 6; i += 1) {
      setTimeout(() => this.tone(72, 0.09, 'square', 0.05), i * 110);
    }
  }

  whistle() {
    this.tone(1400, 0.7, 'sine', 0.06, 2100);
  }

  squeak() {
    this.tone(880, 0.18, 'square', 0.04, 1320);
    setTimeout(() => this.tone(1320, 0.16, 'square', 0.035, 880), 160);
  }

  click() {
    this.tone(700, 0.05, 'square', 0.05);
  }

  chime() {
    [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.5, 'sine', 0.09), i * 110));
  }

  gull() {
    this.tone(1100, 0.28, 'sawtooth', 0.03, 760);
  }
}
