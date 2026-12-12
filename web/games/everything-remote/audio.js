// Render short mono field recordings in memory, once per channel. Running a
// recording backward also reverses its details (rain, wheel clicks, bells).
const hz = 16000;
const tau = 2 * Math.PI;
const noise = () => Math.random() * 2 - 1;
const periods = { skater: 2, roller: 3.1, car: 8.6, dog: 2.8, ball: 2.34 };
const filmTracks = { pass: 'court', toss: 'court', dance: 'dance', flip: 'park' };
const filmPeriods = { court: 4, dance: 4, park: 4, catch: .32, landing: .25 };

function field(channel) {
  const samples = new Float32Array(Math.round(hz * (periods[channel] ?? filmPeriods[channel] ?? 16)));
  let low = 0, mid = 0, swell = 0;
  const bed = ['dog', 'ball', 'catch', 'landing'].includes(channel) ? 0 : samples.length;
  for (let i = 0; i < bed; i++) {
    const n = noise();
    low += .065 * (n - low);
    mid += .42 * (n - mid);
    if (i % 80 === 0) {
      const phase = i / samples.length * tau;
      swell = .55 + .31 * Math.cos(3 * phase) + .14 * Math.sin(5 * phase);
    }
    if (channel === 'court') samples[i] = .035 * low + .004 * mid;
    else if (channel === 'park' || channel === 'dance') samples[i] = .038 * low + .014 * mid * swell;
    else if (channel === 'skater') samples[i] = (.029 + .014 * swell) * low + .006 * (mid - low);
    else if (channel === 'roller') samples[i] = .016 * swell ** 2 * (mid - low);
    else if (channel === 'car') {
      // Tire sound swells as the car crosses the middle of the frame.
      const pass = .5 + .5 * Math.cos(tau * i / bed - 2.4);
      samples[i] = (.015 + .072 * pass ** 2) * low + .014 * pass * mid;
    }
    else if (channel === 0) samples[i] = .045 * low + .015 * swell * mid;
    else if (channel === 1) samples[i] = .065 * low + swell * (.052 * mid + .012 * n);
    else samples[i] = .04 * low + .023 * mid + (.008 + .006 * swell) * n;
  }
  // Gentle, short swept tones. Envelopes wrap at the seam of the recording.
  function event(time, length, from, to, level, grain = 0) {
    const start = Math.round(time * hz), count = Math.floor(length * hz);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      phase += tau * (from + (to - from) * t) / hz;
      const envelope = Math.min(1, i / 80) * (1 - t) ** 3;
      samples[(start + i) % samples.length] += level * envelope * (Math.sin(phase) + grain * noise());
    }
  }
  if (channel === 'catch') {
    // A slap against the palms, the hollow ball and a faint gym reflection.
    event(0, .048, 560, 260, .044, .75);
    event(0, .24, 162, 106, .125);
    event(.052, .26, 158, 103, .025, .18);
  } else if (channel === 'landing') {
    for (const t of [0, .033]) {
      event(t, .075, 490, 215, .056, .75);
      event(t, .19, 197, 118, .082);
    }
  } else if (channel === 'dance') {
    for (let beat = 0; beat < 8; beat++) {
      const t = beat * .5;
      event(t, .2, beat % 2 ? 222 : 148, 82, .044, beat % 2 ? .36 : .03);
      event(t + .25, .072, 720, 422, .007, 1.9);
    }
    [330, 392, 494, 440].forEach((f, i) => event(i + .12, .48, f, f, .021));
  } else if (channel === 'park') {
    event(.68, .21, 1390, 2000, .009);
    event(.91, .36, 1870, 1290, .007);
  } else if (channel === 'court') {
    event(.86, .17, 610, 804, .009, .25);
  } else if (channel === 'skater') {
    for (const t of [.17, .64, 1.14, 1.61]) {
      // Front and back wheels passing a paving joint.
      for (const lag of [0, .064]) event(t + lag, .047, 305, 110, .036, .52);
    }
  } else if (channel === 'roller') {
    for (const t of [.26, 1.24, 2.34]) {
      event(t, .084, 492, 312, .017, .72);
      event(t + .11, .07, 396, 231, .013, .52);
    }
  } else if (channel === 'dog') {
    for (const t of [.04, .51, 1.01, 1.57, 1.99, 2.41]) {
      event(t, .059, 246, 164, .028, .38);
      event(t + .093, .046, 207, 136, .021, .35);
    }
    // A soft, irregular jingle from the tag on the collar.
    event(.55, .17, 1580, 1560, .008);
    event(.61, .12, 1890, 1870, .006);
  } else if (channel === 'car') {
    event(2.84, 1.05, 163, 106, .011, .1);
    event(2.84, .78, 326, 212, .004);
  } else if (channel === 'ball') {
    // Contact is at the wrap of the director's bounce cycle.
    const impact = periods.ball * (1 - .29);
    event(impact, .21, 178, 103, .085);
    event(impact, .069, 435, 328, .028, .55);
  } else if (channel === 0) {
    // Sparrows over a plaza fountain, with distant bronze bells.
    for (const t of [1.4, 6.3, 12.5, 13]) {
      event(t, .17, 1560, 2600, .011);
      event(t + .16, .3, 2140, 1380, .009);
    }
    for (const [t, f] of [[3.8, 392], [4.65, 294]]) {
      event(t, 3.1, f, f, .026);
      event(t, 1.6, f * 2.04, f * 2.04, .012);
      event(t, 1.1, f * 3.16, f * 3.16, .006);
    }
  } else if (channel === 1) {
    for (const t of [2.2, 3.1, 10.6]) {
      event(t, .85, 920, 500, .014);
      event(t, .52, 1835, 1240, .005);
    }
  } else {
    for (let i = 0; i < 134; i++) {
      const f = 320 + Math.random() * 1150;
      event(16 * Math.random(), .063, f, 1.6 * f, .028, .24);
    }
  }
  return samples;
}

