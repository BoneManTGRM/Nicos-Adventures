// All offsets are on the game's audio clock. Short hits leave room for the next
// swing, while charged attacks have a second beat after the initial impact.
function skybreak(tone, crunch) {
  crunch(0.23, 5200, 0.085);
  tone(185, 1850, 0.24, 0.042, 'triangle');
  tone(277, 2770, 0.24, 0.019, 'sine');
  // Three arcs with a low thunder tail.
  tone(1480, 95, 0.14, 0.033, 'sawtooth', 0.065);
  tone(110, 34, 0.68, 0.092, 'sine', 0.075);
  tone(1175, 73, 0.15, 0.034, 'triangle', 0.153);
  tone(880, 55, 0.25, 0.029, 'triangle', 0.31);
  tone(82, 36, 0.42, 0.056, 'sine', 0.32);
}

// A slightly inharmonic upper partial gives the wrestling bell its metal edge.
function ringBell(tone, delay, level) {
  tone(587, 584, 0.65, level, 'sine', delay);
  tone(1287, 1281, 0.33, level * 0.54, 'sine', delay);
}
function quake(tone, crunch) {
  crunch(0.42, 1800, 0.135);
  tone(146, 33, 0.56, 0.098, 'sine');
  tone(294, 220, 0.18, 0.035, 'triangle');
  ringBell(tone, 0.045, 0.042);
  // A short brass fanfare over two aftershocks.
  tone(110, 41, 0.29, 0.071, 'sine', 0.167);
  tone(220, 222, 0.25, 0.022, 'sawtooth', 0.167);
  tone(97, 34, 0.4, 0.076, 'sine', 0.334);
  tone(294, 296, 0.44, 0.025, 'sawtooth', 0.334);
}

// A celesta-like attack, an octave above the body of the note.
function chime(tone, pitch, delay, level) {
  tone(pitch, pitch * 1.003, 0.42, level, 'sine', delay);
  tone(pitch * 2, pitch * 2, 0.13, level * 0.47, 'triangle', delay);
}
function starfall(tone, crunch) {
  crunch(0.21, 4200, 0.074);
  tone(235, 58, 0.42, 0.072, 'triangle');
  chime(tone, 1175, 0, 0.028);
  chime(tone, 880, 0.075, 0.031);
  chime(tone, 740, 0.15, 0.034);
  chime(tone, 587, 0.225, 0.04);
  tone(294, 295, 0.53, 0.043, 'triangle', 0.225);
}

// Open fifths and a slightly flat attack give Axel's horn its brassy lift.
function horn(tone, pitch, at, duration, level) {
  tone(pitch * 0.97, pitch, duration, level, 'sawtooth', at);
  tone(pitch * 1.49, pitch * 1.5, duration, level * 0.8, 'triangle', at + 0.009);
}
function runebreak(tone, crunch) {
  crunch(0.36, 3400, 0.13);
  tone(182, 36, 0.55, 0.1, 'sine');
  horn(tone, 147, 0, 0.49, 0.044);
  horn(tone, 220, 0.145, 0.42, 0.036);
  horn(tone, 294, 0.29, 0.88, 0.04);
  // The shield rings out after the blast.
  tone(110, 49, 0.5, 0.073, 'sine', 0.29);
  chime(tone, 587, 0.32, 0.028);
  chime(tone, 880, 0.49, 0.021);
  chime(tone, 1175, 0.66, 0.015);
}

// Two rough, beating voices with an octave of bass underneath.
function growl(tone, pitch, at, duration, level) {
  tone(pitch, pitch * 0.42, duration, level, 'sawtooth', at);
  tone(pitch * 1.09, pitch * 0.43, duration, level * 0.72, 'sawtooth', at + 0.008);
  tone(pitch / 2, pitch * 0.23, duration, level * 1.65, 'sine', at);
}
function vortex(tone, crunch) {
  crunch(0.54, 2100, 0.14);
  growl(tone, 176, 0, 0.58, 0.052);
  growl(tone, 204, 0.2, 0.73, 0.038);
  // Each pass of the vortex whips past at a higher pitch.
  [0, 0.2, 0.4, 0.6].forEach((at, n) => {
    const pitch = 360 + n * 180;
    tone(pitch, pitch * 0.24, 0.37, 0.027, 'triangle', at);
    tone(140, pitch, 0.24, 0.019, 'sine', at);
  });
  growl(tone, 142, 0.72, 0.42, 0.048);
}

// A clipped intake, a falling yap and a brief high overtone for Churro.
function yip(tone, pitch, at, level) {
  tone(pitch * 0.48, pitch * 1.15, 0.074, level, 'triangle', at);
  tone(pitch, pitch * 0.32, 0.145, level * 0.78, 'sawtooth', at + 0.027);
  tone(pitch * 1.97, pitch * 0.68, 0.103, level * 0.39, 'sine', at + 0.03);
}
function churroRush(tone, crunch) {
  crunch(0.26, 2800, 0.085);
  tone(200, 46, 0.37, 0.09, 'sine');
  tone(740, 1360, 0.16, 0.031, 'triangle');
  yip(tone, 720, 0.016, 0.039);
}

