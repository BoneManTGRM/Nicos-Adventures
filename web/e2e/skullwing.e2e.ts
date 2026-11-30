import { expect, test, type Page } from "@playwright/test";

async function observeCallouts(page: Page) {
  // Chain explosions can replace landing announcements within the same frame.
  const announcements = await page.locator("#callout").evaluateHandle(el => {
    const heard: string[] = [];
    new MutationObserver(changes => {
      for (const change of changes) {
        for (const node of change.addedNodes) if (node.textContent) heard.push(node.textContent);
      }
    }).observe(el, {childList: true});
    return heard;
  });
  return () => announcements.evaluate(heard => heard.join(" "));
}

async function expectSingleClimbingFigure(page: Page, monster: string) {
  const layersPerFrame = await page.evaluate(async hero => {
    const proto = CanvasRenderingContext2D.prototype;
    const original = proto.drawImage;
    const sprites = ["joints", "wall-cycle", "mantle"].map(layer => "/" + hero + "-" + layer + ".webp");
    const drawn = new Set<string>();
    proto.drawImage = new Proxy(original, {
      apply(target, ctx: CanvasRenderingContext2D, args) {
        const image = args[0];
        if (ctx.canvas.id === "world" && ctx.globalAlpha > 0 && image instanceof HTMLImageElement &&
            sprites.some(sprite => image.currentSrc.endsWith(sprite))) drawn.add(image.currentSrc);
        return Reflect.apply(target, ctx, args);
      },
    });
    const frames: number[] = [];
    try {
      for (let i = 0; i < 8; i++) {
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
        if (drawn.size) frames.push(drawn.size);
        drawn.clear();
      }
    } finally { proto.drawImage = original; }
    return frames;
  }, monster);
  expect(layersPerFrame.length).toBeGreaterThan(1);
  expect(Math.max(...layersPerFrame)).toBe(1);
}

// Measure the actual torso texture or cookie eye at a fixed screen zoom. A
// bounding box around the whole character changes whenever elbows or wings fold.
async function displayedBodySize(page: Page, monster: string) {
  return page.evaluate(async hero => {
    const proto = CanvasRenderingContext2D.prototype;
    const drawImage = proto.drawImage, ellipse = proto.ellipse;
    let size: number[] = [];
    function record(c: CanvasRenderingContext2D, width: number, height: number) {
      const m = c.getTransform(), css = c.canvas.getBoundingClientRect().width / c.canvas.width;
      size = [width * Math.hypot(m.a, m.b) * css, height * Math.hypot(m.c, m.d) * css];
    }
    proto.drawImage = new Proxy(drawImage, {
      apply(fn, c: CanvasRenderingContext2D, args) {
        const img = args[0];
        if (c.canvas.id === "world" && img instanceof HTMLImageElement &&
            img.currentSrc.endsWith("/" + hero + "-joints.webp") && args[1] === 0 && args[2] === 0) {
          record(c, args[7], args[8]);
        }
        return Reflect.apply(fn, c, args);
      },
    });
    proto.ellipse = new Proxy(ellipse, {
      apply(fn, c: CanvasRenderingContext2D, args) {
        if (hero === "gingerbread" && c.canvas.id === "world" && args[0] === -6 && args[1] === -132) {
          record(c, 2 * args[2], 2 * args[3]);
        }
        return Reflect.apply(fn, c, args);
      },
    });
    try {
      for (let i = 0; i < 8 && !size.length; i++)
        await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    } finally { proto.drawImage = drawImage; proto.ellipse = ellipse; }
    return size;
  }, monster);
}

