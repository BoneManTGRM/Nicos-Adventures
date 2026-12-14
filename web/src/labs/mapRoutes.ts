export const directions = [
  ["north","North","Norte",0,-1], ["east","East","Este",1,0],
  ["south","South","Sur",0,1], ["west","West","Oeste",-1,0],
] as const;
export const coordinate = (n:number) => "ABCDE"[n%5]+(1+Math.floor(n/5));
export function neighbor(n:number,d:number) {
  const col=n%5+directions[d][3],row=Math.floor(n/5)+directions[d][4];
  return col<0||row<0||row>=5||col>=5 ? -1 : row*5+col;
}
export function shortest(n:number,goal:number) {
  const path:number[]=[];
  while(n!==goal){
    const dx=goal%5-n%5;
    n+=dx?Math.sign(dx):Math.sign(goal-n)*5;
    path.push(n);
  }
  return path;
}
export function stopsReached(path:number[],stops:number[]){
  let next=0;
  for(const p of path)if(p===stops[next])next++;
  return next;
}

type PlacePair=[string,string];
type AtlasPage={
 name:PlacePair;start:number;goal:number;trip:number[];tripName:PlacePair;
 places:PlacePair[];scale:number;
};
export const maps:AtlasPage[]=[
 {name:["Village","Pueblo"],start:16,goal:8,scale:10,trip:[2,8,23],tripName:["Farm to market","De la granja al mercado"],
  places:[
   ["Pine woods","Pinar"],["Red barn","Granero rojo"],["Dairy farm","Granja"],["Hill trail","Sendero"],["Mountains","Montañas"],
   ["Cottage","Casita"],["Windmill","Molino"],["Orchard","Huerto"],["Library","Biblioteca"],["Hillside","Ladera"],
   ["Lake","Lago"],["West plaza","Plaza oeste"],["Fountain","Fuente"],["East plaza","Plaza este"],["Lighthouse","Faro"],
   ["School garden","Jardín escolar"],["School","Escuela"],["Stone bridge","Puente"],["Riverside","Ribera"],["Park bench","Banca"],
   ["Vegetable patch","Hortalizas"],["Daisy path","Margaritas"],["Stream","Arroyo"],["Market","Mercado"],["Blue door","Puerta azul"],
  ]},
 {name:["Islands","Islas"],start:12,goal:4,scale:50,trip:[10,19,24],tripName:["Reef survey","Visita al arrecife"],
  places:[
   ["Volcano","Volcán"],["Lava slope","Ladera de lava"],["Seabird","Ave marina"],["Palm ridge","Palmeras"],["Waterfall","Cascada"],
   ["Black rocks","Rocas negras"],["Hidden beach","Playa escondida"],["Channel","Canal"],["Lily pond","Estanque"],["East cape","Cabo este"],
   ["Shipwreck","Naufragio"],["Palm hut","Cabaña"],["Village","Pueblo"],["Fruit stall","Frutería"],["Sailboat","Velero"],
   ["Ruins","Ruinas"],["Lagoon","Laguna"],["Yellow fish","Pez amarillo"],["Sea turtle","Tortuga"],["Rocky shore","Costa rocosa"],
   ["Temple steps","Escalinata"],["Sandbar","Banco de arena"],["Blue coral","Coral azul"],["Reef fish","Peces"],["Coral reef","Arrecife"],
  ]},
 {name:["Moon","Luna"],start:20,goal:12,scale:100,trip:[10,12,0],tripName:["Space supplies","Misión de carga"],
  places:[
   ["Rocket","Cohete"],["North crater","Cráter norte"],["Research base","Base científica"],["Antenna","Antena"],["Radio dish","Radiotelescopio"],
   ["Launchpad","Plataforma"],["Fuel line","Tubería"],["Main airlock","Esclusa"],["Moon dust","Polvo lunar"],["Crystals","Cristales"],
   ["Solar panels","Paneles solares"],["Power line","Cable eléctrico"],["Greenhouse","Invernadero"],["Glass dome","Cúpula"],["Robot workshop","Taller"],
   ["Rover tracks","Huellas"],["Lab","Laboratorio"],["South crater","Cráter sur"],["Telescope","Telescopio"],["East ridge","Colina"],
   ["Rover","Vehículo lunar"],["Rock field","Rocas"],["Boulder","Peñasco"],["Observatory","Observatorio"],["Moon trail","Sendero lunar"],
  ]},
];