function challengerSound(id, event, tone, crunch) {
  const goat = id === 'axel', croc = id === 'crocwing';
  switch (event.kind) {
    case 'ultimate':
      if (goat) runebreak(tone, crunch);
      else if (croc) vortex(tone, crunch);
      else churroRush(tone, crunch);
      break;
    case 'churroHit':
      // Follow the actual pounces so the flurry stops on a knockout or pause.
      yip(tone, (event.face < 0 ? 870 : 712) + Math.min(205, (event.y ?? 0) * 1.5), 0, 0.039);
      tone(151, 48, 0.17, 0.06, 'triangle');
      break;
    case 'runeBlock':
      crunch(0.15, 4800, 0.079);
      tone(294, 116, 0.29, 0.05, 'triangle');
      chime(tone, 1175, 0.01, 0.032);
      chime(tone, 587, 0.1, 0.026);
      break;
    case 'swing':
      if (!event.hit) {
        tone(goat ? 670 : croc ? 188 : 430, 85, 0.14, 0.023, 'triangle');
      } else if (goat) {
        crunch(0.094, 3900, 0.078);
        tone(186, 44, 0.24, 0.068, 'sine');
        tone(event.hand ? 880 : 660, 578, 0.18, 0.028, 'triangle', 0.013);
        tone(1810, 1710, 0.105, 0.012, 'sine');
      } else if (croc) {
        crunch(0.091, 1550, 0.067);
        growl(tone, event.hand ? 182 : 146, 0, 0.19, 0.03);
      } else {
        tone(245, 71, 0.16, 0.053, 'triangle');
        tone(event.hand ? 530 : 390, 877, 0.111, 0.024, 'sine', 0.033);
      }
      break;
    case 'leap':
    case 'flap': {
      const pitch = event.kind === 'leap' ? 147 : 220;
      if (goat) tone(pitch, pitch * 2, 0.23, 0.033, 'triangle');
      else if (croc) {
        crunch(0.24, 1780, 0.066);
        tone(pitch, 76, 0.24, 0.044, 'triangle');
      } else tone(pitch * 2, pitch * 5, 0.22, 0.032, 'sine');
      break;
    }
    case 'dive':
      if (goat) tone(660, 73, 0.31, 0.035, 'sawtooth');
      else if (croc) growl(tone, 260, 0, 0.31, 0.027);
      else tone(1320, 180, 0.29, 0.032, 'triangle');
      break;
    case 'stomp':
      crunch(0.28, goat ? 3510 : croc ? 1410 : 2460, 0.11);
      tone(142, 33, 0.43, 0.097, 'sine');
      if (goat) horn(tone, 147, 0.045, 0.41, 0.033);
      else if (croc) growl(tone, 164, 0.053, 0.34, 0.033);
      else yip(tone, 727, 0.092, 0.03);
      break;
    case 'roar':
      if (goat) {
        horn(tone, 147, 0, 0.49, 0.044);
        horn(tone, 220, 0.13, 0.59, 0.041);
      } else if (croc) {
        growl(tone, 149, 0, 0.38, 0.038);
        growl(tone, 217, 0.11, 0.62, 0.05);
      } else {
        tone(359, 918, 0.2, 0.046, 'triangle');
        yip(tone, 822, 0.14, 0.039);
        yip(tone, 685, 0.31, 0.039);
      }
      break;
    default:
      return false;
  }
  return true;
}

// A rising run of plucked notes gives way to the dragon drawing breath.
function summonDragon(tone, crunch) {
  crunch(0.18, 3500, 0.073);
  tone(164, 43, 0.46, 0.089, 'sine');
  [294, 311, 440, 587].forEach((pitch, i) => {
    tone(pitch * 1.04, pitch, 0.41, 0.04, 'triangle', i * 0.09);
    tone(pitch * 2.01, pitch * 2, 0.105, 0.019, 'sine', i * 0.09);
  });
  tone(93, 382, 0.46, 0.039, 'sawtooth', 0.31);
  tone(131, 493, 0.29, 0.032, 'triangle', 0.46);
}

// The five fire pulses follow the simulation clock so pausing stops the blast.
function firePulse(tone, crunch, index) {
  const pitch = [215, 171, 148, 136, 112][index] ?? 112;
  const cutoff = [5300, 3200, 4100, 2630, 1870][index] ?? 1870;
  crunch(0.49, cutoff, index === 0 ? 0.17 : 0.115);
  growl(tone, pitch, 0, 0.49, index === 0 ? 0.054 : 0.041);
  tone(pitch * 1.51, 65, 0.32, 0.024, 'sawtooth', 0.082);
  if (index === 0 || index === 4) tone(119, 32, 0.42, 0.076, 'sine', 0.017);
}

