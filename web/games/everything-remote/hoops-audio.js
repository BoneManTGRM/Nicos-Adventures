// Build each short, mono sound once. A dribble needs only one buffer source
// even though the attack, hollow ball and floor reflection are layered.
const hz = 22050;
const lengths = {
  bounce:.29, pass:.21, shoot:.32, catch:.21, rim:.48, board:.27,
  swish:.38, score:.82, cheer:1.26, step:.16, whistle:.33, trick:.36,
};

function synth(ctx, name) {
  const clip = ctx.createBuffer(1, Math.ceil(lengths[name] * hz), hz);
  const data = clip.getChannelData(0);
  // Positive frequencies sweep a sine. Negative ones filter noise.
  function layer(at, duration, gain, from, to = from, attack = .002) {
    const start = Math.round(at * hz);
    const n = Math.min(Math.round(duration * hz), data.length - start);
    let phase = 0, air = 0, low = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, rise = Math.min(1, i / (hz * attack));
      const env = gain * rise * (1 - t) ** 3;
      const pitch = from + (to - from) * (2 * t - t * t);
      if (from < 0) {
        air += -pitch * (Math.random() * 2 - 1 - air);
        low += .07 * (air - low);
        data[start+i] += env * (air - low);
      } else {
        phase += pitch * 2 * Math.PI / hz;
        data[start+i] += env * Math.sin(phase);
      }
    }
  }
  const thump = (pitch, strength, length) => {
    layer(0, length, strength, pitch, pitch * .72);
    layer(0, length * .47, strength * .46, pitch * 2.35, pitch * 1.87);
    layer(0, .055, strength * .78, -.83, -.37);
  };
  switch (name) {
    case 'bounce':
      thump(179, .26, .25);
      layer(.047, .24, .049, 169, 130);
      break;
    case 'catch': thump(154, .21, .18); layer(.013, .066, .18, -.73); break;
    case 'board': thump(126, .23, .26); layer(0, .19, .10, 319, 287); break;
    case 'rim':
      thump(238, .18, .12);
      layer(.003, .46, .095, 796);
      layer(0, .29, .048, 1207);
      break;
    case 'pass': thump(195, .13, .09); layer(0, .21, .31, -.48, -.19, .052); break;
    case 'shoot': layer(0, .32, .31, -.62, -.25, .047); layer(0, .09, .07, 231, 321); break;
    case 'swish':
      // Net pulls tight, then a softer ripple as the ball falls free.
      layer(0, .34, .45, -.35, -.87, .067);
      layer(.071, .30, .23, -.83, -.20, .021);
      break;
    case 'step': thump(116, .09, .12); layer(.02, .13, .026, 930, 594, .016); break;
    case 'whistle':
      for (const f of [1600, 1636]) layer(0, .33, .041, f, f + 218, .035);
      break;
    case 'trick': layer(0, .22, .10, 437, 932); layer(.091, .26, .061, 780, 1320); break;
    case 'score':
      [523, 659, 784, 1047].forEach((f,i) => layer(.067*i, .59, .113, f, f, .007));
      break;
    case 'cheer':
      layer(0, 1.24, .34, -.28, -.43, .184);
      for (let i = 0; i < 24; i++) {
        const f = 294 + Math.random() * 330;
        layer(Math.random() * .34, .88, .011, f, f * (1.23 + Math.random() * .46), .13);
        layer(.12 + Math.random() * .99, .087, .058, -.78);
      }
  }
  return clip;
}

export function hoopsAudio() {
  let ctx, master, muted = false;
  const clips = new Map(), last = new Map();
  function unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = muted ? 0 : .52;
        master.connect(ctx.destination);
        last.clear();
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { ctx = null; }
  }
  function mute(value) {
    muted = Boolean(value);
    if (ctx && ctx.state !== 'closed') master.gain.setTargetAtTime(muted ? 0 : .52, ctx.currentTime, .004);
  }
  function play(name, intensity = 1) {
    if (!ctx || muted || ctx.state === 'closed' || !Object.hasOwn(lengths, name)) return;
    if (!Number.isFinite(intensity) || intensity <= 0) return;
    const now = ctx.currentTime;
    // Coalesce contacts that span multiple physics steps.
    const gap = name === 'step' ? .104 : lengths[name] > .5 ? .28 : .055;
    if (now - (last.get(name) ?? -1) < gap) return;
    last.set(name, now);
    if (!clips.has(name)) clips.set(name, synth(ctx, name));
    const source = ctx.createBufferSource(), amp = ctx.createGain();
    source.buffer = clips.get(name);
    if (name !== 'score') source.playbackRate.value = .972 + Math.random() * .056;
    amp.gain.value = Math.min(1.25, intensity);
    source.connect(amp);
    amp.connect(master);
    source.start();
  }
  return { unlock, mute, play };
}
