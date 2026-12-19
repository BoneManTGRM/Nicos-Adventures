import {elements,families,familyKeys,type ElementInfo} from "./periodicData";
import {substances,limits,metals,phase,molecules} from "./elementExperimentModel";

type Pair=readonly [string,string];
const p=(en:string,es=en):Pair=>[en,es];
export const topics={
 symbols:p("Symbols & names","Símbolos y nombres"),
 atoms:p("Inside atoms","Dentro del átomo"),
 families:p("Families & groups","Familias y grupos"),
 detective:p("Element detective","Detective de elementos"),
 molecules:p("Molecule math","Matemáticas moleculares"),
 states:p("Matter & temperature","Materia y temperatura"),
 density:p("Float or sink","Flota o se hunde"),
} as const;
export type Topic=keyof typeof topics;
export type Level=1|2|3;
export type Question={id:number;topic:Topic;level:Level;prompt:Pair;choices:Pair[];correct:number;why:Pair;hint:Pair;element?:number};
type Draft=Omit<Question,"choices"|"correct">&{answer:Pair;wrong:Pair[]};
function shuffled<T>(items:readonly T[],seed:number):T[]{
 const out=[...items]; let s=seed>>>0;
 for(let i=out.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
function make(d:Draft):Question{
 const {answer,wrong,...rest}=d;
 const choices=shuffled([answer,...wrong.filter(o=>o[0]!==answer[0]&&o[1]!==answer[1])].filter((o,i,a)=>a.findIndex(x=>x[0]===o[0]||x[1]===o[1])===i).slice(0,4),d.id);
 if(choices.length!==4)throw new Error("Incomplete chemistry choices: "+d.id);
 return {...rest,choices,correct:choices.indexOf(answer)};
}
const nums=(n:number,max=118)=>Array.from({length:max},(_,i)=>i+1).filter(x=>x!==n).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n)||a-b).slice(0,3).map(x=>p(String(x)));
const name=(e:ElementInfo)=>e.name;
const sym=(e:ElementInfo)=>p(e.symbol);
const other=(e:ElementInfo,format:(e:ElementInfo)=>Pair)=>shuffled(elements.filter(o=>o.number!==e.number),e.number*997).slice(0,3).map(format);
const bank:Question[]=[];
function add(d:Draft){bank.push(make(d));}
for(const e of elements){
 const n=e.number,s=e.symbol,l:Level=n<=20?1:n<=54?2:3;
 const explain=p(s+" is "+e.name[0]+", atomic number "+n+".",s+" es "+e.name[1]+", número atómico "+n+".");
 const base={element:n,level:l};
 add({...base,id:1000+n,topic:"symbols",prompt:p("Which element is "+s+"?","¿Qué elemento es "+s+"?"),answer:name(e),wrong:other(e,name),why:explain,hint:p("Its name begins with "+e.name[0][0]+".","Su nombre empieza con "+e.name[1][0]+".")});
 add({...base,id:2000+n,topic:"symbols",prompt:p("What is the symbol for "+e.name[0]+"?","¿Cuál es el símbolo de "+e.name[1]+"?"),answer:sym(e),wrong:other(e,sym),why:explain,hint:p("The symbol starts with "+s[0]+".","El símbolo empieza con "+s[0]+".")});
 add({...base,id:3000+n,topic:"atoms",prompt:p("How many protons are in "+s+"?","¿Cuántos protones tiene "+s+"?"),answer:p(String(n)),wrong:nums(n),why:p("Atomic number counts protons: "+n+".","El número atómico cuenta protones: "+n+"."),hint:p("Protons = atomic number.","Protones = número atómico.")});
 add({...base,id:4000+n,topic:"atoms",prompt:p("A neutral "+s+" atom has "+n+" protons. How many electrons?","Un átomo neutro de "+s+" tiene "+n+" protones. ¿Cuántos electrones?"),answer:p(String(n)),wrong:nums(n),why:p("A neutral atom has equal numbers of protons and electrons.","Un átomo neutro tiene igual número de protones y electrones."),hint:p("The positive and negative charges balance.","Las cargas positivas y negativas se equilibran.")});
 add({...base,id:5000+n,topic:"families",prompt:p("Which family contains "+s+" in our table?","¿A qué familia pertenece "+s+" en nuestra tabla?"),answer:p(families[e.family][0],families[e.family][1]),wrong:shuffled(familyKeys.filter(f=>f!==e.family),n).slice(0,3).map(f=>p(families[f][0],families[f][1])),why:p(s+" is classified here as "+families[e.family][0]+".",s+" se clasifica aquí en "+families[e.family][1]+"."),hint:p("Find its color in the table legend.","Busca su color en la clave de la tabla.")});
 add({...base,id:6000+n,topic:"families",prompt:p("Which period (row) contains "+s+"?","¿En qué período (fila) está "+s+"?"),answer:p(String(e.period)),wrong:nums(e.period,7),why:p(s+" is in period "+e.period+".",s+" está en el período "+e.period+"."),hint:p("Periods run left to right.","Los períodos van de izquierda a derecha.")});
 if(e.group!==null)add({...base,id:7000+n,topic:"families",level:2,prompt:p("Which numbered group contains "+s+"?","¿En qué grupo numerado está "+s+"?"),answer:p(String(e.group)),wrong:nums(e.group,18),why:p(s+" belongs to group "+e.group+".",s+" pertenece al grupo "+e.group+"."),hint:p("Groups are numbered columns.","Los grupos son columnas numeradas.")});
 add({...base,id:8000+n,topic:"detective",prompt:p("Find element number "+n+".","Encuentra el elemento número "+n+"."),answer:name(e),wrong:other(e,name),why:explain,hint:p("Its symbol is "+s+".","Su símbolo es "+s+".")});
 add({...base,id:9000+n,topic:"atoms",level:n<=20?2:3,prompt:p("How many occupied electron shells does neutral "+s+" have in this model?","¿Cuántas capas electrónicas ocupadas tiene "+s+" neutro en este modelo?"),answer:p(String(e.shells.length)),wrong:nums(e.shells.length,7),why:p("Its shell counts are "+e.shells.join(", ")+".","Sus electrones por capa son "+e.shells.join(", ")+"."),
 hint:p("Count the shells, not the electrons.","Cuenta las capas, no los electrones.")});
}
const mysteries:readonly [number,string,string][]=[
 [2,"I make some birthday balloons rise. Who am I?","Hago subir algunos globos de cumpleaños. ¿Quién soy?"],
 [6,"Diamonds and pencil graphite are both made of me.","Los diamantes y el grafito del lápiz están hechos de mí."],
 [29,"I am a reddish metal often used in electrical wires.","Soy un metal rojizo común en cables eléctricos."],
 [14,"I am used in many computer chips.","Se me usa en muchos chips de computadora."],
 [10,"My gas glows red-orange in a traditional sign.","Mi gas brilla rojo anaranjado en un letrero tradicional."],
 [26,"I am the main element in steel.","Soy el elemento principal del acero."],
 [79,"I am a yellow precious metal with symbol Au.","Soy un metal precioso amarillo con símbolo Au."],
 [3,"My ions move in many rechargeable phone batteries.","Mis iones se mueven en muchas baterías recargables de celular."],
 [8,"I make up about one fifth of dry air as O₂.","Formo cerca de una quinta parte del aire seco como O₂."],
 [7,"My pairs of atoms make up most dry air.","Mis pares de átomos forman la mayor parte del aire seco."],
 [1,"I am the lightest element and fuel the Sun.","Soy el elemento más ligero y el combustible del Sol."],
 [4,"I am found in the mineral that forms emeralds.","Estoy en el mineral que forma las esmeraldas."],
];
for(const [n,en,es] of mysteries){const e=elements[n-1];add({id:10000+n,topic:"detective",level:1,element:n,prompt:p(en,es),answer:name(e),wrong:other(e,name),why:e.fact,hint:p("Look for "+e.symbol+".","Busca "+e.symbol+".")});}
for(const [i,m] of molecules.entries()){
 for(let x=1;x<=10;x++){
  const n=m.sites.length*x;
  add({id:11000+i*100+x,topic:"molecules",level:x===1?1:x<=4?2:3,prompt:p("How many atoms are in "+x+" × "+m.formula+"?","¿Cuántos átomos hay en "+x+" × "+m.formula+"?"),answer:p(String(n)),wrong:nums(n),why:p("Each molecule has "+m.sites.length+" atoms. "+x+" × "+m.sites.length+" = "+n+".","Cada molécula tiene "+m.sites.length+" átomos. "+x+" × "+m.sites.length+" = "+n+"."),hint:p("Count the atoms in one molecule, then multiply.","Cuenta los átomos de una molécula y multiplica.")});
 }
}
const states={solid:p("Solid","Sólido"),liquid:p("Liquid","Líquido"),gas:p("Gas","Gas"),fusion:p("Solid + liquid","Sólido + líquido"),boiling:p("Liquid + gas","Líquido + gas")};
for(const [i,s] of substances.entries()){
 const {min,middle,max}=limits(s);
 for(const [j,temp] of [min,middle,max,s.melt,s.boil].entries()){
 const state=phase(s,temp), answer=states[state];
 add({id:12000+i*100+j,topic:"states",level:j<3?i===0?1:2:3,prompt:p("At sea-level pressure, what state is "+s.symbol+" at "+temp/10+" °C?","A nivel del mar, ¿en qué estado está "+s.symbol+" a "+temp/10+" °C?"),answer,wrong:Object.values(states).filter(a=>a!==answer).slice(0,3),why:p("In this rounded model, melting is at "+s.melt/10+" °C and boiling at "+s.boil/10+" °C.","En este modelo redondeado, la fusión es a "+s.melt/10+" °C y la ebullición a "+s.boil/10+" °C."),hint:p("Compare temperature with melting and boiling points.","Compara la temperatura con los puntos de fusión y ebullición.")});
 }
}
for(const [i,m] of metals.entries()){
 const v=Math.ceil(m.density);
 add({id:13000+i*100,topic:"density",level:2,element:m.n,prompt:p("A sealed box has "+m.density+" g of "+m.symbol+". What is the smallest whole-number volume in cm³ that floats in water?","Una caja sellada tiene "+m.density+" g de "+m.symbol+". ¿Cuál es el menor volumen entero en cm³ que flota en agua?"),answer:p(String(v)),wrong:nums(v),why:p("Density = mass ÷ volume. Below 1 g/cm³ floats in this model; air mass is ignored.","Densidad = masa ÷ volumen. Menos de 1 g/cm³ flota en este modelo; se omite la masa del aire."),hint:p("Volume must be greater than mass when water density is 1 g/cm³.","El volumen debe superar la masa si la densidad del agua es 1 g/cm³.")});
}
for(let i=1;i<=24;i++){
 const density=1+(i%8),volume=1+Math.floor(i/2),mass=volume*density;
 add({id:14000+i,topic:"density",level:i<=5?1:i<=16?2:3,prompt:p("Mass "+mass+" g; volume "+volume+" cm³. What is the density (g/cm³)?","Masa "+mass+" g; volumen "+volume+" cm³. ¿Cuál es la densidad (g/cm³)?"),answer:p(String(density)),wrong:nums(density,10),why:p(mass+" ÷ "+volume+" = "+density+" g/cm³.",mass+" ÷ "+volume+" = "+density+" g/cm³."),hint:p("Divide mass by volume.","Divide la masa entre el volumen.")});
}
export const questions=bank;
export function round(topic:Topic|"mixed",level:Level|"all",count:number,mastered:readonly number[],seed:number){
 const pool=questions.filter(q=>(topic==="mixed"||q.topic===topic)&&(level==="all"||q.level===level));
 const ids=new Set(mastered);
 const order=shuffled(pool,seed);
 return [...order.filter(q=>!ids.has(q.id)),...order.filter(q=>ids.has(q.id))].slice(0,count);
}
export function points(streak:number,hinted:boolean,level:Level,correct:boolean){
 return correct?(hinted?5:10*level+Math.min(Math.max(0,streak-1),4)*5):0;
}