test("Skullwing accepts touch and keyboard attacks and returns to city selection", async ({ page }, info) => {
  const spanish = info.project.metadata.language === "es-MX";
  const touch = info.project.use.hasTouch === true;
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  // Exercise the normal game path. Verify the articulated monster and street art are painted in the playfield.
  await page.addInitScript(() => {
    const prototype = CanvasRenderingContext2D.prototype;
    const original = prototype.drawImage;
    prototype.drawImage = new Proxy(original, {
      apply(target, ctx: CanvasRenderingContext2D, args) {
        const image = args[0];
        if (ctx.canvas.id === "world" && image instanceof HTMLImageElement && image.naturalWidth) {
          const flags = ctx.canvas.dataset;
          if (image.currentSrc.endsWith("/skullwing-joints.webp")) flags.paintedCharacterSeen = "yes";
          if (image.currentSrc.endsWith("/street-people.webp")) flags.paintedPeopleSeen = "yes";
          if (image.currentSrc.endsWith("/vehicles.webp")) flags.paintedVehiclesSeen = "yes";
          if (flags.paintedCharacterSeen && flags.paintedPeopleSeen && flags.paintedVehiclesSeen) prototype.drawImage = original;
        }
        return Reflect.apply(target, ctx, args);
      },
    });
  });
  await page.goto("/games/skullwing/?lang=" + (spanish ? "es-MX" : "en"));
  const start = page.getByRole("button", { name: spanish ? "Aplasta la ciudad" : "Smash the city" });
  await start.click();
  await expect(page.locator("#world")).toHaveAttribute("data-painted-character-seen", "yes");
  await expect(page.locator("#world")).toHaveAttribute("data-painted-people-seen", "yes");
  await expect(page.locator("#world")).toHaveAttribute("data-painted-vehicles-seen", "yes");
  const roar = page.locator('[data-action="roar"]');
  if (touch) {
    await page.locator('[data-action="jump"]').tap();
    await page.locator('[data-action="jump"]').tap();
    await page.locator('[data-action="attack"]').tap();
    await expect(page.locator("#hint")).toContainText(spanish ? "Ruge" : "Roar");
    await roar.tap();
  } else {
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    await page.keyboard.press("x");
    await expect(page.locator("#hint")).toContainText("C");
    await page.keyboard.press("c");
  }
  await expect(roar).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("#score")).not.toHaveText("0");
  await page.getByRole("button", { name: spanish ? "Pausa" : "Pause" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: spanish ? "Elegir ciudad" : "City select" }).click();
  await page.getByRole("button", { name: spanish ? "Bahía Polar" : "Frostline Bay" }).click();
  await start.click();
  await expect(page.locator("#districtName")).toHaveText(spanish ? "Bahía Polar" : "Frostline Bay");
  await expect(page.locator("#clearCount")).toHaveText("0 / 16");
  expect(errors).toEqual([]);
});

test("the first smash launches traffic into a building and counts the wrecks", async ({ page }, info) => {
  const spanish = info.project.metadata.language === "es-MX";
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/games/skullwing/?lang=" + (spanish ? "es-MX" : "en"));
  await page.locator("#start").click();
  await expect(page.locator("#wreckCount")).toBeHidden();
  if (info.project.use.hasTouch) await page.locator('[data-action="attack"]').tap();
  else await page.keyboard.press("x");
  await expect(page.locator("#wreckCount")).toHaveText(spanish ? /Destrozos [1-9]/ : /Wrecks [1-9]/);
  await expect(page.locator("#clearCount")).toHaveText("0 / 12");
  await expect(page.locator("#world")).toBeVisible();
  await expect(page.locator("#score")).not.toHaveText("0");
  expect(errors).toEqual([]);
});

test("all cities are selectable and Hard can defeat and restart Skullwing", async ({ page }, info) => {
  const spanish = info.project.metadata.language === "es-MX";
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = new Proxy(draw, {
      apply(target, ctx: CanvasRenderingContext2D, args) {
        const image = args[0];
        if (ctx.canvas.id === "world" && image instanceof HTMLImageElement && image.currentSrc.endsWith("/orbit.webp")) {
          ctx.canvas.dataset.orbitPainted = "yes";
          CanvasRenderingContext2D.prototype.drawImage = draw;
        }
        return Reflect.apply(target, ctx, args);
      },
    });
  });
  await page.goto("/games/skullwing/?lang=" + (spanish ? "es-MX" : "en"));
  await expect(page.locator(".district-card")).toHaveCount(9);
  await expect(page.locator("#easy")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#hard").click();
  await page.getByRole("button", {name: spanish ? "Ciudad Orbital" : "Orbit City"}).click();
  await page.locator("#launchCity").click();
  await expect(page.locator("#districtName")).toHaveText(spanish ? "Ciudad Orbital" : "Orbit City");
  await expect(page.locator("#clearCount")).toHaveText("0 / 19");
  await expect(page.locator("#hpText")).toContainText("5 / 5");
  await expect(page.locator("#world")).toHaveAttribute("data-orbit-painted", "yes");
  await expect(page.locator("#hpText")).toContainText("4 / 5", {timeout: 11000});
  await expect(page.locator("#dialogTitle")).toHaveText(spanish ? "¡Skullwing cayó!" : "Skullwing is down!", {timeout: 27000});
  await page.getByRole("button", {name: spanish ? "Reintentar" : "Try again"}).click();
  await expect(page.locator("#hpText")).toContainText("5 / 5");
  await page.locator("#pause").click();
  await page.getByRole("button", {name: spanish ? "Elegir ciudad" : "City select"}).click();
  await page.locator("#easy").click();
  await page.locator("#launchCity").click();
  await expect(page.locator("#health")).toBeHidden();
  await expect(page.locator("#districtName")).toHaveText(spanish ? "Ciudad Orbital" : "Orbit City");
  expect(errors).toEqual([]);
});

