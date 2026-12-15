import type { LabId } from "../labs/workshops";
import type { CambridgeEvidence } from "./cambridgeEvidence";

// These are original, optional classroom prompts. Each code identifies a skill
// practised in this follow-up, not a placement recommendation for the workshop.
// PDF page numbers in Primary Mathematics 0096 v1.1 (September 2020). IHMC
// hosts this copy. Keep the school's current framework as the final reference.
const framework = "https://cmapspublic2.ihmc.us/rid=1X1FVKBN9-26QY3DL-426X/Cambridge%20Primary%20Mathematics%20Curriculum%20Framework%200096_tcm142-592530.pdf";
const goals = {
  "2Ni.05": [18, "Show multiplication with rows and equal addends.", "Representa una multiplicación con filas y sumandos iguales."],
  "2Nm.02": [18, "Check whether two ways to pay have the same value.", "Comprueba si dos formas de pago tienen el mismo valor."],
  "2Gt.02": [19, "Match a clock face to a 12-hour display in five-minute steps.", "Relaciona un reloj de manecillas con uno digital de 12 horas en pasos de cinco minutos."],
  "2Gt.03": [19, "Read dates and weekdays from a calendar.", "Consulta fechas y días de la semana en un calendario."],
  "2Gg.01": [19, "Describe a flat shape by its corners and sides, even when tilted.", "Describe una figura plana por sus vértices y lados, aunque esté inclinada."],
  "2Gg.03": [19, "Measure the same distance with repeated equal units.", "Mide una misma distancia repitiendo unidades iguales."],
  "2Gg.04": [19, "Draw a segment to a given length and check it.", "Traza un segmento de una longitud dada y compruébala."],
  "2Gg.09": [19, "Find a vertical or horizontal mirror line in a design.", "Encuentra un eje de simetría vertical u horizontal en un diseño."],
  "2Gg.11": [19, "Describe a turn by its direction and fraction of a circle.", "Describe un giro por su sentido y la fracción de vuelta."],
  "2Gg.12": [19, "Interpret the gaps between numbered marks on a scale.", "Interpreta los espacios entre marcas numeradas de una escala."],
  "3Nc.02": [21, "Count forward and back in equal jumps of ten or a hundred.", "Avanza y retrocede en saltos iguales de diez o de cien."],
  "3Nc.04": [21, "Use a token to stand for a missing amount in a sum.", "Usa una ficha para representar una cantidad desconocida en una suma."],
  "3Ni.04": [21, "Estimate and check a difference, regrouping when needed.", "Estima y comprueba una diferencia con reagrupación cuando haga falta."],
  "3Ni.05": [21, "Use a multiplication fact to check a division.", "Usa una multiplicación para comprobar una división."],
  "3Ni.06": [21, "Explain why swapping factors keeps the same product.", "Explica por qué cambiar el orden de los factores conserva el producto."],
  "3Nm.01": [21, "Read the whole units and cents in a decimal price.", "Identifica las unidades enteras y los centavos de un precio decimal."],
  "3Nm.02": [21, "Check change by adding it back to the price.", "Comprueba el cambio al sumarlo al precio."],
  "3Np.01": [21, "Explain what each digit stands for in a three-digit number.", "Explica el valor de cada cifra en un número de tres cifras."],
  "3Np.03": [21, "Trade hundreds, tens and ones without changing a total.", "Intercambia centenas, decenas y unidades sin cambiar el total."],
  "3Nf.01": [22, "Explain how equal pieces make one whole.", "Explica cómo las partes iguales forman un entero."],
  "3Nf.05": [22, "Find a third or a quarter of a set by sharing equally.", "Halla un tercio o un cuarto de un conjunto mediante un reparto equitativo."],
  "3Nf.07": [22, "Estimate and combine like-sized parts of one whole.", "Estima y calcula con partes del mismo tamaño de un entero."],
  "3Gt.02": [22, "Match a 12-hour digital time to both hands of a clock.", "Relaciona la hora digital de 12 horas con ambas manecillas de un reloj."],
  "3Gt.04": [22, "Distinguish the dates marked from the days between them.", "Distingue las fechas marcadas de los días que las separan."],
  "3Gg.02": [22, "Estimate a length in centimetres and check the estimate.", "Estima una longitud en centímetros y comprueba la estimación."],
  "3Gg.03": [22, "Find a perimeter by counting every edge once.", "Calcula el perímetro sumando una sola vez la longitud de cada lado."],
  "3Gg.10": [22, "Compare turns with a right angle and a half turn.", "Compara giros con un ángulo recto y con media vuelta."],
  "3Gg.11": [22, "Use a ruler to compare measured lengths.", "Usa una regla para comparar longitudes medidas."],
  "3Gp.01": [22, "Give and follow directions using compass points.", "Da y sigue instrucciones con los puntos cardinales."],
  "4Nc.04": [24, "Describe how one term gives the next in a growing pattern.", "Explica cómo obtener el término siguiente de una sucesión creciente."],
  "4Ni.06": [24, "Estimate a quotient and check how many complete groups fit.", "Estima un cociente y comprueba cuántos grupos completos se forman."],
  "4Nf.01": [25, "Explain how making more equal pieces changes the size of one.", "Explica cómo cambia el tamaño de cada parte al hacer más partes iguales."],
  "4Nf.04": [25, "Show two fractions that describe the same share.", "Representa la misma porción con dos fracciones."],
  "4Nf.06": [25, "Write a count out of a hundred as a percentage.", "Expresa una cantidad de cada cien como porcentaje."],
  "4Nf.07": [25, "Compare portions using equivalent fractions and comparison signs.", "Compara porciones mediante fracciones equivalentes y signos de comparación."],
  "4Gt.02": [25, "Represent the same moment in 12-hour and 24-hour time.", "Representa el mismo instante en formatos de 12 y 24 horas."],
  "4Gt.04": [25, "Measure a wait using days and weeks together.", "Mide una espera usando días y semanas a la vez."],
  "4Gp.02": [25, "Use ordered pairs to plot points on a first-quadrant grid.", "Usa pares ordenados para ubicar puntos en el primer cuadrante."],
  "4Gp.03": [25, "Reflect a grid drawing across a horizontal or vertical line.", "Refleja un dibujo en una cuadrícula respecto a una línea horizontal o vertical."],
  "4Ss.02": [26, "Choose a display for counts and explain the choice.", "Elige cómo representar un conteo y justifica tu elección."],
  "4Ss.03": [26, "Compare two sets of counts and explain a possible cause of variation.", "Compara dos conjuntos de conteos y explica una posible causa de la variación."],
  "5Nc.04": [27, "Predict the next triangular arrangement by adding one row.", "Predice el siguiente arreglo triangular al añadir una fila."],
  "5Gt.03": [28, "Work out elapsed time across the hour.", "Calcula cuánto tiempo pasa al cruzar la hora en punto."],
  "5Ss.01": [29, "Collect votes that answer two related questions.", "Recopila votos para responder dos preguntas relacionadas."],
  "6Gg.02": [31, "Identify a circle’s centre, radius, diameter and circumference.", "Identifica el centro, el radio, el diámetro y la circunferencia de un círculo."],
} as const;

