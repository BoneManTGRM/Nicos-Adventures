import {afterEach, describe, expect, it, vi} from "vitest";
import {lessonsPerWorkshop} from "../labs/dailyMissions";
import {automatic, deviceCsv, observations, runChecks, writable, type DeviceResult, type Mark} from "./deviceChecks";

const origin="https://classroom.test";
const main="/assets/school-abc.js";
const worker=origin+"/school/sw.js?v="+encodeURIComponent(main);
const css=origin+"/assets/school-abc.css";
const dependency=origin+"/assets/shared-xyz.js";
const version="nico-lessons-v1-"+main;
const reply={service:"nico-school", lessons:lessonsPerWorkshop};

function storage(){
  const values=new Map([["teacher/token","private value"]]);
  return {
    values,
    getItem:vi.fn((key:string)=>values.get(key)??null),
    setItem:vi.fn((key:string,value:string)=>{values.set(key,value);}),
    removeItem:vi.fn((key:string)=>{values.delete(key);}),
    clear:vi.fn(()=>values.clear()),
    get length(){return values.size;},
    key:(i:number)=>Array.from(values.keys())[i]??null,
  };
}

function setup(){
  const local=storage(),session=storage();
  const controller={scriptURL:worker};
  const files=new Map<string,Response>([
    ["/school/",new Response('<script type="module" src="'+main+'"></script>',{headers:{"Content-Type":"text/html"}})],
    [origin+main,new Response("main",{headers:{"Content-Type":"text/javascript"}})],
    [css,new Response("styles",{headers:{"Content-Type":"text/css"}})],
    [dependency,new Response("shared",{headers:{"Content-Type":"text/javascript"}})],
  ]);
  const caches={
    has:vi.fn(async(name:string)=>name===version),
    match:vi.fn(async(url:string,options:{cacheName:string})=>options.cacheName===version?files.get(url)?.clone():undefined),
  };
  const request=vi.fn(async(_url:string,_init:RequestInit)=>Response.json(reply));
  vi.stubGlobal("isSecureContext",true);
  vi.stubGlobal("localStorage",local);
  vi.stubGlobal("sessionStorage",session);
  vi.stubGlobal("navigator",{serviceWorker:{controller}});
  vi.stubGlobal("caches",caches);
  vi.stubGlobal("window",{caches});
  vi.stubGlobal("document",{querySelectorAll:(sel:string)=>sel.startsWith("script")
    ?[{src:origin+main}]:[{href:dependency},{href:css}]});
  vi.stubGlobal("fetch",request);
  return {local,session,controller,files,caches,request};
}