function ninjaSound(event, tone, crunch) {
  switch (event.kind) {
    case 'ultimate':
      summonDragon(tone, crunch);
      break;
    case 'dragonHit':
      firePulse(tone, crunch, event.index);
      break;
    case 'swing': {
      // A short snap on the jab, a longer sweep and deeper impact on the kick.
      const jab = event.hand === 1;
      tone(jab ? 590 : 850, 112, jab ? 0.087 : 0.16, 0.028, 'triangle');
      if (event.hit) {
        crunch(jab ? 0.068 : 0.119, jab ? 4600 : 2700, 0.089);
        tone(jab ? 225 : 165, 47, jab ? 0.14 : 0.25, 0.074, 'sine');
        tone(jab ? 411 : 280, 107, 0.098, 0.022, 'square', 0.01);
      }
      break;
    }
    case 'roar':
      crunch(0.22, 2700, 0.071);
      for (const at of [0, 0.21]) {
        tone(at ? 980 : 735, 88, 0.24, 0.036, 'triangle', at);
        tone(185, 48, 0.21, 0.058, 'sine', at + 0.037);
        tone(255, 437, 0.12, 0.018, 'sawtooth', at + 0.088);
      }
      break;
    case 'leap':
    case 'flap':
      crunch(0.13, 4300, 0.045);
      tone(220, event.kind === 'flap' ? 880 : 587, 0.17, 0.03, 'triangle');
      if (event.kind === 'flap') tone(587, 194, 0.24, 0.026, 'triangle', 0.135);
      break;
    case 'dive':
      tone(1175, 155, 0.29, 0.038, 'triangle');
      tone(670, 90, 0.21, 0.021, 'sawtooth', 0.049);
      break;
    case 'stomp':
      crunch(0.23, 3750, 0.12);
      tone(191, 34, 0.43, 0.096, 'sine');
      tone(382, 71, 0.12, 0.049, 'triangle');
      tone(98, 39, 0.27, 0.064, 'sine', 0.058);
      break;
    default:
      return false;
  }
  return true;
}

export function championSound(id, event, tone, crunch) {
  if (id === 'nico') return ninjaSound(event, tone, crunch);
  if (id === 'axel' || id === 'crocwing' || id === 'pip') return challengerSound(id, event, tone, crunch);
  const wing = id === 'skullwing', nacho = id === 'nacho';
  if (!wing && !nacho && id !== 'gingerbread') return false;
  switch (event.kind) {
    case 'ultimate':
      if (wing) skybreak(tone, crunch);
      else if (nacho) quake(tone, crunch);
      else starfall(tone, crunch);
      break;
    case 'swing':
      if (!event.hit) {
        tone(wing ? 510 : nacho ? 193 : 370, 92, 0.13, 0.024, 'triangle');
      } else if (wing) {
        tone(178, 49, 0.15, 0.048, 'triangle');
        tone(event.hand ? 990 : 740, 119, 0.076, 0.018, 'sawtooth');
      } else if (nacho) {
        crunch(0.085, 1680, 0.069);
        tone(event.hand ? 154 : 128, 41, 0.19, 0.068, 'sine');
        tone(319, 109, 0.069, 0.023, 'triangle');
      } else {
        crunch(0.069, 3700, 0.047);
        tone(218, 88, 0.135, 0.041, 'triangle');
        tone(event.hand ? 587 : 740, 880, 0.108, 0.022, 'sine', 0.021);
      }
      break;
    case 'dive':
      if (wing) tone(988, 90, 0.24, 0.036, 'triangle');
      else if (nacho) tone(102, 277, 0.29, 0.041, 'triangle');
      else tone(1175, 294, 0.27, 0.033, 'sine');
      break;
    case 'stomp':
      crunch(0.26, nacho ? 1380 : 3200, 0.115);
      tone(nacho ? 124 : 156, 34, 0.42, 0.095, 'sine');
      if (wing) tone(1046, 87, 0.18, 0.029, 'sawtooth', 0.021);
      else if (nacho) {
        tone(105, 43, 0.27, 0.066, 'triangle', 0.079);
        ringBell(tone, 0.11, 0.025);
      } else chime(tone, event.belly ? 587 : 880, 0.06, 0.037);
      break;
    case 'roar':
      if (nacho) return false;
      tone(182, 38, 0.58, 0.061, 'triangle');
      if (wing) {
        tone(329, 83, 0.35, 0.038, 'sawtooth');
        tone(493, 124, 0.32, 0.023, 'sawtooth', 0.065);
      } else {
        chime(tone, 587, 0.016, 0.035);
        chime(tone, 880, 0.11, 0.031);
        chime(tone, 1175, 0.205, 0.027);
      }
      break;
    case 'flap':
      if (nacho) return false;
      if (wing) {
        crunch(0.18, 2900, 0.057);
        tone(181, 511, 0.18, 0.029, 'triangle');
      } else chime(tone, 740, 0, 0.028);
      break;
    case 'toss':
      if (!nacho) return false;
      tone(295, 103, 0.18, 0.043, 'triangle');
      tone(134, 260, 0.15, 0.036, 'sine', 0.024);
      break;
    default:
      return false;
  }
  return true;
}
