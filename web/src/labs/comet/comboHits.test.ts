import { describe, expect, it } from "vitest";
import { createBoard, type Brick } from "./physics";
import { createHits, strike } from "./comboHits";

function tile(col:number,row:number):Brick {
  return {x:4.5+41*col,y:38+18*row,w:39,h:16,color:0,alive:true,crystal:false};
}

describe("Comet power hits",()=>{
  it("stacks four powers without double-counting or touching cages and prior blasts",()=>{
    const board=createBoard(1);
    const source={...tile(5,4),alive:false};
    const cage={...tile(6,4),crystal:true,h:34};
    const blasted={...tile(7,4),alive:false};
    const near=tile(3,2), row=tile(10,4), column=tile(5,0), far=tile(0,7);
    board.bricks=[source,near,row,column,far,cage,blasted];
    board.blast=[blasted];
    const hits={...createHits(),nova:2,row:1,cross:1,chain:2};
    const extras=strike(hits,board,source);
    expect(extras).toEqual([near,row,column,far]);
    expect(extras.every(b=>!b.alive)).toBe(true);
    expect(cage.alive).toBe(true);
    expect(board.blast).toEqual([blasted]);
    expect(hits).toMatchObject({nova:1,row:0,cross:0,chain:1});
    expect(hits.effects.map(e=>e.targets)).toEqual([[near],[row],[column],[far]]);
  });

  it("keeps redundant charges and never triggers an effect on a rescue",()=>{
    const board=createBoard(1), hits={...createHits(),row:1,cross:1,chain:1};
    const source={...tile(3,4),alive:false};
    board.bricks=[source,tile(2,4),tile(9,4)];
    expect(strike(hits,board,{...source,crystal:true})).toEqual([]);
    expect(strike(hits,board,source)).toEqual(board.bricks.slice(1));
    expect(strike(hits,board,source)).toEqual([]);
    expect(hits).toMatchObject({row:0,cross:1,chain:1});
    expect(hits.effects).toHaveLength(1);
  });

  it("chains to four closest survivors without changing the wall order",()=>{
    const board=createBoard(1), hits={...createHits(),chain:1};
    const source={...tile(5,4),alive:false};
    const far=tile(11,6), a=tile(4,4), b=tile(5,6), c=tile(6,5), d=tile(5,3);
    board.bricks=[far,a,b,c,d,source];
    expect(strike(hits,board,source)).toEqual([d,b,a,c]);
    expect(far.alive).toBe(true);
    expect(board.bricks).toEqual([far,a,b,c,d,source]);
  });
});
