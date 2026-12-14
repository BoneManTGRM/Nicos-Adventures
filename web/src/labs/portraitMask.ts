// Runs on this device only. The only fetches are the model and its own static runtime.
import modelUrl from "./portrait.tflite?url";
import loader from "../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url";
import wasm from "../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url";
import plainLoader from "../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js?url";
import plainWasm from "../../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm?url";

// Smooth high-confidence edges but keep a small transition through hair and fabric.
// Return null for uncertain frames so the child can place a subject outline manually.
export function maskPixels(confidence:Float32Array,width:number,height:number) {
  const total=width*height;
  if(!total || confidence.length!==total)return null;
  const pixels = new Uint8ClampedArray(total*4);
  let person=0,background=0;
  for(let i=0;i<total;i++) {
    const p=confidence[i];
    if(p>.72)person++;
    if(p<.24)background++;
    const a=Math.max(0,Math.min(1,(p-.22)/.5));
    pixels[i*4]=pixels[i*4+1]=pixels[i*4+2]=255;
    pixels[i*4+3]=255*a*a*(3-2*a);
  }
  return person>total*.016 && background>total*.012 ? pixels : null;
}

async function segment(photo:HTMLCanvasElement,signal:AbortSignal) {
  const {FilesetResolver,ImageSegmenter}=await import("@mediapipe/tasks-vision");
  const simd=await FilesetResolver.isSimdSupported();
  if(signal.aborted)return null;
  const frame=document.createElement("canvas");
  const scale=Math.min(1,768/Math.max(photo.width,photo.height));
  frame.width=Math.max(1,Math.round(photo.width*scale));
  frame.height=Math.max(1,Math.round(photo.height*scale));
  const ctx=frame.getContext("2d");
  if(!ctx)return null;
  ctx.drawImage(photo,0,0,frame.width,frame.height);
  const task=await ImageSegmenter.createFromOptions({
    wasmLoaderPath:simd?loader:plainLoader, wasmBinaryPath:simd?wasm:plainWasm,
  },{
    baseOptions:{modelAssetPath:modelUrl,delegate:"CPU"},
    runningMode:"IMAGE",outputCategoryMask:false,outputConfidenceMasks:true,
  });
  try {
    if(signal.aborted)return null;
    const result=task.segment(frame);
    try {
      const mask=result.confidenceMasks?.[0];
      if(!mask)return null;
      const {width,height}=mask;
      const pixels=maskPixels(mask.getAsFloat32Array(),width,height);
      if(!pixels)return null;
      const output=document.createElement("canvas");
      output.width=width;output.height=height;
      const c=output.getContext("2d");
      if(!c)return null;
      c.putImageData(new ImageData(pixels,width,height),0,0);
      return output;
    } finally {result.close();}
  } finally {task.close();}
}

export async function portraitMask(photo:HTMLCanvasElement):Promise<HTMLCanvasElement|null> {
  if(!photo.width||!photo.height||typeof WebAssembly==="undefined")return null;
  const controller=new AbortController();
  let timer:number|undefined;
  try {
    return await Promise.race([segment(photo,controller.signal),new Promise<null>(resolve=>{
      timer=window.setTimeout(()=>{ controller.abort();resolve(null); },12500);
    })]);
  } catch { return null; }
  finally { window.clearTimeout(timer); }
}
