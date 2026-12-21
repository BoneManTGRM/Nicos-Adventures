import {test,expect} from "@playwright/test";

// These navigation tests intercept the classroom API. The service worker
// can otherwise take ownership of requests before WebKit's test router.
test.use({serviceWorkers:"block"});

test("a blank class code opens the library, practice and Labs work both ways", async ({page},info)=>{
  const es=info.project.metadata.language==="es-MX",lang=es?"es-MX":"en";
  const requests:string[]=[];
  await page.route("**/api/school",r=>{requests.push(r.request().method());return r.abort();});
  await page.goto("/school/?join=&lang="+lang);
  await expect(page.locator("[data-code]")).toHaveCount(0);
  await expect(page.locator("[data-practice=body]")).toBeVisible();
  await page.locator("[data-open-code]").click();
  await expect(page.locator("[data-code]")).toBeFocused();
  await page.locator(".sch-close-code").click();
  await expect(page.locator("[data-code]")).toHaveCount(0);
  await page.locator("[data-practice=body]").click();
  await expect(page.locator("[data-body-system=organs]")).toBeVisible();
  await page.locator("[data-lesson-next]").click();
  await expect(page.locator("[data-pick-lesson]")).toHaveValue("2");
  await page.locator("[data-lesson-prev]").click();
  await page.locator(".sch-nav a[href*=nico-labs]").click();
  await expect(page.locator(".nl-school-nav a[href*=join]")).toHaveCount(0);
  await page.locator(".nl-school-nav a").last().click();
  await expect(page.locator("[data-practice=microscope]")).toBeVisible();
  await expect(page.locator("[data-code]")).toHaveCount(0);
  await page.goBack();
  await expect(page.locator(".nl-school-nav")).toBeVisible();
  await page.goForward();
  await expect(page.locator("[data-practice=body]")).toBeVisible();
  await page.goto("/school/?join=ABCD2345&lang="+lang);
  await expect(page.locator("[data-code]")).toHaveValue("ABCD2345");
  await page.locator(".sch-nav a[href*='#lessons']").click();
  await expect(page.locator("[data-practice=body]")).toBeVisible();
  await expect(page.locator("[data-code]")).toHaveCount(0);
  expect(requests).toEqual([]);
});

test("play shadows before the bridge, then start the real adventure without skipping any unlocks", async ({page},info)=>{
  const lang=info.project.metadata.language==="es-MX"?"es-MX":"en";
  await page.goto("/?lang="+lang+"#destinations");
  const entry=page.locator(".fw-destination.is-locked");
  await entry.click();
  const peek=page.locator(".dv-preview");
  await expect(peek).toBeVisible();
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("nicos-world-local-save-v4")!).profiles[0]);
  const initial=await state();
  await peek.locator('[data-shadow-choice="2"]').click();
  await expect(peek.locator("[data-result=no]")).toHaveCount(1);
  for(let i=0;i<6;i++){
    await peek.locator('[data-shadow-choice="'+i+'"]').click();
    await expect(peek.locator("[data-result=yes]")).toHaveCount(1);
    await peek.locator("[data-shadow-next]").click();
  }
  expect((await state()).stars).toBe(initial.stars);
  expect((await state()).sectionVisits["dinosaur-valley"]).toBeFalsy();
  await peek.locator("[data-close-preview]").click();
  await page.locator(".world-atlas__landmark.is-locked").click();
  await peek.locator("[data-valley-mission]").click();
  await expect(page.locator("#main-content")).toHaveAttribute("data-section-id","robo-lab");
  await expect.poll(async()=>(await state()).adventures.starBridge.step).toBe("map_revealed");
});

