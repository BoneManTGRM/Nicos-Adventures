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

export function championSound(id, event, tone, crunch) {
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
