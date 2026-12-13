import type {Drive} from './save';
import {COURSE_SMASH} from './smashObjects';

// Six takeoffs on open stretches, away from checkpoint posts and pickups.
// X and Y are in the exact same world space as the truck and its collision sweep.
export const RING_GATES = COURSE_SMASH.filter(o => [1,4,7,8,10,11].includes(o.id));
export const RING_HEIGHT = 172;
export const RING_BOLTS = 8;

export function tickRings(r:Drive, previousX:number, ground:(x:number)=>number) {
  const s=r.survival;
  if (!s || r.ended || r.air<.1 || r.x<=previousX) return;
  for (const gate of RING_GATES) {
    if (r.x<gate.x || previousX>=gate.x || s.rings.includes(gate.id) || r.smash?.cleared.includes(gate.id)) continue;
    if (Math.abs(ground(gate.x)-RING_HEIGHT-r.y)>43) continue;
    s.rings.push(gate.id);
    s.ringAt=r.t;
    if (!r.practice) s.reward=Math.min(125,s.reward+RING_BOLTS);
  }
}

// The route stickers use the free slots of the existing bounded project list.
// They never change prices, wallet credits, or access to parts.
export function routeTrials(track:number) {
  const start=8+track*3;
  return [
    {id:start, en:'Smash 6', 'es-MX':'Rompe 6', target:6},
    {id:start+1, en:'Fly through 3 rings', 'es-MX':'Cruza 3 aros', target:3},
    {id:start+2, en:'Finish 1 km', 'es-MX':'Meta de 1 km', target:1},
  ];
}
export function routeScores(r:Drive) {
  return [r.survival?.smashActions.length??0, r.survival?.rings.length??0, Number(r.ended&&r.reason===4)];
}