test("joining a teacher room is optional and still has both exits",async({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 const calls:string[]=[];
 await page.route("**/api/school",r=>{
   const {action,code}=r.request().postDataJSON();
   calls.push(action+" "+code);
   return r.fulfill({json:{plan:{lab:"body",level:1,count:3,seed:42,es},seat:{num:4,answers:[]}}});
 });
 await page.goto("/school/?lang="+(es?"es-MX":"en"));
 await page.locator("[data-open-code]").click();
 await page.locator("[data-code]").fill("ABCD 2345");
 await page.locator(".sch-join .sch-yellow").click();
 await expect(page.locator(".sch-status")).toContainText(es?"Lugar 4":"Seat 4");
 await expect(page.locator(".sch-nav a[href*=nico-labs]")).toBeVisible();
 await expect(page.locator(".sch-nav a[href*=reports]")).toHaveCount(0);
 await page.locator(".sch-nav a[href*='#lessons']").click();
 await expect(page.locator("[data-code]")).toHaveCount(0);
 await expect(page.locator("[data-practice=body]")).toBeVisible();
 expect(calls).toEqual(["join ABCD2345"]);
});

test("workshop history, 3D layers, labels, close-ups and all seven clues",async({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 await page.goto("/?play=nico-labs&lang="+(es?"es-MX":"en"));
 await page.locator("#lab-body").click();
 const model=page.locator(".nb-stage");
 await expect(model).toBeVisible();
 await page.goBack();
 await expect(page.locator("#lab-body")).toBeFocused();
 await page.goForward();
 await expect(model).toBeVisible();
 for(const system of ["bones","muscles","organs"]){
   await page.locator("[data-body-system="+system+"]").click();
   await expect(model.locator("[data-body-part]")).toHaveCount(7);
   await model.locator("[data-body-labels]").click();
   await expect(model.locator(".nb-tag")).toHaveCount(0);
   await model.locator("[data-body-labels]").click();
   await model.locator(".nb-tag").nth(2).click();
   await expect(page.locator(".nb-fact h3")).toHaveText(await model.locator(".nb-tag").nth(2).innerText());
   await page.locator("[data-body-detail]").click();
   await expect(model).toHaveAttribute("data-view","solo");
   await model.locator("[data-body-rotate=left]").click();
   await model.locator("[data-body-reset]").click();
   await page.locator("[data-body-detail]").click();
   await expect(model).toHaveAttribute("data-view","full");
   expect(await model.evaluate(e=>e.scrollWidth<=e.clientWidth+1 && e.querySelector("canvas")!.getBoundingClientRect().bottom<=e.querySelector(".nb-controls")!.getBoundingClientRect().top+1)).toBe(true);
 }
 await page.locator("[data-body-quiz]").click();
 await model.locator("[data-body-part=brain]").click();
 await expect(model.locator("[data-error=true]")).toHaveCount(1);
 for(const key of ["lungs","stomach","brain","kidneys","heart","gut","liver"]){
   await model.locator("[data-body-part="+key+"]").click();
   await page.locator("[data-body-next]").click();
 }
 await expect(page.locator(".nb-win")).toBeVisible();
 await page.locator(".nl-back").click();
 await expect(page.locator("#lab-body")).toBeFocused();
});

test("Body Atlas searches across systems and opens an illustrated cell view",async({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 await page.goto("/?play=nico-labs&lab=body&lang="+(es?"es-MX":"en"));
 const scope=page.locator(".nl-body");
 const search=scope.getByRole("searchbox");
 await expect(scope.locator(".nb-atlas-head h2")).toHaveText(es?"Atlas del cuerpo humano":"Human Body Atlas");
 await search.fill(es?"femur":"ribs");
 await scope.locator("[data-body-search-result="+(es?"femur":"ribs")+"]").click();
 await expect(scope.locator(".nb-stage")).toHaveAttribute("data-layer","bones");
 await expect(scope.locator(".nb-stage")).toHaveAttribute("data-view","focus");
 await scope.locator("[data-body-cells]").click();
 await expect(scope.locator("[data-body-micro=bone]")).toBeVisible();
 await search.fill(es?"corazon":"heart");
 await scope.locator("[data-body-search-result=heart]").click();
 await expect(scope.locator("[data-body-micro]")).toHaveCount(0);
 await scope.locator("[data-body-cells]").click();
 await expect(scope.getByRole("img",{name:es?"Célula del músculo cardiaco":"Heart muscle cell"})).toBeVisible();
 await scope.locator("[data-body-quiz]").click();
 await expect(search).toHaveCount(0);
 await expect(scope.locator("[data-body-micro]")).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(await page.pageErrors()).toEqual([]);
});

test("Anatomy close-up and outline controls leave the rotatable quiz intact",async({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 await page.goto("/?play=nico-labs&lab=body&lang="+(es?"es-MX":"en"));
 const scope=page.locator(".nl-body"), stage=scope.locator(".nb-stage");
 await expect(stage).toHaveAttribute("data-cutaway","false");
 await scope.locator("[data-body-silhouette]").click();
 await expect(stage).toHaveAttribute("data-cutaway","true");
 await scope.locator("[data-body-part=lungs]").click();
 await scope.locator("[data-body-zoom-control]").click();
 await expect(stage).toHaveAttribute("data-view","focus");
 await scope.locator("[data-body-rotate=right]").click();
 await expect(stage.locator("canvas")).toBeVisible();
 await scope.locator("[data-body-quiz]").click();
 await expect(stage).toHaveAttribute("data-view","full");
 await expect(stage).toHaveAttribute("data-cutaway","false");
 await expect(stage.locator("[data-body-part]")).toHaveCount(7);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(await page.pageErrors()).toEqual([]);
});

test("Body systems trace five bilingual pathways and open the matching 3D organ",async({page},info)=>{
 const es=info.project.metadata.language==="es-MX";
 await page.goto("/?play=nico-labs&lab=body&lang="+(es?"es-MX":"en"));
 const section=page.locator("[data-body-systems]");
 await expect(section.getByRole("heading",{level:3})).toHaveText(es?"Cómo funciona tu cuerpo":"How your body works");
 await expect(section.locator("[data-body-path]")).toHaveCount(5);
 for(const key of ["breathing","circulation","digestion","urinary","nervous"]){
   await section.locator("[data-body-path="+key+"]").click();
   await expect(section.locator("[aria-current=step]")).toHaveCount(1);
   await expect(section.locator("ol button")).toHaveCount(4);
   await section.locator("ol button").last().click();
   await expect(section.locator("ol button").last()).toHaveAttribute("aria-current","step");
 }
 await section.locator("[data-body-path=urinary]").click();
 await section.locator("[data-body-path-organ=kidneys]").click();
 await expect(page.locator(".nb-stage")).toHaveAttribute("data-view","focus");
 await expect(page.locator(".nb-fact h3")).toHaveText(es?"Riñones":"Kidneys");
 await page.locator("[data-body-quiz]").click();
 await expect(section).toHaveCount(0);
});
