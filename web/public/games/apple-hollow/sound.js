(() => {
  'use strict';

  // Each four-bar theme is voiced from a single, overlapping pentatonic scale.
  const themes = {
    home: {
      beat: 0.53, root: 62, bass: [0, -5, -3, -5],
      notes: [7, null, 12, 9, null, null, 4, null, 7, 9, 12, null, 14, null, 9, null]
    },
    orchard: {
      beat: 0.37, root: 62, bass: [0, -5, -3, -5],
      notes: [7, null, 9, 12, 14, null, 12, null, 9, 7, null, 4, 7, null, 2, null]
    },
    brook: {
      beat: 0.41, root: 65, bass: [0, -5, -2, -5],
      notes: [4, null, 7, null, 12, 9, null, null, 7, null, 2, 4, 9, null, 7, null]
    },
    canopy: {
      beat: 0.34, root: 67, bass: [0, -3, -5, -5],
      notes: [12, null, 14, 16, null, 14, 12, null, 7, null, 9, 12, 14, null, 7, null]
    }
  };
  const routes = ['orchard', 'brook', 'canopy'];
  const hz = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const active = new Set();
  let ctx, master, noise;
  let enabled = true, scene = 'home', route = 0;
  let timer = 0, nextBeat = 0, step = 0, lastPickup = 0;
  let comboStep = 0, lastCombo = -Infinity, lastPet = -Infinity, lastCraft = -Infinity;

  function cleanupVoice(source, nodes) {
    active.add(source);
    source.onended = () => {
      active.delete(source);
      for (const node of nodes) node.disconnect();
    };
  }

  function clearVoices() {
    for (const source of active) {
      try { source.stop(); } catch { /* A previous stop can already have ended. */ }
    }
  }

  function tone(midi, at, length, gain, voice = 'harp', endMidi = midi, pan = 0) {
    const oscillator = ctx.createOscillator();
    const level = ctx.createGain();
    oscillator.type = voice === 'harp' ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(hz(midi), at);
    if (endMidi !== midi) oscillator.frequency.exponentialRampToValueAtTime(hz(endMidi), at + length);
    const attack = voice === 'flute' ? 0.045 : 0.008;
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(gain, at + attack);
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(level);
    const nodes = [oscillator, level];
    if (pan && ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      level.connect(panner);
      panner.connect(master);
      nodes.push(panner);
    } else {
      level.connect(master);
    }
    cleanupVoice(oscillator, nodes);
    oscillator.start(at);
    oscillator.stop(at + length + 0.015);
  }

  function sweep(at, cutoff, endCutoff, length, peak) {
    const air = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const level = ctx.createGain();
    air.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(endCutoff, at + length);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(peak, at + 0.025);
    level.gain.exponentialRampToValueAtTime(0.0001, at + length);
    air.connect(filter); filter.connect(level); level.connect(master);
    cleanupVoice(air, [air, filter, level]);
    air.start(at);
    air.stop(at + length);
  }

  function audible() {
    return !!ctx && ctx.state === 'running' && enabled && !document.hidden;
  }

  function play(name) {
    if (!audible() || scene === 'silent') return;
    const t = ctx.currentTime + 0.004;
    const root = scene === 'flight' ? themes[routes[route]].root : themes.home.root;
    const chime = (notes, gap, length, gain) => notes.forEach((note, i) =>
      tone(note, t + i * gap, length, gain));
    switch (name) {
      case 'start': chime([62, 69, 74], 0.075, 0.42, 0.095); break;
      case 'choose': tone(76, t, 0.14, 0.055); break;
      case 'apple': {
        const quick = lastPickup > 0 && t - lastPickup < 0.8;
        tone(quick ? 83 : 79, t, 0.24, 0.108);
        tone(quick ? 90 : 86, t + 0.045, 0.25, 0.045, 'flute');
        lastPickup = t;
        break;
      }
      case 'gold': chime([79, 83, 86, 91], 0.045, 0.43, 0.078); break;
      case 'gate': {
        // Two sides of the ring answer as the dragon passes between them.
        sweep(t, 1200, 2600, 0.16, 0.06);
        tone(root + 7, t, 0.25, 0.095, 'harp', root + 7, -0.5);
        tone(root + 14, t + 0.065, 0.36, 0.08, 'harp', root + 14, 0.5);
        tone(root + 19, t + 0.15, 0.4, 0.036, 'flute', root + 19, 0.18);
        break;
      }
      case 'rescue': {
        // A nearby chirp gets a quieter response before both notes settle together.
        tone(root + 12, t, 0.14, 0.092, 'flute', root + 16, -0.34);
        tone(root + 19, t + 0.14, 0.18, 0.069, 'flute', root + 16, 0.35);
        tone(root + 7, t + 0.28, 0.52, 0.062, 'harp', root + 7, -0.1);
        tone(root + 12, t + 0.29, 0.58, 0.074, 'flute');
        break;
      }
      case 'burst': {
        sweep(t, 510, 2750, 0.23, 0.21);
        tone(root - 12, t, 0.25, 0.105, 'harp', root);
        tone(root + 7, t + 0.10, 0.28, 0.056, 'flute', root + 14, -0.3);
        tone(root + 14, t + 0.23, 0.20, 0.035, 'flute', root + 19, 0.28);
        break;
      }
      case 'combo': {
        if (t - lastCombo < 0.14) break;
        comboStep = t - lastCombo < 4 ? Math.min(3, comboStep + 1) : 0;
        lastCombo = t;
        const high = root + [12, 14, 16, 19][comboStep];
        tone(root + 7, t, 0.20, 0.069, 'harp', root + 7, -0.2);
        tone(high, t + 0.065, 0.29, 0.073, 'harp', high, 0.2);
        if (comboStep === 3) tone(root + 24, t + 0.13, 0.30, 0.043, 'flute');
        break;
      }
      case 'craft': {
        if (t - lastCraft < 0.26) break;
        lastCraft = t;
        for (const [i, note] of [root - 5, root].entries()) {
          const at = t + i * 0.095;
          sweep(at, 1200, 560, 0.066, 0.09);
          tone(note, at, 0.10, 0.13, 'harp', note - 5);
        }
        tone(root + 12, t + 0.21, 0.48, 0.079, 'harp');
        tone(root + 19, t + 0.28, 0.36, 0.039, 'flute', root + 19, 0.28);
        break;
      }
      case 'pet': {
        if (t - lastPet < 0.48) break;
        lastPet = t;
        // Three small, pitched pulses make a contented trill audible on phone speakers.
        for (const [i, note] of [root - 5, root, root + 2].entries()) {
          tone(note, t + i * 0.065, 0.155, 0.082 - i * 0.008, 'harp', note - 2);
        }
        tone(root + 7, t + 0.18, 0.22, 0.05, 'flute', root + 4);
        break;
      }
      case 'slash': sweep(t, 900, 3800, 0.13, 0.17); break;
      case 'cut': sweep(t, 1900, 420, 0.16, 0.15); tone(74, t, 0.14, 0.07, 'harp', 66); break;
      case 'hit': tone(56, t, 0.27, 0.13, 'harp', 44); break;
      case 'home': chime([67, 71, 74, 79], 0.105, 0.63, 0.1); break;
    }
  }

  function score() {
    timer = 0;
    if (!audible() || (scene !== 'home' && scene !== 'flight')) return;
    const music = scene === 'home' ? themes.home : themes[routes[route]];
    if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + 0.04;
    while (nextBeat < ctx.currentTime + 0.22) {
      const phrase = Math.floor(step / music.notes.length);
      const position = step % music.notes.length;
      const melody = music.notes[position];
      if (melody !== null) {
        const answer = phrase % 2 === 1 && position > 7;
        const length = music.beat * (answer ? 1.85 : 1.4);
        tone(music.root + melody, nextBeat, length, answer ? 0.04 : 0.051, answer ? 'flute' : 'harp');
      }
      if (position % 4 === 0) {
        const bass = music.root - 12 + music.bass[position / 4];
        tone(bass, nextBeat, music.beat * 3.3, 0.047, 'flute');
        tone(bass + 7, nextBeat + music.beat * 0.55, music.beat * 1.9, 0.022);
      }
      nextBeat += music.beat;
      step++;
    }
    timer = window.setTimeout(score, 105);
  }

  function sync() {
    window.clearTimeout(timer);
    timer = 0;
    if (!ctx) return;
    master.gain.value = audible() ? 0.64 : 0;
    if (!audible()) {
      clearVoices();
      return;
    }
    nextBeat = ctx.currentTime + 0.08;
    score();
  }

  function unlock() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.25), ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        ctx.onstatechange = () => { if (ctx.state !== 'running' || !timer) sync(); };
      } catch { ctx = null; return; }
    }
    if (ctx.state !== 'running') {
      const resume = ctx.resume();
      if (resume && resume.then) resume.then(() => { if (!timer) sync(); }).catch(() => {});
    } else if (!timer) sync();
  }

  function setScene(next, stageIndex = 0) {
    const index = Math.max(0, Math.min(2, Number(stageIndex) | 0));
    if (scene === next && route === index) return;
    scene = next;
    route = index;
    step = 0;
    lastPickup = 0;
    lastCombo = -Infinity;
    // Let the landing fanfare ring into the results screen.
    if (next !== 'result') clearVoices();
    sync();
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    sync();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sync();
    else if (ctx && enabled) unlock();
  });
  window.HollowAudio = { unlock, setEnabled, setScene, play };
})();
