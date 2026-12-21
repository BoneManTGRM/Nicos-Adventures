import {visitorCount} from "./visits";
import {progressRequest,progressStore} from "./progress";
import {DurableObject} from "cloudflare:workers";
import {lessonsPerWorkshop} from "../web/src/labs/dailyMissions";
import {validPlan,score,type Plan,type Seat,type Picked} from "../web/src/school/model";
import {isVolcan,volcan} from "./volcan";

interface Env {CLASSROOMS:DurableObjectNamespace<Classroom>; ASSETS:Fetcher}
type Session={plan:Plan;expires:number;open:boolean;owner:string;students:Record<string,Seat>};
const output=(obj:unknown,status=200)=>Response.json(obj,{status,headers:{
 "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"
}});
const fail=(error:string,status=400)=>output({error},status);
const codePattern=/^[A-HJ-NP-Z2-9]{8}$/;
const secretPattern=/^[a-f0-9]{48}$/;
const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),i=>alphabet[i%32]).join("");
// These buckets guard short bursts per isolate. Discard keys on rotation.
let bucket=new Map<string,number>(),minute=0;
function allowed(request:Request,create:boolean){
 const now=Math.floor(Date.now()/60000);
 if(now!==minute){bucket.clear();minute=now;}
 const ip=request.headers.get("CF-Connecting-IP")??"local";
 const key=(create?"c":"r")+ip;
 const n=(bucket.get(key)||0)+1;
 if(bucket.size<10000||bucket.has(key))bucket.set(key,n);
 return n<=(create?20:2400);
}
export default {
 async fetch(request:Request,env:Env){
  const url=new URL(request.url);
  const sync=url.pathname==="/api/progress";
  const visits=url.pathname==="/api/visits";
  if(!sync&&!visits&&url.pathname!=="/api/school")return env.ASSETS.fetch(request);
  if(request.method!=="POST")return fail("method",405);
  if(request.headers.get("Origin")!==url.origin||request.headers.get("Content-Type")?.split(";")[0]!=="application/json")return fail("origin",403);
  const length=Number(request.headers.get("Content-Length")??"NaN");
  if(!Number.isInteger(length)||length>(sync?100000:1000)||length<2)return fail("size",413);
  try{
   const data=await request.json() as Record<string,unknown>;
   if(visits){
     if(typeof data?.count!=="boolean"||Object.keys(data).length!==1)return fail("invalid");
     if(!allowed(request,true))return fail("busy",429);
     // Never forward client headers, browser identifiers or profile data.
     try {return output({total:await visitorCount(data.count)});}
     catch {return output({total:null});}
   }
   if(sync){
     if(!allowed(request,true))return fail("busy",429);
     const body=progressRequest(data);
     if(!body)return fail("invalid");
     const stub=env.CLASSROOMS.get(env.CLASSROOMS.idFromName("progress:"+body.id));
     return await stub.fetch("https://room.local/progress",{method:"POST",body:JSON.stringify(body)});
   }
   // A same-origin browser can check connectivity without allocating a room.
   if(data?.action==="probe"&&Object.keys(data).length===1){
     if(!allowed(request,false))return fail("busy",429);
     return output({service:"nico-school",lessons:lessonsPerWorkshop});
   }
   if(!data||typeof data!=="object"||typeof data.token!=="string"||!secretPattern.test(data.token))return fail("invalid");
   const duel=isVolcan(data.action);
   if(!duel&&!["create","join","progress","board","lock","end"].includes(String(data.action)))return fail("action");
   const creating=data.action==="create"||data.action==="volcan-create";
   if(!allowed(request,creating))return fail("busy",429);
   const code=creating?newCode():data.code;
   if(typeof code!=="string"||!codePattern.test(code))return fail("code");
   const stub=env.CLASSROOMS.get(env.CLASSROOMS.idFromName(duel?"volcan:"+code:code));
   return await stub.fetch("https://room.local/",{method:"POST",body:JSON.stringify({...data,code})});
  }catch{return fail("unavailable",503);}
 }
};
export class Classroom extends DurableObject<Env>{
 async alarm(){await this.ctx.storage.deleteAll();}
 async fetch(req:Request){
  if(new URL(req.url).pathname==="/progress"){
   const sync=progressRequest(await req.json());
   if(!sync)return fail("invalid");
   return this.ctx.blockConcurrencyWhile(async()=>{
     const result=await progressStore(this.ctx.storage,sync,Date.now());
     return output(result.data,result.status);
   });
  }
  const data=await req.json() as {action:string;code:string;token:string;plan:Plan;open:boolean;answers:Picked[]};
  return this.ctx.blockConcurrencyWhile(async()=>{
   const store=this.ctx.storage;
   if(isVolcan(data.action))return volcan(store,data,output);
   const {action,code,token,plan,open,answers}=data;
   const room=await store.get<Session>("room");
   if(action==="create"){
     if(room)return fail("repeat",409);
     if(!validPlan(plan))return fail("lesson");
     const expires=Date.now()+7200000;
     const {lab,count,level,es,seed,lesson=1}=plan;
     await store.setAlarm(expires);
     await store.put("room",{owner:token,plan:{lab,count,level,es,seed,lesson},students:{},open:true,expires});
     return output({code,expires});
   }
   if(!room||room.expires<=Date.now())return fail("expired",404);
   if(action==="board"||action==="lock"||action==="end"){
     if(token!==room.owner)return fail("denied",403);
     if(action==="end"){await store.deleteAlarm();await store.deleteAll();return output({ended:true});}
     if(action==="lock"&&typeof open==="boolean"){room.open=open;await store.put("room",room);}
     const seats=Object.values(room.students).sort((a,b)=>a.num-b.num);
     return output({seats,open:room.open,plan:room.plan,expires:room.expires});
   }
   const seat=room.students[token];
   if(action==="join"){
     if(seat)return output({seat,plan:room.plan});
     if(!room.open)return fail("locked",409);
     const num=Object.keys(room.students).length+1;
     if(num>60)return fail("full",409);
     room.students[token]={num,answers:[]};
     await store.put("room",room);
     return output({seat:room.students[token],plan:room.plan});
   }
   if(action!=="progress"||!seat)return fail("denied",403);
   if(!Array.isArray(answers)||answers.length<1||answers.length>room.plan.count||
      answers.some(a=>!a||![0,1,2].includes(a.choice)||typeof a.hint!=="boolean"))return fail("answers");
   if(seat.answers.some((a,i)=>a.choice!==answers[i]?.choice||a.hint!==answers[i]?.hint))return fail("conflict",409);
   if(answers.length>seat.answers.length){
     seat.answers=answers.map(({choice,hint})=>({choice,hint}));
     await store.put("room",room);
   }
   const {right,done}=score(room.plan,seat.answers);
   return output({received:seat.answers.length,right,done});
  });
 }
}
