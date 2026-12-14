import {expect,test} from "@playwright/test";

test.use({serviceWorkers:"block"});

test("Reading Corner has two recorded narrators, pitch-preserving speed and individual sentence playback", async({page},info)=>{
  const lang=info.project.metadata.language;
  await page.goto("/?play=nico-labs&lab=reading&lang="+lang);
  const player=page.locator(".nl-reading audio");
  await expect(page.locator(".nl-reading .nw-art")).toBeVisible();
  await expect(player).toHaveAttribute("src",new RegExp("nl-voice-"+lang+"-1"));
  await page.locator("[data-voice]").selectOption("1");
  await expect(player).toHaveAttribute("src",new RegExp("alternate-"+lang+"-1"));
  await page.locator(".nw-audio [data-speed]").selectOption("0.8");
  const play=page.locator("[data-voice-state]");
  await play.click();
  await expect.poll(()=>player.evaluate(a=>(a as HTMLAudioElement).currentTime)).toBeGreaterThan(.1);
  await expect.poll(()=>player.evaluate(a=>(a as HTMLAudioElement).playbackRate)).toBeCloseTo(.8,2);
  await play.click();
  await expect(play).toHaveAttribute("data-voice-state","paused");
  await play.click();
  await expect(play).toHaveAttribute("data-voice-state","playing");
  const second=page.locator(".nw-passage [role=button]").nth(1);
  await second.click();
  await expect(second).toHaveAttribute("data-speaking","true");
  await expect.poll(()=>player.evaluate(a=>(a as HTMLAudioElement).currentTime)).toBeGreaterThan(1.5);
  await expect(play).toHaveAttribute("data-voice-state","idle",{timeout:10000});
  await play.click();
  await page.locator(".world-lang").click();
  await expect(play).toHaveAttribute("data-voice-state","idle");
  await expect(player).toHaveAttribute("src",new RegExp("alternate-"+(lang==="en"?"es-MX":"en")+"-1"));
  await page.locator(".nw-stories button").last().click();
  await expect(player).toHaveAttribute("src",/-2[-.]/);
  expect(await page.pageErrors()).toEqual([]);
});

test("Three atlas regions offer auto travel, field trips and undo",async({page},info)=>{
  await page.goto("/?play=nico-labs&lab=map&lang="+info.project.metadata.language);
  const here=page.locator(".nmap-location");
  await expect(here).toContainText("B4");
  await page.locator("[data-travel]").click();
  await expect(here).toContainText("D2");
  await expect(page.locator(".nmap-here span")).toContainText("40 m");
  await page.locator(".nmap-actions button").first().click();
  await expect(here).toContainText("D3");
  for(const region of [1,2,0]){
    await page.locator('[data-region="'+region+'"]').click();
    await expect(page.locator("[data-map-cell]")).toHaveCount(25);
    await page.locator("[data-trip]").click();
    await expect(page.locator("[data-trip]")).toHaveAttribute("aria-pressed","true");
    await page.locator("[data-map-cell='3']").click();
    await expect(page.locator("[data-destination]")).toHaveValue("3");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  }
  expect(await page.pageErrors()).toEqual([]);
});

test("Planet Maker keeps the same world across surface views and opens atmospheric controls",async({page},info)=>{
  await page.goto("/?play=nico-labs&lab=planet&lang="+info.project.metadata.language);
  await expect(page.locator(".np-save")).toBeEnabled({timeout:20000});
  const planets=page.locator(".nl-planet-swatch");
  await expect(planets).toHaveCount(6);
  await page.locator("[data-planet-view=map]").click();
  await expect(page.locator("[data-planet-view=map]")).toHaveAttribute("aria-pressed","true");
  await planets.last().click();
  await expect(page.locator("[data-planet-control=vortex]")).toBeVisible();
  await page.locator("[data-planet-view=globe]").click();
  await page.locator("[data-planet-light=night]").click();
  await page.locator('[data-planet-ring="3"]').click();
  await expect(planets.last()).toHaveAttribute("aria-pressed","true");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(await page.pageErrors()).toEqual([]);
});
