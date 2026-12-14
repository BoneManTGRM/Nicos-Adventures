import cues from "./words.json";

type Word = keyof typeof cues;
type Pair = [string,string];
type Entry = {
  word:Word; mx:string; prompt:Pair; others: [string,string]; tip:Pair;
};

// Each entry matches one sentence from the corresponding Reading Corner story.
// The target is spoken in isolation and in the sentence, with a different listening task.
export const topics:Pair[]=[
  ["Seaside","La playa"],["Snow day","La nieve"],["Space","El espacio"],
  ["Rain","La lluvia"],["Woods","El bosque"],["Jump","El salto"]
];
export const cards:Entry[]=[
  {word:"sand",mx:"arena",prompt:["What was the stage made of?","¿De qué estaba hecho el escenario?"],others:["wood","stone"],
    tip:["Let the s hiss softly. End with n and a tiny d.","Haz sonar la s suavemente. Termina con n y una d corta."]},
  {word:"song",mx:"canción",prompt:["What did the cat sing?","¿Qué cantó el gato?"],others:["a name","the alphabet"],
    tip:["Hum the last ng like the end of sing.","Haz vibrar la ng al final, como en sing."]},
  {word:"wave",mx:"ola",prompt:["What washed the stage away?","¿Qué se llevó el escenario?"],others:["rain","wind"],
    tip:["Round your lips for w. Finish with your top teeth on your lower lip for v.","Redondea los labios para la w. Para la v, toca el labio inferior con los dientes de arriba."]},
  {word:"rock",mx:"roca",prompt:["Where did Milo climb?","¿Adónde subió Milo?"],others:["tree","wall"],
    tip:["Keep your tongue off the roof of your mouth for r. Listen for the last k.","Para la r, evita tocar el paladar con la lengua. Escucha la k final."]},
  {word:"basket",mx:"canasta",prompt:["What held the warm rolls?","¿En qué iban los panes calientes?"],others:["bag","box"],
    tip:["Clap twice. Make the first beat stronger. BAS • ket.","Da dos palmadas. Marca más la primera. BAS • ket."]},
  {word:"snow",mx:"nieve",prompt:["What covered the ground around the trail?","¿Qué cubría el suelo alrededor del sendero?"],others:["grass","sand"],
    tip:["Slide straight from s to n in one breath.","Pasa de la s a la n sin agregar una vocal al principio."]},
  {word:"log",mx:"tronco",prompt:["What did the fox hop over?","¿Qué saltó la zorrita?"],others:["rock","fence"],
    tip:["Touch behind your top teeth for l. Close the back of your tongue for g.","Toca detrás de los dientes de arriba para la l. Para la g, sube la parte de atrás de la lengua."]},
  {word:"ears",mx:"orejas",prompt:["What popped up from the snow?","¿Qué salió de la nieve?"],others:["feet","hands"],
    tip:["Listen for a buzzing z at the end. Put a hand on your throat to feel it.","Escucha el zumbido final. Pon una mano en tu garganta para sentir la vibración."]},
  {word:"moon",mx:"luna",prompt:["Where was Pip reading?","¿Dónde leía Pip?"],others:["Earth","Mars"],
    tip:["Close your lips for m, then hold the long oo sound.","Cierra los labios para la m y alarga el sonido de la oo."]},
  {word:"mouse",mx:"ratón",prompt:["Which animal wanted to visit Earth?","¿Cuál animal quería visitar la Tierra?"],others:["cat","dog"],
    tip:["Start with a hum and glide from an open mouth to rounded lips. End with s.","Empieza con la boca cerrada. Ábrela y redondea los labios. Termina con s."]},
  {word:"page",mx:"página",prompt:["What was blank?","¿Qué estaba en blanco?"],others:["screen","card"],
    tip:["Listen to the ending. It sounds like the start of jump.","Escucha el final. Suena como el principio de jump."]},
  {word:"blue",mx:"azul",prompt:["What color was the planet?","¿De qué color era el planeta?"],others:["red","green"],
    tip:["Join b and l. Round your lips for the long vowel.","Une la b y la l. Redondea los labios para alargar la vocal."]},
  {word:"leaf",mx:"hoja",prompt:["What did the raindrops tap on?","¿Qué golpearon las gotas de lluvia?"],others:["roof","rock"],
    tip:["Stretch the middle vowel. Blow softly for the last f.","Alarga la vocal del centro. Sopla suavemente para la f final."]},
  {word:"frog",mx:"rana",prompt:["Which animal danced?","¿Qué animal bailó?"],others:["bird","fox"],
    tip:["Make the air flow through f and r together.","Deja que el aire fluya al unir la f y la r."]},
  {word:"quiet",mx:"en silencio",prompt:["How was the forest when the rain stopped?","¿Cómo quedó el bosque cuando paró la lluvia?"],others:["loud","busy"],
    tip:["Make two beats. The first is stronger. QUI • et.","Marca dos golpes de voz. El primero es más fuerte. QUI • et."]},
  {word:"twig",mx:"ramita",prompt:["What did Rita use to tap the leaf?","¿Qué usó Rita para tocar la hoja?"],others:["spoon","foot"],
    tip:["Round your lips right after t to make the w sound.","Redondea los labios justo después de la t para hacer el sonido de w."]},
  {word:"mushroom",mx:"hongo",prompt:["What was above the map?","¿Qué había encima del mapa?"],others:["stone","table"],
    tip:["Whisper sh in the middle. Try two beats. MUSH • room.","Haz sh suavemente en medio. Prueba dos golpes de voz. MUSH • room."]},
  {word:"tree",mx:"árbol",prompt:["Where did the path begin?","¿Dónde empezaba el camino?"],others:["river","bench"],
    tip:["Blend t and r. Finish with a long ee as you smile.","Une la t y la r. Sonríe y alarga el sonido de ee."]},
  {word:"ant",mx:"hormiga",prompt:["Who looked under the leaves?","¿Quién buscaba debajo de las hojas?"],others:["worm","bee"],
    tip:["Open your mouth for the first vowel. Link the n and t at the end.","Abre la boca para la vocal inicial. Une la n y la t al final."]},
  {word:"berry",mx:"baya",prompt:["What did the ant march to?","¿Hacia dónde marchó la hormiga?"],others:["seed","flower"],
    tip:["Two beats. Start strong and finish with a smile. BER • ry.","Dos golpes de voz. Empieza fuerte y termina con una sonrisa. BER • ry."]},
  {word:"line",mx:"línea",prompt:["What did the robot draw?","¿Qué dibujó el robot?"],others:["circle","house"],
    tip:["Listen for the vowel that sounds like the English word I. Finish with n.","Escucha la vocal que suena como la palabra inglesa I. Termina con n."]},
  {word:"shell",mx:"concha",prompt:["What marked the landing spot?","¿Qué marcó el lugar donde cayó?"],others:["stick","ball"],
    tip:["Start with sh. Touch behind your top teeth for l.","Empieza con sh. Toca detrás de los dientes de arriba para la l."]},
  {word:"knees",mx:"rodillas",prompt:["What did the robot bend?","¿Qué dobló el robot?"],others:["elbows","fingers"],
    tip:["The k is silent. Start with n and finish with a buzzing z.","La k es muda. Empieza con n y termina con un zumbido."]},
  {word:"past",mx:"más allá de",prompt:["Where did he land this time?","¿Dónde cayó esta vez?"],others:["before","beside"],
    tip:["Keep the s and the t together at the end. Stop after the t.","Une la s y la t al final. Termina justo después de la t."]},
];
export function choices(i:number) {
  const {word,others}=cards[i];
  const options=[...others];
  options.splice([1,2,0,1,0,2,1,0,2,2,0,1][i%12],0,word);
  return options;
}

export function playRange(word:Word){return cues[word];}
