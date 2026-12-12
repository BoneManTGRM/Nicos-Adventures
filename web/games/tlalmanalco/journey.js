import {restore,all} from './play.js';

export const key='nicos-world:tlalmanalco:v2';
export const dogSpot={x:38.8,z:2.45};
export const market={x:-12.8,z:3.65};
// Stop a step to one side, facing the puppy or vendor instead of obscuring them.
export const waypoints=[null,{x:40.15,z:3.83,faceNorth:true},{x:-11.52,z:5.1,faceNorth:true}];
export const ring={x:0,z:46};
export const suits=['rayo','lava','cielo','oro','quetzal'];
export const thresholds=[0,1,3,6];
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const countBits=n=>n.toString(2).split('1').length-1;
export function badges(p,s){
  return [!!s.best,s.quest===3,s.bells,s.bouquet||p.collected===all,p.stamps===15,p.sightings===7];
}
export function earned(p,s){
  return badges(p,s).filter(Boolean).length;
}

export function canWear(p,s,style){
  if(style==='quetzal')return s.quetzal;
  return thresholds[suits.indexOf(style)]<=earned(p,s);
}
const validScore=v=>Number.isInteger(v)&&v>=0&&v<=1800?v:0;
export function loadJourney(data){
  const p=restore(data);
  const d=data?.story;
  const s={
    quest:Number.isInteger(d?.quest)&&d.quest>=0&&d.quest<=3?d.quest:0,
    best:Number.isFinite(d?.best)&&d.best>0&&d.best<=45?d.best:0,
    bouquet:p.collected===all||d?.bouquet===true,bells:d?.bells===true,pet:d?.pet!==false,night:d?.night===true,
    style:'rayo',perfect:false,
    tour:validScore(d?.tour),ace:validScore(d?.ace),pilot:d?.pilot===true,
    stones:Number.isInteger(d?.stones)&&d.stones>=0&&d.stones<=7?d.stones:0,
    quetzal:d?.quetzal===true
  };
  s.perfect=!!s.best&&d?.perfect===true;
  if(canWear(p,s,d?.style))s.style=d.style;
  return {p,s};
}
export function readJourney(){
  for(const [store,name] of [['localStorage',key],['sessionStorage',key],['sessionStorage','nicos-world:tlalmanalco:v1']]){
    try{
      const data=JSON.parse(window[store].getItem(name));
      if(data&&typeof data==='object')return loadJourney(data);
    }catch{}
  }
  return loadJourney(null);
}
export function writeJourney(p,story){
  const {x,z,yaw,minutes,collected,stamps,sightings,companion,inside}=p;
  const text=JSON.stringify({x,z,yaw,minutes,collected,stamps,sightings,companion,inside,story});
  for(const store of ['localStorage','sessionStorage']){
    try{window[store].setItem(key,text);return store}catch{}
  }
  return null;
}

export function recordCup(s,cup){
  if(!cup.won)return false;
  const score=Math.round((45-cup.remaining)*100)/100;
  const record=!s.best||score<s.best;
  if(record)s.best=score;
  s.perfect||=cup.perfect;
  return record;
}
