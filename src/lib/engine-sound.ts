/** A synthesised flat-six. No audio files: everything follows the rev counter. */

/**
 * How loud each harmonic of the 720 degree engine cycle is. A six fires six times per cycle, so
 * multiples of 6 carry the note. Multiples of 3 are the two banks, which give a flat-six its burble.
 */
const HARMONICS: Record<number, number> = { 1: 0.05, 2: 0.06, 3: 0.4, 4: 0.06, 5: 0.07, 6: 1, 7: 0.07, 9: 0.3, 12: 0.6, 15: 0.18, 18: 0.34, 24: 0.2, 30: 0.12, 36: 0.08 };

export class EngineSound {
  private context?: AudioContext;
  private master?: GainNode;
  private exhaust?: BiquadFilterNode;
  private engine?: OscillatorNode;
  private air?: GainNode;
  private airTone?: BiquadFilterNode;
  private muted = false;

  /** Call from a click or key press: browsers block audio otherwise. */
  start() {
    if (this.context) return;
    let context: AudioContext;
    try {
      context = new AudioContext();
    } catch {
      return; // No audio support: the experience simply stays silent.
    }
    this.context = context;
    void context.resume();

    const limiter = context.createDynamicsCompressor();
    limiter.connect(context.destination);
    this.master = context.createGain();
    this.master.gain.value = 0;
    this.master.connect(limiter);

    this.exhaust = context.createBiquadFilter();
    this.exhaust.type = "lowpass";
    this.exhaust.frequency.value = 400;
    this.exhaust.Q.value = 0.9;
    this.exhaust.connect(this.master);

    const grit = context.createWaveShaper();
    grit.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 1.8));
    grit.connect(this.exhaust);

    const imaginary = new Float32Array(37);
    const real = new Float32Array(37);
    for (const [order, level] of Object.entries(HARMONICS)) {
      // Spread the phases, or every harmonic peaks at once and it sounds like a buzzer.
      const phase = Number(order) ** 2 * 0.7;
      real[Number(order)] = level * Math.cos(phase);
      imaginary[Number(order)] = level * Math.sin(phase);
    }
    this.engine = context.createOscillator();
    this.engine.setPeriodicWave(context.createPeriodicWave(real, imaginary));
    this.engine.frequency.value = 5;
    this.engine.connect(grit);
    this.engine.start();

    // Intake and cooling-fan rush.
    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const rush = context.createBufferSource();
    rush.buffer = noise;
    rush.loop = true;
    this.airTone = context.createBiquadFilter();
    this.airTone.type = "bandpass";
    this.airTone.Q.value = 0.8;
    this.air = context.createGain();
    this.air.gain.value = 0;
    rush.connect(this.airTone).connect(this.air).connect(this.master);
    rush.start();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!muted) void this.context?.resume();
  }

  /** `level` fades the sound out when the car is off screen. */
  update(rpm: number, level: number) {
    if (!this.context || !this.master || !this.exhaust || !this.engine || !this.air || !this.airTone) return;
    const now = this.context.currentTime;
    const revs = rpm / 8000;
    // An engine never idles perfectly evenly.
    const lope = 1 + Math.sin(now * 11) * 0.012 * (1 - revs);
    this.engine.frequency.setTargetAtTime((Math.max(180, rpm) / 120) * lope, now, 0.04);
    this.exhaust.frequency.setTargetAtTime(320 + revs * 2600, now, 0.06);
    this.airTone.frequency.setTargetAtTime(500 + revs * 2200, now, 0.06);
    this.air.gain.setTargetAtTime(0.03 + revs * 0.16, now, 0.06);
    const volume = this.muted || rpm < 50 ? 0 : level * (0.12 + revs * 0.2);
    this.master.gain.setTargetAtTime(volume, now, 0.08);
  }

  dispose() {
    void this.context?.close();
    this.context = undefined;
  }
}