test("Skullwing picks up a pedestrian and eats on a second press", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  await page.goto("/games/skullwing/?mode=easy&lang=" + (es ? "es-MX" : "en"));
  await page.locator("#start").click();
  const button = page.locator('[data-action="grab"]');
  const useMove = () => info.project.use.hasTouch ? button.tap() : page.keyboard.press("e");
  await expect(button).toHaveAccessibleName(es ? "Agarrar" : "Grab");
  await useMove();
  await expect(button).toHaveAccessibleName(es ? "Comer" : "Eat");
  await expect(page.locator("#score")).toHaveText("0");
  await useMove();
  await expect(page.locator("#score")).toHaveText("75");
  await expect(button).toHaveAccessibleName(es ? "Agarrar" : "Grab");
});

test("select Nacho, throw traffic and people, then belly flop", async ({page}, info)=>{
  const es=info.project.metadata.language==="es-MX";
  const oldArtwork: string[] = [];
  page.on("request", request => {
    if (/\/(?:motion\/nacho-(?:air|lift|bite|fight|carry)|nacho-(?:splash|combat|landing|stride)\.webp)/.test(request.url())) oldArtwork.push(request.url());
  });
  await page.goto("/games/skullwing/?mode=easy&lang="+(es?"es-MX":"en"));
  await page.evaluate(async () => {
    const modulePath="/games/skullwing/motion/joints.mjs";
    const {nacho}=(await import(modulePath)).parts;
    const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
    let headTop=0;
    proto.drawImage=new Proxy(original,{
      apply(target,ctx:CanvasRenderingContext2D,args){
        const image=args[0],canvas=ctx.canvas;
        if(canvas.id==="world"&&image instanceof HTMLImageElement&&image.currentSrc.endsWith("/nacho-joints.webp")){
          const rect=args.slice(1,5).join(","),t=ctx.getTransform();
          if(rect===nacho.body.rect.join(",")){
            canvas.dataset.observedjoints="yes";
            headTop=t.f+t.d*args[6];
            const pitch=Math.abs(Math.atan2(t.b,t.a));
            if(pitch>1.05)canvas.dataset.horizontal="yes";
            if(canvas.dataset.horizontal&&pitch<.16)canvas.dataset.uprightAgain="yes";
          }
          if(rect===nacho.fore.rect.join(",")){
            const dx=nacho.fore.end[0]-nacho.fore.start[0],dy=nacho.fore.end[1]-nacho.fore.start[1];
            if(t.f+t.b*dx+t.d*dy<headTop)canvas.dataset.overhead="yes";
          }
        }
        return Reflect.apply(target,ctx,args);
      }
    });
  });
  await page.getByRole("button",{name:"Nacho",exact:true}).click();
  await expect(page.locator("#nacho")).toHaveAttribute("aria-pressed","true");
  await expect(page.locator("img#nachoPoster")).toBeVisible();
  await page.locator("#start").click();
  const world = page.locator("#world");
  await expect(world).toHaveAttribute("data-observedjoints","yes");
  const move=(action:string,key:string)=>info.project.use.hasTouch?page.locator('[data-action="'+action+'"]').tap():page.keyboard.press(key);
  await move("grab","e");
  await expect(page.locator('[data-action="grab"]')).toHaveAccessibleName(es?"Lanzar auto":"Throw car");
  await move("grab","e");
  await expect(page.locator("#wreckCount")).toBeVisible();
  await expect(world).toHaveAttribute("data-overhead","yes");
  await move("roar","c");
  await expect(page.locator('[data-action="roar"]')).toHaveAccessibleName(es?"Lanzar persona":"Throw person");
  await move("roar","c");
  await expect(page.locator("#callout")).toContainText(es?"POR LOS AIRES":"FLYING TOSS");
  const announced = await observeCallouts(page);
  await move("jump","Space");
  await expect(page.locator("#smashName")).toHaveText(es?"Plancha":"Flop");
  await move("attack","x");
  await expect.poll(announced).toContain(es?"PLANCHAZO":"BELLY FLOP");
  await expect(world).toHaveAttribute("data-horizontal","yes");
  await expect(world).toHaveAttribute("data-upright-again","yes");
  expect(oldArtwork).toEqual([]);
});

