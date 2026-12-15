// Run against the local Worker serving web/dist. Use fresh test contexts only.
import {chromium, expect} from "@playwright/test";
import {randomUUID} from "node:crypto";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {join} from "node:path";

const {origin, hostname} = new URL(process.argv[2] || "http://127.0.0.1:8787");
assert(["127.0.0.1", "localhost", "[::1]"].includes(hostname), "Use a local Worker");
const shots = process.env.SHOTS_DIR;
if (shots) await mkdir(shots,{recursive:true});
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {
  executablePath:process.env.CHROMIUM_PATH, ignoreDefaultArgs:["--disable-dev-shm-usage"],
} : {});
const errors=[];
async function open(context,query) {
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{
    if(r.url()===origin+"/api/school"&&!r.ok())errors.push("Class service HTTP "+r.status());
  });
  await page.goto(origin+"/school/?"+query);
  return page;
}
async function warm(page){
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.includes("/school/sw.js?v="));
  await page.waitForFunction(async()=>{
    const src=document.querySelector('script[type="module"][src]').src;
    const assets=Array.from(document.querySelectorAll('link[rel="modulepreload"],link[rel="stylesheet"]'),a=>a.href);
    return (await Promise.all([src,...assets].map(url=>caches.match(url)))).every(Boolean);
  });
}
try {
  const student=await browser.newContext({serviceWorkers:"allow",viewport:{width:390,height:844},reducedMotion:"reduce"});
  const teacher=await browser.newContext({serviceWorkers:"allow",viewport:{width:1250,height:880},reducedMotion:"reduce"});
  const device=await open(student,"check=device&lang=es-MX");
  await warm(device);
  await device.click("[data-run-check]");
  await expect(device.locator("[data-auto-count]")).toContainText("4 / 4",{timeout:10000});
  assert.equal(await device.locator("[data-mark=pass]").count(),4);
  assert.equal(await device.locator("[data-observation]").evaluateAll(rows=>rows.every(s=>s.value==="untested")),true);
  if(shots)await device.screenshot({path:join(shots,"device.png"),fullPage:true});
  console.log("PASS four browser checks including the versioned cache and live local Worker. Manual checks remain blank.");
  const url=new URL(await device.locator(".dc-manual a").getAttribute("href"),origin);
  const sample=await open(student,url.search.slice(1));
  await sample.waitForSelector("[data-guess]");
  await warm(sample);
  await student.setOffline(true);
  await device.click("[data-run-check]");
  await expect(device.locator("[data-auto-count]")).toContainText("3 / 4",{timeout:10000});
  await sample.reload();
  await sample.waitForSelector("[data-guess]");
  await sample.click(".sch-mission button");
  for(let n=0;n<3;n++){
    await sample.locator("[data-choice]").first().click();
    await sample.click("[data-continue]");
  }
  const task=sample.locator("[data-assigned=sep] [data-prompt]");
  await expect(task).toBeVisible();
  const before=await task.innerText();
  await sample.click("[data-lang]");
  await expect(task).not.toHaveText(before);
  await student.setOffline(false);
  await device.click("[data-run-check]");
  await expect(device.locator("[data-auto-count]")).toContainText("4 / 4");
  await device.close();
  await sample.close();
  console.log("PASS offline sample, language change, service failure and recovery.");

  const desk=await open(teacher,"teach=periodic&lang=en");
  await desk.click("[data-start]");
  const key=randomUUID();
  await desk.fill("[data-vault-password]",key);
  await desk.fill("[data-vault-confirm]",key);
  await desk.click("[data-vault-submit]");
  await desk.waitForSelector("[data-room]");
  const code=(await desk.innerText("[data-room]")).replace(/\s/g,"");
  assert.match(code,/^[A-Z2-9]{8}$/);
  await desk.click("[data-project]");
  const pupil=await open(student,"join="+code+"&lang=es-MX");
  await pupil.click(".sch-join button[type=submit], .sch-join .sch-btn");
  await pupil.click(".sch-mission button");
  await student.setOffline(true);
  await pupil.locator("[data-choice]").first().click();
  await pupil.waitForSelector(".sch-sync button");
  await student.setOffline(false);
  await pupil.waitForSelector(".sch-sync",{state:"hidden"});
  await desk.click("[data-project]");
  await desk.click("[data-refresh]");
  await expect(desk.locator("[data-seat] summary")).toContainText("1/3",{timeout:10000});
  await desk.click("[data-project]");
  await expect(desk.locator("[data-seat], [data-export], [data-finished], [data-teaching-groups]")).toHaveCount(0);
  for(let n=0;n<2;n++){
    await pupil.click("[data-continue]");
    await pupil.locator("[data-choice]").first().click();
    await pupil.waitForSelector(".sch-sync",{state:"hidden"});
  }
  await pupil.click("[data-continue]");
  await expect(pupil.locator(".sch-score")).toBeVisible();
  await desk.click("[data-project]");
  await desk.click("[data-refresh]");
  await expect(desk.locator("[data-finished]")).toHaveText("1",{timeout:10000});
  await expect(desk.locator("[data-seat]")).toHaveCount(1);
  await expect(desk.locator("[data-seat] > p")).toHaveCount(3);
  desk.once("dialog",d=>d.accept());
  await desk.click("[data-end]");
  await expect(desk.locator("[data-room]")).toHaveCount(0);
  await desk.click("[data-vault-lock]");
  await expect(desk.locator("[data-vault-password]")).toBeVisible();
  assert.deepEqual(errors,[]);
  console.log("PASS separate EN teacher and ES student, QR projection, reconnect with exactly one answer, 3/3 submissions, room deletion and teacher lock.");
} finally { await browser.close(); }
