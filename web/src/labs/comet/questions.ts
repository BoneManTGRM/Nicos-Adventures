type Text = { en: string; es: string };

export type Model =
  | { kind:"line"; values:number[]; hole:number; back:boolean }
  | { kind:"dots"; groups:number; size:number; take:number }
  | { kind:"part"; whole:number; marked:number; remove:boolean };

export type Question = {
  model?: Model;
  prompt: Text;
  hint: Text;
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
  words("Two digits", "Dos cifras"),
  words("Times tables", "Tablas de multiplicar"),
  words("Division", "Divisiones"),
  words("Number patterns", "Series numéricas"),
  words("Hundreds", "Centenas"),
  words("Space stories", "Historias espaciales"),
  words("Fractions", "Fracciones"),
  words("Elapsed time", "Tiempo transcurrido"),
  words("Pesos", "Pesos"),
  words("Missing factors", "Factores que faltan"),
  words("Two steps", "Dos pasos"),
  words("Final challenge", "Reto final"),
];

export function makeQuestion(level: number, index: number, random = Math.random): Question {
  const pick = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  let model:Model | undefined;
  function ask(prompt: Text, answer: number, hint: Text, explanation: Text, step = 1, max = Infinity): Question {
    // Keep distractors on the counting pattern and within the story's limits.
    const minLeft = Math.max(0, 3 - Math.floor((max - answer) / step));
    const first = answer - step * pick(minLeft, Math.min(3, Math.floor(answer / step)));
    const choices = [first, first + step, first + 2 * step, first + 3 * step];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = pick(0, i);
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return { prompt, hint, explanation, answer, choices, model };
  }

  // Each three-crystal review includes one problem from each skill family.
  const review = level === 12 ? [[1, 6], [7, 9], [10, 11]]
    : level === 24 ? [[13, 17], [18, 21], [22, 23]] : null;
  const range = review?.[index % 3];
  const skill = range ? pick(range[0], range[1]) : level;
  if (skill <= 2 && index % 2 === 0) {
    const n = pick(1, 49);
    const first = Math.max(0, n-2);
    model = { kind:"line", values:[first,first+1,first+2,first+3], hole:n-first+(skill===1?1:-1), back:skill===2 };
    return skill === 1
      ? ask(words(`What comes after ${n}?`, `¿Qué número va después del ${n}?`), n + 1,
          words("Move one space to the right on a number line.", "Avanza un lugar a la derecha en la recta numérica."),
          words(`Add 1. ${n} + 1 = ${n + 1}`, `Suma 1. ${n} + 1 = ${n + 1}`))
      : ask(words(`What comes before ${n}?`, `¿Qué número va antes del ${n}?`), n - 1,
          words("Move one space to the left on a number line.", "Retrocede un lugar a la izquierda en la recta numérica."),
          words(`Take away 1. ${n} − 1 = ${n - 1}`, `Resta 1. ${n} − 1 = ${n - 1}`));
  }
  if (skill === 16 && index % 3 === 2) {
    const n = pick(2, 9);
    return ask(words(`${n}, ${2*n}, ${4*n}, ?`), 8*n,
      words("Double the last number. Add it to itself.", "Duplica el último número. Súmalo a sí mismo."),
      words(`${4*n} + ${4*n} = ${8*n}`), n);
  }
  if (skill <= 6 || skill === 16) {
    const step = skill === 16 ? [3, 4, 6, 7, 8, 9][pick(0, 5)] : [1, 1, 1, 2, 5, 10][skill - 1];
    const start = step * pick(0, Math.floor((skill <= 3 ? 50 : 100) / step) - 3);
    const series = [start, start + step, start + 2 * step, start + 3 * step];
    const back = skill === 2 || ((skill === 3 || skill === 16) && index % 2 === 1);
    if (back) series.reverse();
    const hole = skill === 3 || (skill >= 4 && index % 2 === 1) ? pick(1, 2) : 3;
    const prompt = series.map((n, i) => i === hole ? "?" : n).join(", ");
    model = { kind:"line", values:series, hole, back:false };
    const full = series.join(", ");
    return ask(words(prompt), series[hole], back
      ? words(`Count back by ${step} each time.`, `Resta ${step} en cada salto.`)
      : words(`Count on by ${step} each time.`, `Suma ${step} en cada salto.`),
      words(full), step);
  }
  if (skill <= 9) {
    const total = pick(5, 20);
    const a = pick(1, total - 1);
    const b = total - a;
    model = { kind:"part", whole:total, marked:skill===8?b:a, remove:skill===8 };
    if (skill === 7) {
      const sum = `${a} + ${b} = ${total}`;
      const example = a < 10 && total > 10
        ? `${a} + ${10 - a} = 10. 10 + ${total - 10} = ${total}`
        : sum;
      return ask(words(`${a} + ${b} = ?`), total,
        words("Start at the bigger number and count on.", "Empieza en el número mayor y cuenta hacia adelante."),
        words(example));
    }
    if (skill === 8) {
      const check = `${b} + ${a} = ${total}`;
      return ask(words(`${total} − ${a} = ?`), b,
        words(`Start at ${total} and count back ${a}.`, `Empieza en ${total} y retrocede ${a}.`),
        words(`Check by adding. ${check}`, `Comprueba con una suma. ${check}`), 1, total);
    }
    const diff = `${total} − ${a} = ${b}`;
    return ask(words(`${a} + ? = ${total}`), b,
      words("Subtract the known part from the total.", "Resta al total la parte que ya conoces."),
      words(`Find the missing part. ${diff}`, `Halla la parte que falta. ${diff}`), 1, total);
  }
  if (skill === 10) {
    const tens = pick(2, 9);
    const ones = pick(2, 9);
    const value = tens * 10 + ones;
    return ask(words(`${tens} tens and ${ones} ones`, `${tens} decenas y ${ones} unidades`), value,
      words("Each ten is worth 10. Add the ones last.", "Cada decena vale 10. Al final suma las unidades."),
      words(`${tens} tens = ${10 * tens}. ${10 * tens} + ${ones} = ${value}`,
        `${tens} decenas = ${10 * tens}. ${10 * tens} + ${ones} = ${value}`), index % 2 ? 10 : 1, 99);
  }
  if (skill === 11) {
    const groups = pick(2, 5);
    const size = pick(2, 5);
    const total = groups * size;
    model = { kind:"dots", groups, size, take:groups };
    const sum = Array(groups).fill(size).join(" + ");
    return ask(index % 2 ? words(`${groups} × ${size} = ?`)
      : words(`${groups} groups of ${size}`, `${groups} grupos de ${size}`),
      total, words(`Add ${size} once for each group.`, `Suma ${size} una vez por grupo.`),
      words(`${sum} = ${total}`), size);
  }
  if (skill === 13) {
    const a = pick(18, 49), b = pick(11, 46);
    const tens = b - b % 10, ones = b % 10, sum = a + b;
    return index % 2
      ? ask(words(`${sum} − ${b} = ?`), a,
          words("Take away the tens first, then the ones.", "Resta primero las decenas y luego las unidades."),
          words(`${sum} − ${tens} = ${sum - tens}. ${sum - tens} − ${ones} = ${a}`))
      : ask(words(`${a} + ${b} = ?`), sum,
          words("Add the tens first, then the ones.", "Suma primero las decenas y luego las unidades."),
          words(`${a} + ${tens} = ${a + tens}. ${a + tens} + ${ones} = ${sum}`));
  }
  if (skill === 14) {
    const a = pick(6, 10), b = pick(2, 10);
    const part = (a - 5) * b;
    return ask(words(`${a} × ${b} = ?`), a * b,
      words(`Split ${a} into 5 and ${a-5}. Multiply both by ${b}.`,
        `Separa ${a} en 5 y ${a-5}. Multiplica ambos por ${b}.`),
      words(`5 × ${b} = ${5*b}. ${a-5} × ${b} = ${part}. ${5*b} + ${part} = ${a*b}`), b);
  }
  if (skill === 15 || skill === 22) {
    const divisor = pick(2, 10), answer = pick(2, 10), total = divisor * answer;
    return skill === 15
      ? ask(words(`${total} ÷ ${divisor} = ?`), answer,
          words(`${divisor} times what makes ${total}?`, `¿Por cuánto multiplicas ${divisor} para llegar a ${total}?`),
          words(`${divisor} × ${answer} = ${total}`))
      : ask(words(index % 2 ? `? × ${divisor} = ${total}` : `${divisor} × ? = ${total}`), answer,
          words("Divide the product by the factor you know.", "Divide el producto entre el factor que conoces."),
          words(`${total} ÷ ${divisor} = ${answer}`));
  }
  if (skill === 17) {
    const hundreds = pick(2, 9), tens = pick(1, 9), ones = pick(0, 9);
    const value = hundreds * 100 + tens * 10 + ones;
    const expanded = words(`${hundreds * 100} + ${tens * 10} + ${ones} = ${value}`);
    return index % 2
      ? ask(words(`How many full hundreds in ${value}?`, `¿Cuántas centenas completas hay en ${value}?`), hundreds,
          words("Look two places left of the ones.", "Mira dos lugares a la izquierda de las unidades."),
          words(`${value} = ${hundreds} × 100 + ${tens * 10 + ones}`), 1, 9)
      : ask(words(`${hundreds * 100} + ${tens * 10} + ${ones} = ?`), value,
          words("Write the hundreds, tens and ones in order.", "Escribe en orden las centenas, decenas y unidades."),
          expanded, index % 3 === 0 ? 100 : 10, 999);
  }
  if (skill === 18) {
    const a = pick(12, 39), b = pick(2, 11);
    if (index % 3 === 0) return ask(
      words(`You have ${a} stars and win ${b}. How many now?`, `Tienes ${a} estrellas y ganas ${b}. ¿Cuántas tienes?`), a+b,
      words("Join both groups of stars.", "Junta los dos grupos de estrellas."), words(`${a} + ${b} = ${a+b}`));
    if (index % 3 === 1) return ask(
      words(`${a} ships land. ${b} leave. How many stay?`, `Aterrizan ${a} naves. Salen ${b}. ¿Cuántas quedan?`), a-b,
      words("Subtract the ships that left.", "Resta las naves que se fueron."), words(`${a} − ${b} = ${a-b}`), 1, a);
    const rows = pick(3, 6), seats = pick(3, 8);
    return ask(words(`${rows} rows of ${seats} seats. How many seats?`, `${rows} filas de ${seats} asientos. ¿Cuántos asientos hay?`),
      rows*seats, words("Multiply rows by seats per row.", "Multiplica las filas por los asientos de cada fila."),
      words(`${rows} × ${seats} = ${rows*seats}`), seats);
  }
  if (skill === 19) {
    const parts = [2, 3, 4][index % 3], count = index % 3 === 2 ? 3 : 1;
    const unit = pick(2, 10), total = unit * parts;
    model = { kind:"dots", groups:parts, size:unit, take:count };
    return ask(words(`What is ${count}/${parts} of ${total}?`, `¿Cuánto es ${count}/${parts} de ${total}?`), count*unit,
      words(`Make ${parts} equal groups. Take ${count}.`, `Forma ${parts} grupos iguales. Toma ${count}.`),
      words(`${total} ÷ ${parts} = ${unit}` + (count > 1 ? `. ${unit} × ${count} = ${unit*count}` : "")), 1, total);
  }
  if (skill === 20) {
    const hour = pick(1, 10), minute = 5 * pick(1, 11);
    const elapsed = 5 * pick(2, 11);
    const end = (minute + elapsed) % 60;
    const cross = minute + elapsed >= 60;
    const pad = (n:number) => String(n).padStart(2,"0");
    const interval = `${hour}:${pad(minute)} → ${hour + Number(cross)}:${pad(end)}`;
    return ask(words(`${interval}. How many minutes?`, `${interval}. ¿Cuántos minutos pasaron?`), elapsed,
      cross ? words("Count to the next hour, then add the extra minutes.", "Cuenta hasta la siguiente hora y suma los minutos que faltan.")
        : words("Subtract the starting minutes from the ending minutes.", "Resta los minutos del inicio a los del final."),
      words(cross ? `60 − ${minute} = ${60-minute}. ${60-minute} + ${end} = ${elapsed} min`
        : `${end} − ${minute} = ${elapsed} min`), 5, 55);
  }
  if (skill === 21) {
    if (index % 2) {
      const coins = pick(2, 6), value = [2, 5, 10][pick(0, 2)];
      return ask(words(`${coins} coins of $${value}. How many pesos?`, `${coins} monedas de $${value}. ¿Cuántos pesos hay?`), coins*value,
        words("Add the same value for every coin.", "Suma el mismo valor por cada moneda."),
        words(`${coins} × ${value} = ${coins*value} pesos`), value);
    }
    const paid = [20, 50, 100][pick(0, 2)], cost = pick(5, paid - 2);
    return ask(words(`Price $${cost}. Pay $${paid}. Change in pesos?`, `Cuesta $${cost}. Pagas $${paid}. ¿Cuántos pesos sobran?`), paid-cost,
      words("Count up from the price to the amount paid.", "Cuenta desde el precio hasta lo que pagaste."),
      words(`${paid} − ${cost} = ${paid-cost} pesos`), 1, paid);
  }
  const a = pick(2, 8), b = pick(3, 9), c = pick(2, 5);
  return index % 2
    ? ask(words(`(${a} + ${b}) × ${c} = ?`), (a+b)*c,
        words("Add inside the parentheses first.", "Primero suma lo que está entre paréntesis."),
        words(`${a} + ${b} = ${a+b}. ${a+b} × ${c} = ${(a+b)*c}`), c)
    : ask(words(`(${a} × ${b}) − ${c} = ?`), a*b-c,
        words("Multiply first, then subtract.", "Primero multiplica y luego resta."),
        words(`${a} × ${b} = ${a*b}. ${a*b} − ${c} = ${a*b-c}`));
}