test("Gingerbread Man can use both aerial attacks and roar from the normal controls", async ({page}, info) => {
  const es = info.project.metadata.language === "es-MX";
  const touch = info.project.use.hasTouch === true;
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/games/skullwing/?lang=" + (es ? "es-MX" : "en"));
  const name = es ? "Hombre de Jengibre" : "Gingerbread Man";
  await page.getByRole("button", {name, exact: true}).click();
  await expect(page.getByRole("heading", {name, exact: true})).toBeVisible();
  await expect(page).toHaveURL(/monster=gingerbread/);
  await page.reload();
  await expect(page.getByRole("button", {name, exact: true})).toHaveAttribute("aria-pressed", "true");
  await page.locator("#start").click();
  const button = (action: string) => page.locator('[data-action="' + action + '"]');
  const move = (action: string, key: string) => touch ? button(action).tap() : page.keyboard.press(key);
  await expect(button("flop")).toHaveAccessibleName(es ? "Hacer una plancha" : "Belly flop");
  await expect(button("flop")).toBeInViewport();
  await expect(button("flop")).toBeDisabled();
  const announced = await observeCallouts(page);
  await move("jump", "Space");
  await move("jump", "Space");
  await move("attack", "x");
  await expect.poll(announced, {intervals: [16]}).toContain(es ? "METEORO" : "METEOR");
  await move("jump", "Space");
  await move("flop", "v");
  await expect.poll(announced).toContain(es ? "PLANCHAZO" : "BELLY FLOP");
  await move("roar", "c");
  await expect(button("roar")).toBeDisabled();
  expect(errors).toEqual([]);
});

