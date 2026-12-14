export const dayMinutes = 1440;
export const wrap = (value: number, cycle: number) => ((value % cycle) + cycle) % cycle;

export function digital(time: number, use24: boolean) {
  const minutes = wrap(time, dayMinutes);
  const hours = Math.floor(minutes / 60);
  const h = use24 ? String(hours).padStart(2, "0") : hours % 12 || 12;
  return h + ":" + String(minutes % 60).padStart(2, "0") + (use24 ? "" : hours < 12 ? " AM" : " PM");
}

// An end earlier than the start is on the next day. Equal times mean zero elapsed.
export function elapsed(start: number, end: number) {
  return wrap(end - start, dayMinutes);
}

// Follow the nearest arc as the pointer crosses 12. Clockwise movement from
// 11:59 to 12:00 changes the half-day too, unlike editing the two fields separately.
export function moveHand(previous: number, hand: "hour" | "minute", slot: number) {
  const [step, cycle] = hand === "hour" ? [60, 12] : [1, 60];
  const current = Math.floor(previous / step) % cycle;
  const forward = wrap(slot - current, cycle);
  const diff = forward > cycle / 2 ? forward - cycle : forward;
  return wrap(previous + diff * step, dayMinutes);
}

export function timeWords(time: number, es: boolean) {
  const hour = Math.floor(time / 60), m = time % 60;
  const n = hour % 12 || 12;
  const eng = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
  const spa = ["doce", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once"];
  const thisHour = eng[hour % 12], nextHour = eng[(hour + 1) % 12];
  if (time === 0) return es ? "Medianoche" : "Midnight";
  if (time === 720) return es ? "Mediodía" : "Noon";
  if (es) {
    const prefix = n === 1 ? "Es la una" : "Son las " + spa[n % 12];
    if (!m) return prefix + " en punto";
    if (m === 15) return prefix + " y cuarto";
    if (m === 30) return prefix + " y media";
    if (m === 45) return "Un cuarto para " + (n === 12 ? "la una" : "las " + spa[(n + 1) % 12]);
    return prefix + " con " + m + (m === 1 ? " minuto" : " minutos");
  }
  if (!m) return thisHour[0].toUpperCase() + thisHour.slice(1) + " o’clock";
  if (m === 15) return "Quarter past " + thisHour;
  if (m === 30) return "Half past " + thisHour;
  if (m === 45) return "Quarter to " + nextHour;
  const count = m > 30 ? 60 - m : m;
  return count + (count === 1 ? " minute" : " minutes") + (m > 30 ? " to " + nextHour : " past " + thisHour);
}
