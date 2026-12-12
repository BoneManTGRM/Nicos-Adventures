import {describe,it,expect} from 'vitest';
import {nextGem,newCave,explore,readyToOpen,openVault} from '../games/tlalmanalco/spelunk.js';
import {gems,chest} from '../games/tlalmanalco/relics.js';
import {canWear,loadJourney,earned} from '../games/tlalmanalco/journey.js';
import {leap} from '../games/tlalmanalco/controls.js';
import {newPlayer,step} from '../games/tlalmanalco/play.js';

const idle={forward:0,right:0,pan:0};
function walk(c,dx=0,dz=0){
  return explore(c,1/60,{right:dx,forward:-dz,pan:0});
}
describe('Crystal grotto and balloon rewards',()=>{
  it('is solvable by direct movement in every order, requiring a deliberate chest action',()=>{
    for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
      const c=newCave(),q=c.player;
      expect(openVault(c)).toBe(false);
      const hits=[];
      for(const g of [...order.map(i=>gems[i]),chest]){
        for(let j=0;j<400&&Math.hypot(g.x-q.x,g.z-q.z)>.25;j++){
          const event=walk(c,g.x-q.x,g.z-q.z);
          if(event!==-1)hits.push(event);
        }
        if(hits.length<3)expect(readyToOpen(c)).toBe(false);
      }
      expect(hits).toEqual(order);
      expect(c.open).toBe(false);
      expect(openVault(c)).toBe(true);
      expect(openVault(c)).toBe(false);
      const z=q.z;walk(c,0,1);expect(q.z).toBe(z);
    }
  });
  it('can follow a guide from every saved state, including the unlocked vault',()=>{
    for(let mask=0;mask<8;mask++){
      const c=newCave(mask);
      for(let leg=0;leg<4&&!readyToOpen(c);leg++){
        const target=nextGem(c);
        expect(target===chest||gems.includes(target)).toBe(true);
        c.following=true;
        for(let i=0;i<400&&c.following;i++)walk(c);
        expect(c.following).toBe(false);
      }
      expect(c.lit).toBe(7);expect(openVault(c)).toBe(true);
    }
  });
  it('retains manual control and keeps El Rayo in the cavern',()=>{
    const c=newCave();c.following=true;
    walk(c,1,0);expect(c.following).toBe(false);
    for(let i=0;i<600;i++)walk(c,1,1);
    expect(c.player.x).toBe(11);expect(c.player.z).toBe(12);
    for(let i=0;i<900;i++)walk(c,-1,-1);
    expect(c.player.x).toBe(-11);expect(c.player.z).toBe(-13.8);
  });
  it('retains earlier rewards with no dependency on the new trips',()=>{
    const data={collected:31,stamps:15,sightings:7,story:{quest:3,best:15.2,bells:true,style:'oro'}};
    const {p,s}=loadJourney(data);
    expect(earned(p,s)).toBe(6);expect(s.style).toBe('oro');
    expect(canWear(p,s,'quetzal')).toBe(false);
    expect(s.tour).toBe(0);expect(s.ace).toBe(0);expect(s.pilot).toBe(false);
    Object.assign(data.story,{quetzal:true,style:'quetzal',pilot:true,stones:3,tour:810,ace:1229});
    const again=loadJourney(data);
    expect(again.s).toMatchObject(data.story);
    expect(canWear(again.p,again.s,'quetzal')).toBe(true);
    expect(earned(again.p,again.s)).toBe(6);
    const bad=loadJourney({collected:0,story:{quetzal:1,style:'quetzal',stones:8,ace:-12,tour:2500,pilot:'yes'}});
    expect(bad.s).toMatchObject({style:'rayo',stones:0,ace:0,tour:0,pilot:false,quetzal:false});
  });
  it('allows one extra impulse per leap after the race and resets on landing',()=>{
    const p=newPlayer();
    expect(leap(p,false)).toBe(true);
    for(let i=0;i<19;i++)step(p,1/60,idle,()=>{});
    expect(leap(p,false)).toBe(false);expect(leap(p,true)).toBe(true);
    expect(leap(p,true)).toBe(false);
    for(let i=0;i<15;i++)step(p,1/60,idle,()=>{});
    expect(p.jump).toBeGreaterThan(1.9);
    for(let i=0;i<60;i++)step(p,1/60,idle,()=>{});
    expect(p.jump).toBe(0);expect(leap(p,true)).toBe(true);
    expect(p.skyJump).toBe(false);
  });
});