for (const monster of ["skullwing","nacho","gingerbread"]) {
  test(monster + " keeps its street proportions from the wall to the rooftop", async ({page}, info) => {
    const es = info.project.metadata.language === "es-MX";
    const button = (action: string) => page.locator('[data-action="' + action + '"]');
    const climb = () => info.project.use.hasTouch ? button("up").tap() : page.keyboard.press("ArrowUp");
    let street: number[] | undefined;
    // The two districts have different first-roof heights. Both are reachable
    // directly from the start using the regular climb control.
    for (const city of ["lantern-bay", "clockwork-heights"]) {
      await page.goto("/games/skullwing/?city=" + city + "&monster=" + monster + "&mode=easy&lang=" + (es ? "es-MX" : "en"));
      const elevation = await page.evaluateHandle(async () => {
        const module = "/games/skullwing/renderer.mjs";
        const {Renderer} = await import(module);
        const state = {feet: 0, roof: 0};
        const render = Renderer.prototype.render;
        Renderer.prototype.render = function (city: {actor: {y: number, cling?: {building: {h: number}}}}, dt: number) {
          render.call(this, city, dt);
          state.feet = city.actor.y;
          if (city.actor.cling) state.roof = city.actor.cling.building.h;
        };
        return state;
      });
      await page.locator("#start").click();
      const riseTo = (height: number) => expect(async () => {
        if (await elevation.evaluate(p => p.feet) < height) await climb();
        expect(await elevation.evaluate(p => p.feet)).toBeGreaterThanOrEqual(height);
      }).toPass({intervals: [60], timeout: 15000});
      const compare = async (pose: string) => {
        const size = await displayedBodySize(page, monster);
        expect(size, city + " " + pose + " should draw the original body").toHaveLength(2);
        street ??= size;
        for (const [axis, length] of size.entries())
          expect(length / street[axis], city + " " + pose + " scale").toBeCloseTo(1, 2);
      };
      await compare("street");
      await climb();
      await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => elevation.evaluate(p => p.roof)).toBeGreaterThan(100);
      const roof = await elevation.evaluate(p => p.roof);
      await riseTo(roof / 3);
      await compare("hang");
      await riseTo(roof - 16);
      await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
      await compare("ledge");
      await riseTo(roof);
      await expect(button("climb")).toHaveAttribute("aria-pressed", "false");
      await compare("rooftop");
    }
  });

  test(monster + " can hold Smash in front of a tower, then take time to grab a resident", async ({page}, info) => {
    const es = info.project.metadata.language === "es-MX";
    const touch = info.project.use.hasTouch === true;
    const button = (action: string) => page.locator('[data-action="' + action + '"]');
    const hold = (action: string, key: string, ms: number) => touch
      ? button(action).click({delay: ms}) : page.keyboard.press(key, {delay: ms});
    const grab = () => touch ? button("grab").tap() : page.keyboard.press("e");
    const target = page.locator("#targetHint");
    await page.goto("/games/skullwing/?monster=" + monster + "&mode=easy&lang=" + (es ? "es-MX" : "en"));
    for (const onWall of [false, true]) {
      await page.locator("#start").click();
      // Walk into the facade and stop at a normal climbing height without aligning
      // to a particular window or reading the simulation's coordinates.
      await hold("right", "ArrowRight", 445);
      if (onWall) {
        await hold("up", "ArrowUp", 420);
        // Stopping between floors used to leave two entire figures superimposed.
        if (monster !== "gingerbread") await expectSingleClimbingFigure(page, monster);
      }
      await hold("attack", "x", 1675);
      await expect(target).toHaveAttribute("data-target", "resident");
      await expect(target).toHaveAccessibleName(es ? "Sacar al residente" : "Pull resident out");
      await expect(page.locator("#clearCount")).toHaveText("0 / 12");
      // Allow time to release Smash, read the cue and move a thumb over to Grab.
      await page.waitForTimeout(650);
      if (onWall && touch) await target.tap();
      else await grab();
      await expect(button("grab")).toHaveAccessibleName(es ? "Comer" : "Eat");
      await expect(button("climb")).toHaveAttribute("aria-pressed", String(onWall));
      await grab();
      await expect(page.locator("#callout")).toContainText(es ? "ÑAM" : "CHOMP");
      await expect(target).not.toHaveAttribute("data-target", "resident");
      if (!onWall) {
        await page.locator("#pause").click();
        await page.getByRole("button", {name: es ? "Elegir ciudad" : "City select"}).click();
      }
    }
  });

  test(monster + " clings to a tower and smashes it down over multiple hits", async ({page}, info) => {
    const es = info.project.metadata.language === "es-MX";
    const button = (action: string) => page.locator('[data-action="' + action + '"]');
    const move = (action: string, key: string) => info.project.use.hasTouch ? button(action).tap() : page.keyboard.press(key);
    await page.goto("/games/skullwing/?monster=" + monster + "&mode=easy&lang=" + (es ? "es-MX" : "en"));
    await page.locator("#start").click();
    await move("climb", "g");
    await expect(button("climb")).toHaveAccessibleName(es ? "Soltar edificio" : "Release building");
    await expect(button("up")).toHaveAccessibleName(es ? "Trepar hacia arriba" : "Climb up");
    await move("up", "ArrowUp");
    await move("attack", "x");
    await expect(page.locator("#score")).not.toHaveText("0");
    await expect(page.locator("#clearCount")).toHaveText("0 / 12");
    await expect(button("climb")).toHaveAccessibleName(es ? "Soltar edificio" : "Release building");
    await expect(async () => {
      await move("attack", "x");
      expect(await page.locator("#clearCount").innerText()).toMatch(/^[1-9]\d* \/ 12$/);
    }).toPass({intervals: [450], timeout: 15000});
    await expect(button("climb")).toHaveAccessibleName(es ? "Agarrarse al edificio" : "Grab building");
    await page.locator("#pause").click();
    await page.getByRole("button", {name: es ? "Elegir ciudad" : "City select"}).click();
    await page.locator("#start").click();
    await move("climb", "g");
    await expect(async () => {
      await move("up", "ArrowUp");
      expect(await page.locator("#callout").innerText()).toContain(es ? "EN EL TECHO" : "ON THE ROOF");
    }).toPass({intervals: [75], timeout: 20000});
  });

  test(monster + " climbs up and down and grabs a resident through an occupied window", async ({page}, info) => {
    const es = info.project.metadata.language === "es-MX";
    const button = (action: string) => page.locator('[data-action="' + action + '"]');
    const move = (action: string, key: string) => info.project.use.hasTouch ? button(action).tap() : page.keyboard.press(key);
    await page.goto("/games/skullwing/?monster=" + monster + "&mode=easy&lang=" + (es ? "es-MX" : "en"));
    // Read the position actually delivered to the renderer. All motion and damage
    // in this test still come from the same controls a player uses.
    const rendered = await page.evaluateHandle(async () => {
      const path = "/games/skullwing/renderer.mjs";
      const {Renderer} = await import(path);
      const frame = {height: 0, towerHeight: 0, time: 0};
      const draw = Renderer.prototype.render;
      Renderer.prototype.render = function (city: {time: number, actor: {y: number, cling?: {building: {h: number}}}}, dt: number) {
        draw.call(this, city, dt);
        frame.height = city.actor.y;
        frame.time = city.time;
        if (city.actor.cling) frame.towerHeight = city.actor.cling.building.h;
      };
      return frame;
    });
    const height = () => rendered.evaluate(frame => frame.height);
    await page.locator("#start").click();
    await move("climb", "g");
    await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => rendered.evaluate(frame => frame.towerHeight)).toBeGreaterThan(120);
    const from = await height();
    await expect(button("down")).toHaveAccessibleName(es ? "Trepar hacia abajo" : "Climb down");
    await move("up", "ArrowUp");
    await move("up", "ArrowUp");
    await expect.poll(height).toBeGreaterThanOrEqual(from + 14);
    const stopped = await rendered.evaluate(frame => ({...frame}));
    await expect.poll(() => rendered.evaluate(frame => frame.time)).toBeGreaterThan(stopped.time + .3);
    expect(await height()).toBeCloseTo(stopped.height, 1);
    await move("down", "ArrowDown");
    await expect.poll(height).toBeLessThan(stopped.height);
    const target = page.locator("#targetHint");
    // Let the aircraft pass before checking that Grab cannot reach through glass.
    const planeName = es ? "Atrapar avión" : "Catch plane";
    await expect(button("grab")).toHaveAccessibleName(planeName);
    await expect(button("grab")).not.toHaveAccessibleName(planeName);
    await expect(target).toHaveAttribute("data-target", "window");
    await move("grab", "e");
    await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
    await expect(target).toHaveAttribute("data-target", "window");
    await move("attack", "x");
    await expect(target).toHaveAttribute("data-target", "resident");
    await expect(button("grab")).toHaveAccessibleName(es ? "Agarrar residente" : "Grab resident");
    await move("grab", "e");
    await expect(button("grab")).toHaveAccessibleName(es ? "Comer" : "Eat");
    await move("grab", "e");
    await expect(page.locator("#callout")).toContainText(es ? "ÑAM" : "CHOMP");
    await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
    await expect(target).not.toHaveAttribute("data-target", "resident");
  });

  test(monster + " uses Grab on a passing plane from the street and the wall", async ({page}, info) => {
    const es = info.project.metadata.language === "es-MX";
    const button = (action: string) => page.locator('[data-action="' + action + '"]');
    const move = (action: string, key: string) => info.project.use.hasTouch ? button(action).tap() : page.keyboard.press(key);
    const catchPlane = async (fromWall: boolean) => {
      await page.locator("#start").click();
      if (fromWall) {
        await move("climb", "g");
        await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
      }
      await expect(button("grab")).toHaveAccessibleName(es ? "Atrapar avión" : "Catch plane");
      await move("grab", "e");
      await expect(button("grab")).toHaveAccessibleName(es ? "Comer" : "Eat");
    };
    await page.goto("/games/skullwing/?monster=" + monster + "&mode=easy&lang=" + (es ? "es-MX" : "en"));
    await catchPlane(false);
    await move("plane", "t");
    await expect(page.locator("#callout")).toContainText(es ? "AVIÓN AL AIRE" : "PLANE TOSS");
    await expect(button("plane")).toHaveAccessibleName(es ? "Atrapar avión" : "Catch plane");
    await page.locator("#pause").click();
    await page.getByRole("button", {name: es ? "Elegir ciudad" : "City select"}).click();
    await catchPlane(true);
    await expect(button("climb")).toHaveAttribute("aria-pressed", "true");
    await move("grab", "e");
    await expect(page.locator("#callout")).toContainText(es ? "ÑAM" : "CHOMP");
    await expect(page.locator("#score")).not.toHaveText("0");
    await expect(button("plane")).toHaveAccessibleName(es ? "Atrapar avión" : "Catch plane");
  });

  test(monster+" rips a standing tower, hurls the wall and eats a car",async({page},info)=>{
    const es=info.project.metadata.language==="es-MX";
    await page.goto("/games/skullwing/?monster="+monster+"&mode=easy&lang="+(es?"es-MX":"en"));
    const start=page.locator("#start");
    const move=(action:string,key:string)=>info.project.use.hasTouch?page.locator('[data-action="'+action+'"]').tap():page.keyboard.press(key);
    await start.click();
    await move("tear","r");
    await expect(page.locator("#callout")).toContainText(es?"MURO ARRANCADO":"WALL RIPPED");
    await expect(page.locator("#tearName")).toHaveText(es?"Lanzar":"Hurl");
    await move("tear","r");
    await expect(page.locator("#tearName")).toHaveText(es?"Arrancar":"Rip wall");
    await page.locator("#pause").click();
    await page.getByRole("button",{name:es?"Elegir ciudad":"City select"}).click();
    await start.click();
    await move(monster==="nacho"?"grab":"extra",monster==="nacho"?"e":"f");
    await move(monster==="nacho"?"extra":"grab",monster==="nacho"?"f":"e");
    await expect(page.locator("#score")).toHaveText("125");
    await expect(page.locator("#wreckCount")).toContainText("1");
  });
}

