// Classroom models. The temperature scale uses tenths of a degree to make
// both transition points reachable on a range input, even for neon.
// Physical data rounded from the Royal Society of Chemistry fact boxes:
// https://periodic-table.rsc.org/element/18/argon and the other numbered entries.
// Water and flotation: ACS Middle School Chemistry, chapters 2 and 3.
// https://www.acs.org/middleschoolchemistry/lessonplans.html
export const atoms = {
  H: {n:1, name:["Hydrogen","Hidrógeno"], light:"#ffffff", mid:"#d6f2ff", dark:"#70b6e9"},
  O: {n:8, name:["Oxygen","Oxígeno"], light:"#ffdee4", mid:"#ff4b65", dark:"#990d43"},
  N: {n:7, name:["Nitrogen","Nitrógeno"], light:"#c1eeff", mid:"#4196ff", dark:"#213caa"},
  C: {n:6, name:["Carbon","Carbono"], light:"#becfee", mid:"#4d617f", dark:"#152038"},
};
export type Atom = keyof typeof atoms;
export type Molecule = {
  formula:string; title:string[]; sites:Atom[]; bonds:number; fact:string[];
};
export const molecules:Molecule[] = [
  {formula:"H₂O", title:["Water","Agua"], sites:["O","H","H"], bonds:1,
   fact:["Two hydrogen atoms join one oxygen atom. They make a bent shape, like a wide V.",
    "Dos átomos de hidrógeno se unen a uno de oxígeno. Forman una V abierta."]},
  {formula:"CO₂", title:["Carbon dioxide","Dióxido de carbono"], sites:["C","O","O"], bonds:2,
   fact:["Two oxygen atoms share a carbon neighbor. All three line up. Each pair of sticks shows a double bond.",
    "Dos átomos de oxígeno se unen a uno de carbono. Los tres forman una línea. Cada par de palitos muestra un enlace doble."]},
  {formula:"O₂", title:["Oxygen","Oxígeno"], sites:["O","O"], bonds:2,
   fact:["A pair of oxygen atoms makes the oxygen molecule in the air we breathe. Two sticks show a double bond.",
    "Dos átomos de oxígeno forman la molécula de oxígeno que respiramos. Los dos palitos muestran un enlace doble."]},
  {formula:"N₂", title:["Nitrogen","Nitrógeno"], sites:["N","N"], bonds:3,
   fact:["Most of the air around us is made of these pairs of nitrogen atoms. Three sticks show a strong triple bond.",
    "La mayor parte del aire está formada por estas parejas de átomos de nitrógeno. Tres palitos muestran un fuerte enlace triple."]},
  {formula:"H₂", title:["Hydrogen","Hidrógeno"], sites:["H","H"], bonds:1, fact:["Two hydrogen atoms share a single bond.","Dos átomos de hidrógeno comparten un enlace sencillo."]},
  {formula:"NH₃", title:["Ammonia","Amoníaco"], sites:["N","H","H","H"], bonds:1, fact:["Three hydrogen atoms bond to nitrogen. The real molecule is a three-dimensional pyramid; this is a simplified view.","Tres átomos de hidrógeno se unen al nitrógeno. La molécula real tiene forma piramidal tridimensional; esta vista es simplificada."]},
  {formula:"CH₄", title:["Methane","Metano"], sites:["C","H","H","H","H"], bonds:1, fact:["Four hydrogen atoms bond to carbon. In three dimensions the atoms form a tetrahedral arrangement; this drawing is a simplified projection.","Cuatro átomos de hidrógeno se unen al carbono. En tres dimensiones forman una estructura tetraédrica; este dibujo es una proyección simplificada."]},
];
// The H–O–H angle in an isolated water molecule is about 104.5°.
export function modelSites(m:Molecule):[number,number][] {
  if(m.sites.length===2)return [[116,102],[244,102]];
  if(m.formula==="NH₃")return [[180,104],[86,155],[274,155],[180,32]];
  if(m.formula==="CH₄")return [[180,102],[85,40],[275,40],[85,165],[275,165]];
  if(m.formula==="CO₂")return [[180,102],[73,102],[287,102]];
  const a=52.25*Math.PI/180, x=107*Math.sin(a), y=65+107*Math.cos(a);
  return [[180,65],[180-x,y],[180+x,y]];
}
export const substances = [
  {symbol:"H₂O", n:[1,8], name:["Water","Agua"], melt:0, boil:1000, color:"#6de5ff", step:10},
  {symbol:"Ne", n:[10], name:["Neon","Neón"], melt:-2486, boil:-2460, color:"#ffa67a", step:1},
  {symbol:"Ar", n:[18], name:["Argon","Argón"], melt:-1893, boil:-1858, color:"#a295ff", step:1},
  {symbol:"Xe", n:[54], name:["Xenon","Xenón"], melt:-1118, boil:-1081, color:"#69ecbb", step:1},
  {symbol:"O₂", n:[8], name:["Oxygen","Oxígeno"], melt:-2188, boil:-1830, color:"#ff7597", step:1},
  {symbol:"N₂", n:[7], name:["Nitrogen","Nitrógeno"], melt:-2100, boil:-1958, color:"#79abff", step:1},
  {symbol:"H₂", n:[1], name:["Hydrogen","Hidrógeno"], melt:-2592, boil:-2529, color:"#d6f2ff", step:1},
  {symbol:"Kr", n:[36], name:["Krypton","Criptón"], melt:-1574, boil:-1534, color:"#d3a0ff", step:1},
];
export type Substance = typeof substances[number];
export function limits(s:Substance) {
  const edge = Math.round((s.boil-s.melt)/s.step*.35)*s.step;
  return {min:s.melt-edge, max:s.boil+edge, middle:s.step*Math.round((s.boil+s.melt)/(2*s.step))};
}
export function phase(s:Substance, temp:number) {
  return temp<s.melt?"solid":temp===s.melt?"fusion":temp<s.boil?"liquid":temp===s.boil?"boiling":"gas";
}
export const metals = [
  {symbol:"Al", n:13, name:["Aluminum","Aluminio"], density:2.7, color:"#b9d6ea"},
  {symbol:"Fe", n:26, name:["Iron","Hierro"], density:7.87, color:"#9eacc2"},
  {symbol:"Cu", n:29, name:["Copper","Cobre"], density:8.96, color:"#f38b51"},
  {symbol:"Ag", n:47, name:["Silver","Plata"], density:10.5, color:"#cad8f3"},
  {symbol:"Au", n:79, name:["Gold","Oro"], density:19.3, color:"#ffbf3d"},
  {symbol:"Mg", n:12, name:["Magnesium","Magnesio"], density:1.74, color:"#d0dbea"},
  {symbol:"Ti", n:22, name:["Titanium","Titanio"], density:4.51, color:"#b4aedc"},
  {symbol:"Zn", n:30, name:["Zinc","Zinc"], density:7.13, color:"#a0c4d5"},
];
// Both boxes use 1 cm³ of metal. Ignore the mass of the trapped air.
// Water is modeled at 1 g/cm³. No metal here has integer density, so
// none of the whole-number choices is exactly neutrally buoyant.
export function flotation(mass:number, volume:number) {
  const density=mass/volume;
  return {density, floats:density<1, fraction:Math.min(1,density)};
}
