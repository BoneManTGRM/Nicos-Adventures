import type {T} from "./academyBank";
export type Feats={tricks?:number;wins:number;rings:number;chain:number;crowns:number};
export const emptyFeats=():Feats=>({wins:0,rings:0,chain:0,crowns:0});
export function combine(a:Feats=emptyFeats(),b:Feats=emptyFeats()):Feats{
 return {tricks:(a.tricks??0)+(b.tricks??0),wins:a.wins+b.wins,rings:a.rings+b.rings,chain:Math.max(a.chain,b.chain),crowns:a.crowns+b.crowns}
}
export function objective(mode:number,t:T){
 return mode===0?t("Finish first!","¡Llega en primer lugar!"):mode===1?t("Jump through a ring!","¡Salta por un aro!"):t("Catch 3 stars in a row!","¡Junta 3 estrellas seguidas!")
}
export const trails=[["#5cfaff","#17a2ff"],["#ffd635","#ff4921"],["#abff56","#00ffba"],["#ff75ff","#8856ff"],["#ff599a","#ffcd33","#6dffb7","#69b4ff","#ce70ff"]];
export function prizes(f:Feats,answers:number,t:T){
 return [
  {name:t("Sky","Cielo"),goal:t("Starter","Inicial"),open:true},
  {name:t("Lava","Lava"),goal:t("Win a race","Gana una carrera"),open:f.wins>0},
  {name:t("Jade","Jade"),goal:t("Jump through a ring","Salta por un aro"),open:f.rings>0},
  {name:t("Nova","Nova"),goal:t("3 stars in a row","3 estrellas seguidas"),open:f.chain>=3},
  {name:t("Rainbow","Arcoíris"),goal:t("Solve 12 English stops","Resuelve 12 retos de inglés"),open:answers>=12}
 ]
}