for (const monster of ["skullwing", "nacho"]) {
  test(monster + " swings both arms and bends both legs on the street", async ({page}) => {
    await page.goto("/games/skullwing/?monster=" + monster);
    await page.evaluate(async monster => {
      const modulePath = "/games/skullwing/motion/joints.mjs";
      const {parts} = await import(modulePath);
      const tiles = parts[monster];
      const names = ["upper", "farUpper", "thigh", "farThigh"];
      const byRect = new Map(names.map(name => [tiles[name].rect.join(","), name]));
      const angles = new Map(names.map(name => [name, new Set<number>()]));
      const tilesDrawn = new WeakMap<HTMLCanvasElement,Map<string,number>>();
      function record(canvas: HTMLCanvasElement, limb: string, angle: number) {
        if (canvas.id === "world") {
          angles.get(limb)!.add(angle);
          if (names.every(n => angles.get(n)!.size >= 8)) canvas.dataset.limbsMoving = "yes";
        } else {
          let joints = tilesDrawn.get(canvas);
          if (!joints) { joints = new Map(); tilesDrawn.set(canvas,joints); }
          joints.set(limb,angle);
        }
      }
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = new Proxy(original, {
        apply(target, ctx: CanvasRenderingContext2D, args) {
          const image = args[0];
          if (image instanceof HTMLImageElement && image.currentSrc.endsWith(monster + "-joints.webp")) {
            const limb = byRect.get(args.slice(1,5).join(","));
            if (limb) {
              const t = ctx.getTransform();
              record(ctx.canvas,limb,Math.round(Math.atan2(t.b,t.a)*180/Math.PI));
            }
          } else if (image instanceof HTMLCanvasElement) {
            // Count a cached joint pose only when it actually reaches the playfield.
            tilesDrawn.get(image)?.forEach((angle,limb) => record(ctx.canvas,limb,angle));
          }
          return Reflect.apply(target,ctx,args);
        }
      });
    },monster);
    await page.locator("#start").click();
    const right = page.locator('[data-action="right"]');
    await right.hover();
    await page.mouse.down();
    try { await expect(page.locator("#world")).toHaveAttribute("data-limbs-moving","yes"); }
    finally { await page.mouse.up(); }
  });
}

