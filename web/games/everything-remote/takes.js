import {pose,subjects} from './director.js';

const frozen=a=>a.rate===0;
const stoppedInAir=a=>frozen(a)&&pose(a).air>.145;
const linedUp=(a,x,y)=>frozen(a)&&Math.hypot(pose(a).x-x,pose(a).y-y)<.085;

export const takes=[
  {target:'skater',
   text:['Freeze just the skater in red.','Congela solo al patinador de rojo.'],
   hint:['Tap the skater or choose him on the green display. Press the yellow Pause button. Leave the others moving.',
     'Toca al patinador o elígelo en la pantalla verde. Pulsa Pausa y deja a los demás en movimiento.'],
   win:c=>frozen(c.skater)&&subjects.slice(1).every(id=>!frozen(c[id]))},
  {target:'ball',
   text:['Catch the ball high in the air.','Congela el balón en el aire.'],
   hint:['Select the ball. Try Slow, then Pause near the top of the bounce. You can also drag it up.',
     'Elige el balón. Pulsa Lento y luego Pausa en lo alto del rebote. También puedes arrastrarlo hacia arriba.'],
   win:c=>stoppedInAir(c.ball)&&pose(c.ball).y<.64},
  {target:'car',
   text:['Rewind the car. Speed up the dog.','Rebobina el coche y acelera al perro.'],
   hint:['Use Rewind on the blue car. Now tap the dog and press Fast. You can switch targets without losing a power.',
     'Pulsa Atrás para el coche azul. Luego toca al perro y pulsa Rápido. Cada uno conserva su poder.'],
   win:c=>c.car.rate<0&&c.dog.rate>1},
  {target:'dog',
   text:['Double the dog. Halve the car.','Perro al doble y coche a la mitad.'],
   hint:['Hold Size + on the dog to reach 200%. Use Size − on the car to reach 50% or less.',
     'Usa Tamaño + para que el perro llegue al 200 %. Usa Tamaño − en el coche hasta el 50 % o menos.'],
   win:c=>c.dog.size>=2&&c.car.size<=.5},
  {target:'roller',
   text:['Freeze a roller jump at the beach.','Congela un salto de patines en la playa.'],
   hint:['Change to CH 02. Select the woman in teal, press Jump, then Pause at the top of her jump.',
     'Cambia al canal 02. Elige a la patinadora, pulsa Salto y luego Pausa en lo alto.'],
   win:(c,s)=>s.channel===1&&stoppedInAir(c.roller)},
  {target:'ball',channel:1,mark:[.5,.34,.078],
   text:['Put the ball in the golden circle.','Pon el balón en el círculo dorado.'],
   hint:['Drag the ball until it covers the circle, or press Pause and use the arrows. Keep it at normal size.',
     'Arrastra el balón sobre el círculo o pulsa Pausa y usa las flechas. Déjalo a tamaño normal.'],
   win:c=>linedUp(c.ball,.5,.39)&&c.ball.size===1},
  {target:'world',channel:1,
   text:['Freeze everyone except the dog.','Congela a todos menos al perro.'],
   hint:['Select All and press Pause. Switch to the dog and press Play. Look closely at the waves.',
     'Elige Todo y pulsa Pausa. Luego elige al perro y pulsa Play. Mira las olas.'],
   win:(c,s)=>frozen(s.world)&&c.dog.rate!==0&&subjects.every(id=>id==='dog'||frozen(c[id]))},
  {target:'world',channel:1,
   text:['Run the city rain in reverse.','Haz que la lluvia suba en la ciudad.'],
   hint:['Change to CH 03. Choose All and press Rewind. The entire city will run backward.',
     'Cambia al canal 03. Pulsa Todo y luego Atrás. Toda la ciudad se moverá al revés.'],
   win:(c,s)=>s.channel===2&&s.world.rate<0&&subjects.every(id=>c[id].rate<0)},
  {target:'car',channel:2,
   text:['Make the car silent and 4× faster.','Silencia el coche y aceléralo a 4×.'],
   hint:['Select the car. Use the remote’s Mute key and press Fast twice. The speaker at the top controls the entire game.',
     'Elige el coche. Pulsa Mudo en el control y dos veces Rápido. La bocina de arriba controla el audio de todo el juego.'],
   win:c=>c.car.muted&&c.car.rate===4},
  {target:'skater',channel:2,
   text:['Give the dog the skater’s moves.','Dale al perro los pasos del patinador.'],
   hint:['Select the red skater. Press Rec, move for a second, then press Stop. Select the dog and hit Copy.',
     'Elige al patinador de rojo. Pulsa Grabar, muévelo un segundo y pulsa Fin. Elige al perro y pulsa Copiar.'],
   win:c=>c.dog.loop?.source==='skater'&&c.dog.loop.span>=.5},
  {target:'skater',channel:2,
   text:['Freeze both skaters midair, side by side.','Congela a los dos en el aire, lado a lado.'],
   hint:['Jump and pause each skater separately. Use the arrows or drag them until their wheels are level, with space between them.',
     'Haz que salten y páusalos por separado. Arrástralos o usa las flechas para nivelar sus ruedas sin juntarlos.'],
   win:c=>stoppedInAir(c.skater)&&stoppedInAir(c.roller)&&Math.abs(pose(c.skater).y-pose(c.roller).y)<.095&&Math.abs(pose(c.skater).x-pose(c.roller).x)>.23},
  {target:'world',channel:2,
   text:['Three airborne stars over the plaza.','Tres estrellas en el aire sobre la plaza.'],
   hint:['Return to CH 01. Select All, press Jump, then freeze both skaters and the dog in midair. Set just the ball to Slow.',
     'Vuelve al canal 01. Elige Todo, pulsa Salto y congela a los dos patinadores y al perro en el aire. Pon solo el balón en Lento.'],
   win:(c,s)=>s.channel===0&&[c.roller,c.skater,c.dog].every(stoppedInAir)&&c.ball.rate===.25}
];

const key='nicos-world.everything-remote.v1';
export function readStars(){
  try{
    const value=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(value))return new Set(value.filter(i=>Number.isInteger(i)&&takes[i]));
  }catch{}
  return new Set();
}
export function saveStars(stars){
  try{localStorage.setItem(key,JSON.stringify([...stars]))}catch{}
}