const tones = {
  // [start frequency, end frequency, duration, delay, peak]
  channel: [[360, 740, .10], [920, 915, .16, .055]],
  record: [[660, 660, .12], [660, 660, .12, .13]],
  play: [[460, 690, .14]],
  back: [[740, 390, .18]],
  select: [[720, 930, .085]],
  pause: [[440, 375, .105]],
  size: [[350, 480, .085]],
  reset: [[650, 615, .14], [440, 438, .25, .09]],
  error: [[270, 185, .22]],
  win: [523.25, 659.25, 784, 1046.5].map((f, i) => [f, f, .54 + i * .11, i * .084, .082]),
};

export function makeAudio() {
  const state = { channel: 0, rate: 1, muted: false, objectMuted: false, hidden: false };
  const recordings = new Map();
  let ctx, output, click, quietMix, lastTap = -1, impact;
  const street = { offset: 0 };
  const layers = Object.keys(periods).map(id => ({ id, key: id + 'Rate', offset: 0 }));
  const silent = () => Boolean(state.muted || state.hidden);

  function bufferFor(track, reverse) {
    if (!recordings.has(track)) {
      const data = field(track);
      const pair = [false, true].map(back => {
        const buffer = ctx.createBuffer(1, data.length, hz);
        buffer.getChannelData(0).set(back ? data.reverse() : data);
        return buffer;
      });
      recordings.set(track, pair);
    }
    return recordings.get(track)[Number(reverse)];
  }

  function run(loop, track, rate, clock) {
    rate = Number.isFinite(rate) ? Math.max(-4, Math.min(4, rate)) : 0;
    const sync = rate && Number.isFinite(clock);
    if (loop.track === track && loop.rate === rate) {
      if (!sync || Math.abs(clock - loop.offset - (ctx.currentTime - loop.start) * rate) < .18) return;
    }
    const buffer = rate ? bufferFor(track, rate < 0) : null;
    const at = ctx.currentTime;
    if (loop.source) {
      loop.offset += (at - loop.start) * loop.rate;
      loop.amp.gain.setTargetAtTime(0, at, .009);
      loop.source.stop(at + .06);
      loop.source = null;
    }
    if (sync) loop.offset = clock;
    else if (track !== loop.track) loop.offset = 0;
    loop.track = track;
    loop.rate = rate;
    if (!buffer) return;
    const d = buffer.duration;
    const offset = ((rate < 0 ? -loop.offset : loop.offset) % d + d) % d;
    const source = ctx.createBufferSource(), amp = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.playbackRate.value = Math.abs(rate);
    amp.gain.value = 0;
    amp.gain.setTargetAtTime(1, at, .02);
    source.connect(amp);
    amp.connect(output);
    source.start(at, offset);
    Object.assign(loop, { source, amp, start: at });
  }

  function mix() {
    const quiet = silent();
    if (quiet !== quietMix) {
      output.gain.setTargetAtTime(quiet ? 0 : .72, ctx.currentTime, .005);
      quietMix = quiet;
    }
    const film = filmTracks[state.film];
    const filmOff = quiet || state.objectMuted;
    if (impact && (filmOff || impact.film !== state.film)) {
      impact.amp.gain.setTargetAtTime(0, ctx.currentTime, .005);
      impact = null;
    }
    run(street, film ?? state.channel, quiet || (film && filmOff) ? 0 : state.rate,
      film ? state.filmFrame / 24 : undefined);
    for (const layer of layers) {
      const off = quiet || film || (layer.id === 'skater' && state.objectMuted);
      run(layer, layer.id, off ? 0 : state[layer.key] ?? state.rate,
        layer.id === 'ball' ? state.ballTime : undefined);
    }
  }

  function unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        output = ctx.createGain();
        output.gain.value = 0;
        quietMix = true;
        output.connect(ctx.destination);
        click = ctx.createBuffer(1, Math.floor(hz * .019), hz);
        const data = click.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = noise() * .046 * (1 - i / data.length) ** 3;
        }
        mix();
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { ctx = null; }
  }

  function update(changes) {
    if ('channel' in changes && !('film' in changes)) state.film = null;
    Object.assign(state, changes);
    if (ctx && ctx.state !== 'closed') mix();
  }

  function contact(film) {
    if (!ctx || ctx.state === 'closed' || silent() || state.objectMuted || film !== state.film) return;
    if (film !== 'flip' && film !== 'pass' && film !== 'toss') return;
    const at = ctx.currentTime;
    if (impact && at - impact.at < .06) return;
    const source = ctx.createBufferSource(), amp = ctx.createGain();
    source.buffer = bufferFor(film === 'flip' ? 'landing' : 'catch', false);
    source.connect(amp);
    amp.connect(output);
    source.start(at);
    impact = { film, amp, at };
  }

  function cue(name) {
    if (!ctx || ctx.state === 'closed' || silent()) return;
    const now = ctx.currentTime;
    if (name === 'tap' && now - lastTap < .045) return;
    lastTap = now;
    const tick = ctx.createBufferSource();
    tick.buffer = click;
    tick.connect(output);
    tick.start(now);
    function tone(from, to, length, delay = 0, level = .056) {
      const at = now + delay;
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      osc.frequency.setValueAtTime(from, at);
      osc.frequency.exponentialRampToValueAtTime(to, at + length);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(level, at + .004);
      amp.gain.exponentialRampToValueAtTime(.00001, at + length);
      osc.connect(amp);
      amp.connect(output);
      osc.start(at);
      osc.stop(at + length + .01);
    }
    tone(290, 102, .058, 0, .063);
    if (Object.hasOwn(tones, name)) for (const args of tones[name]) tone(...args);
  }
  return { unlock, update, cue, contact };
}
