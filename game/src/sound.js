// Starlight Surveyor — sound effects, all synthesised with WebAudio.
// No sound files: every beep is an oscillator started and stopped in code.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.thrustOsc = null;
    this.thrustGain = null;
  }

  // Browsers only let audio start after a user gesture, so create the
  // context lazily on the first key press or click.
  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopThrustHum();
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  pickup() {
    this.tone(660, 0.12, 'sine', 0.09);
    this.tone(990, 0.16, 'sine', 0.07, 0.07);
  }

  surveyTick() {
    this.tone(520, 0.08, 'triangle', 0.05);
  }

  surveyDone() {
    this.tone(523, 0.14, 'sine', 0.09);
    this.tone(659, 0.14, 'sine', 0.09, 0.1);
    this.tone(784, 0.22, 'sine', 0.1, 0.2);
  }

  hit() {
    this.tone(110, 0.25, 'sawtooth', 0.12);
    this.tone(70, 0.3, 'square', 0.07, 0.02);
  }

  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.24, 'sine', 0.1, i * 0.13));
  }

  lose() {
    this.tone(392, 0.3, 'sine', 0.09);
    this.tone(311, 0.35, 'sine', 0.09, 0.22);
    this.tone(233, 0.5, 'sine', 0.09, 0.48);
  }

  // A soft continuous hum while the engines are firing.
  startThrustHum() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx || this.thrustOsc) return;
    this.thrustOsc = ctx.createOscillator();
    this.thrustGain = ctx.createGain();
    this.thrustOsc.type = 'sawtooth';
    this.thrustOsc.frequency.setValueAtTime(52, ctx.currentTime);
    this.thrustGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.thrustGain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.1);
    this.thrustOsc.connect(this.thrustGain);
    this.thrustGain.connect(ctx.destination);
    this.thrustOsc.start();
  }

  stopThrustHum() {
    if (!this.thrustOsc) return;
    try {
      this.thrustGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.08);
      this.thrustOsc.stop(this.ctx.currentTime + 0.12);
    } catch (e) {}
    this.thrustOsc = null;
    this.thrustGain = null;
  }
}