// Use the publisher's public sample when it names the same code and skill.
type Code = keyof typeof goals;
const samples: Partial<Record<Code, readonly [string, number]>> = {
  "3Nc.02": ["9781009099448", 4],
  "3Nm.02": ["9781009099448", 8],
  "4Nc.04": ["9781108986854", 1],
};

type Task = readonly [Code, string, string];
const tasks: Partial<Record<LabId, Partial<Record<number, Task>>>> = {
  numbers: {
    1: ["3Np.03", "Trade 100 ones for tens, then for a hundred. Draw both trades and explain why the total stays fixed.",
      "Cambia 100 unidades por decenas y luego por una centena. Dibuja ambos cambios y explica por qué se conserva el total."],
    2: ["3Np.01", "Build 305 and 350. Point to each 5 and label its value. What does each zero tell you to leave empty?",
      "Forma 305 y 350. Señala cada 5 y anota su valor. ¿Qué espacio te indica cada cero que debes dejar vacío?"],
    3: ["3Nc.02", "Start at 39. Jump forward twice by 100 and back twice by 10. Write the four landing points and check with blocks.",
      "Desde 39 avanza dos saltos de 100 y retrocede dos de 10. Anota los cuatro números a los que llegas y comprueba con bloques."],
    4: ["3Ni.04", "Estimate 200 − 11. Show which block you must exchange first and check the answer by adding back 11.",
      "Estima 200 − 11. Muestra qué bloque debes cambiar primero y comprueba el resultado al sumar 11."],
    5: ["3Ni.06", "Draw 2 rows of 6 stars. Rotate the paper a quarter turn. Write both products and explain why no star was lost.",
      "Dibuja 2 filas de 6 estrellas. Gira la hoja un cuarto de vuelta. Escribe ambos productos y explica por qué siguen todas las estrellas."],
    6: ["3Ni.05", "Seat 24 fans in rows of 4. Write a division to find the number of rows and use multiplication to prove everyone fits.",
      "Acomoda a 24 personas en filas de 4. Escribe una división para hallar cuántas filas necesitas y comprueba el cupo con una multiplicación."],
    7: ["4Ni.06", "Estimate 26 ÷ 6. Sketch filled rows and the fans left over. How many rows should the coach reserve? Explain.",
      "Estima 26 ÷ 6. Dibuja las filas llenas y las personas que quedan. ¿Cuántas filas debe reservar el entrenador? Explica."],
  },
  money: {
    1: ["3Nm.02", "Add a 7-peso apple and a 12-peso juice. Show the change from 20 pesos and add it back to check the payment.",
      "Suma una manzana de 7 pesos y un jugo de 12. Muestra el cambio de 20 pesos y súmalo a la compra para comprobar el pago."],
    2: ["3Nm.02", "Pay 30 pesos for a notebook costing 18 and an apple costing 7. Write the receipt and check that the change balances it.",
      "Paga con 30 pesos una libreta de 18 y una manzana de 7. Escribe el recibo y comprueba el total con el cambio."],
    3: ["2Nm.02", "Compare five 5-peso coins with a 20-peso note and a 5-peso coin. Explain how different counts can buy the same crayons.",
      "Compara cinco monedas de 5 pesos con un billete de 20 y una moneda de 5. Explica por qué puedes comprar los mismos crayones."],
    4: ["3Nm.01", "A shop labels one item $0.05 and another $0.50 in US dollars. Build both prices with coins. Explain why the position of the 5 matters.",
      "Una tienda marca dos precios en dólares, $0.05 y $0.50. Forma ambos con monedas y explica por qué importa la posición del 5."],
    5: ["3Nm.02", "Start at $1.70. Count up to $2, then to $5. Combine the jumps and check by adding the change to the price.",
      "Empieza en $1.70. Cuenta hasta $2 y luego hasta $5. Suma los saltos y verifica que el precio más el cambio dé $5."],
    6: ["3Nc.04", "A token hides one price. Show 25 + token + 13 = 50 in pesos. Replace the token with a price and test the sum.",
      "Una ficha tapa un precio. Representa 25 + ficha + 13 = 50 en pesos. Sustituye la ficha por un precio y comprueba la suma."],
    7: ["4Ni.06", "For a new snack offer, each kit costs 9 pesos. Estimate how many fit in 70 pesos. Check by pricing one extra kit.",
      "En otra oferta, cada paquete cuesta 9 pesos. Estima cuántos puedes comprar con 70 y comprueba cuánto costaría llevar uno más."],
  },
  fractions: {
    1: ["4Nf.04", "Fold equal strips into quarters and eighths. Shade two quarters on one. Match that length on the other and write an equality.",
      "Dobla dos tiras iguales en cuartos y en octavos. Colorea dos cuartos en una. Iguala esa longitud en la otra y escribe una igualdad."],
    2: ["3Nf.01", "Draw six equal slices. Shade four and describe the missing part. Show why the same counting rule fails for unequal slices.",
      "Dibuja seis rebanadas iguales. Pinta cuatro y describe la parte que falta. Muestra por qué el conteo falla si los tamaños son distintos."],
    3: ["4Nf.01", "Split equal pizzas into four and six equal slices. Overlay one slice of each. Use the overlap to explain which is larger.",
      "Divide dos pizzas iguales en cuatro y en seis partes iguales. Pon una rebanada sobre otra y explica cuál es mayor."],
    4: ["3Nf.05", "Share 12 slices equally among three children and then among four. Mark one third and one quarter of 12 in your drawings.",
      "Reparte 12 rebanadas por igual entre tres niños y después entre cuatro. Marca un tercio y un cuarto de 12 en tus dibujos."],
    5: ["3Nf.07", "Estimate whether 3/8 + 2/8 is more than half. Draw the sum, take away 4/8 and explain why the pieces are still eighths.",
      "Estima si 3/8 + 2/8 supera la mitad. Dibuja la suma, quita 4/8 y explica por qué las partes siguen siendo octavos."],
    6: ["4Nf.07", "Rename half in eighths. Put 3/8, 1/2 and 5/8 in order using < signs and prove the order on one strip.",
      "Expresa la mitad en octavos. Ordena 3/8, 1/2 y 5/8 con signos < y demuestra el orden en una sola tira."],
    7: ["4Nf.04", "Mark 2/3 of a measuring cup. Split each third in two. Write the equivalent sixths and explain why the level stays put.",
      "Marca 2/3 de una taza medidora. Divide cada tercio en dos. Escribe la fracción equivalente en sextos y explica por qué el nivel no cambia."],
  },
  measure: {
    1: ["2Gg.12", "On a paper ruler, split a centimetre into ten equal spaces. Label the seventh tick after zero in millimetres.",
      "En una regla de papel divide un centímetro en diez espacios iguales. Anota en milímetros la séptima marca después del cero."],
    2: ["3Gg.02", "Sketch a 1 cm reference. Estimate a clip and a toy bus in centimetres, measure both and explain which estimate was closer.",
      "Dibuja una referencia de 1 cm. Estima el largo de un clip y un autobús de juguete en centímetros. Mide ambos y compara los errores."],
    3: ["3Gg.11", "Mark each crayon length on a ruler drawing from the same zero. Compare the endpoints and identify the biggest decrease.",
      "Marca cada largo del crayón desde el mismo cero en una regla dibujada. Compara los extremos e identifica la mayor disminución."],
    4: ["2Gg.04", "Draw a 90 mm garage line. From the same start draw lines for 80 mm and 95 mm buses. Measure to check which bus fits.",
      "Traza una línea de 90 mm para la cochera. Desde el mismo inicio traza líneas de 80 y 95 mm para dos autobuses. Mide para ver cuál cabe."],
    5: ["2Gg.03", "Cut two paper strips 35 mm long. Place them end to end along a 63 mm strip. Explain how a gap would affect your result.",
      "Recorta dos tiras de 35 mm. Colócalas seguidas sobre una tira de 63 mm. Explica cómo cambiaría el resultado si dejaras un hueco."],
    6: ["2Gg.03", "Draw a line from the 3 cm mark to 9 cm. Slide the ruler until zero meets the start. Explain why the same line now ends at 6 cm.",
      "Traza una línea de la marca de 3 cm a la de 9 cm. Mueve la regla para que el cero coincida con el inicio. Explica por qué ahora termina en 6 cm."],
    7: ["3Gg.03", "Trace the four edges of an 8 cm by 5 cm photo. Label each length. If you add 1 cm to the width, which edges make the perimeter change?",
      "Recorre los cuatro lados de una foto de 8 por 5 cm y anota cada medida. Al añadir 1 cm al ancho, ¿qué lados cambian el perímetro?"],
  },
  clock: {
    1: ["5Gt.03", "Mark 8:45, 9:00 and 9:10 on a timeline. Show the two waits in minutes and explain how to combine them.",
      "Marca 8:45, 9:00 y 9:10 en una línea del tiempo. Muestra las dos esperas en minutos y explica cómo sumarlas."],
    2: ["3Gt.02", "Draw both hands at 4:23. Cover the digital display, move the hands back five minutes, then write and check the new reading.",
      "Dibuja las manecillas a las 4:23. Tapa la pantalla, retrocede cinco minutos y anota la nueva hora antes de comprobarla."],
    3: ["2Gt.02", "Starting at 2:00, draw a clock for each quarter hour until 3:00. Match each drawing to a digital time and check the short hand.",
      "Desde las 2:00 dibuja un reloj cada cuarto de hora hasta las 3:00. Anota la hora digital de cada dibujo y revisa la manecilla corta."],
    4: ["4Gt.02", "Make pairs of tickets for 7:05 a.m., 7:05 p.m., noon and midnight. Give each ticket a matching 24-hour display.",
      "Haz pares de boletos para las 7:05 a. m., las 7:05 p. m., el mediodía y la medianoche. Escribe lo mismo en formato de 24 horas."],
    5: ["5Gt.03", "Draw the night watch from 11:40 p.m. to 12:25 a.m. Split the line at midnight. Show why both parts count.",
      "Dibuja la guardia de las 11:40 p. m. a las 12:25 a. m. Divide la línea en la medianoche y explica por qué se suman ambas partes."],
    6: ["5Gt.03", "Count back from 10:10 by 5 minutes of waiting and 25 minutes of walking. Check the departure time by going forward again.",
      "Desde las 10:10 retrocede 5 minutos de espera y 25 de caminata. Comprueba la hora de salida avanzando de nuevo."],
    7: ["5Gt.03", "Draw the court schedule from 10:10 to 12:45 with a change at 11:35. Shade the first game’s 15-minute break and compare play times.",
      "Dibuja el horario de la cancha de 10:10 a 12:45 con cambio a las 11:35. Sombrea los 15 minutos de descanso del primer juego y compara tiempos de juego."],
  },
  calendar: {
    1: ["2Gt.03", "Mark January 29, 2026. Cross out each of the next seven dates. Find the last one on the February page and read its weekday.",
      "Marca el 29 de enero de 2026. Tacha las siete fechas siguientes. Localiza la última en febrero y lee el día de la semana."],
    2: ["2Gt.03", "Find the five Fridays in May 2026 on two calendars with different first weekdays. Explain why the dates still agree.",
      "Busca los cinco viernes de mayo de 2026 en dos calendarios que empiecen la semana en días distintos. Explica por qué coinciden las fechas."],
    3: ["4Gt.04", "From June 26, 2026, mark a rehearsal two weeks and two days earlier. Convert the wait to days and check with forward jumps.",
      "Desde el 26 de junio de 2026 marca un ensayo dos semanas y dos días antes. Expresa la espera en días y comprueba con saltos hacia adelante."],
    4: ["3Gt.04", "Circle August 17 through 21. Draw a bridge for every night between dates. Why do you count fewer bridges than dates?",
      "Encierra del 17 al 21 de agosto. Dibuja un puente por cada noche entre dos fechas. ¿Por qué hay menos puentes que fechas?"],
    5: ["3Gt.04", "Start on January 1, 2026. Find day 100 and the date 100 days later than January 1. Explain why the answers differ.",
      "Empieza el 1 de enero de 2026. Halla el día 100 y la fecha que cae 100 días después del 1 de enero. Explica la diferencia."],
    6: ["4Gt.04", "Mark four weekly garden visits starting April 24, 2026. Label the gap from first to last in weeks and in days.",
      "Marca cuatro visitas semanales al huerto desde el 24 de abril de 2026. Indica el tiempo entre la primera y la última en semanas y en días."],
    7: ["3Gt.04", "Count the jumps from February 27 to March 2 in 2027 and 2028. Mark the extra jump. Would a March 1 start give the same difference?",
      "Cuenta los saltos del 27 de febrero al 2 de marzo de 2027 y de 2028. Marca el salto extra. ¿Habría la misma diferencia si empezaras el 1 de marzo?"],
  },
  graphs: {
    1: ["4Ss.02", "Show the vote counts 5, 3, 2 and 1 in a table and a bar chart. Explain which display makes the winning margin easier to see.",
      "Muestra los conteos 5, 3, 2 y 1 en una tabla y una gráfica de barras. Explica en cuál se aprecia mejor la ventaja de la opción ganadora."],
    2: ["4Ss.02", "Show the same fruit votes in pictures and bars. Give each a key or scale. Which would you use if one more child voted? Why?",
      "Muestra los votos por fruta con dibujos y con barras. Añade una leyenda o escala. ¿Cuál usarías si votara alguien más? ¿Por qué?"],
    3: ["4Ss.03", "Compare the pet charts before and after correcting a vote. Explain why the leading pet’s margin changed even though nobody voted again.",
      "Compara las gráficas de mascotas antes y después de corregir un voto. Explica por qué cambió la ventaja sin que nadie volviera a votar."],
    4: ["4Ss.02", "Record 15 football votes using tally marks and a bar chart. Compare how easy each is to update as the votes arrive.",
      "Registra 15 votos por futbol con marcas de conteo y con una barra. Explica cuál se actualiza con más facilidad al llegar nuevos votos."],
    5: ["4Ss.03", "Ask two equal-sized groups for their favourite season. Compare the counts and ties. What could explain one difference?",
      "Pregunta a dos grupos del mismo tamaño cuál es su estación favorita. Compara los conteos y empates. ¿Qué podría explicar una diferencia?"],
    6: ["4Ss.02", "Restore the missing orange votes out of 15. Compare the completed chart with a frequency table. Which helps you check the total?",
      "Recupera los votos por naranja que faltan para llegar a 15. Compara la gráfica completa con una tabla de frecuencias. ¿Cuál facilita revisar el total?"],
    7: ["5Ss.01", "Poll classmates once each. Which fruit leads? Did it get more than half the votes? Plan a record that lets you check both answers.",
      "Organiza una encuesta de un voto por persona. ¿Qué fruta gana? ¿Supera la mitad de los votos? Planea un registro para comprobar ambas respuestas."],
  },
  map: {
    3: ["3Gp.01", "Give a partner compass directions from the rover to the panels, greenhouse and rocket. Follow their directions back and check your final square.",
      "Guía a alguien del vehículo a los paneles, al invernadero y al cohete con puntos cardinales. Sigue sus indicaciones de regreso y revisa tu casilla."],
    6: ["3Gp.01", "Start at school in B4. Go north, east, east, north. Give compass directions to get back via the fountain. Ask a classmate to test them.",
      "Sal de la escuela en B4. Ve al norte, este, este y norte. Da indicaciones con puntos cardinales para volver por la fuente. Pide a alguien que las pruebe."],
    4: ["3Gp.01", "Guide a partner from A3 to E3 using compass directions. Change the metres per step. Which instructions still work? Explain.",
      "Guía a alguien de A3 a E3 con los puntos cardinales. Cambia los metros por paso. Explica qué indicaciones siguen funcionando."],
    7: ["3Gp.01", "Describe the detour from B4 to D2 in compass steps. Hide the map and ask a partner to give the reverse route around the closure.",
      "Describe el desvío de B4 a D2 con pasos y puntos cardinales. Tapa el mapa y pide a alguien la ruta de regreso que evite el cierre."],
  },
  blackhole: {
    6: ["6Gg.02", "Sketch the horizon for ten Suns. Label the centre, circumference, radius and diameter. Use the radius estimate to label the width in km.",
      "Dibuja el horizonte para diez soles. Señala centro, circunferencia, radio y diámetro. Usa el radio estimado para anotar el ancho en km."],
  },
  planet: {
    6: ["4Nf.06", "Shade 75 cells of a 10 × 10 planet grid for water. Write the land and water percentages and explain how you checked the total.",
      "Colorea 75 casillas de una cuadrícula de 10 × 10 para mostrar el agua. Anota los porcentajes de tierra y agua y explica cómo comprobaste el total."],
  },
  creature: {
    3: ["2Gg.09", "Sketch the wings on paper. Fold along the middle of the body and check whether two matching spots touch. Mark the mirror line.",
      "Dibuja las alas. Dobla la hoja por la mitad del cuerpo y comprueba si se juntan dos manchas correspondientes. Marca el eje de simetría."],
    5: ["2Ni.05", "Make a grid with two moods and three colours. Place one outfit in each box. Write the total as a repeated sum and a product.",
      "Haz una tabla con dos estados de ánimo y tres colores. Pon un atuendo en cada casilla. Escribe el total como suma repetida y como producto."],
  },
  drawbot: {
    7: ["3Gg.10", "Sketch the robot’s turns of 60° and 120°. Compare each with a right angle. Show how the two turns together make half a turn.",
      "Dibuja los giros del robot de 60° y 120°. Compara cada uno con un ángulo recto. Muestra cómo forman juntos media vuelta."],
  },
  camera: {
    2: ["4Gp.03", "Draw one dragon wing on a grid. Add a vertical mirror line and reflect the wing. Check each tip’s distance from the line.",
      "Dibuja un ala de dragón en una cuadrícula. Añade un eje vertical y refleja el ala. Comprueba la distancia de cada punta al eje."],
    3: ["2Gg.11", "Sketch a crown after a quarter turn in each direction. Then test a half turn both ways. Which tips end up in the same place?",
      "Dibuja una corona tras un cuarto de vuelta en cada sentido. Prueba luego media vuelta hacia ambos lados. ¿Qué puntas terminan en el mismo lugar?"],
    5: ["4Nc.04", "Write the sizes 30, 60, 120 in a row on paper. Predict the next two sizes and explain how to go backwards to check the rule.",
      "Anota los tamaños 30, 60 y 120 en papel. Predice los dos siguientes y explica cómo regresar al inicio para comprobar la regla."],
  },
  light: {
    6: ["4Ss.02", "Count how often each colour appears in the lighting trials. Use tallies and a bar chart. Which helps you spot a missing colour?",
      "Cuenta las veces que aparece cada color en los ensayos. Usa marcas y una gráfica de barras. ¿Cuál ayuda a detectar un color faltante?"],
  },
  stars: {
    2: ["2Gg.01", "Join the bowl’s four stars. Name the shape by its number of sides. Sketch it tilted and show which corners still match.",
      "Une las cuatro estrellas del tazón. Nombra la figura por su número de lados. Dibújala inclinada y señala los vértices correspondientes."],
    3: ["2Gg.09", "Sketch the star heart. Mark a possible mirror line. Fold the paper to see whether every star off the fold has a partner.",
      "Dibuja el corazón de estrellas. Marca un posible eje de simetría. Dobla el papel y revisa si cada estrella fuera del doblez tiene pareja."],
    5: ["4Gp.02", "Plot stars at (1,1), (1,4), (5,4) and (5,1) on a grid. Write two different visiting orders, one with a crossing and one without.",
      "Marca estrellas en (1,1), (1,4), (5,4) y (5,1) en una cuadrícula. Escribe dos recorridos en distinto orden, uno con cruce y otro sin cruce."],
    6: ["3Gp.01", "Label north at the top. Describe the four-star route using east, north and west. Give a partner the reverse directions to test.",
      "Marca el norte arriba. Describe la ruta de cuatro estrellas con este, norte y oeste. Da a alguien las instrucciones de regreso para probarlas."],
    7: ["5Nc.04", "Draw rows of one, two, three and four lights. Extend the triangle by two more rows and explain how the total grows each time.",
      "Dibuja filas de una, dos, tres y cuatro luces. Amplía el triángulo con dos filas más y explica cómo crece el total en cada paso."],
  },
};

export function mathEvidence(lab: LabId, lesson: number): CambridgeEvidence | undefined {
  const task = tasks[lab]?.[lesson];
  if (!task) return;
  const [code, en, es] = task;
  const [page, goalEn, goalEs] = goals[code];
  const stage = Number(code[0]);
  const sample = samples[code];
  const source = sample
    ? `https://assets.cambridge.org/${sample[0].slice(0, 8)}/${sample[0].slice(-5)}/excerpt/${sample[0]}_excerpt.pdf#page=${sample[1]}`
    : framework + "#page=" + page;
  return {
    syllabus: "0096", code, stage, goal: [goalEn, goalEs], task: [en, es], source,
    section: sample
      ? [`Mathematics Games Book ${stage} · p. ${sample[1]}`, `Juegos de matemáticas ${stage} · pág. ${sample[1]}`]
      : [`Mathematics v1.1 · IHMC copy · p. ${page}`, `Matemáticas v1.1 · copia de IHMC · pág. ${page}`],
  };
}
