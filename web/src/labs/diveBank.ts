import {units} from "./islandBank";
import {mix} from "./academyBank";
const reefs=[
 ["Turtle","Tortuga","flipper:aleta|shell:caparazón|hatchling:cría recién nacida|seagrass:pasto marino",
 "A hatchling swims over the seagrass. It moves one little flipper. A tiny bubble rolls off its shell.",
 "Una cría recién nacida nada sobre el pasto marino. Mueve una aletita. Una burbuja diminuta se desliza por su caparazón.",
 "What rolls off the shell?","A bubble","A rock","A crab"],
 ["Octopus","Pulpo","octopus:pulpo|ink:tinta|den:guarida|squeeze:pasar apretándose",
 "An octopus sees a big fish. It leaves a cloud of ink. It can squeeze through a small hole to reach its den.",
 "Un pulpo ve un pez grande. Deja una nube de tinta. Puede pasar por un agujero pequeño para llegar a su guarida.",
 "Where does the octopus hide?","In its den","In a boat","On the beach"],
 ["Butterflyfish","Pez mariposa","stripe:raya|coral:coral|fin:aleta|reef:arrecife",
 "Nico looks at the reef. A fish with a black stripe hides behind the coral. Nico can still see its yellow fin.",
 "Nico mira el arrecife. Un pez con una raya negra se esconde detrás del coral. Nico todavía puede ver su aleta amarilla.",
 "Which part is yellow?","The fin","The stripe","The coral"],
 ["Dolphin","Delfín","splash:chapoteo|whistle:silbido|pod:grupo de delfines|breathe:respirar",
 "Nico hears a whistle and a splash. A dolphin comes up to breathe. Then it swims back to its pod.",
 "Nico oye un silbido y un chapoteo. Un delfín sube a respirar. Luego regresa nadando con su grupo.",
 "Why does the dolphin come up?","To breathe","To eat a banana","To sleep on a rock"],
 ["Seahorse","Caballito de mar","tail:cola|curl:enroscar|seaweed:algas|snout:hocico",
 "A seahorse points its snout at a tiny shrimp. It can curl its tail around the seaweed. Now the waves cannot carry it away.",
 "Un caballito de mar apunta el hocico hacia un camarón diminuto. Puede enroscar la cola en las algas. Así las olas no se lo llevan.",
 "What helps the seahorse hold on?","Its tail","Its snout","The shrimp"],
 ["Whale","Ballena","whale:ballena|giant:gigante|calf:ballenato|spray:rocío",
 "A giant whale swims beside her calf. A cloud of spray rises above them. Nico spots the pair from the shore.",
 "Una ballena gigante nada junto a su ballenato. Una nube de rocío se eleva sobre ellos. Nico los ve desde la orilla.",
 "Who is beside the whale?","Her calf","Nico","A seal"],
 ["Seal","Foca","seal:foca|whiskers:bigotes|iceberg:témpano|slippery:resbaloso",
 "A seal rests on an iceberg. The ice is slippery. The seal slides into the sea and gets its whiskers wet.",
 "Una foca descansa en un témpano. El hielo está resbaloso. La foca se desliza al mar y se moja los bigotes.",
 "Why does the seal slide?","The ice is slippery.","A boat pushes it.","It has wings."],
 ["Manta ray","Mantarraya","ray:raya marina|glide:deslizarse|wing:ala|plankton:plancton",
 "A manta ray lifts one fin like a wing. Nico watches it glide through the water. It opens its mouth to eat plankton.",
 "Una mantarraya levanta una aleta como si fuera un ala. Nico la ve deslizarse por el agua. Abre la boca para comer plancton.",
 "What is the ray eating?","Plankton","Coral","Seaweed"],
 ["Hermit crab","Cangrejo ermitaño","claw:pinza|hermit crab:cangrejo ermitaño|burrow:madriguera|tide:marea",
 "The tide is going out. A hermit crab leaves its burrow. It taps a bigger shell with one claw.",
 "La marea está bajando. Un cangrejo ermitaño sale de su madriguera. Toca un caparazón más grande con una pinza.",
 "What does the crab tap?","A bigger shell","A fish","A boat"]
];
export const animals=reefs.map(([en,mx])=>[en,mx]);
const bonus=reefs.map(([, ,pairs,text,translation,q,...options])=>({
 words:pairs.split("|").map(pair=>{const [en,mx]=pair.split(":");return {en,mx}}),text,translation,q,options
}));
export const sites=(b:number)=>[...units[b].map(v=>({...v,translation:""})),...bonus];
type Stamp={best:number;again:number[];due:number;stage:number};
export type DiveBook={gems?:Record<number,number>;home?:number;pearls?:Record<number,number>;log?:Record<number,Stamp>;quiet?:boolean;last?:number;turns?:number};
export function award(book:DiveBook,id:number,misses:number[],now:number){
 const old=book.log?.[id],again=Array.from(new Set(misses));
 const early=old&&old.due>now&&!again.length;
 const stage=again.length?0:early?old.stage:Math.min(5,(old?.stage||0)+1);
 const due=early?old.due:now+[0,1,3,7,14,30][stage]*86400000;
 const best=Math.max(old?.best??0,9-again.length);
 return {...book,last:id,turns:(book.turns||0)+1,log:{...book.log,[id]:{best,again,due,stage}}}
}
export function queue(book:DiveBook,size:number,now:number){
 const log=book.log||{};
 const due=Object.keys(log).map(Number).filter(j=>log[j].due<=now).sort((a,b)=>log[a].due-log[b].due);
 const fresh=Array.from({length:size},(_,j)=>j).filter(j=>!log[j]);
 return {due,next:due[0]??fresh[0]??((book.last??-1)+1)%size}
}
export function targets(book:DiveBook,id:number){
 const weak=book.log?.[id]?.again||[];
 return mix([0,1,2,3],id+31*(book.turns||0)).sort((a,b)=>Number(weak.includes(b)||weak.includes(b+4))-Number(weak.includes(a)||weak.includes(a+4)))
}
