import { measure, type Model } from "./models";

export type Axis = "a" | "b";
type Study = [Axis, number, number, number, string, string];
// Moving dial, fixed value on the other dial, starting value, comparison, prompt, explanation.
export const studies: Record<string, Study> = {
  bridge: ["b", 8, 20, 40, "Can a deeper beam rescue the crossing?~¿Una viga más alta salva el cruce?", "Double the depth and the beam bends one eighth as much under the same load.~Al duplicar el peralte, la flexión baja a una octava parte con la misma carga."],
  lever: ["a", 3, 3, 9, "Where should you push to lift more easily?~¿Dónde debes empujar para levantar con menos esfuerzo?", "Three times the distance means one third the force. Your hand must travel farther.~Con el triple de distancia necesitas un tercio de la fuerza. Tu mano recorre más camino."],
  pulley: ["b", 100, 2, 5, "Can one person lift the same load with less force?~¿Puedes levantar la misma carga con menos fuerza?", "Five strands share the weight. You pull more rope to gain the same height.~Cinco tramos reparten el peso. Jalas más cuerda para subir a la misma altura."],
  gear: ["b", 20, 40, 10, "How can the output spin faster?~¿Cómo haces girar más rápido la salida?", "A wheel with a quarter of the teeth turns four times as fast for the same driver.~Con una cuarta parte de los dientes, la rueda gira cuatro veces más rápido con la misma entrada."],
  circuit: ["b", 6, 200, 400, "What slows the current?~¿Qué reduce la corriente?", "At the same voltage, twice the resistance halves the current.~Con el mismo voltaje, duplicar la resistencia reduce la corriente a la mitad."],
  grid: ["b", 8, 2, 6, "Can the same panels power a longer day?~¿Cuánta energía dan los mismos paneles con más sol?", "Three times the peak sun hours give three times the energy in this model.~El triple de horas solares pico da el triple de energía en este modelo."],
  tower: ["b", 40, 10, 20, "Which tower tips first?~¿Qué torre se vuelca primero?", "A wider base raises the tipping threshold in this simplified model.~Una base más ancha eleva el umbral de vuelco en este modelo sencillo."],
  orbit: ["b", 1, 1, 4, "How long is a year farther from the star?~¿Cuánto dura un año más lejos de la estrella?", "At four times the radius, a year lasts eight times as long around the same star.~Con el cuádruple del radio, un año dura ocho veces más alrededor de la misma estrella."],
  heart: ["b", 80, 40, 80, "Can the pump move more without beating faster?~¿Puede la bomba mover más sin latir más rápido?", "Each beat moves twice as much, so the flow per minute doubles.~Cada latido mueve el doble de líquido y el flujo por minuto se duplica."],
  farm: ["a", 3, 4, 10, "Can extra light fix a water shortage?~¿Más luz resuelve la falta de agua?", "The line goes flat. Water limits growth here. Try changing water instead.~La línea se aplana. Aquí el agua limita el crecimiento. Prueba cambiar el agua."],
  water: ["a", 10, 5, 15, "Which roof catches more rain?~¿Qué techo capta más lluvia?", "Triple the area and you collect triple the water at the same rainfall and efficiency.~Triplica el área y juntas el triple de agua con la misma lluvia y eficiencia."],
  forest: ["b", 16, 8, 16, "Will more rabbits always support more foxes?~¿Más conejos siempre permiten más zorros?", "Leaves can feed only eight rabbits here. Follow the food chain back to the plants.~Las hojas solo alimentan a ocho conejos aquí. Sigue la cadena hasta las plantas."],
  market: ["a", 10, 4, 8, "When does the stall stop losing money?~¿Cuándo deja de perder dinero el puesto?", "Each sale adds five pesos after materials. Six sales cover the fixed cost of thirty.~Cada venta aporta cinco pesos después de materiales. Seis cubren los treinta pesos de costo fijo."],
  evidence: ["b", 6, 0, 6, "What if a new clue disagrees?~¿Qué pasa si una pista contradice tu idea?", "Six clues on each side means half the clues support the claim. Their quality still matters.~Seis pistas por lado significa que la mitad apoya la idea. También importa su calidad."],
  robot: ["a", 3, 2, 5, "How far does each loop send the rover?~¿Cuánto avanza el vehículo en cada ciclo?", "Every extra loop adds exactly three steps here. Trace them in groups of three.~Cada ciclo adicional agrega tres pasos aquí. Cuéntalos de tres en tres."],
  classifier: ["a", 14, 2, 8, "Can a new example change a decision?~¿Un ejemplo nuevo cambia una decisión?", "The cutoff sits halfway between the examples. Moving one by six moves the cutoff by three.~El límite está a la mitad entre ejemplos. Mover uno seis unidades mueve el límite tres."],
  motor: ["a", 40, 4, 12, "Can a longer coil give a stronger twist?~¿Más vueltas dan un giro más fuerte?", "Each turn adds torque. Three times the turns gives three times the torque here.~Cada vuelta aporta torque. El triple de vueltas da el triple de torque aquí."],
  wind: ["a", 3, 4, 8, "How valuable is a stronger breeze?~¿Cuánto ayuda una brisa más fuerte?", "Wind speed appears three times in the product. Doubling it multiplies power by eight in this model.~La velocidad aparece tres veces en el producto. Duplicarla multiplica la potencia por ocho en este modelo."],
  savings: ["a", 10, 1, 5, "Why do the yearly gains grow?~¿Por qué crece la ganancia de cada año?", "In this example the next increase applies to both the starting amount and previous gains.~En este ejemplo el aumento se aplica tanto al monto inicial como a las ganancias anteriores."],
  chance: ["b", 4, 4, 12, "Can adding blue change the odds of gold?~¿Agregar fichas azules cambia la probabilidad de sacar una dorada?", "Gold stays at four while the total doubles. The gold share falls by half.~Siguen siendo cuatro doradas y el total se duplica. La proporción dorada baja a la mitad."],
  recipe: ["a", 150, 2, 6, "How much do we need for six friends?~¿Cuánto necesitamos para seis amigos?", "Tripling servings triples the total when each glass holds the same amount.~Triplicar las porciones triplica el total si cada vaso contiene lo mismo."],
  selection: ["a", 5, 1, 12, "Does a small advantage add up?~¿Se acumula una pequeña ventaja?", "Each generation builds on the last. This model assumes the advantage stays constant.~Cada generación parte de la anterior. Este modelo supone una ventaja constante."],
};

export function sweep(s: Model) {
  const [axis, fixed, from, to, question, explanation] = studies[s.id];
  const other: Axis = axis === "a" ? "b" : "a";
  const [, min, max, , step = 1] = s[axis];
  const points = Array.from({length: 1 + (max - min) / step}, (_, i) => {
    const x = min + step * i;
    const a = axis === "a" ? x : fixed;
    const b = axis === "b" ? x : fixed;
    return {x, a, b, y: measure(s, a, b)};
  });
  const start = points.findIndex(p => p.x === from);
  const end = points.findIndex(p => p.x === to);
  return {axis, other, fixed, points, start, end, question, explanation,
    direction: Math.sign(points[end].y - points[start].y)};
}