test("a window resident keeps the street crowd's painted scale and outfit through a throw", async ({page}, info) => {
  const button = (name: string) => page.locator('[data-action="' + name + '"]');
  const move = (action: string, key: string) => info.project.use.hasTouch ? button(action).tap() : page.keyboard.press(key);
  await page.goto("/games/skullwing/?monster=skullwing&mode=easy");
  const figures = await page.evaluateHandle(async () => {
    const base = "/games/skullwing/";
    const [{Renderer}, {crowdFrames}, {reachableRoom}, {carryAnchor}] = await Promise.all([
      import(base + "renderer.mjs"), import(base + "monster-frames.mjs"),
      import(base + "residents.mjs"), import(base + "nacho-moves.mjs")
    ]);
    type Person = {x: number, y: number, onStreet: boolean, toss?: {y: number, age: number}};
    type Figure = {frame: number, x: number, y: number, height: number};
    const observed: Record<string, Figure> = {};
    const stamps: Figure[] = [];
    const frames = new Map<string, number>(crowdFrames.map((r: number[], i: number) => [r.join(","), i]));
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = new Proxy(draw, {
      apply(target, ctx: CanvasRenderingContext2D, args) {
        const image = args[0];
        if (ctx.canvas.id === "world" && image instanceof HTMLImageElement && image.currentSrc.endsWith("/street-people.webp")) {
          const frame = frames.get(args.slice(1,5).join(","));
          const m = ctx.getTransform();
          const center = m.transformPoint({x: args[5] + args[7]/2, y: args[6] + args[8]/2});
          if (frame !== undefined && center.x >= 0 && center.x < ctx.canvas.width && center.y >= 0 && center.y < ctx.canvas.height) {
            stamps.push({frame, x: center.x, y: center.y, height: args[8]*Math.hypot(m.c,m.d)});
          }
        }
        return Reflect.apply(target, ctx, args);
      }
    });
    const render = Renderer.prototype.render;
    let resident: Person;
    Renderer.prototype.render = function (city: {
      people: Person[], actor: {haul?: {target: Person, phase: string}}
    }, dt: number) {
      stamps.length = 0;
      render.call(this, city, dt);
      // Match visible atlas stamps to the actual passerby, window, hand and flight.
      const ground = this.height * (this.height < this.width*.63 ? .84 : .78) + this.lift;
      const record = (phase: string, x: number, y: number) => {
        if (observed[phase]) return;
        const distance = (f: Figure) => Math.hypot(f.x/this.pixel + this.camera - x, ground - f.y/this.pixel - y);
        const nearest = stamps.reduce<Figure | undefined>((best, f) => !best || distance(f) < distance(best) ? f : best, undefined);
        if (nearest && distance(nearest) < 12) observed[phase] = {...nearest, height: nearest.height/this.pixel};
      };
      const runner = city.people[0];
      if (runner.onStreet) record("runner", runner.x, 6);
      const room = reachableRoom(city);
      if (!resident && room?.resident) resident = room.resident;
      if (!resident) return;
      if (room?.resident === resident) record(room.open ? "open" : "window", resident.x, resident.y);
      if (city.actor.haul?.target === resident && city.actor.haul.phase === "hold") {
        const hand = carryAnchor(city.actor);
        record("held", hand.x, hand.y);
      }
      if (resident.toss && resident.toss.age > .2) record("air", resident.x, resident.toss.y + 8);
      if (resident.onStreet) record("landed", resident.x, 6);
    };
    return observed;
  });
  await page.locator("#start").click();
  await move("climb", "g");
  await expect.poll(() => figures.evaluate(f => !!f.window && !!f.runner)).toBe(true);
  await move("attack", "x");
  await expect.poll(() => figures.evaluate(f => !!f.open)).toBe(true);
  await move("grab", "e");
  await expect.poll(() => figures.evaluate(f => !!f.held)).toBe(true);
  await move("attack", "x");
  await move("climb", "g");
  // Follow the throw far enough that its landing stays inside a phone's viewport.
  if (info.project.use.hasTouch) await button("right").click({delay: 1700});
  else await page.keyboard.press("ArrowRight", {delay: 1700});
  await expect.poll(() => figures.evaluate(f => !!f.air && !!f.landed)).toBe(true);
  const sizes = await figures.jsonValue();
  for (const phase of ["window", "open", "held", "air", "landed"]) {
    expect(sizes[phase].frame % 4, phase + " outfit").toBe(sizes.window.frame % 4);
    expect(sizes[phase].height / sizes.runner.height, phase + " scale").toBeCloseTo(1, 1);
  }
  for (const phase of ["open", "held", "air"]) expect(sizes[phase].frame).toBeGreaterThanOrEqual(8);
  for (const phase of ["runner", "landed"]) expect(sizes[phase].frame).toBeLessThan(8);
});


