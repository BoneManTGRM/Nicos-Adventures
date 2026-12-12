import {it,expect,describe,vi,afterEach} from 'vitest';
import {loadJourney,readJourney,writeJourney,recordCup,earned,badges,key,dogSpot,market,distance,waypoints} from '../games/tlalmanalco/journey.js';
import {step,findRoute,travelTo,visitTrail,visitChurch,newPlayer,relocate} from '../games/tlalmanalco/play.js';
import {landmarks,walkable} from '../games/tlalmanalco/layout.js';
import {stops} from '../games/tlalmanalco/highlands.js';

function storage(){
  const table=new Map();
  return {getItem:k=>table.get(k)??null,setItem:(k,v)=>table.set(k,v)};
}
afterEach(()=>vi.unstubAllGlobals());
describe('Tlalmanalco adventure journal',()=>{
  it('brings existing baskets and stamps across from the original session save',()=>{
    const sessionStorage=storage(),localStorage=storage();
    vi.stubGlobal('window',{sessionStorage,localStorage});
    sessionStorage.setItem('nicos-world:tlalmanalco:v1',JSON.stringify({...newPlayer(),collected:31,sightings:7,stamps:3}));
    const {p,s}=readJourney();
    expect(earned(p,s)).toBe(2);
    Object.assign(s,{quest:3,night:true,bells:true,best:22.55,style:'cielo'});
    p.route=[dogSpot];p.jump=.5;
    expect(writeJourney(p,s)).toBe('localStorage');
    expect(JSON.parse(localStorage.getItem(key))).not.toHaveProperty('jump');
    vi.stubGlobal('window',{sessionStorage:storage(),localStorage});
    const restored=readJourney();
    expect(restored.s).toEqual(s);
    expect(restored.p.route).toEqual([]);
    expect(earned(restored.p,restored.s)).toBe(5);
  });
  it('falls back to the tab when long-term storage is blocked',()=>{
    const w={get localStorage(){throw Error()},sessionStorage:storage()};
    vi.stubGlobal('window',w);
    const {p,s}=readJourney();s.quest=2;
    expect(writeJourney(p,s)).toBe('sessionStorage');
    expect(readJourney().s.quest).toBe(2);
    vi.stubGlobal('window',{});
    expect(writeJourney(p,s)).toBe(null);
    expect(earned(readJourney().p,readJourney().s)).toBe(0);
  });
  it('validates progress before equipping a mask or champion belt',()=>{
    const {p,s}=loadJourney({collected:32,story:{quest:5,best:Infinity,bells:'yes',style:'oro',perfect:true}});
    expect(earned(p,s)).toBe(0);
    expect(s.style).toBe('rayo');expect(s.perfect).toBe(false);
    expect(loadJourney({story:{best:-1,style:'constructor'}}).s.best).toBe(0);
  });
  it('keeps the best win with time penalties, including through failed retries',()=>{
    const {p,s}=loadJourney();
    expect(recordCup(s,{won:true,remaining:35.3851,perfect:false})).toBe(true);
    expect(s.best).toBe(9.61);
    expect(recordCup(s,{won:true,remaining:32,perfect:true})).toBe(false);
    expect(s.perfect).toBe(true);
    expect(recordCup(s,{won:false,remaining:40})).toBe(false);
    expect(s.best).toBe(9.61);
    expect(earned(p,s)).toBe(1);
  });
  it('guides Chispa from either region to a safe meeting point and back to the market',()=>{
    for(const location of [null,...landmarks,...stops]){
      const p=newPlayer();
      if(location)landmarks.includes(location)?travelTo(p,location):visitTrail(p,location);
      for(let i=1;i<=2;i++){
        p.route=findRoute(p,waypoints[i]);
        expect(p.route.length).toBeGreaterThan(0);
        let left=2400;
        while(left-->0&&p.route.length){
          step(p,1/30,{right:0,forward:0,pan:0},()=>{});
          if(!walkable(p.x,p.z))throw Error('Route left the path');
        }
        expect(distance(p,i===1?dogSpot:market)).toBeLessThan(2);
      }
    }
  });
  it('keeps the final outfit and all six medals through a new flower hunt',()=>{
    const {p,s}=loadJourney({collected:31,stamps:15,sightings:7,story:{quest:3,best:9.72,bells:true,style:'oro',night:true}});
    expect(badges(p,s)).toEqual(Array(6).fill(true));expect(s.style).toBe('oro');
    visitChurch(p,true);relocate(p,{collected:0});
    const restored=loadJourney({...p,story:s});
    expect(earned(restored.p,restored.s)).toBe(6);
    expect(restored.s.style).toBe('oro');expect(restored.p.collected).toBe(0);
  });
});
