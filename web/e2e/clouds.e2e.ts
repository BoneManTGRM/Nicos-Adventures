import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import type {Locator} from "@playwright/test";
import {expect, test} from "@playwright/test";
import {clouds, layers} from "../src/labs/skyGuide";

// A new blob URL is allocated for every card. Match the actual bytes against
// the selected language's slice so stale or swapped recordings cannot pass.
async function checkCloudAudio(player:Locator,id:string,language:number){
  const cueIndex:Record<string,number[]>=JSON.parse(readFileSync("src/labs/lunaLab.json","utf8"));
  const [pack,start,length]=cueIndex[id+"-"+language];
  const bytes=readFileSync("src/labs/lunaLab"+pack+".bin").subarray(start,start+length);
  expect(bytes.length).toBe(length);
  const expected=createHash("sha256").update(bytes).digest("hex");
  await expect(player).toHaveAttribute("lang",language?"es-MX":"en-US");
  await expect(player).toHaveAttribute("src",/^blob:/);
  const digest=await player.evaluate(async (audio:HTMLAudioElement)=>{
    const response=await fetch(audio.src);
    const hash=await crypto.subtle.digest("SHA-256",await response.arrayBuffer());
    return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
  });
  expect(digest).toBe(expected);
}
test.use({serviceWorkers:"block"});
test.afterEach(async({page})=>{
  expect((await page.pageErrors()).map(error=>error.message)).toEqual([]);
});

test("Science opens the bilingual sky guide, experiments and printable lessons",async({page},info)=>{
  const lang=info.project.metadata.language, es=lang==="es-MX", l=+es;
  await page.goto("/?play=nico-labs&topic=science&lang="+lang);
  await page.locator("#lab-clouds").click();
  const lab=page.locator(".nl-clouds"), cards=lab.locator(".sky-grid button");
  await expect(cards).toHaveCount(10);
  for(const [i,cloud] of clouds.entries()){
    await cards.nth(i).click();
    await expect(lab.locator(".sky-browse h3")).toContainText(cloud.name[l]);
    await expect(lab.locator(".sky-notes")).toContainText(cloud.clue[l]);
    const player=lab.locator(".sky-notes audio");
    await checkCloudAudio(player,cloud.id,l);
    await expect(player).toHaveAttribute("preload","none");
    await expect(player).toHaveJSProperty("paused",true);
  }
  await page.locator(".world-lang").click();
  await checkCloudAudio(lab.locator(".sky-notes audio"),clouds[9].id,1-l);
  await expect(cards.last()).toHaveAttribute("aria-pressed","true");
  await expect(lab.locator(".sky-browse h3")).toContainText(clouds[9].name[1-l]);
  await page.locator(".world-lang").click();
  await lab.locator(".sky-browse button").last().click();
  await expect(cards.first()).toHaveAttribute("aria-pressed","true");
  const picker=page.locator("[data-pick-lesson]");
  await picker.selectOption("2");
  await lab.locator(".sky-primary").click();
  await expect(lab.locator(".sky-story h3")).toHaveText(es?"Sube y se enfría":"Rising and cooling");
  await lab.locator(".sky-primary").click();
  await expect(lab.locator(".sky-story h3")).toHaveText(es?"¡Se forma una nube!":"A cloud forms!");
  await lab.locator(".sky-moisture button").last().click();
  await expect(lab.locator(".sky-story h3")).toHaveText(es?"¡Sigue despejado!":"Still clear!");
  await expect(lab.locator(".sky-steps [aria-pressed=true]")).toHaveText("3");
  for (const [lesson,index] of [[3,1],[4,7],[5,8]]){
    await picker.selectOption(String(lesson));
    await expect(lab.locator(".sky-browse h3")).toContainText(clouds[index].name[l]);
  }
  await page.setViewportSize({width:320,height:660});
  await picker.selectOption("6");
  const buttons=lab.locator(".sky-column button");
  await expect(buttons.first()).toHaveAttribute("aria-pressed","true");
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(lab.locator(".sky-gases i")).toHaveCount(100);
  for(const [i,layer] of layers.entries()){
    await buttons.nth(i).click();
    await expect(lab.locator(".sky-story p").first()).toHaveText(layer.fact[l]);
  }
  await picker.selectOption("7");
  await expect(buttons.nth(2)).toHaveAttribute("aria-pressed","true");
  await page.locator(".nl-class-open").click();
  await expect(page.locator(".nl-share input")).toHaveValue("https://nicos-world.com/?play=nico-labs&lab=clouds&lesson=7&lang="+lang);
  await expect(page.locator(".nl-share-code").first()).toBeVisible();
  await page.goto("/school/?do=clouds&lesson=7&lang="+lang);
  await expect(buttons.nth(2)).toHaveAttribute("aria-pressed","true");
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test("cloud guessing allows retries and shows each cloud exactly once",async({page},info)=>{
  const lang=info.project.metadata.language, l=+(lang==="es-MX");
  await page.goto("/?play=nico-labs&lab=clouds&lang="+lang);
  await page.locator(".sky-nav button").last().click();
  const game=page.locator(".sky-guess");
  const seen=new Set<string>();
  for(let i=0;i<10;i++){
    const clue=await game.locator(".sky-notes p").innerText();
    const target=clouds.find(c=>c.clue[l]===clue)!;
    seen.add(target.id);
    const choices=game.locator(".sky-choices button");
    await expect(choices).toHaveCount(3);
    const names=await choices.allTextContents();
    expect(new Set(names).size).toBe(3);
    if(i===0){
      await choices.nth(names.findIndex(n=>n!==target.name[l])).click();
      await expect(game.locator("[data-miss=true]")).toHaveCount(1);
    }
    await game.getByRole("button",{name:target.name[l],exact:true}).click();
    await expect(game.locator(".sky-notes p")).toHaveText(target.story[l]);
    await game.locator(".sky-primary").click();
  }
  expect(seen.size).toBe(10);
  await expect(game.locator(".sky-story small")).toContainText("1 / 10");
});

test("Storm lab changes scenes, teaches safety and rewards experiments",async({page},info)=>{
  await page.setViewportSize({width:320,height:680});
  await page.goto("/?play=nico-labs&lab=clouds&lang="+info.project.metadata.language);
  await page.locator(".sky-nav button").nth(3).click();
  const lab=page.locator(".weather-lab");
  for(let i=0;i<8;i++){
    await lab.locator('[data-storm="'+i+'"]').click();
    await expect(lab.locator("canvas")).toBeVisible();
    await expect(lab.locator("input")).toHaveCount(2);
    await expect(lab.locator(".weather-safety h3")).toHaveCount(2);
    await expect(lab.locator(".weather-safety")).toContainText("911");
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  await lab.locator('[data-storm="4"]').click();
  await lab.locator("input").last().press("End");
  await expect(lab.locator(".weather-read")).toContainText("0 mm");
  await lab.locator(".weather-safety button").first().click();
  await expect(lab.locator(".weather-safety strong")).toContainText("1/8");
});
