import type { LabId } from "../workshops";
import type { Skill } from "./progress";
export type Dial = [string, number, number, number, number?];
export type Model = Skill & {
  lab: LabId;
  title: string;
  group: number;
  a: Dial;
  b: Dial;
  unit: string;
  calc: (a: number, b: number) => number;
  pass: (a: number, b: number, v: number) => boolean;
  brief: string;
  why: string;
  project: string;
  myth: string;
  truth: string;
};
export const precision = (n: number) => Math.round(n * 100) / 100;
export const measure = (s: Model, a: number, b: number) =>
  precision(s.calc(a, b));
export const groups = [
  "Engineering~Ingeniería",
  "Life & Earth~Vida y Tierra",
  "Decisions~Decisiones",
  "Code & AI~Código e IA",
];
export const models: Model[] = [
  {
    id: "bridge",
    lab: "measure",
    group: 0,
    title: "River crossing~Puente del río",
    a: ["Span (m)~Claro (m)", 2, 12, 8],
    b: ["Depth (cm)~Peralte (cm)", 10, 40, 20, 5],
    unit: "×",
    calc: (a, b) => (a / 4) ** 3 * (20 / b) ** 3,
    pass: (a, b, v) => a >= 8 && v <= 1,
    brief:
      "Cross 8 m or more. Keep bending at or below 1× the reference.~Cruza al menos 8 m. Mantén la flexión en 1× la referencia o menos.",
    why: "With the same central load, width and material, a simple rectangular beam bends 8× as much at double the span. Double its depth to offset that.~Con igual carga central, ancho y material, una viga rectangular simple se dobla 8 veces más al duplicar el claro. Duplica el peralte para compensar.",
    project:
      "Rest paper across two books. Add coins one by one. Fold the sheet like an accordion and repeat at the same distance. Graph both counts.~Pon papel entre dos libros y agrega monedas una a una. Dobla la hoja en acordeón y repite a la misma distancia. Grafica ambos conteos.",
    myth: "Double the span, double the bending.~Doble claro, doble flexión.",
    truth:
      "Double the span, eight times the bending.~Doble claro, ocho veces la flexión.",
  },
  {
    id: "lever",
    lab: "gravity",
    group: 0,
    title: "Crane balance~Grúa en equilibrio",
    a: ["Effort arm (cm)~Brazo de esfuerzo (cm)", 1, 12, 3],
    b: ["Load arm (cm)~Brazo de carga (cm)", 1, 8, 4],
    unit: "N",
    calc: (a, b) => (24 * b) / a,
    pass: (a, b, v) => b >= 3 && v <= 8,
    brief:
      "Balance 24 N at least 3 cm from the pivot with 8 N or less.~Equilibra 24 N a 3 cm o más del apoyo con 8 N o menos.",
    why: "Force times distance must match on both sides. Make your side longer to use less force.~La fuerza por distancia debe coincidir en ambos lados. Alarga tu lado para usar menos fuerza.",
    project:
      "Balance a ruler on a pencil. Put two equal coins on one side. Where must one coin go on the other? Draw the distances.~Equilibra una regla sobre un lápiz. Pon dos monedas iguales de un lado. ¿Dónde va una del otro? Dibuja las distancias.",
    myth: "Only weight matters.~Solo importa el peso.",
    truth:
      "Distance from the pivot also matters.~También importa la distancia al apoyo.",
  },
  {
    id: "pulley",
    lab: "fractions",
    group: 0,
    title: "Harbor hoist~Poleas del puerto",
    a: ["Load (N)~Carga (N)", 20, 120, 80, 10],
    b: ["Supporting strands~Tramos de soporte", 1, 6, 2],
    unit: "N",
    calc: (a, b) => a / b,
    pass: (a, b, v) => a >= 100 && v <= 20,
    brief:
      "Lift at least 100 N with a pull of 20 N or less.~Eleva al menos 100 N con una fuerza máxima de 20 N.",
    why: "Ideal ropes share the load. With four supporting strands you pull four meters of rope to raise a load one meter.~En el modelo ideal se reparte la carga. Con cuatro tramos jalas cuatro metros de cuerda para subir un metro.",
    project:
      "Sketch a cargo lift. Label each supporting strand with its share of 120 N. Compare three and six strands.~Dibuja un elevador. Marca en cada tramo su parte de 120 N. Compara tres y seis tramos.",
    myth: "Using less force also means pulling less rope.~Con menos fuerza jalas menos cuerda.",
    truth:
      "Less force costs more rope travel.~Con menos fuerza jalas más cuerda.",
  },
  {
    id: "gear",
    lab: "clock",
    group: 0,
    title: "Gear train~Engranajes",
    a: ["Driver teeth~Dientes de entrada", 10, 40, 20, 5],
    b: ["Output teeth~Dientes de salida", 10, 60, 30, 5],
    unit: "rpm",
    calc: (a, b) => (60 * a) / b,
    pass: (a, b, v) => v === 120,
    brief:
      "A 60 rpm motor must turn the output at 120 rpm.~Un motor de 60 rpm debe producir 120 rpm.",
    why: "Count teeth passing the contact point each minute. A wheel with half as many teeth must spin twice as fast.~Cuenta los dientes que pasan por el contacto cada minuto. Con la mitad de dientes la rueda gira al doble.",
    project:
      "Make two paper circles with 12 and 24 marks. Match marks one by one. Count turns and compare directions.~Haz círculos de papel con 12 y 24 marcas. Empata las marcas una a una. Cuenta vueltas y compara sentidos.",
    myth: "Bigger output gears spin faster.~La salida grande gira más rápido.",
    truth:
      "Smaller output gears spin faster.~La salida pequeña gira más rápido.",
  },
  {
    id: "circuit",
    lab: "science",
    group: 0,
    title: "Signal circuit~Circuito de señales",
    a: ["Voltage (V)~Voltaje (V)", 1, 12, 6],
    b: ["Resistance (Ω)~Resistencia (Ω)", 100, 1000, 200, 50],
    unit: "mA",
    calc: (a, b) => (1000 * a) / b,
    pass: (a, b, v) => v === 15,
    brief:
      "Tune a virtual resistor circuit to 15 mA.~Ajusta un circuito virtual con resistencia a 15 mA.",
    why: "In this closed circuit, divide volts by ohms for amps. Multiply by 1,000 for milliamps.~En este circuito cerrado divide volts entre ohms para obtener amperes. Multiplica por 1,000 para obtener miliamperes.",
    project:
      "On paper draw three circuits at 6 V. Predict current at 200, 400 and 800 Ω and verify on screen.~Dibuja tres circuitos de 6 V en papel. Predice la corriente con 200, 400 y 800 Ω y comprueba en pantalla.",
    myth: "More resistance means more current at fixed voltage.~Más resistencia da más corriente con voltaje fijo.",
    truth:
      "Doubling resistance halves current at fixed voltage.~Con voltaje fijo el doble de resistencia da la mitad de corriente.",
  },
  {
    id: "grid",
    lab: "light",
    group: 0,
    title: "Solar district~Distrito solar",
    a: ["250 W panels~Paneles de 250 W", 1, 12, 4],
    b: ["Peak sun hours~Horas solares pico", 1, 8, 5],
    unit: "kWh",
    calc: (a, b) => (a * b) / 4,
    pass: (a, b, v) => b <= 4 && v >= 10,
    brief:
      "Supply 10 kWh or more with at most 4 peak sun hours.~Produce al menos 10 kWh con máximo 4 horas solares pico.",
    why: "In this lossless model, power times hours gives energy. Four 250 W panels together make 1 kW in full sun.~Sin pérdidas, potencia por horas da energía. Cuatro paneles de 250 W dan 1 kW a pleno sol.",
    project:
      "Draw a neighborhood grid. Budget 2 kWh per home. Compare cloudy and sunny days and plan storage.~Dibuja una red. Reserva 2 kWh por casa. Compara días nublados y soleados y planea el almacenamiento.",
    myth: "Watts measure stored energy.~Los watts miden energía almacenada.",
    truth:
      "Watts measure power. kWh measure energy.~Los watts miden potencia. Los kWh miden energía.",
  },
  {
    id: "tower",
    lab: "gravity",
    group: 0,
    title: "Shake table~Mesa sísmica",
    a: ["Height (cm)~Altura (cm)", 10, 60, 40, 5],
    b: ["Base (cm)~Base (cm)", 5, 30, 10, 5],
    unit: "g",
    calc: (a, b) => b / a,
    pass: (a, b, v) => a >= 40 && v >= 0.6,
    brief:
      "Make a rigid block at least 40 cm tall with a tipping threshold of at least 0.6 g.~Diseña un bloque rígido de al menos 40 cm que resista hasta 0.6 g o más antes del vuelco.",
    why: "For a uniform block without sliding, the ideal tipping threshold in g is width divided by height. Real buildings flex.~Para un bloque uniforme sin deslizamiento el límite ideal en g es ancho entre altura. Los edificios reales se flexionan.",
    project:
      "Place an empty box on a book. Tilt slowly. Repeat with the box on a wider face. Which tips or slides first?~Pon una caja vacía en un libro. Inclínalo lentamente. Repite sobre una cara más ancha. ¿Cuándo vuelca o resbala primero?",
    myth: "Raising the center of mass helps stability.~Subir el centro de masa mejora la estabilidad.",
    truth:
      "A wider base resists tipping at the same height.~Con igual altura una base ancha resiste mejor el vuelco.",
  },
  {
    id: "orbit",
    lab: "stars",
    group: 0,
    title: "Orbital engineer~Ingeniería orbital",
    a: ["Star mass (Suns)~Masa (soles)", 1, 4, 1],
    b: ["Orbit radius (AU)~Radio (UA)", 1, 9, 2],
    unit: "years~años",
    calc: (a, b) => Math.sqrt(b ** 3 / a),
    pass: (a, b, v) => v === 4,
    brief:
      "Give a tiny planet a four-year circular orbit.~Dale a un planeta pequeño una órbita circular de cuatro años.",
    why: "Square the period to get radius cubed divided by star mass in these units. Farther planets take longer.~En estas unidades el periodo al cuadrado es el radio al cubo entre la masa estelar. Más lejos tarda más.",
    project:
      "Plot periods for three radii around one star. Invent a calendar for the longest orbit.~Grafica periodos de tres radios para una estrella. Inventa un calendario para la órbita más larga.",
    myth: "A heavier star always slows the planet at the same radius.~Una estrella más pesada siempre frena al planeta al mismo radio.",
    truth:
      "At fixed radius a heavier star shortens the period.~Al mismo radio una estrella más pesada acorta el periodo.",
  },

  {
    id: "heart",
    lab: "body",
    group: 1,
    title: "Inside a heartbeat~Dentro de un latido",
    a: ["Beats/min~Latidos/min", 50, 150, 80, 10],
    b: ["mL/beat~mL/latido", 30, 100, 50, 10],
    unit: "L/min",
    calc: (a, b) => (a * b) / 1000,
    pass: (a, b, v) => v === 6,
    brief:
      "Make the model heart pump 6 liters a minute. This is a model, not a health target.~Haz que el corazón virtual bombee 6 litros por minuto. Es un modelo, no una meta de salud.",
    why: "Each beat moves a volume. Multiply by beats per minute and divide by 1,000 mL per liter.~Cada latido mueve un volumen. Multiplica por latidos por minuto y divide entre 1,000 mL por litro.",
    project:
      "Draw a loop from heart to lungs, back to heart, then to muscles and back. Mark where blood picks up oxygen.~Traza la ruta del corazón a los pulmones, de regreso al corazón, a los músculos y de vuelta. Marca dónde recoge oxígeno.",
    myth: "Rate alone tells us the volume pumped.~La frecuencia por sí sola indica el volumen bombeado.",
    truth:
      "We also need volume per beat.~También necesitamos volumen por latido.",
  },
  {
    id: "farm",
    lab: "plants",
    group: 1,
    title: "Mars greenhouse~Invernadero marciano",
    a: ["Light tokens~Fichas de luz", 1, 12, 9],
    b: ["Water tokens~Fichas de agua", 1, 12, 3],
    unit: "plants~plantas",
    calc: (a, b) => Math.min(a, b),
    pass: (a, b, v) => a + b <= 16 && v >= 8,
    brief:
      "Support 8 plants with 16 tokens total. Each needs one of each kind.~Mantén 8 plantas con 16 fichas en total. Cada una necesita una ficha de cada tipo.",
    why: "The scarcer resource limits growth in this game. Extra light cannot replace missing water.~El recurso más escaso limita el crecimiento en este juego. La luz extra no sustituye al agua.",
    project:
      "Design two greenhouse beds. Split 12 water tokens equally. Predict what happens if one bed is shaded.~Diseña dos camas. Reparte 12 fichas de agua por igual. Predice qué pasa si una queda a la sombra.",
    myth: "Extra water always helps.~Más agua siempre ayuda.",
    truth:
      "Check which resource runs out first.~Revisa cuál recurso se termina primero.",
  },
  {
    id: "water",
    lab: "water",
    group: 1,
    title: "Rain collectors~Captación de lluvia",
    a: ["Roof (m²)~Techo (m²)", 1, 20, 8],
    b: ["Rain (mm)~Lluvia (mm)", 1, 15, 8],
    unit: "L",
    calc: (a, b) => a * b * 0.8,
    pass: (a, b, v) => b <= 5 && v >= 60,
    brief:
      "Capture at least 60 liters from 5 mm of rain or less.~Capta al menos 60 litros con 5 mm de lluvia o menos.",
    why: "One millimeter over one square meter is one liter. Here we catch 80% and lose the rest.~Un milímetro sobre un metro cuadrado da un litro. Aquí captamos el 80% y perdemos el resto.",
    project:
      "Draw a roof, gutters and tank. Size the tank for two equal storms. Where should overflow go?~Dibuja techo, canaletas y tanque. Calcula la capacidad para dos tormentas iguales. ¿Adónde va el excedente?",
    myth: "Rain depth alone tells the volume.~La altura de lluvia basta para saber el volumen.",
    truth:
      "The collecting area matters too.~También importa el área de captación.",
  },
  {
    id: "forest",
    lab: "creature",
    group: 1,
    title: "Forest food web~Red del bosque",
    a: ["Leaf bundles~Manojos de hojas", 4, 40, 16, 2],
    b: ["Rabbits~Conejos", 1, 20, 10],
    unit: "foxes~zorros",
    calc: (a, b) => Math.floor(Math.min(a / 2, b) / 4),
    pass: (a, b, v) => v >= 4 && a >= 2 * b,
    brief:
      "Feed all rabbits and support 4 foxes in a toy food chain. Two bundles per rabbit, four fed rabbits per fox.~Alimenta a todos los conejos y sostén 4 zorros. Dos manojos por conejo y cuatro conejos alimentados por zorro.",
    why: "Only fed rabbits count. Round down to whole foxes. Real food webs have many other paths.~Solo cuentan los conejos alimentados. Redondea hacia abajo. Las redes reales tienen muchas rutas más.",
    project:
      "Add an owl to your web. Draw arrows from food to eater. Predict two effects of drought.~Agrega un búho. Dibuja flechas del alimento al consumidor. Predice dos efectos de una sequía.",
    myth: "Adding rabbits always supports more foxes.~Más conejos siempre sostienen más zorros.",
    truth:
      "Leaves can limit the whole chain.~Las hojas pueden limitar toda la cadena.",
  },
  {
    id: "market",
    lab: "money",
    group: 2,
    title: "Market day~Día de mercado",
    a: ["Sales~Ventas", 1, 20, 6],
    b: ["Price (MXN)~Precio (MXN)", 5, 15, 8],
    unit: "MXN",
    calc: (a, b) => a * (b - 5) - 30,
    pass: (a, b, v) => b <= 10 && v >= 40,
    brief:
      "Earn at least $40 profit. Keep each item at $10 or less. Rent costs $30 and materials cost $5 per sale.~Gana al menos $40. Cobra máximo $10 por pieza. La renta cuesta $30 y el material $5 por venta.",
    why: "Each sale leaves price minus materials. Subtract rent just once from the total.~Cada venta deja el precio menos el material. Resta la renta una sola vez al total.",
    project:
      "Make a paper shop. Trade roles with a partner and negotiate a price. Record revenue, costs and profit.~Haz una tienda de papel. Intercambien roles y negocien. Anota ingresos, costos y ganancias.",
    myth: "All sales income is profit.~Todo ingreso es ganancia.",
    truth:
      "Profit is what remains after costs.~La ganancia queda después de los costos.",
  },
  {
    id: "evidence",
    lab: "graphs",
    group: 2,
    title: "Clue detective~Detective de pistas",
    a: ["Supporting clues~Pistas a favor", 0, 20, 4],
    b: ["Contradictions~Pistas en contra", 0, 20, 1],
    unit: "%",
    calc: (a, b) => (100 * a) / Math.max(1, a + b),
    pass: (a, b, v) => a + b >= 16 && v === 75,
    brief:
      "Find a sample of at least 16 clues with 75% in favor. An empty sample shows 0 as a placeholder.~Reúne al menos 16 pistas con 75% a favor. Sin datos se muestra 0 como marcador.",
    why: "Divide favorable clues by all clues. This share is not the chance a claim is true. Ask who collected them.~Divide las pistas a favor entre todas. Esa proporción no es la probabilidad de que sea verdad. ¿Quién las reunió?",
    project:
      "Read ‘Everyone likes mango. I asked three friends at the mango stand.’ Identify the bias and design a fairer survey.~Lee «A todos les gusta el mango. Les pregunté a tres amigos en el puesto de mangos». Detecta el sesgo y diseña una encuesta más justa.",
    myth: "A large biased sample proves the claim.~Una gran muestra sesgada demuestra la afirmación.",
    truth:
      "How we collect evidence matters.~Importa cómo reunimos las pruebas.",
  },
  {
    id: "robot",
    lab: "drawbot",
    group: 3,
    title: "Rover code~Código del explorador",
    a: ["Repeat~Repetir", 1, 6, 2],
    b: ["Steps each~Pasos por vuelta", 1, 6, 3],
    unit: "steps~pasos",
    calc: (a, b) => a * b,
    pass: (a, b, v) => v === 12,
    brief:
      "Program exactly 12 forward moves. Then steer around the rock below.~Programa 12 avances exactos. Luego esquiva la roca de abajo.",
    why: "A loop repeats the same instruction. Trace each pass before running the program.~Un ciclo repite la misma instrucción. Sigue cada vuelta antes de ejecutar.",
    project:
      "Draw a maze. Give a partner only forward, left and right instructions. Debug the first place they go off route.~Dibuja un laberinto. Guía a alguien solo con avanzar, izquierda y derecha. Corrige el primer desvío.",
    myth: "Three repeats of two steps makes five.~Tres repeticiones de dos pasos dan cinco.",
    truth: "Three pairs of steps make six.~Tres pares de pasos dan seis.",
  },
  {
    id: "classifier",
    lab: "graphs",
    group: 3,
    title: "Train a tiny AI~Entrena una IA",
    a: ["Small track (cm)~Huella chica (cm)", 1, 9, 2],
    b: ["Large track (cm)~Huella grande (cm)", 10, 20, 10],
    unit: "cm",
    calc: (a, b) => (a + b) / 2,
    pass: (a, b, v) => v > 8 && v <= 10,
    brief:
      "Train on one example per group. Keep 8 cm small and 10 cm large. A tie goes to large.~Entrena con un ejemplo por grupo. Clasifica 8 cm como chica y 10 cm como grande. Empates van a grande.",
    why: "Nearest example wins. The midpoint is the decision boundary. Changing one example can move it and cause mistakes.~Gana el ejemplo más cercano. El punto medio es la frontera. Cambiar un ejemplo puede moverla y causar errores.",
    project:
      "Draw tracks of lengths 5, 8, 10 and 14 cm. Hide their labels. Test two training pairs. Does length alone identify the animal?~Dibuja huellas de 5, 8, 10 y 14 cm. Oculta las etiquetas. Prueba dos pares. ¿Basta la longitud para identificar al animal?",
    myth: "The model knows which animal it was.~El modelo sabe qué animal fue.",
    truth:
      "It only compares lengths with examples.~Solo compara longitudes con ejemplos.",
  },
  {
    id: "motor",
    lab: "science",
    group: 0,
    title: "Magnetic motor~Motor magnético",
    a: ["Coil turns~Vueltas de bobina", 1, 20, 8],
    b: ["Field (mT)~Campo (mT)", 10, 100, 40, 10],
    unit: "µN·m",
    calc: (a, b) => a * b,
    pass: (a, b, v) => a <= 12 && v >= 960,
    brief:
      "Reach at least 960 µN·m peak torque with 12 turns or fewer.~Logra al menos 960 µN·m de par máximo con 12 vueltas o menos.",
    why: "At the best angle, torque scales with turns, current, coil area and field. Here current is 0.1 A and area 0.01 m².~En el mejor ángulo el par crece con vueltas, corriente, área y campo. Usamos 0.1 A y 0.01 m².",
    project:
      "Draw the coil between two magnetic poles. Draw arrows showing opposite forces on its two sides. Reverse both arrows. Which way does it turn?~Dibuja la bobina entre dos polos. Marca fuerzas opuestas a cada lado. Invierte las flechas. ¿Hacia dónde gira?",
    myth: "The rotor spins without energy input forever.~El rotor gira para siempre sin recibir energía.",
    truth:
      "A motor converts electrical energy to motion and heat.~Un motor convierte energía eléctrica en movimiento y calor.",
  },
  {
    id: "wind",
    lab: "clouds",
    group: 0,
    title: "Wind generator~Generador eólico",
    a: ["Wind (m/s)~Viento (m/s)", 1, 12, 5],
    b: ["Rotor area (m²)~Área del rotor (m²)", 1, 12, 3],
    unit: "W",
    calc: (a, b) => 0.2 * b * a ** 3,
    pass: (a, b, v) => a <= 6 && v >= 400,
    brief:
      "Generate 400 W or more at a wind speed of 6 m/s or less.~Genera al menos 400 W con viento de máximo 6 m/s.",
    why: "In this simplified range power is 0.2 × area × speed cubed. Doubling wind gives eight times the power. Real turbines have limits.~En este modelo la potencia es 0.2 × área × velocidad al cubo. Doble velocidad da ocho veces la potencia. Las turbinas reales tienen límites.",
    project:
      "Draw a blade circle. Double its radius and compare the areas by counting squares on graph paper.~Dibuja el círculo de las aspas. Duplica el radio y compara áreas contando cuadritos.",
    myth: "Double the swept area gives eight times the power.~Doble área da ocho veces la potencia.",
    truth:
      "Double the swept area doubles power at fixed wind.~Doble área duplica la potencia con viento fijo.",
  },
  {
    id: "savings",
    lab: "money",
    group: 2,
    title: "Future fund~Ahorro a futuro",
    a: ["Years~Años", 1, 10, 2],
    b: ["Annual increase (%)~Aumento anual (%)", 1, 10, 5],
    unit: "MXN",
    calc: (a, b) => 100 * (1 + b / 100) ** a,
    pass: (a, b, v) => b <= 5 && v >= 150,
    brief:
      "Grow 100 pretend pesos to at least 150 with up to 5% growth each year.~Haz crecer 100 pesos imaginarios a 150 o más con un aumento anual de hasta 5%.",
    why: "Each year multiply the previous balance by 1 plus the rate divided by 100. These are invented rates.~Cada año multiplica el saldo anterior por 1 más la tasa entre 100. Las tasas son ficticias.",
    project:
      "A book costs 100 pesos. Its price grows 6% yearly and your fund grows 4%. Compare both after three years. Explain purchasing power.~Un libro cuesta 100 pesos. Su precio sube 6% al año y tu ahorro 4%. Compara a tres años. Explica el poder de compra.",
    myth: "The same percentage adds the same pesos each year.~El mismo porcentaje agrega los mismos pesos cada año.",
    truth:
      "Growth applies to the new balance each year.~El aumento se aplica al nuevo saldo cada año.",
  },
  {
    id: "chance",
    lab: "fractions",
    group: 2,
    title: "Chance machine~Máquina de azar",
    a: ["Gold tokens~Fichas doradas", 1, 12, 3],
    b: ["Blue tokens~Fichas azules", 1, 12, 7],
    unit: "%",
    calc: (a, b) => (100 * a) / (a + b),
    pass: (a, b, v) => a + b >= 12 && v === 25,
    brief:
      "Give a random draw a 25% chance of gold with at least 12 tokens.~Logra 25% de probabilidad de sacar dorado con al menos 12 fichas.",
    why: "Divide gold tokens by all equally likely tokens. A chance of one in four does not promise one gold every four draws.~Divide las doradas entre todas las fichas equiprobables. Una de cuatro no garantiza una dorada cada cuatro intentos.",
    project:
      "Draw and replace a paper token 20 times. Tally gold. Compare your results with a friend. Explain any difference.~Saca y devuelve una ficha de papel 20 veces. Cuenta las doradas. Compara con otra persona. Explica la diferencia.",
    myth: "The next draw must fix a losing streak.~El siguiente intento debe romper la mala racha.",
    truth:
      "With replacement the chance stays the same.~Al devolver la ficha la probabilidad sigue igual.",
  },
  {
    id: "recipe",
    lab: "measure",
    group: 2,
    title: "Recipe lab~Laboratorio de recetas",
    a: ["Servings~Porciones", 1, 12, 3],
    b: ["mL per portion~mL por porción", 50, 300, 150, 25],
    unit: "mL",
    calc: (a, b) => a * b,
    pass: (a, b, v) => a >= 5 && v === 1000,
    brief:
      "Share one liter equally among five or more guests.~Reparte un litro por igual entre cinco o más personas.",
    why: "One liter holds 1,000 milliliters. Multiply portion size by guests for the whole pitcher.~Un litro tiene 1,000 mililitros. Multiplica el tamaño de la porción por los invitados.",
    project:
      "Design a drink with three parts water to one part juice. Label a one-liter pitcher and calculate both amounts.~Diseña una bebida con tres partes de agua por una de jugo. Marca una jarra de un litro y calcula ambas cantidades.",
    myth: "Twice as many guests means twice as much for each from the same pitcher.~El doble de invitados recibe el doble de la misma jarra.",
    truth:
      "For a fixed total, doubling guests halves each portion.~Con el mismo total, el doble de invitados recibe la mitad por persona.",
  },
  {
    id: "selection",
    lab: "creature",
    group: 1,
    title: "Island evolution~Evolución en la isla",
    a: ["Generations~Generaciones", 1, 12, 3],
    b: ["Relative advantage (%)~Ventaja relativa (%)", 0, 50, 10, 5],
    unit: "%",
    calc: (a, b) => 100 / (1 + 3 / (1 + b / 100) ** a),
    pass: (a, b, v) => b <= 25 && v >= 70,
    brief:
      "A heritable color starts at 25%. Reach 70% with an advantage no larger than 25%.~Un color heredable empieza en 25%. Alcanza 70% con ventaja máxima del 25%.",
    why: "In this large clonal population each generation multiplies the ratio of the two colors by 1 plus the advantage. No migration or mutation here.~En esta población clonal grande cada generación multiplica la razón entre colores por 1 más la ventaja. Aquí no hay migración ni mutación.",
    project:
      "Draw a pale island and a dark island. Which color might hide better on each? Explain what could happen if the background changes.~Dibuja una isla clara y otra oscura. ¿Qué color se oculta mejor en cada una? Explica qué pasaría al cambiar el fondo.",
    myth: "Animals decide to inherit a useful color.~Los animales deciden heredar un color útil.",
    truth:
      "Inherited differences can affect how many offspring survive.~Las diferencias heredadas pueden afectar cuántas crías sobreviven.",
  },
];
