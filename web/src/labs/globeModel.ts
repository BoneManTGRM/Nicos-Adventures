import atlas from "./globePlaces.json";

export type Point = {lng:number;lat:number};
export type Place = typeof atlas[number];
export const places=atlas;
export const mexico=places.find(p=>p.code==="MX")!;
export const deg=Math.PI/180;
export const wrap=(a:number)=>((a+180)%360+360)%360-180;
export const clampLat=(a:number)=>Math.max(-90,Math.min(90,a));

/** Orthographic camera. Unit radius and positive y upward in both directions. */
export function project(point:Point,center:Point){
  const phi=point.lat*deg,c=center.lat*deg,lambda=(point.lng-center.lng)*deg;
  const x=Math.cos(phi)*Math.sin(lambda),y=Math.sin(phi),z=Math.cos(phi)*Math.cos(lambda);
  return {x,y:y*Math.cos(c)-z*Math.sin(c),z:y*Math.sin(c)+z*Math.cos(c)};
}
export function locate(x:number,y:number,center:Point):Point|null {
  const q=1-x*x-y*y;
  if(q<0)return null;
  const c=center.lat*deg,z=Math.sqrt(q);
  return {lat:Math.asin(Math.max(-1,Math.min(1,y*Math.cos(c)+z*Math.sin(c))))/deg,
    lng:wrap(center.lng+Math.atan2(x,z*Math.cos(c)-y*Math.sin(c))/deg)};
}
export function distance(from:Point,to:Point) {
  const a=Math.sin(deg*(to.lat-from.lat)/2)**2+
    Math.cos(from.lat*deg)*Math.cos(to.lat*deg)*Math.sin(deg*(to.lng-from.lng)/2)**2;
  return Math.round(2*6371*Math.asin(Math.sqrt(Math.min(1,a))));
}

export const regionalNames:Record<string,string>={
  "North America":"América del Norte","South America":"América del Sur",
  "Europe":"Europa","Oceania":"Oceanía","Africa":"África","Asia":"Asia",
  "Antarctica":"Antártida","South Atlantic":"Atlántico Sur","Indian Ocean":"Océano Índico",
};
export const digest=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function searchPlaces(term:string,es:boolean){
  const q=digest(term);
  return places.filter(p=>!q||[...p.n,...p.c,p.code].some(s=>digest(s).includes(q))).sort((a,b)=>{
    const k=es?1:0;
    if(q){
      const priority=(p:Place)=>p.n.some(s=>digest(s)===q)?0:digest(p.n[k]).startsWith(q)?1:2;
      const diff=priority(a)-priority(b);
      if(diff)return diff;
    }
    return a.n[k].localeCompare(b.n[k],es?"es":"en");
  });
}

// Practice uses a curated, unambiguous selection of capitals and flags.
const practice="MX JP BR EG IT CA AU IN ES KE FR AR GB CN DE NZ US PE NO TH CO GR CL GH KR PL ET FI CU TR UY VN MA IS PT SE CR MG CZ IE".split(" ").map(code=>places.find(p=>p.code===code)!);
export function practiceSet(round:number){
  const target=round%practice.length,correct=(round*5+2+Math.floor(round/3))%3;
  const cards=[practice[(target+5)%practice.length], practice[(target+17)%practice.length]];
  cards.splice(correct,0,practice[target]);
  return {cards,answer:practice[target],kind:round%3};
}

/** Sample the short great-circle arc, including a midpoint to aim the camera at. */
export function routePoints(a:Point,b:Point):Point[]{
  const origin={lat:0,lng:0};
  const u=project(a,origin),v=project(b,origin);
  const angle=Math.acos(Math.min(1,Math.max(-1,u.x*v.x+u.y*v.y+u.z*v.z)));
  if(angle<1e-7)return [a];
  if(Math.PI-angle<1e-7){
    // Opposite endpoints allow many paths. Choose one through a perpendicular
    // equatorial point so interpolation never divides by zero.
    const mid={lat:0,lng:wrap(a.lng+90)};
    return [...routePoints(a,mid).slice(0,-1),...routePoints(mid,b)];
  }
  return Array.from({length:97},(_,i)=>{
    const f=Math.sin(angle*(1-i/96)),g=Math.sin(angle*i/96);
    const x=f*u.x+g*v.x,y=f*u.y+g*v.y,z=f*u.z+g*v.z;
    return {lat:Math.atan2(y,Math.hypot(x,z))/deg,lng:Math.atan2(x,z)/deg};
  });
}
