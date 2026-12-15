import {describe,expect,it} from "vitest";
import {
 headerKey,openVault,readOwner,readReport,removeReport,reportPrefix,
 saveOwner,saveReport,vaultStatus
} from "./vault";

class Store implements Storage {
 private values=new Map<string,string>();
 fullOn="";
 get length(){return this.values.size;}
 key(i:number){return Array.from(this.values.keys())[i]??null;}
 getItem(id:string){return this.values.get(id)??null;}
 setItem(id:string,value:string){
   if(id===this.fullOn)throw Error("quota");
   this.values.set(id,value);
 }
 removeItem(id:string){this.values.delete(id);}
 clear(){this.values.clear();}
}
const pass="Nubes de limón 94";
const one=reportPrefix+"a",two=reportPrefix+"b";
const record=JSON.stringify({book:17,rows:[{id:1,pick:2,hint:true}]});
const code="ABCD2345",ownerId="nico-school/1/teacher/"+code;

describe("teacher vault",()=>{
 it("requires a long phrase and protects old reports and room access on setup",async()=>{
   const local=new Store(),session=new Store();
   local.setItem(one,record);
   session.setItem(ownerId,"old-token");
   expect(vaultStatus(local)).toEqual({header:null,legacy:true});
   await expect(openVault(local,session,"short",null)).rejects.toThrow("length");
   expect(local.getItem(one)).toEqual(record);
   const initial=await openVault(local,session,pass,null);
   expect(initial.key.extractable).toBe(false);
   expect(initial.key.algorithm).toMatchObject({name:"AES-GCM",length:256});
   expect(vaultStatus(local)).toEqual({header:initial.header,legacy:false});
   expect(initial.header).not.toContain(pass);
   expect(local.getItem(one)).not.toContain("book");
   expect(session.getItem(ownerId)).not.toContain("old-token");
   await expect(openVault(local,session,"some other phrase",initial.header)).rejects.toThrow("password");
   const reopened=await openVault(local,session,pass,initial.header);
   expect(await readOwner(local,session,reopened,code)).toBe("old-token");
   expect((await readReport(local,reopened,one))?.raw).toBe(record);
 });
 it("can resume interrupted migrations using the same phrase without losing or rewriting records",async()=>{
   const local=new Store();
   local.setItem(one,record);
   local.setItem(two,"unexpected old format");
   local.fullOn=two;
   await expect(openVault(local,null,pass,null)).rejects.toThrow("quota");
   const first=local.getItem(one);
   const {header,legacy}=vaultStatus(local);
   expect(first).not.toBe(record);
   expect(header).toBeTruthy();
   expect(legacy).toBe(true);
   expect(local.getItem(two)).toBe("unexpected old format");
   local.fullOn="";
   const vault=await openVault(local,null,pass,header);
   expect(local.getItem(one)).toBe(first);
   expect((await readReport(local,vault,two))?.raw).toBe("unexpected old format");
   expect(vaultStatus(local).legacy).toBe(false);
 });
 it("prevents replay under a different key, stale deletes, duplicate saves and tampering",async()=>{
   const local=new Store(),session=new Store();
   const vault=await openVault(local,null,pass,null);
   await saveReport(local,vault,one,record);
   const original=local.getItem(one)!;
   await expect(saveReport(local,vault,one,"other")).rejects.toThrow("exists");
   expect(local.getItem(one)).toBe(original);
   local.setItem(two,original);
   await expect(readReport(local,vault,two)).rejects.toThrow();
   await saveOwner(local,session,vault,code,"new-token");
   expect(await readOwner(local,session,vault,code)).toBe("new-token");
   session.setItem(ownerId,original);
   await expect(readOwner(local,session,vault,code)).rejects.toThrow();
   removeReport(local,vault,one,original);
   await saveReport(local,vault,one,record);
   expect(local.getItem(one)).not.toBe(original);
   expect(()=>removeReport(local,vault,one,original)).toThrow("changed");
   local.setItem(one,original.slice(0,-8)+"AAAA");
   await expect(readReport(local,vault,one)).rejects.toThrow();
 });
 it("will not reset a damaged or changed vault or overwrite a concurrent setup",async()=>{
   const local=new Store();
   const vault=await openVault(local,null,pass,null);
   await expect(openVault(local,null,"another phrase",null)).rejects.toThrow("changed");
   await saveReport(local,vault,one,record);
   local.setItem(headerKey,"corrupt");
   await expect(saveReport(local,vault,two,record)).rejects.toThrow("changed");
   await expect(openVault(local,null,pass,"corrupt")).rejects.toThrow();
   local.removeItem(headerKey);
   await expect(openVault(local,null,pass,null)).rejects.toThrow("missing");
   expect(local.getItem(one)).toBeTruthy();
   expect(local.getItem(two)).toBeNull();
 });
});
