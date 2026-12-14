import type { Friend, Place, Action } from "./WordArt";

type Pair=[string,string];
type Question={
  ask:Pair;
  choices:[Pair,Pair,Pair];
  correct:0|1|2;
  clue:0|1|2|3;
  why:Pair;
};
type Story={
  title:Pair;
  art:[Friend,Place,Action];
  lines:[Pair,Pair,Pair,Pair];
  questions:[Question,Question];
};

export const shelf:Story[]=[
  {
    title:["The sandy stage","El escenario de arena"],
    art:["cat","beach","sing"],
    lines:[
      ["Milo made a stage out of sand.","Milo hizo un escenario de arena."],
      ["The cat sang a song for three little crabs.","El gato les cantó una canción a tres cangrejitos."],
      ["A wave washed his stage away.","Una ola se llevó su escenario."],
      ["Milo climbed onto a tall rock and sang the next verse.","Milo se subió a una roca alta y cantó la siguiente estrofa."],
    ],
    questions:[
      {ask:["Who came to hear Milo?","¿Quiénes fueron a escuchar a Milo?"],choices:[["Two cats","Dos gatos"],["Three crabs","Tres cangrejos"],["Four fish","Cuatro peces"]],correct:1,clue:1,
        why:["The crabs were his audience.","Los cangrejos eran su público."]},
      {ask:["What did Milo do when he lost his stage?","¿Qué hizo Milo cuando perdió su escenario?"],choices:[["Went home","Se fue a casa"],["Made a sandcastle","Hizo un castillo"],["Found a new place to sing","Buscó otro lugar para cantar"]],correct:2,clue:3,
        why:["Milo kept singing from the rock.","Milo siguió cantando desde la roca."]},
    ],
  },
  {
    title:["A snowy shortcut","Un atajo en la nieve"],
    art:["fox","snow","jump"],
    lines:[
      ["Paz the fox had a basket of warm rolls for Grandpa.","Paz, la zorrita, llevaba una canasta de pan caliente para su abuelo."],
      ["She found a short trail in the snow.","Encontró un camino corto en la nieve."],
      ["She hopped over a log and landed in a soft white pile.","Saltó un tronco y cayó en un montón de nieve suave."],
      ["Grandpa opened his door and two pointy ears popped up from the snow!","Su abuelo abrió la puerta y ¡dos orejas puntiagudas salieron de la nieve!"],
    ],
    questions:[
      {ask:["What did Paz jump over?","¿Qué saltó Paz?"],choices:[["A log","Un tronco"],["A basket","Una canasta"],["A door","Una puerta"]],correct:0,clue:2,
        why:["She landed in the snow after the log.","Después del tronco, cayó en la nieve."]},
      {ask:["Whose ears did Grandpa see?","¿De quién eran las orejas que vio el abuelo?"],choices:[["A rabbit’s","De un conejo"],["Paz’s","De Paz"],["A cat’s","De un gato"]],correct:1,clue:2,
        why:["Paz had just landed in that pile.","Paz acababa de caer en ese montón de nieve."]},
    ],
  },
  {
    title:["The last page","La última página"],
    art:["robot","moon","read"],
    lines:[
      ["Pip the robot read a book on the Moon.","Pip, el robot, leía un libro en la Luna."],
      ["A tiny mouse in the story wanted to visit Earth.","En el cuento, un ratoncito quería visitar la Tierra."],
      ["But the last page was blank!","¡Pero la última página estaba en blanco!"],
      ["Pip drew a little mouse waving from a blue planet.","Pip dibujó a un ratoncito que saludaba desde un planeta azul."],
    ],
    questions:[
      {ask:["Where was Pip reading?","¿Dónde leía Pip?"],choices:[["On a train","En un tren"],["In a tree","En un árbol"],["On the Moon","En la Luna"]],correct:2,clue:0,
        why:["Pip was on the Moon, looking at a book.","Pip estaba en la Luna con su libro."]},
      {ask:["Why did Pip draw a picture in the book?","¿Por qué hizo Pip un dibujo en el libro?"],choices:[["To give it an ending","Para darle un final"],["To mark a recipe","Para marcar una receta"],["To build a rocket","Para construir un cohete"]],correct:0,clue:2,
        why:["The blank page needed an ending.","A la página en blanco le faltaba un final."]},
    ],
  },
  {
    title:["The forest beat","El ritmo del bosque"],
    art:["frog","woods","dance"],
    lines:[
      ["Raindrops tapped on a big green leaf.","Las gotas de lluvia golpeaban una gran hoja verde."],
      ["Rita the frog danced to the beat.","La rana Rita bailó al ritmo de las gotas."],
      ["When the rain stopped, the forest went quiet.","Cuando dejó de llover, el bosque quedó en silencio."],
      ["Rita tapped the leaf with a twig and the dance went on.","Rita golpeó la hoja con una ramita y el baile continuó."],
    ],
    questions:[
      {ask:["What made the first beat?","¿Qué produjo el primer ritmo?"],choices:[["Little feet","Unos pies"],["Raindrops","Las gotas de lluvia"],["A twig","Una ramita"]],correct:1,clue:0,
        why:["First the rain tapped on the leaf.","Primero la lluvia golpeó la hoja."]},
      {ask:["Which object became Rita’s drum?","¿Qué objeto usó Rita como tambor?"],choices:[["A rock","Una roca"],["A twig","Una ramita"],["A leaf","Una hoja"]],correct:2,clue:3,
        why:["She hit the leaf with a twig, just like a drumstick.","Golpeó la hoja con una ramita como si fuera una baqueta."]},
    ],
  },
  {
    title:["The tiny map","El mapa diminuto"],
    art:["fox","woods","read"],
    lines:[
      ["Sol the fox found a tiny map under a mushroom.","Sol, la zorrita, encontró un mapa diminuto debajo de un hongo."],
      ["It showed a path from a tree to a red berry.","El mapa mostraba un camino de un árbol a una baya roja."],
      ["An ant ran by, looking under every leaf.","Una hormiga pasó corriendo y buscó debajo de cada hoja."],
      ["Sol gave her the map and the ant marched straight to the berry.","Sol le dio el mapa y la hormiga marchó directo a la baya."],
    ],
    questions:[
      {ask:["Where did Sol find the map?","¿Dónde encontró Sol el mapa?"],choices:[["Under a mushroom","Debajo de un hongo"],["On a branch","En una rama"],["Inside a berry","Dentro de una baya"]],correct:0,clue:0,
        why:["A mushroom was growing over it.","Había un hongo encima del mapa."]},
      {ask:["What did the map help the ant find?","¿Qué encontró la hormiga con ayuda del mapa?"],choices:[["A green leaf","Una hoja verde"],["A red berry","Una baya roja"],["A nest","Un nido"]],correct:1,clue:3,
        why:["She went straight to the berry after getting the map.","Con el mapa fue directo a la baya."]},
    ],
  },
  {
    title:["A very long jump","Un salto muy largo"],
    art:["robot","beach","jump"],
    lines:[
      ["Nube the robot drew a line in the sand.","Nube, el robot, trazó una línea en la arena."],
      ["He jumped from the line and put a shell where he landed.","Saltó desde la línea y puso una concha donde cayó."],
      ["For his next jump, he bent his knees and swung his arms.","Para su siguiente salto, dobló las rodillas y movió los brazos."],
      ["This time he landed far past the shell!","¡Esta vez cayó mucho más allá de la concha!"],
    ],
    questions:[
      {ask:["What marked the first jump?","¿Con qué marcó su primer salto?"],choices:[["A flag","Una bandera"],["A bucket","Una cubeta"],["A shell","Una concha"]],correct:2,clue:1,
        why:["Nube left a shell at his landing spot.","Nube dejó una concha donde cayó."]},
      {ask:["Which jump was longer?","¿Cuál salto fue más largo?"],choices:[["The second jump","El segundo"],["The first jump","El primero"],["They were equal","Fueron iguales"]],correct:0,clue:3,
        why:["He went past the mark on his second try.","En su segundo intento pasó la marca."]},
    ],
  },
];
