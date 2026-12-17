import { expect, it } from "vitest";
import { levelGrid, levelPage } from "./adventure";

const records = Array.from({length:4}, (_,i)=>({ stars:i%3+1, best:1000+i*500 }));

it("presents the current attempt beside the best cleared scores and locks only future levels",()=>{
  const grid=levelGrid(records,5,0,false,2000,true);
  expect(grid).toContain("Game Over");
  expect(grid).toContain('id="retry"');
  expect(grid).toContain("Level 4 · Twos · 1/3 · 2500 points");
  expect(grid).toContain('aria-current="true"><small>2000</small><b>5</b>');
  expect(grid.match(/data-level="/g)).toHaveLength(12);
  expect(grid.match(/class="latch"/g)).toHaveLength(7);
  expect(levelGrid(records,1,0,true,100,false)).toContain("Nivel 1 · Cuenta hacia adelante · 1/3 · 1000 puntos");
});

it("selects the page containing the current level and reaches level 24 in Spanish",()=>{
  expect([1,12,13,24].map(levelPage)).toEqual([0,0,1,1]);
  const grid=levelGrid(records,5,1,true,0,false);
  expect(grid).toContain("Nivel 24 · Reto final · Bloqueado");
  expect(grid).not.toContain('data-level="12"');
  expect(grid.match(/class="latch"/g)).toHaveLength(12);
  expect(grid).toContain('data-page="0" aria-label="Página anterior"');
  expect(grid).toContain('data-page="2" aria-label="Página siguiente" disabled');
});