afterEach(()=>{
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("device readiness checks",()=>{
  it("checks the current shell and a private-tools round trip without opening a room or reading an existing record",async()=>{
    const {local,session,request,caches}=setup();
    const result=await runChecks();
    expect(result.checks).toEqual(["pass","pass","pass","pass"]);
    expect(new Date(result.at).toISOString()).toBe(result.at);
    for(const store of [local,session]){
      expect(store.values).toEqual(new Map([["teacher/token","private value"]]));
      expect(store.getItem.mock.calls.every(([key])=>key.startsWith("nico-school/check/"))).toBe(true);
      expect(store.removeItem).toHaveBeenCalledWith(store.setItem.mock.calls[0][0]);
    }
    expect(caches.has).toHaveBeenCalledWith(version);
    for(const resource of ["/school/",origin+main,dependency,css])
      expect(caches.match).toHaveBeenCalledWith(resource,{cacheName:version});
    expect(request).toHaveBeenCalledTimes(1);
    const [url,init]=request.mock.calls[0];
    expect(url).toBe("/api/school");
    expect(init).toMatchObject({method:"POST", credentials:"omit",cache:"no-store",referrerPolicy:"origin"});
    expect(JSON.parse(String(init.body))).toEqual({action:"probe"});
  });

  it("preserves a colliding key and cleans a partial write even when storage throws",()=>{
    const store=storage();
    expect(writable(store,"teacher/token")).toBe(false);
    expect(store.setItem).not.toHaveBeenCalled();
    store.setItem.mockImplementationOnce(key=>{
      store.values.set(key,"partial");
      throw Error("quota");
    });
    expect(()=>writable(store,"temporary")).toThrow("quota");
    expect(store.values).toEqual(new Map([["teacher/token","private value"]]));
  });

  it("isolates a blocked session store and clears earlier failures on a fresh run",async()=>{
    const {session}=setup();
    session.setItem.mockImplementationOnce(()=>{throw Error("disabled");});
    const first=await runChecks();
    expect(first.checks).toEqual(["retry","pass","pass","pass"]);
    expect((await runChecks()).checks).toEqual(["pass","pass","pass","pass"]);
    expect(first.checks[0]).toBe("retry");
  });

  it("rejects unavailable private tools without skipping unrelated checks",async()=>{
    setup();
    vi.stubGlobal("isSecureContext",false);
    expect((await runChecks()).checks).toEqual(["pass","retry","pass","pass"]);
  });

  it("reports independent failures even if multiple browser features reject",async()=>{
    const {local,caches,request}=setup();
    local.getItem.mockImplementationOnce(()=>{throw Error("denied");});
    caches.has.mockRejectedValueOnce(Error("cache unavailable"));
    request.mockRejectedValueOnce(Error("offline"));
    vi.stubGlobal("isSecureContext",false);
    expect((await runChecks()).checks).toEqual(["retry","retry","retry","retry"]);
  });

  it.each(["/sw.js?v=stale","/school/sw.js","/school/sw.js?v=/assets/previous.js"])(
    "ignores a wrong or unversioned controller %s",async path=>{
      const {controller}=setup();
      controller.scriptURL=origin+path;
      expect((await runChecks()).checks).toEqual(["pass","pass","retry","pass"]);
    });

  it("rejects a stale cached shell even if its current scripts are cached",async()=>{
    const {files}=setup();
    files.set("/school/",new Response('<script src="/assets/older.js"></script>'));
    expect((await runChecks()).checks).toEqual(["pass","pass","retry","pass"]);
  });

  it.each([css,dependency,origin+main])("requires actual cached assets and rejects HTML fallbacks for %s",async url=>{
    const {files}=setup();
    files.delete(url);
    expect((await runChecks()).checks).toEqual(["pass","pass","retry","pass"]);
    files.set(url,new Response("fallback",{headers:{"Content-Type":"text/html; charset=utf-8"}}));
    expect((await runChecks()).checks).toEqual(["pass","pass","retry","pass"]);
  });

  it("does not accept redirects to a landing page, HTTP errors, damaged JSON or a mismatched service",async()=>{
    const {request}=setup();
    for(const r of [
      new Response(JSON.stringify(reply),{headers:{"Content-Type":"text/html"}}),
      Response.json(reply,{status:503}),
      new Response("{",{headers:{"Content-Type":"application/json"}}),
      Response.json({...reply,service:"other"}),
      Response.json({...reply,lessons:lessonsPerWorkshop-1}),
    ]){
      request.mockResolvedValueOnce(r);
      expect((await runChecks()).checks).toEqual(["pass","pass","pass","retry"]);
    }
  });

  it("aborts a hanging service request without losing other results",async()=>{
    const {request}=setup();
    vi.useFakeTimers();
    request.mockImplementationOnce((_url,init)=>new Promise<Response>((_resolve,reject)=>{
      init.signal!.addEventListener("abort",()=>reject(Error("aborted")),{once:true});
    }));
    const pending=runChecks();
    await vi.advanceTimersByTimeAsync(6000);
    expect(request.mock.calls[0][1].signal?.aborted).toBe(true);
    expect((await pending).checks).toEqual(["pass","pass","pass","retry"]);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("device checklist CSV",()=>{
  it.each([false,true])("exports only localized checks and keeps manual dates blank (es=%s)",es=>{
    const result={at:"2026-12-15T12:05:00.000Z",checks:["pass","retry"] as Mark[],token:"secret",seat:73,log:"=private()"};
    const marks:Mark[]=["retry","pass"];
    const csv=deviceCsv(result,marks,es);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).not.toMatch(/secret|private\(|73/);
    const rows=csv.slice(1).split("\r\n");
    expect(rows).toHaveLength(1+automatic.length+observations.length);
    // Paired quotes also protect an observation sentence containing a comma.
    for(const line of rows)expect(line).toMatch(/^"(?:[^"]|"")*"(?:,"(?:[^"]|"")*"){3}$/);
    expect(rows[1]).toContain(es?'"Automática","Pasó"':'"Automatic","Passed"');
    expect(rows[2]).toContain(es?'"Revisar"':'"Needs attention"');
    expect(rows[3]).toContain(es?'"Sin probar"':'"Not tested"');
    expect(rows.filter(row=>row.includes(result.at))).toHaveLength(automatic.length);
    const manual=rows.slice(1+automatic.length);
    expect(manual[0]).toContain(es?'"Manual","Revisar",""':'"Manual","Needs attention",""');
    expect(manual[1]).toContain(es?'"Manual","Pasó",""':'"Manual","Passed",""');
    expect(manual.at(-1)).toContain(es?'"Sin probar"':'"Not tested"');
  });

  it("uses an untested status after manual selections are cleared",()=>{
    const result:DeviceResult={at:new Date(0).toISOString(),checks:automatic.map(()=>"pass")};
    const manual=deviceCsv(result,[],false).split("\r\n").slice(automatic.length+1);
    expect(manual.every(row=>row.endsWith('"Manual","Not tested",""'))).toBe(true);
  });
});
