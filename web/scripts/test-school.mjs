import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
const host=new URL(process.env.URL??"http://127.0.0.1:8787/");
assert.equal(host.hostname,"127.0.0.1","Local rehearsal only");
const key=()=>randomBytes(24).toString("hex");
async function api(action,token,data={},expected=200,origin=host.origin) {
 const response=await fetch(new URL("/api/school",host),{
   method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},
   body:JSON.stringify({action,token,...data})
 });
 const body=await response.json();
 assert.equal(response.status,expected,action+" "+JSON.stringify(body).slice(0,120));
 assert.ok(response.headers.get("Cache-Control").includes("no-store"));
 return body;
}
async function deviceProbe(origin){
 const r=await fetch(new URL("/api/school",host),{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},body:JSON.stringify({action:"probe"})});
 assert.ok(r.headers.get("Cache-Control").includes("no-store"));
 if(origin===host.origin){
   assert.equal(r.status,200);
   assert.deepEqual(await r.json(),{service:"nico-school",lessons:7});
 }else assert.equal(r.status,403);
}
await deviceProbe(host.origin);
await deviceProbe("https://example.org");
await api("probe",key(),{code:"ABCD2345"},400);
console.log("PASS: same-origin classroom check without room allocation or credentials.");
const teacher=key(),students=Array.from({length:60},key);
const plan={lab:"clock",lesson:7,count:3,level:0,seed:37,es:false};
await api("create",teacher,{plan:{...plan,lab:"unknown"}},400);
for(const lesson of [0,8,1.5,"4"])await api("create",teacher,{plan:{...plan,lesson}},400);
await api("create",teacher,{plan},403,"https://example.org");
const {code}=await api("create",teacher,{plan});
assert.equal(code.length,8);
const joined=await Promise.all(students.map(token=>api("join",token,{code})));
assert.ok(joined.every(r=>r.plan.lesson===7));
assert.equal(new Set(joined.map(r=>r.seat.num)).size,60);
assert.equal((await api("join",students[0],{code})).seat.num,joined[0].seat.num);
await api("join",key(),{code},409);
await api("board",students[0],{code},403);
await api("end",students[0],{code},403);
await api("lock",teacher,{code,open:false});
await api("join",key(),{code},409);
await api("progress",key(),{code,answers:[]},403);
await api("progress",students[0],{code,answers:[{choice:3,hint:true}]},400);
const answers=[{choice:0,hint:false},{choice:1,hint:true},{choice:2,hint:false}];
for(let length=1;length<=3;length++){
 const results=await Promise.all(students.map(token=>api("progress",token,{code,answers:answers.slice(0,length)})));
 assert.ok(results.every(r=>r.done===(length===3)&&r.received===length));
}
await api("progress",students[0],{code,answers:[{choice:1,hint:false}]},409);
const board=await api("board",teacher,{code});
assert.equal(board.open,false);
assert.deepEqual(board.plan,plan);
assert.ok(board.seats.length===60&&board.seats.every(s=>s.answers.length===3));
assert.ok(![teacher,...students].some(k=>JSON.stringify(board).includes(k)));
await api("end",teacher,{code});
await api("join",students[0],{code},404);
await api("board",teacher,{code},404);
console.log("PASS: 60 simultaneous joins, 180 responses, locked entry, permission checks, idempotent joins, capacity, validation, deletion.");
