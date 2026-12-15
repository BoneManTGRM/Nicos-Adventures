import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("Black hole lessons open from the library, print separate keys and match the adaptive check", async ({ page }, info) => {
  const es = info.project.metadata.language === "es-MX";
  const lang = es ? "es-MX" : "en";
  const requests: string[] = [];
  await page.route("**/api/school", route => {
    requests.push(route.request().method());
    return route.abort();
  });
  await page.goto("/school/?lang=" + lang + "#lessons");
  const card = page.locator("[data-lesson=blackhole]");
  await expect(card.locator(".sch-count")).toContainText(es ? "7 lecciones" : "7 lessons");
  await card.click();
  await expect(page.locator("[data-unit]")).toHaveCount(7);
  await page.locator('[data-unit="5"]').click();
  await expect(page.locator(".sch-course p")).toContainText(es ? /reloj/i : /clock/i);
  await page.getByRole("button", { name: es ? "5 preguntas" : "5 questions", exact: true }).click();
  await expect(page.locator(".sch-guide li")).toHaveCount(3);
  await expect(page.locator(".sch-qr svg")).toBeVisible();
  const practice = new URL(await page.locator(".sch-qr input").inputValue());
  expect(practice.searchParams.get("do")).toBe("blackhole");
  expect(practice.searchParams.get("lesson")).toBe("5");
  expect(practice.searchParams.get("count")).toBe("5");
  expect(practice.searchParams.get("lang")).toBe(lang);

  // Check the actual content at print time. The key and worksheet share a hidden article.
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.printedChoices = String(document.querySelectorAll("#sheet li span").length);
    };
  });
  const sheet = page.locator("#sheet");
  await page.locator("[data-key]").click();
  await expect(page.locator("body")).toHaveAttribute("data-printed-choices", "5");
  await expect(sheet.locator("li")).toHaveCount(5);
  const key = new Map(await sheet.locator("li").evaluateAll(rows => rows.map(row => [
    row.querySelector("b")!.textContent!,
    row.querySelector("span")!.textContent!.replace(/^[ABC]\) /, ""),
  ] as const)));
  expect(key.size).toBe(5);
  await page.locator("[data-print]").click();
  await expect(page.locator("body")).toHaveAttribute("data-printed-choices", "15");
  await page.emulateMedia({ media: "print" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator(".sch-blank")).toBeVisible();
  await expect(page.locator(".sch-guide")).toBeHidden();
  await page.emulateMedia({ media: "screen" });

  await page.locator('.sch-build a[href*="do=blackhole"]').click();
  await expect(page).toHaveURL(practice.href);
  const activity = page.locator('.nl-blackhole[data-bh-lesson="5"]');
  await expect(activity).toBeVisible();
  await page.locator("[data-lang]").click();
  await expect(page.locator("html")).toHaveAttribute("lang", es ? "en" : "es-MX");
  await expect(activity).toBeVisible();
  await page.locator("[data-lang]").click();
  await expect(page.locator(".sch-status")).toContainText(es ? "Práctica individual" : "Independent practice");

  // The student sequence adapts, and retrying rearranges the choices. Match by meaning.
  const quiz = page.locator(".sch-quiz");
  for (const retry of [false, true]) {
    if (retry) await quiz.locator('a[href*="do=blackhole"]').click();
    await expect(activity).toBeVisible();
    await page.locator(".sch-mission button").click();
    const remaining = new Map(key);
    for (let i = 0; i < 5; i++) {
      const choices = quiz.locator("[data-choice]");
      await expect(choices).toHaveCount(3);
      const prompt = (await quiz.locator("h2").textContent())!;
      const answer = remaining.get(prompt);
      expect(answer).toBeTruthy();
      remaining.delete(prompt);
      const index = (await choices.allTextContents()).findIndex(text => text.slice(1).trim() === answer);
      expect(index).toBeGreaterThanOrEqual(0);
      await choices.nth(!retry && i === 0 ? (index + 1) % 3 : index).click();
      await expect(quiz.locator("p b")).toHaveText(answer!);
      await quiz.locator("[data-continue]").click();
    }
    await expect(quiz.locator(".sch-score")).toHaveText(retry ? "5 / 5" : "4 / 5");
  }
  expect(requests).toEqual([]);
  expect(await page.pageErrors()).toEqual([]);
});

test("Black hole classroom tools share and assign the selected lesson", async ({ page }, info) => {
  const lang = info.project.metadata.language === "es-MX" ? "es-MX" : "en";
  await page.goto("/?play=nico-labs&lab=blackhole&lang=" + lang);
  for (const lesson of [1, 5]) {
    if (lesson === 5) await page.locator("[data-pick-lesson]").selectOption("5");
    const tools = page.locator(".nl-class-open");
    if (await tools.getAttribute("aria-expanded") === "false") await tools.click();
    await expect(page.locator(".nl-share-code")).toBeVisible();
    await expect(page.locator(".nl-share-code path")).toHaveAttribute("d", /^M/);
    const url = new URL(await page.locator(".nl-share input").inputValue());
    expect(url.searchParams.get("lab")).toBe("blackhole");
    expect(url.searchParams.get("lesson") ?? "1").toBe(String(lesson));
    expect(url.searchParams.get("lang")).toBe(lang);
  }
  await page.locator(".nl-assign").click();
  await expect(page.locator('[data-unit="5"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-start]")).toBeEnabled();
  expect(new URL(page.url()).searchParams.get("teach")).toBe("blackhole");
});
