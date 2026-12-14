import { hitPlace } from "./globeSurface";
import { expect, it } from "vitest";
import { distance, locate, mexico, places, practiceSet, project, regionalNames, routePoints, searchPlaces } from "./globeModel";

it("keeps names, flag slots, and region IDs aligned", () => {
  const codes = places.map(p => p.code);
  expect(codes).toHaveLength(237);
  expect([...new Set(codes)].sort()).toEqual(codes);
  for (const p of places) {
    expect(p.n.filter(Boolean)).toHaveLength(2);
    expect(regionalNames[p.r]).toBeTruthy();
    expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
    expect(Math.abs(p.lng)).toBeLessThanOrEqual(180);
  }
});

it("inverts globe coordinates near the date line and both poles", () => {
  for (const center of [mexico, { lat: 88, lng: 179 }, { lat: -86, lng: -156 }]) {
    for (const p of places) {
      const { x, y, z } = project(p, center);
      if (z < .01) continue;
      const back = locate(x, y, center);
      expect(back?.lat).toBeCloseTo(p.lat, 5);
      expect(back?.lng).toBeCloseTo(p.lng, 5);
    }
    expect(locate(.9, .9, center)).toBeNull();
  }
});

it("finds capitals and countries in either language with or without accents", () => {
  expect(searchPlaces("mexico", true)[0]).toBe(mexico);
  expect(searchPlaces("Ciudad de México", false)[0]).toBe(mexico);
  const japan = searchPlaces("tokio", false)[0];
  expect(japan.code).toBe("JP");
  expect(searchPlaces("JAPON", true)[0]).toBe(japan);
  expect(distance(mexico, japan)).toBeCloseTo(11300, -2);
  expect(distance(japan, mexico)).toBe(distance(mexico, japan));
  expect(distance(mexico, mexico)).toBe(0);
});

it("gives every practice destination three distinct choices and all three prompt types", () => {
  const rounds = Array.from({length:120}, (_,i) => practiceSet(i));
  expect(new Set(rounds.map(r => r.answer.code + r.kind)).size).toBe(120);
  for (const round of rounds) {
    expect(round.answer.c.filter(Boolean)).toHaveLength(2);
    expect(round.cards).toContain(round.answer);
    expect(new Set(round.cards).size).toBe(3);
  }
});

it("frames both route pins across the Pacific and handles opposing points", () => {
  for (const p of [searchPlaces("Tokyo", false)[0], {lat:-mexico.lat,lng:mexico.lng+180}]) {
    const arc = routePoints(mexico, p);
    const mid = arc[Math.floor(arc.length/2)];
    expect(distance(arc[0],mexico)).toBe(0);
    expect(distance(arc[arc.length-1],p)).toBe(0);
    expect(Math.abs(distance(mexico,mid) - distance(mid,p))).toBeLessThan(2);
    expect(arc.every(q => project(q,mid).z > -1e-5)).toBe(true);
  }
});

it("selects a tiny place from its pin while allowing taps elsewhere", () => {
  const vatican = places.find(p => p.code === "VA")!;
  const italy = places.find(p => p.code === "IT")!;
  const view = {...vatican, highlight:vatican, zoom:1, borders:true, grid:false, route:null};
  const regions = {width:1,height:1,pixels:new Uint8ClampedArray([places.indexOf(italy)+1])};
  expect(hitPlace(0, 0, 145, view, regions)).toBe(vatican);
  expect(hitPlace(0, .11, 145, view, regions)).toBe(vatican);
  expect(hitPlace(.15, 0, 145, view, regions)).toBe(italy);
});
