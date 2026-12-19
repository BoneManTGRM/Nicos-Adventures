// Bounded whole-number arithmetic. Never evaluate input as code.
export function arithmetic(text: string, es: boolean) {
  const m = text
    .trim()
    .toLowerCase()
    .match(
      /^(?:¿?\s*(?:what is|how much is|cu[aá]nto es|cu[aá]nto da)\s+)?(\d{1,4})\s*([+\-−×x*/÷]|plus|minus|times|divided by|m[aá]s|menos|por|entre)\s*(\d{1,4})\s*[=?]?\s*$/,
    );
  if (!m) return;
  const a = Number(m[1]),
    b = Number(m[3]),
    op = /^(\+|plus|m[aá]s)$/.test(m[2])
      ? "+"
      : /^(-|−|minus|menos)$/.test(m[2])
        ? "−"
        : /^(×|x|\*|times|por)$/.test(m[2])
          ? "×"
          : "÷";
  const title = a + " " + op + " " + b;
  const divided = op === "÷",
    mul = op === "×",
    add = op === "+";
  if (divided && !b)
    return {
      title,
      body: es
        ? "No se puede dividir entre cero. Para repartir necesitas al menos un grupo."
        : "Division by zero is undefined. You need at least one group to share into.",
      question: "12 ÷ 3",
      answers: ["4", "3", "6"],
      clue: "3 × 4 = 12",
      why: "3 × 4 = 12",
    };
  const result = divided
    ? Math.floor(a / b)
    : mul
      ? a * b
      : add
        ? a + b
        : a - b;
  const rem = divided ? a % b : 0;
  const base = Math.floor(b / 10) * 10,
    ones = b - base;
  const expression = divided
    ? b + " × " + result + " + " + rem + " = " + a
    : mul
      ? a + " × " + base + " + " + a + " × " + ones + " = " + result
      : a + " " + op + " " + base + " " + op + " " + ones + " = " + result;
  const strategy = divided
    ? es
      ? "Forma grupos iguales y cuenta lo que sobra."
      : "Make equal groups and count the leftovers."
    : mul
      ? es
        ? "Separa decenas y unidades. Multiplica cada parte y suma."
        : "Split tens and ones. Multiply each part and add."
      : es
        ? "Separa el segundo número en decenas y unidades."
        : "Break the second number into tens and ones.";
  const value =
    result + (rem ? (es ? " con residuo " : " remainder ") + rem : "");
  const change = mul ? b : 1;
  const question = (divided ? (result + 1) * b : a + 1) + " " + op + " " + b;
  const correct = divided ? result + 1 : result + change;
  return {
    title,
    body:
      title +
      (rem ? " → " : " = ") +
      value +
      ". " +
      strategy +
      " " +
      expression,
    clue: strategy,
    question,
    answers: [String(correct), String(correct + 1), String(correct + 2)],
    why: question + " = " + correct,
  };
}
