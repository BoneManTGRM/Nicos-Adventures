import { createHelpers, addTwins, addMeteors, stepHelpers } from "./helpers";
import { createHits } from "./comboHits";
import { movePaddle, width, type Board, type Brick } from "./physics";
import type { Power } from "./powerArt";

const guide:Record<Power,[string,string,string,string]>={
  shield:["Shield","Saves a miss","Escudo","Salva una caída"],
  fire:["Fireball","Pierce 3 bricks","Bola de fuego","Cruza 3 bloques"],
  twins:["Twin comets","2 helpers · 16s","Cometas gemelos","2 ayudantes · 16s"],
  meteor:["Star shower","9 shooting stars","Lluvia estelar","9 estrellas fugaces"],
  nova:["Supernova","3 big blasts","Supernova","3 explosiones"],
  magnet:["Magnet","Pull in prizes · 18s","Imán","Atrae premios · 18s"],
  row:["Wave","Clear 2 rows","Ola","Borra 2 filas"],
  chain:["Lightning","3 zaps of 4 bricks","Relámpago","3 rayos de 4 bloques"],
  wide:["Long paddle","Extra reach","Barra larga","Más alcance"],
  double:["Double points","2× brick points · 15s","Puntos dobles","Bloques al doble · 15s"],
  giant:["Mega ball","Bigger ball · 15s","Megabola","Bola gigante · 15s"],
  slow:["Ice","Slow the ball · 12s","Hielo","Más lento · 12s"],
  cross:["Cross blast","Clear a row + column","Cruz","Borra fila y columna"],
  time:["Extra time","+12s of free play","Más tiempo","+12s de juego libre"],
  heart:["Extra life","Get 1 heart back","Vida extra","Recupera 1 corazón"],
};
export const allPowers=Object.keys(guide) as Power[];
export function powerText(id:Power,es:boolean) {
  const info=guide[id];
  return {name:info[es?2:0],hint:info[es?3:1]};
}
type Drop={id:Power;x:number;y:number;speed:number};
export function createPowers() {
  return {
    helpers:createHelpers(), hits:createHits(), timers:{double:0,slow:0,magnet:0,giant:0},
    bag:[] as Power[], drop:null as Drop|null, wait:0,
    last:null as Power|null, flash:0,
  };
}
export type Powers=ReturnType<typeof createPowers>;

export function available(board:Board,lives:number) {
  return allPowers.filter(id=>{
    if (id==="heart") return lives<3 && board.freePlay!==Infinity;
    if (id==="time") return board.freePlay!==Infinity;
    if (id==="wide") return board.paddle.w<188;
    if (id==="shield") return !board.shield && board.freePlay!==Infinity;
    return true;
  });
}

// Keep the familiar two choices up front, then rotate in a pair for each rescue.
export function suggestions(options:Power[],level:number,rescue:number) {
  const first:Power=options.includes("shield")?"shield":options.includes("wide")?"wide":"double";
  const rest=options.filter(id=>id!==first && id!=="fire");
  const i=((level-1)*4+(rescue-1)*2)%rest.length;
  return [first,"fire",rest[i],rest[(i+1)%rest.length]] as Power[];
}

function radius(board:Board,r:number) {
  const {ball,paddle}=board;
  ball.r=r;
  ball.x=Math.min(width-r,Math.max(r,ball.x));
  ball.y=Math.max(r,ball.y);
  if (board.docked) ball.y=paddle.y-paddle.h/2-r;
}

export function grant(state:Powers,board:Board,id:Power) {
  const {hits,helpers,timers}=state;
  state.last=id;
  state.flash=1.8;
  switch(id) {
    case "shield": board.shield=true; break;
    case "fire": board.pierce+=3; break;
    case "wide":
      board.paddle.w+=28;
      movePaddle(board,board.paddle.x);
      break;
    case "double": timers.double+=15; break;
    case "slow": timers.slow+=12; break;
    case "giant": timers.giant+=15; radius(board,15); break;
    case "magnet": timers.magnet+=18; break;
    case "nova": case "chain": hits[id]+=3; break;
    case "row": hits.row+=2; break;
    case "cross": hits.cross++; break;
    case "meteor": addMeteors(helpers,board); break;
    case "twins": addTwins(helpers,board); break;
    case "time": board.freePlay+=12; break;
    case "heart": return 1;
  }
  return 0;
}

function drawFromBag(state:Powers,board:Board,lives:number) {
  const options=available(board,lives);
  // Draw without replacement, even across rescues. Never drop an unusable prize.
  state.bag=state.bag.filter(id=>options.includes(id));
  if (!state.bag.length) state.bag=options;
  const ids=state.bag.filter(id=>id!==state.last || state.bag.length===1);
  const id=ids[Math.floor(Math.random()*ids.length)];
  state.bag.splice(state.bag.indexOf(id),1);
  return id;
}

// A broken brick releases the prize. If the wall is nearly empty a drifting
// comet can go a long time between hits, so let a prize float in on its own.
export function releaseDrop(state:Powers,board:Board,lives:number,brick?:Brick) {
  if (board.freePlay<=4 || state.drop || state.wait>0 || (!brick && state.wait>-2)) return;
  const x=brick?brick.x+brick.w/2:60+Math.random()*(width-120);
  const y=brick?brick.y+brick.h/2:48;
  state.drop={id:drawFromBag(state,board,lives),x,y,speed:(board.paddle.y-y)/3};
  state.wait=4.8;
}

export function moveDrop(state:Powers,board:Board,dt:number) {
  const {drop,timers}=state;
  state.wait-=dt;
  if (!drop) return null;
  const paddle=board.paddle;
  drop.y+=drop.speed*dt;
  const dx=paddle.x-drop.x;
  if (timers.magnet>0) drop.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*370);
  if (drop.y>paddle.y+22) state.drop=null;
  else if (drop.y>=paddle.y-23 && Math.abs(drop.x-paddle.x)<=paddle.w/2+16) {
    state.drop=null;
    return drop.id;
  }
  return null;
}

export function tickPowers(state:Powers,board:Board,dt:number,pace:number) {
  const {timers}=state;
  state.flash=Math.max(0,state.flash-dt);
  for (const id of ["double","magnet","giant","slow"] as const) {
    if (timers[id]<=0) continue;
    timers[id]=Math.max(0,timers[id]-dt);
    if (id==="giant" && !timers.giant) radius(board,8);
  }
  const speed=pace*(timers.slow>0 ? .6 : 1);
  return {speed,broken:stepHelpers(state.helpers,board,dt,speed)};
}

export function activePowers(state:Powers,board:Board) {
  const {hits,timers,helpers}=state;
  const active:[Power,number,string][]=[
    ["shield",Number(board.shield && board.freePlay!==Infinity),""],
    ["fire",board.pierce,"×"],["nova",hits.nova,"×"],["chain",hits.chain,"×"],
    ["row",hits.row,"×"],["cross",hits.cross,"×"],["twins",helpers.twinSeconds,"s"],
    ["magnet",timers.magnet,"s"],["double",timers.double,"s"],["slow",timers.slow,"s"],["giant",timers.giant,"s"],
  ];
  return active.filter(([,n])=>n>0).map(([id,n,unit])=>({
    id,label:unit==="s"?Math.ceil(n)+"s":unit==="×"?"×"+n:"",
  }));
}
