// One passphrase per trusted browser. No passphrase or unlocked key is serialized.
// The storage key is authenticated alongside the contents to prevent moving a
// report to another seat or using a report as a room-owner credential.
export const headerKey="nico-school/vault/1";
export const lockKey="nico-school/vault/lock";
export const reportPrefix="nico-school/reports/1/";
const roomPrefix="nico-school/1/teacher/";
const marker="nlv1.";
const proof="Nico Labs teacher access v1";
const encoder=new TextEncoder();
export type Vault={key:CryptoKey;header:string};
const nonce=(size:number)=>crypto.getRandomValues(new Uint8Array(size));
const encode=(data:Uint8Array)=>btoa(Array.from(data,n=>String.fromCharCode(n)).join(""));
const bytes=(s:string)=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));

async function derive(password:string,salt:Uint8Array<ArrayBuffer>){
  const material=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,
    {name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
function options(id:string,iv:Uint8Array<ArrayBuffer>){
  return {name:"AES-GCM",iv,additionalData:encoder.encode(marker+id)};
}
async function seal(key:CryptoKey,id:string,plain:string){
  const iv=nonce(12);
  const encrypted=await crypto.subtle.encrypt(options(id,iv),key,encoder.encode(plain));
  return marker+encode(iv)+"."+encode(new Uint8Array(encrypted));
}
async function unseal(key:CryptoKey,id:string,value:string){
  if(!value.startsWith(marker))throw Error("unsealed");
  const parts=value.slice(marker.length).split(".");
  if(parts.length!==2)throw Error("invalid");
  const iv=bytes(parts[0]);
  if(iv.length!==12)throw Error("invalid");
  const data=await crypto.subtle.decrypt(options(id,iv),key,bytes(parts[1]));
  return new TextDecoder("utf-8",{fatal:true}).decode(data);
}
// Serialize check-and-write pairs across cooperating tabs, including two
// simultaneous first-time setups. Keep the version checks on older browsers.
async function write(change:()=>void){
  if(typeof window==="undefined"||!navigator.locks)return change();
  await navigator.locks.request(headerKey,change);
}
function requireCurrent(storage:Storage,vault:Vault){
  if(storage.getItem(headerKey)!==vault.header)throw Error("changed");
}
function records(store:Storage,prefix:string){
  const keys:string[]=[];
  for(let i=0;i<store.length;i++){
    const id=store.key(i);
    if(id?.startsWith(prefix))keys.push(id);
  }
  return keys;
}

export function vaultStatus(store:Storage){
  const header=store.getItem(headerKey);
  const reports=records(store,reportPrefix);
  if(header===null&&reports.some(id=>store.getItem(id)?.startsWith(marker)))throw Error("missing");
  return {header,legacy:reports.some(id=>!store.getItem(id)?.startsWith(marker))};
}

// Reuse the stable report and room keys. Encrypt and verify first, then replace
// each exact old value in a single write. Quota errors leave that original
// untouched. The same passphrase resumes any interrupted migration.
async function migrate(storage:Storage,store:Storage,prefix:string,vault:Vault){
  for(const id of records(store,prefix)){
    const raw=store.getItem(id);
    if(raw===null||raw.startsWith(marker))continue;
    const sealed=await seal(vault.key,id,raw);
    if(await unseal(vault.key,id,sealed)!==raw)throw Error("migration");
    await write(()=>{
      requireCurrent(storage,vault);
      if(store.getItem(id)!==raw)throw Error("changed");
      store.setItem(id,sealed);
    });
  }
}
export async function openVault(storage:Storage,session:Storage|null,password:string,expected:string|null):Promise<Vault>{
  if(vaultStatus(storage).header!==expected)throw Error("changed");
  let vault:Vault;
  if(expected===null){
    if(password.trim().length<12||password.length>256)throw Error("length");
    const salt=nonce(16),key=await derive(password,salt);
    const check=await seal(key,headerKey,proof);
    if(await unseal(key,headerKey,check)!==proof)throw Error("setup");
    const header=JSON.stringify({salt:encode(salt),check});
    await write(()=>{
      if(vaultStatus(storage).header!==null)throw Error("changed");
      storage.setItem(headerKey,header);
    });
    vault={header,key};
  }else{
    const {salt,check}=JSON.parse(expected);
    const decoded=bytes(salt);
    if(decoded.length!==16||typeof check!=="string")throw Error("invalid");
    const key=await derive(password,decoded);
    if(await unseal(key,headerKey,check).catch(()=>null)!==proof)throw Error("password");
    vault={header:expected,key};
  }
  if(session)await migrate(storage,session,roomPrefix,vault);
  await migrate(storage,storage,reportPrefix,vault);
  requireCurrent(storage,vault);
  return vault;
}

// A busy tab must not silently replace another teacher's save.
export async function saveReport(storage:Storage,vault:Vault,id:string,raw:string){
  if(!id.startsWith(reportPrefix))throw Error("invalid");
  const sealed=await seal(vault.key,id,raw);
  await write(()=>{
    requireCurrent(storage,vault);
    if(storage.getItem(id)!==null)throw Error("exists");
    storage.setItem(id,sealed);
  });
}
export async function readReport(storage:Storage,vault:Vault,id:string){
  if(!id.startsWith(reportPrefix))throw Error("invalid");
  requireCurrent(storage,vault);
  const sealed=storage.getItem(id);
  if(sealed===null)return null;
  const raw=await unseal(vault.key,id,sealed);
  requireCurrent(storage,vault);
  return {raw,sealed};
}
export function removeReport(storage:Storage,vault:Vault,id:string,sealed:string){
  requireCurrent(storage,vault);
  if(!id.startsWith(reportPrefix)||storage.getItem(id)!==sealed)throw Error("changed");
  storage.removeItem(id);
}
export async function saveOwner(storage:Storage,session:Storage,vault:Vault,code:string,token:string){
  const id=roomPrefix+code;
  const sealed=await seal(vault.key,id,token);
  requireCurrent(storage,vault);
  if(session.getItem(id)!==null)throw Error("exists");
  session.setItem(id,sealed);
  if(session.getItem(id)!==sealed)throw Error("session");
}
export async function readOwner(storage:Storage,session:Storage,vault:Vault,code:string){
  requireCurrent(storage,vault);
  const id=roomPrefix+code;
  const sealed=session.getItem(id);
  if(!sealed)return "";
  const token=await unseal(vault.key,id,sealed);
  requireCurrent(storage,vault);
  return token;
}
