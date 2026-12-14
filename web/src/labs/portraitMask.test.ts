import {describe,it,expect} from "vitest";
import {maskPixels} from "./portraitMask";

describe("subject matte",()=>{
  it("protects people, leaves the background transparent and feathers edges",()=>{
    const px=maskPixels(new Float32Array([0,.47,1]),3,1);
    expect(px?.[3]).toBe(0);
    expect(Math.abs((px?.[7]??0)-128)).toBeLessThanOrEqual(1);
    expect(px?.[11]).toBe(255);
  });
  it("rejects empty, uncertain and mismatched frames",()=>{
    for(const score of [0,.5,1])expect(maskPixels(new Float32Array(100).fill(score),10,10)).toBeNull();
    expect(maskPixels(new Float32Array([0,1]),3,1)).toBeNull();
  });
});
