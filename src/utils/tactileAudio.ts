// Synthesizes subtle, tactile paper-flick, cardboard-snap, and slide sounds via Web Audio API

class TactileAudioEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playNoiseBurst(duration: number, filterFreq: number, q: number, gainLevel: number, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainLevel, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  }

  // Crisp cardboard flip-top lid open
  playLidOpen() {
    this.playNoiseBurst(0.09, 1400, 1.8, 0.14, 0);
    this.playNoiseBurst(0.06, 2600, 2.2, 0.08, 0.03);
  }

  // Soft cardboard tuck close
  playLidClose() {
    this.playNoiseBurst(0.075, 900, 2.4, 0.16, 0);
  }

  // Delicate paper cigarette slide out
  playStickSlide(index = 0) {
    this.playNoiseBurst(0.065, 2200 + index * 120, 3.0, 0.06, 0);
  }

  // Subtle sheet haptic tap
  playTap() {
    this.playNoiseBurst(0.035, 1600, 3.5, 0.05, 0);
  }
}

export const tactileAudio = new TactileAudioEngine();
