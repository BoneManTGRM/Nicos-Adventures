type Text = { en: string; es: string };

export type Question = {
  prompt: Text;
  explanation: Text;
  choices: number[];
  answer: number;
};

const words = (en: string, es = en): Text => ({ en, es });

export const topics = [
  words("Count on", "Cuenta hacia adelante"),
  words("Count back", "Cuenta hacia atrás"),
  words("Missing numbers", "Números que faltan"),
  words("Twos", "De dos en dos"),
  words("Fives", "De cinco en cinco"),
  words("Tens", "De diez en diez"),
  words("Addition", "Sumas"),
  words("Subtraction", "Restas"),
  words("Missing addends", "Completa la suma"),
  words("Tens and ones", "Decenas y unidades"),
  words("Equal groups", "Grupos iguales"),
  words("Mixed practice", "Repaso"),
];

export function makeQuestion(level: number, index: number, random = Math.random): Question {
  const pick = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  function ask(prompt: Text, answer: number, explanation: Text, step = 1): Question {
    // Keep distractors on the same counting pattern. The answer can be at either end.
    const first = answer - step * pick(0, Math.min(3, Math.floor(answer / step)));
    const choices = [first, first + step, first + 2 * step, first + 3 * step];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = pick(0, i);
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return { prompt, explanation, answer, choices };
  }

  // Rotate through skill families in the final level, even for a short round.
  const skill = level === 12 ? [pick(1, 6), pick(7, 9), pick(10, 11)][index % 3] : level;
  if (skill <= 2 && index % 2 === 0) {
    const n = pick(1, 49);
    return skill === 1
      ? ask(words(`What comes after ${n}?`, `¿Qué número va después del ${n}?`), n + 1,
          words(`Add 1. ${n} + 1 = ${n + 1}`, `Suma 1. ${n} + 1 = ${n + 1}`))
      : ask(words(`What comes before ${n}?`, `¿Qué número va antes del ${n}?`), n - 1,
          words(`Take away 1. ${n} − 1 = ${n - 1}`, `Resta 1. ${n} − 1 = ${n - 1}`));
  }
  if (skill <= 6) {
    const step = [1, 1, 1, 2, 5, 10][skill - 1];
    const start = step * pick(0, Math.floor((skill <= 3 ? 50 : 100) / step) - 3);
    const series = [start, start + step, start + 2 * step, start + 3 * step];
    const back = skill === 2 || (skill === 3 && index % 2 === 1);
    if (back) series.reverse();
    const hole = skill === 3 || (skill >= 4 && index % 2 === 1) ? pick(1, 2) : 3;
    const prompt = series.map((n, i) => i === hole ? "?" : n).join(", ");
    const full = series.join(", ");
    return ask(words(prompt), series[hole], back
      ? words(`Subtract 1 each time. ${full}`, `Resta 1 cada vez. ${full}`)
      : words(`Add ${step} each time. ${full}`, `Suma ${step} cada vez. ${full}`), step);
  }
  if (skill <= 9) {
    const total = pick(5, 20);
    const a = pick(1, total - 1);
    const b = total - a;
    if (skill === 7) {
      const sum = `${a} + ${b} = ${total}`;
      const example = a < 10 && total > 10
        ? `${a} + ${10 - a} = 10. 10 + ${total - 10} = ${total}`
        : sum;
      return ask(words(`${a} + ${b} = ?`), total, words(example));
    }
    if (skill === 8) {
      const check = `${b} + ${a} = ${total}`;
      return ask(words(`${total} − ${a} = ?`), b,
        words(`Check by adding. ${check}`, `Comprueba con una suma. ${check}`));
    }
    const diff = `${total} − ${a} = ${b}`;
    return ask(words(`${a} + ? = ${total}`), b,
      words(`Subtract to find the missing part. ${diff}`, `Resta para hallar lo que falta. ${diff}`));
  }
  if (skill === 10) {
    const tens = pick(2, 9);
    const ones = pick(2, 9);
    const value = tens * 10 + ones;
    return ask(words(`${tens} tens and ${ones} ones`, `${tens} decenas y ${ones} unidades`), value,
      words(`${tens} tens = ${10 * tens}. ${10 * tens} + ${ones} = ${value}`,
        `${tens} decenas = ${10 * tens}. ${10 * tens} + ${ones} = ${value}`), index % 2 ? 10 : 1);
  }
  const groups = pick(2, 5);
  const size = pick(2, 5);
  const total = groups * size;
  const sum = Array(groups).fill(size).join(" + ");
  return ask(index % 2 ? words(`${groups} × ${size} = ?`)
    : words(`${groups} groups of ${size}`, `${groups} grupos de ${size}`),
    total, words(`${sum} = ${total}`), size);
}