test("wall controls tear the selected floor and browser Back returns to city selection", async ({page}, info) => {
  const es=info.project.metadata.language==="es-MX";
  await page.goto("/games/skullwing/?city=clockwork-heights&monster=gingerbread&mode=hard&lang="+(es?"es-MX":"en"));
  const control=(action:string)=>page.locator('[data-action="'+action+'"]');
  await page.locator("#start").click();
  const center=async (action:string)=>{
    const box=await control(action).boundingBox();
    if(!box)throw new Error("Direction button is missing: "+action);
    return {x:box.x+box.width/2,y:box.y+box.height/2};
  };
  const up=await center("up"),down=await center("down");
  await page.mouse.move(up.x,up.y);
  await page.mouse.down();
  await expect(control("up")).toHaveClass(/held/);
  await page.mouse.move(down.x,down.y);
  await expect(control("down")).toHaveClass(/held/);
  await expect(control("up")).not.toHaveClass(/held/);
  await page.mouse.up();
  await expect(control("down")).not.toHaveClass(/held/);
  await control("up").click();
  await control("tear").click();
  await expect(page.locator("#towerMeter")).toBeVisible();
  await expect(page.locator("#towerHp")).toHaveText(/\d+ \/ \d+/);
  await expect(control("attack")).toHaveAccessibleName(es?"Lanzar":"Throw");
  await control("attack").click();
  await expect(page.locator("#targetHint")).toHaveAttribute("data-target","resident");
  await page.locator("#targetHint").click();
  await control("grab").click();
  await expect(page.locator("#callout")).toContainText(es?"ÑAM":"CHOMP");
  await expect(control("climb")).toHaveAttribute("aria-pressed","true");
  const score=await page.locator("#score").innerText();
  await page.goBack();
  await expect(page.locator("#menu")).toBeVisible();
  await expect(page.locator("#gingerbread")).toHaveAttribute("aria-pressed","true");
  await page.goForward();
  await expect(page.locator("#score")).toHaveText(score);
  await page.getByRole("button",{name:es?"Continuar":"Resume"}).click();
  await expect(page.locator("#arena")).toBeVisible();
  await expect(page.locator("#districtName")).toHaveText(es?"Altos del Reloj":"Clockwork Heights");
});
