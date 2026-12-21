// Local-only speech. Each message contains at most one reading chunk.
// Model parts fit the hosting service's per-file limit. Never send text to a server.
import * as ort from './ort.wasm.bundle.min.mjs';
import {phonemize} from './phonemizer.mjs';
ort.env.wasm.numThreads=1;
const base=new URL('.',import.meta.url);
ort.env.wasm.wasmPaths=base.href;
const file=async name=>{
 const url=new URL(name,base);
 url.search='v=luna1';
 const res=await fetch(url,{cache:'force-cache'});
 if(!res.ok)throw Error('Missing voice data');
 return res;
};
const binary=async name=>(await file(name)).arrayBuffer();
const json=async name=>(await file(name)).json();
let session,vocab,en,es,words;
async function load(){
 vocab=await json('luna-vocab.json');
 en=new Float32Array(await binary('luna-en.bin'));
 es=new Float32Array(await binary('ef_dora.bin'));
 words=await json('luna-es.json');
 const model=new Uint8Array(92361116), stride=10485760;
 let cursor=0,done=0;
 async function part(){
  while(cursor<9){
   const i=cursor++;
   const data=await binary('luna-model-0'+i+'.bin');
   if(data.byteLength!==Math.min(stride,model.length-i*stride))throw Error('Incomplete voice');
   model.set(new Uint8Array(data),i*stride);
   self.postMessage({progress:++done});
  }
 }
 await Promise.all([part(),part()]);
 session=await ort.InferenceSession.create(model,{executionProviders:['wasm'],enableCpuMemArena:false,enableMemPattern:false});
}
// Use Latin American pronunciations for the site's vocabulary. Sound out new names.
function spanish(w){
 if(Object.hasOwn(words,w))return words[w];
 if(/^\d+$/.test(w))return Array.from(w,n=>words[n]).join(' ');
 let s=w.replace(/méxic/g,'méjic').replace(/ch/g,'ʧ').replace(/ll/g,'ʝ')
 .replace(/qu(?=[eiéí])/g,'k').replace(/gu(?=[eiéí])/g,'ɡ').replace(/g(?=[eiéí])/g,'x')
 .replace(/c(?=[eiéí])|z/g,'s').replace(/[cq]/g,'k').replace(/v/g,'b').replace(/ñ/g,'ɲ')
 .replace(/h/g,'').replace(/j/g,'x').replace(/g/g,'ɡ').replace(/ü/g,'u').replace(/y$/,'i')
 .replace(/y/g,'ʝ').replace(/rr|^r|r/g,(r,i)=>i&&r==='r'?'ɾ':'r');
 let stress=s.search(/[áéíóú]/);
 if(stress<0){
  const nuclei=[...s.matchAll(/[iu]?[aeo][iu]?|[iu]+/g)];
  stress=nuclei.at(nuclei.length>1&&/[aeiouns]$/.test(s)?-2:-1)?.index??-1;
 }
 if(stress>=0)s=s.slice(0,stress)+'ˈ'+s.slice(stress);
 return s.normalize('NFD').replace(/\u0301/g,'').replace(/i(?=[aeou])/g,'j').replace(/u(?=[aeoi])/g,'w');
}
async function phones(text,mx){
 let p='';
 for(const piece of text.normalize('NFC').replace(/[’‘]/g,"'").split(/([,;:!?…]|(?<!\d)\.|\.(?!\d))/)){
  if(!piece.trim())continue;
  if(/^[,;:!?.…]$/.test(piece))p+=piece+' ';
  else if(mx)p+=(piece.toLowerCase().match(/[a-záéíóúñü]+|\d+/g)??[]).map(spanish).join(' ');
  else p+=(await phonemize(piece.trim(),'en-us')).join(' ');
 }
 return p.replace(/tʃ/g,'ʧ').replace(/dʒ/g,'ʤ').replace(/ɫ/g,'l').replace(/ʲ/g,'j').trim();
}
let loading;
self.onmessage=async ({data:{id,text,mx}})=>{
 try{
  await (loading??=load());
  const p=await phones(text,mx);
  const t=Array.from(p,c=>vocab[c]).filter(n=>n!=null);
  if(!t.length||t.length>509)throw Error('Unsupported text');
  const input_ids=new ort.Tensor('int64',BigInt64Array.from([0,...t,0],BigInt),[1,t.length+2]);
  const style=new ort.Tensor('float32',(mx?es:en).slice(t.length*256,(t.length+1)*256),[1,256]);
  const speed=new ort.Tensor('float32',[.92],[1]);
  const out=await session.run({input_ids,style,speed});
  const pcm=Object.values(out)[0].data.slice();
  self.postMessage({id,pcm},[pcm.buffer]);
 }catch{self.postMessage({id,error:true})}
};
