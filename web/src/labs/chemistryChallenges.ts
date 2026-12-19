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
 ions:p("Ions & isotopes","Iones e isótopos"),
 orbitals:p("Electron orbitals & trends","Orbitales y tendencias"),
 moles:p("Moles & solutions","Moles y disoluciones"),
 reactions:p("Reactions & equations","Reacciones y ecuaciones"),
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
// Advanced questions follow introductory general chemistry concepts:
// https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism
// https://openstax.org/books/chemistry-2e/pages/6-4-electronic-structure-of-atoms-electron-configurations
// Values in calculation questions are provided explicitly; no home lab procedures.
const isotopes:readonly [number,number][]=[[1,1],[1,2],[1,3],[2,3],[2,4],[5,10],[5,11],[6,12],[6,13],[6,14],[7,14],[7,15],[8,16],[8,17],[8,18],[9,19],[10,20],[10,21],[10,22],[11,23],[12,24],[12,25],[12,26],[13,27],[14,28],[14,29],[14,30],[15,31],[16,32],[16,33],[16,34],[17,35],[17,37],[18,36],[18,38],[18,40],[19,39],[19,41],[20,40],[20,44],[26,54],[26,56],[26,57],[26,58],[29,63],[29,65],[35,79],[35,81]];
const numberChoices=(n:number)=>[n>0?n-1:n+3,n+1,n+2].map(v=>p(String(v)));
for(const [i,[z,a]] of isotopes.entries()){
 const s=elements[z-1].symbol,n=a-z;
 add({id:15001+i,topic:"ions",level:i<10?1:2,element:z,prompt:p(s+"-"+a+" has "+z+" protons and mass number "+a+". How many neutrons? ",s+"-"+a+" tiene "+z+" protones y número másico "+a+". ¿Cuántos neutrones?"),answer:p(String(n)),wrong:numberChoices(n),why:p("Neutrons = mass number − protons: "+a+" − "+z+" = "+n+".","Neutrones = número másico − protones: "+a+" − "+z+" = "+n+"."),hint:p("Subtract the proton count from the mass number.","Resta los protones del número másico.")});
}
const ions:readonly [number,number,string][]=[[3,1,"Li⁺"],[9,-1,"F⁻"],[8,-2,"O²⁻"],[11,1,"Na⁺"],[12,2,"Mg²⁺"],[13,3,"Al³⁺"],[17,-1,"Cl⁻"],[19,1,"K⁺"],[20,2,"Ca²⁺"],[26,2,"Fe²⁺"],[26,3,"Fe³⁺"],[29,1,"Cu⁺"],[29,2,"Cu²⁺"],[30,2,"Zn²⁺"],[35,-1,"Br⁻"],[47,1,"Ag⁺"],[53,-1,"I⁻"],[56,2,"Ba²⁺"]];
for(const [i,[z,charge,s]] of ions.entries()){
 const n=z-charge;
 add({id:15101+i,topic:"ions",level:i<5?1:2,element:z,prompt:p(s+" has "+z+" protons. How many electrons? ",s+" tiene "+z+" protones. ¿Cuántos electrones?"),answer:p(String(n)),wrong:numberChoices(n),why:p("Electrons = protons − signed charge: "+z+" − ("+charge+") = "+n+".","Electrones = protones − carga con signo: "+z+" − ("+charge+") = "+n+"."),hint:p("Positive ions lost electrons; negative ions gained electrons.","Los iones positivos perdieron electrones; los negativos ganaron electrones.")});
}
for(let i=1;i<=20;i++){
 const light=20+i,heavy=light+2,abundance=i*4,avg=(light*abundance+heavy*(100-abundance))/100;
 const fmt=(n:number)=>p(n.toFixed(2)+" u");
 add({id:15200+i,topic:"ions",level:3,prompt:p("A fictional element has isotope masses "+light+" u ("+abundance+"%) and "+heavy+" u ("+(100-abundance)+"%). Find its average atomic mass.","Un elemento ficticio tiene masas isotópicas "+light+" u ("+abundance+"%) y "+heavy+" u ("+(100-abundance)+"%). Calcula su masa atómica promedio."),answer:fmt(avg),wrong:[fmt(avg+.30),fmt(avg-.30),fmt(avg+.60)],why:p("Multiply each mass by its fractional abundance, then add: "+avg.toFixed(2)+" u.","Multiplica cada masa por su abundancia fraccionaria y suma: "+avg.toFixed(2)+" u."),hint:p("Convert percentages to decimals; calculate a weighted mean.","Convierte los porcentajes en decimales; calcula un promedio ponderado.")});
}
const configs=["1s¹","1s²","[He] 2s¹","[He] 2s²","[He] 2s² 2p¹","[He] 2s² 2p²","[He] 2s² 2p³","[He] 2s² 2p⁴","[He] 2s² 2p⁵","[He] 2s² 2p⁶","[Ne] 3s¹","[Ne] 3s²","[Ne] 3s² 3p¹","[Ne] 3s² 3p²","[Ne] 3s² 3p³","[Ne] 3s² 3p⁴","[Ne] 3s² 3p⁵","[Ne] 3s² 3p⁶","[Ar] 4s¹","[Ar] 4s²"];
for(const [i,config] of configs.entries()){
 const e=elements[i];
 add({id:15301+i,topic:"orbitals",level:3,element:e.number,prompt:p("Choose the ground-state electron configuration of neutral "+e.symbol+".","Elige la configuración electrónica del estado fundamental de "+e.symbol+" neutro."),answer:p(config),wrong:shuffled(configs.filter(c=>c!==config),i+17).slice(0,3).map(c=>p(c)),why:p(config+" accounts for all "+e.number+" electrons; s subshells hold up to 2 and p up to 6.",config+" representa sus "+e.number+" electrones; las subcapas s admiten hasta 2 y las p hasta 6."),hint:p("Count the electrons, including the bracketed noble-gas core.","Cuenta los electrones, incluyendo los del gas noble entre corchetes.")});
}
const concept=(id:number,topic:Topic,level:Level,en:string,es:string,a:Pair,w:Pair[],why:Pair,hint:Pair)=>add({id,topic,level,prompt:p(en,es),answer:a,wrong:w,why,hint});
concept(15401,"orbitals",1,"Where are electrons found?","¿Dónde se encuentran los electrones?",p("Around the nucleus","Alrededor del núcleo"),[p("Inside protons","Dentro de los protones"),p("Inside neutrons","Dentro de los neutrones"),p("Only in the center","Solo en el centro")],p("Electrons occupy regions around the nucleus, not fixed tracks.","Los electrones ocupan regiones alrededor del núcleo, no órbitas fijas."),p("Think of the atom model.","Piensa en el modelo del átomo."));
for(const [i,[sub,cap]] of ([["s",2],["p",6],["d",10],["f",14]] as const).entries()){
 add({id:15410+i,topic:"orbitals",level:2,prompt:p("Maximum electrons in a "+sub+" subshell?","¿Máximo de electrones en una subcapa "+sub+"?"),answer:p(String(cap)),wrong:[2,6,10,14].filter(x=>x!==cap).map(x=>p(String(x))),why:p("Each orbital holds at most two electrons; a "+sub+" subshell holds up to "+cap+".","Cada orbital admite hasta dos electrones; una subcapa "+sub+" admite hasta "+cap+"."),hint:p("Multiply the number of orbitals by two.","Multiplica el número de orbitales por dos.")});
}
const trends:readonly [string,string,string,string,string,string][]=[
 ["Atomic radius across a period, in general?","¿Radio atómico a lo largo de un período, en general?","Decreases","Disminuye","Increasing effective nuclear attraction draws electrons closer.","La mayor atracción nuclear efectiva acerca los electrones."],
 ["Atomic radius down a group, in general?","¿Radio atómico al bajar por un grupo, en general?","Increases","Aumenta","Additional occupied shells increase size.","Las capas ocupadas adicionales aumentan el tamaño."],
 ["First ionization energy across a period, in general?","¿Primera energía de ionización a lo largo de un período, en general?","Increases","Aumenta","Electrons generally become more tightly bound; exceptions occur.","Los electrones suelen estar más ligados; existen excepciones."],
 ["First ionization energy down a group, in general?","¿Primera energía de ionización al bajar por un grupo, en general?","Decreases","Disminuye","Outer electrons are farther from the nucleus and shielded more.","Los electrones externos están más lejos y más apantallados."],
];
for(const [i,[en,es,a,b,why,whyEs]] of trends.entries())concept(15420+i,"orbitals",3,en,es,p(a,b),[p(a==="Increases"?"Decreases":"Increases",b==="Aumenta"?"Disminuye":"Aumenta"),p("Always stays equal","Siempre es igual"),p("Changes with sample mass","Cambia con la masa de la muestra")],p(why,whyEs),p("Consider attraction, distance and shielding.","Considera atracción, distancia y apantallamiento."));
const compounds:readonly [string,number][]=[["H₂O",18],["CO₂",44],["O₂",32],["N₂",28],["CH₄",16],["NH₃",17],["NaCl",58.5],["CaCO₃",100],["C₆H₁₂O₆",180],["He",4]];
for(const [i,[s,m]] of compounds.entries())for(let n=1;n<=8;n++){
 const grams=m*n;
 add({id:15500+i*10+n,topic:"moles",level:n===1?1:n<=4?2:3,prompt:p(s+" has approximate molar mass "+m+" g/mol. How much mass is "+n+" mol?","La masa molar aproximada de "+s+" es "+m+" g/mol. ¿Qué masa tienen "+n+" mol?"),answer:p(grams+" g"),wrong:[grams>m?grams-m:grams+3*m,grams+m,grams+2*m].map(x=>p(x+" g")),why:p("Mass = moles × molar mass = "+n+" × "+m+" = "+grams+" g.","Masa = moles × masa molar = "+n+" × "+m+" = "+grams+" g."),hint:p("Multiply mol by g/mol.","Multiplica mol por g/mol.")});
}
for(let i=1;i<=24;i++){
 const volume=i/4, concentration=1+i%5,n=volume*concentration;
 add({id:15620+i,topic:"moles",level:3,prompt:p("A virtual solution contains "+n+" mol of solute in "+volume+" L. What is its molarity?","Una disolución virtual contiene "+n+" mol de soluto en "+volume+" L. ¿Cuál es su molaridad?"),answer:p(concentration+" mol/L"),wrong:[concentration>1?concentration-1:concentration+3,concentration+1,concentration+2].map(v=>p(v+" mol/L")),why:p("Molarity = amount ÷ solution volume = "+n+" ÷ "+volume+" = "+concentration+" mol/L.","Molaridad = cantidad ÷ volumen de disolución = "+n+" ÷ "+volume+" = "+concentration+" mol/L."),hint:p("Divide moles by liters of solution.","Divide los moles entre los litros de disolución.")});
}
const eqs:readonly [string,string,number,string,number][]=[["2H₂ + O₂ → 2H₂O","O₂",1,"H₂O",2],["N₂ + 3H₂ → 2NH₃","N₂",1,"NH₃",2],["2CO + O₂ → 2CO₂","O₂",1,"CO₂",2],["CaCO₃ → CaO + CO₂","CaCO₃",1,"CO₂",1],["CH₄ + 2O₂ → CO₂ + 2H₂O","CH₄",1,"H₂O",2],["2Na + Cl₂ → 2NaCl","Cl₂",1,"NaCl",2]];
for(const [i,[eq,reactant,a,product,b]] of eqs.entries())for(let n=1;n<=8;n++){
 const input=n*a,result=n*b;
 add({id:15700+i*10+n,topic:"reactions",level:n===1?1:n<=3?2:3,prompt:p(eq+". With "+input+" mol "+reactant+" consumed and other reactants sufficient, how many mol "+product+" form?",eq+". Si reaccionan "+input+" mol de "+reactant+" y sobran los demás reactivos, ¿cuántos mol de "+product+" se forman?"),answer:p(result+" mol"),wrong:[result>1?result-1:result+3,result+1,result+2].map(v=>p(v+" mol")),why:p("Use the balanced equation's mole ratio: "+input+" × "+b+"/"+a+" = "+result+" mol.","Usa la proporción molar de la ecuación balanceada: "+input+" × "+b+"/"+a+" = "+result+" mol."),hint:p("Read the coefficients before the formulas, not the subscripts.","Lee los coeficientes antes de las fórmulas, no los subíndices.")});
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
