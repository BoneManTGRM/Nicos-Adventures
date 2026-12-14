import type {LabId} from "../labs/workshops";
import {lessons} from "../labs/lessons";
import {bank} from "./bank";
import {blackhole} from "./modules/blackhole";
import {create} from "./modules/create";
import {discovery} from "./modules/discovery";
import {language} from "./modules/language";
import {maths} from "./modules/maths";
import {nature} from "./modules/nature";
import {world} from "./modules/world";

// Published lesson numbers are append-only. Legacy links, live rooms and saved
// family reports lack a lesson number and always resolve to the original lesson.
type Unit={title:string;steps:readonly string[];questions:readonly string[]};
export type LessonRef={lab:LabId;lesson?:number};
export const modules:Record<LabId,readonly Unit[]>={blackhole,...discovery,...language,...maths,...world,...nature,...create};
const first:Record<LabId,string>={
 blackhole:"The point of no return~El límite sin regreso",
 periodic:"The secret of water~El secreto del agua",body:"Meet your organs~Conoce tus órganos",globe:"A tale of two flags~Dos banderas",science:"Light the bulb~Enciende el foco",
 microscope:"A closer look~Mira de cerca",fluency:"Pause like a storyteller~Pausas de cuentacuentos",english:"A day at the beach~Un día en la playa",
 money:"Check my change~Revisa mi cambio",writing:"Story rescue~Rescata una historia",history:"Which came first?~¿Qué pasó primero?",
 moon:"A Moon diary~Diario lunar",clock:"How long did it take?~¿Cuánto tardó?",fractions:"Pizza twins~Pizzas gemelas",
 reading:"Follow the clues~Sigue las pistas",plants:"Grow a bean~Cultiva un frijol",water:"Follow a drop~Sigue una gota",
 numbers:"Trade ten ones~Cambia diez unidades",measure:"One length, two units~Una longitud, dos unidades",
 calendar:"Cross into next month~Pasa al siguiente mes",graphs:"Count the votes~Cuenta los votos",sentences:"Verbs in motion~Verbos en acción",
 map:"Follow the compass~Sigue la brújula",planet:"Islands from mountains~Montañas e islas",creature:"Built to survive~Listo para sobrevivir",
 drawbot:"Loop a square~Repite un cuadrado",camera:"A story in layers~Una historia en capas",sound:"Eight steps of rhythm~Ritmo en ocho pasos",
 gravity:"One drop, two worlds~Una caída, dos mundos",light:"Mix a new color~Mezcla un nuevo color",stars:"Connect the stars~Une las estrellas"
};
export const local=(s:string,es:boolean)=>{const bits=s.split("~");return es&&bits[1]?bits[1]:bits[0];};
export const lessonCount=(lab:LabId)=>modules[lab].length+1;
export const validLesson=({lab,lesson}:LessonRef)=>lesson===undefined||(Number.isInteger(lesson)&&lesson>=1&&lesson<=lessonCount(lab));
const extra=({lab,lesson=1}:LessonRef)=>modules[lab][lesson-2];
export const questionsFor=(ref:LessonRef)=>extra(ref)?.questions??bank[ref.lab];
export const lessonTitle=(ref:LessonRef,es:boolean)=>local(extra(ref)?.title??first[ref.lab],es);
export function stepsFor(ref:LessonRef,es:boolean){
 const unit=extra(ref);
 return unit?unit.steps.map(s=>local(s,es)):lessons[ref.lab][+es];
}
export const titlesFor=(lab:LabId,es:boolean)=>Array.from({length:lessonCount(lab)},(_,i)=>lessonTitle({lab,lesson:i+1},es));
export const lessonParam=(ref:LessonRef)=>(ref.lesson??1)===1?"":"&lesson="+ref.lesson;
