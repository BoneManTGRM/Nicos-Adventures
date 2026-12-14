export const labs=["circuit","magnets","weather","mirror","lever"] as const;
export type Lab=typeof labs[number];
export type Trial = {closed:boolean; cells:number; flip:boolean; gap:number; degrees:number;
  wet:boolean; windy:boolean; angle:number; target:number; red:number; blue:number; left:number; right:number};
export const defaults:Trial={
  closed:true,cells:1,flip:false,gap:2,degrees:8,wet:true,windy:false,
  angle:35,target:55,red:2,blue:1,left:2,right:3
};
export const targets=[20,35,55,70];
export const voltage=(s:Trial)=>1.5*s.cells;
export const lever=(s:Trial)=>Math.sign(s.red*s.left-s.blue*s.right);
export const precipitation=(s:Trial)=>!s.wet?"clear":s.degrees<0?"snow":s.degrees>2?"rain":"mix";
export const hit=(s:Trial)=>s.angle===s.target;
export const beam=(angle:number)=>{
  const theta=angle*Math.PI/180;
  return [Math.sin(theta)*255,Math.cos(theta)*255];
};

export function experiment(lab:Lab,s:Trial,es:boolean){
  const t=(en:string,mx:string)=>es?mx:en;
  switch(lab){
    case "circuit":
      return {
        question:t("Can a second cell light the bulb when the switch is open?","¿Con dos pilas se prende el foco si el interruptor está abierto?"),
        setup:t(s.closed?"Closed":"Open",s.closed?"Cerrado":"Abierto")+" · "+voltage(s)+" V",
        result:!s.closed?t("Off","Apagado"):s.cells===1?t("On","Encendido"):t("Brighter","Más brillo"),
        why:s.closed?t("The loop is complete. In this model, two cells in a row give more voltage and a brighter glow.",
          "El circuito está completo. En este modelo, dos pilas en serie dan más voltaje y más brillo."):
          t("The gap breaks the loop. Even with two cells, no current can flow through the bulb.",
          "El espacio interrumpe el circuito. Ni con dos pilas pasa corriente por el foco.")
      };
    case "magnets":
      return {
        question:t("Flip the blue end toward the other blue end. Which way will the cart roll?","Enfrenta las dos puntas azules. ¿Hacia dónde irá el carrito?"),
        setup:(s.flip?"S + S":"S + N")+" · "+[t("near","cerca"),t("middle","medio"),t("far","lejos")][s.gap-1],
        result:s.flip?t("Push apart","Se repelen"):t("Pull together","Se atraen"),
        why:t("N is north. S is south. Like poles push apart. Opposite poles pull together. The force gets weaker as the gap grows.",
          "N es norte y S es sur. Polos iguales se repelen. Polos opuestos se atraen. Al separarlos, la fuerza disminuye.")
      };
    case "weather": {
      const kind=precipitation(s);
      return {
        question:t("Cool the air below zero. What happens when you take the cloud away?","Enfría el aire a menos de cero grados. ¿Qué pasa si quitas la nube?"),
        setup:s.degrees+" °C · "+(s.wet?t("wet","húmedo"):t("dry","seco"))+" · "+(s.windy?t("windy","viento"):t("calm","calma")),
        result:kind==="clear"?t("Clear","Despejado"):kind==="snow"?t("Snow","Nieve"):kind==="rain"?t("Rain","Lluvia"):t("Rain & snow","Lluvia y nieve"),
        why:t("In this model, snowflakes from a cloud melt into rain in warm air. In the real sky, the temperature all along the way matters.",
          "En este modelo, el aire cálido derrite los copos y caen gotas. En el cielo real importa la temperatura de todo el recorrido.")
      };
    }
    case "mirror":
      return {
        question:t("Can you bounce the light into the star?","¿Puedes hacer que la luz rebote hacia la estrella?"),
        setup:t("Star ","Estrella ")+s.target+"° · "+t("In ","Entrada ")+s.angle+"°",
        result:hit(s)?t("Star lit!","¡Brilla!"):t("Out ","Salida ")+s.angle+"°",
        why:t("The light bounces off the mirror at the same angle it arrives. Measure both angles from the dashed line.",
          "El rayo se refleja en el espejo con el mismo ángulo con el que llega. Mide los dos ángulos desde la línea punteada.")
      };
    case "lever":
      return {
        question:t("Can one blue block balance two red ones?","¿Puede un bloque azul equilibrar dos rojos?"),
        setup:s.red+" × "+s.left+"   ↔   "+s.blue+" × "+s.right,
        result:lever(s)===0?t("Balanced","Equilibrio"):lever(s)>0?t("Red sinks","Baja el rojo"):t("Blue sinks","Baja el azul"),
        why:t("Count equal blocks × spaces from the pivot. The bigger total tips down. Equal totals balance.",
          "Multiplica los bloques iguales por los espacios al centro. Baja el lado con más puntos. Si empatan, se equilibran.")
      };
  }
}
