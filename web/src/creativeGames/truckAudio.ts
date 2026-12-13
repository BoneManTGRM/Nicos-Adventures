import type {SmashKind} from './smashObjects';

// Each strike excites a pair of resonances and a shorter burst of noise.
// The offsets give wood a splintering tail and rubber a second bounce.
type Strike = [delay: number, hz: number, decay: number, grit: number, level: number];
const strikes: Record<SmashKind, Strike[]> = {
  crate:  [[0, 164, .042, .64, 1], [.032, 460, .019, .8, .72], [.082, 698, .026, .57, .38]],
  fence:  [[0, 278, .024, .82, .93], [.016, 690, .016, .74, .66], [.058, 387, .037, .41, .64]],
  barrel: [[0, 112, .09, .32, .96], [.009, 494, .074, .28, .47], [.125, 220, .045, .27, .43]],
  tires:  [[0, 104, .055, .1, 1], [.155, 130, .038, .06, .56], [.249, 132, .025, .08, .28]],
  scrap:  [[0, 98, .058, .48, 1], [.008, 733, .085, .27, .58], [.06, 1160, .055, .39, .31]],
  ice:    [[0, 1347, .04, .69, .84], [.025, 2057, .047, .35, .53], [.046, 1723, .069, .22, .38], [.108, 2457, .048, .2, .22]],
};

function synthesize(c: AudioContext, kind: SmashKind) {
  const rate = 22050;
  const buffer = c.createBuffer(1, Math.ceil(rate * .48), rate);
  const samples = buffer.getChannelData(0);
  let seed = 149;
  for (const [delay, hz, decay, grit, level] of strikes[kind]) {
    const offset = Math.floor(delay * rate);
    const length = Math.min(samples.length - offset, Math.ceil(decay * rate * 5));
    for (let i = 0; i < length; ++i) {
      const t = i / rate, env = Math.exp(-t / decay);
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      const phase = 2 * Math.PI * hz * t * (kind === 'tires' ? .73 + .27 * env : 1);
      const ring = Math.sin(phase) * .67 + Math.sin(phase * 2.39) * .33;
      const fade = Math.min(1, i / 18, (length - i) / 100);
      samples[offset+i] += level * fade * env * (ring * (1 - .6 * grit) + noise * grit * env * env);
    }
  }
  return buffer;
}

/** All sound is synthesized locally after a player gesture. */
export class TruckAudio {
  private context: AudioContext | null = null;
  private voices = new Set<AudioScheduledSourceNode>();
  private impacts = new Map<SmashKind, AudioBuffer>();
  private motor?: {source: OscillatorNode; gain: GainNode; next: number};
  private last = -100;
  private lastWarning = -100;
  private silent = false;

  get activeCount() { return this.voices.size; }
  get muted() { return this.silent; }
  set muted(value: boolean) {
    if (value && !this.silent) this.stopAll();
    this.silent = value;
  }

  unlock() {
    if (this.muted) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state !== 'running') void this.context.resume().catch(() => {});
    } catch { /* A denied audio context leaves driving available. */ }
  }

  private start(source: AudioScheduledSourceNode, gain: GainNode, end?: number) {
    source.connect(gain);
    gain.connect(gain.context.destination);
    this.voices.add(source);
    source.onended = () => {
      this.voices.delete(source);
      source.disconnect();
      gain.disconnect();
    };
    source.start();
    if (end !== undefined) source.stop(end);
  }

  // Limit parameter updates and keep the same motor while the pedals change.
  drive(speed: number, gas: boolean, boost: boolean, active: boolean) {
    const c = this.context;
    if (!active || !c || this.muted || c.state !== 'running') {
      if (this.motor) {
        this.motor.source.stop();
        this.motor = undefined;
      }
      return;
    }
    const t = c.currentTime;
    if (this.motor && t < this.motor.next) return;
    const throttle = gas || boost;
    const pace = Math.min(1, Math.abs(speed) / 480);
    if (!this.motor) {
      if ((!throttle && pace < .02) || this.activeCount >= 3) return;
      const source = c.createOscillator(), gain = c.createGain();
      source.setPeriodicWave(c.createPeriodicWave(
        new Float32Array(9), new Float32Array([0, .64, .36, .17, .43, .1, .14, .05, .08]),
      ));
      source.frequency.value = 42;
      gain.gain.value = 0;
      this.start(source, gain);
      this.motor = {source, gain, next: t};
    }
    const m = this.motor;
    m.next = t + .03;
    m.source.frequency.setTargetAtTime(42 + pace * 75 + (boost ? 29 : throttle ? 12 : 0), t, .075);
    const level = boost ? .03 : throttle ? .022 : .012 * pace;
    m.gain.gain.cancelScheduledValues(t);
    m.gain.gain.setTargetAtTime(level, t, .035);
    // A hidden tab can stop animation frames before the next pause update.
    m.gain.gain.setTargetAtTime(0, t + .16, .025);
  }

  impact(kind: SmashKind) {
    const c = this.context;
    if (this.muted || !c || c.state !== 'running' || this.activeCount >= 3) return;
    let buffer = this.impacts.get(kind);
    if (!buffer) {
      buffer = synthesize(c, kind);
      this.impacts.set(kind, buffer);
    }
    const source = c.createBufferSource(), gain = c.createGain();
    source.buffer = buffer;
    gain.gain.value = kind === 'ice' ? .067 : .106;
    this.start(source, gain);
  }

  play(kind: 'smash' | 'warning' | 'shield' | 'damage' | 'landing') {
    if (kind === 'smash') return this.impact('crate');
    const c = this.context;
    if (this.muted || !c || c.state !== 'running') return;
    const t = c.currentTime;
    // Reserve the fourth voice and a separate cooldown for a sky warning.
    if (kind === 'warning') {
      if (this.activeCount >= 4 || t - this.lastWarning < .18) return;
      this.lastWarning = t;
    } else {
      if (this.activeCount >= 3 || t - this.last < .08) return;
      this.last = t;
    }
    const source = c.createOscillator(), gain = c.createGain();
    const freq = {warning: 520, shield: 740, damage: 110, landing: 320}[kind];
    source.frequency.setValueAtTime(freq, t);
    source.frequency.exponentialRampToValueAtTime(kind === 'damage' ? 55 : freq * 1.4, t + .12);
    gain.gain.setValueAtTime(.0001, t);
    gain.gain.exponentialRampToValueAtTime(kind === 'warning' ? .067 : .045, t + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .14);
    this.start(source, gain, t + .15);
  }

  rev() {
    this.unlock();
    const c = this.context;
    if (!c || this.muted) return;
    void c.resume().then(() => {
      if (this.context !== c || this.muted || this.activeCount >= 3) return;
      const source = c.createOscillator(), gain = c.createGain(), t = c.currentTime;
      source.type = 'triangle';
      source.frequency.setValueAtTime(43, t);
      source.frequency.exponentialRampToValueAtTime(125, t + .42);
      source.frequency.exponentialRampToValueAtTime(46, t + .95);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.044, t + .09);
      gain.gain.exponentialRampToValueAtTime(.0001, t + 1);
      this.start(source, gain, t + 1);
    }).catch(() => {});
  }

  private stopAll() {
    for (const voice of this.voices) {
      voice.disconnect();
      voice.stop();
    }
    this.voices.clear();
    this.motor = undefined;
  }

  close() {
    this.stopAll();
    this.impacts.clear();
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
    this.last = this.lastWarning = -100;
  }
}
