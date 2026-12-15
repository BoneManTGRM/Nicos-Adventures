import { expect, test, type Page } from "@playwright/test";

test.use({ serviceWorkers: "block" });
test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([]);
});

const passphrase = "Sierra limón 86 lagos";
const reports = "nico-school/reports/1/";
const code = "ABCD2345";
const password = "[data-vault-password]";
const privateContent = [
  ".sch-board", ".sch-rep-sheet", ".sch-rep-paper", "[data-room]", "[data-seat]", "[data-export]",
  "[data-report-book]", "[data-report-check]", "[data-clear-reports]", "[data-vault-lock]",
].join(", ");

async function expectLocked(page: Page) {
  await expect(page.locator(password)).toBeVisible();
  await expect(page.locator(privateContent)).toHaveCount(0);
}

async function setUp(page: Page) {
  await page.locator(password).fill(passphrase);
  await page.locator("[data-vault-confirm]").fill(passphrase);
  await page.locator("[data-vault-submit]").click();
}

async function unlock(page: Page, value = passphrase) {
  await expect(page.locator("[data-vault-confirm]")).toHaveCount(0);
  await page.locator(password).fill(value);
  await page.locator("[data-vault-submit]").click();
}

async function expectEncrypted(page: Page, owner?: string) {
  const { saved, room, stored } = await page.evaluate(({ reports, code }) => ({
    saved: Object.entries(localStorage).filter(([key]) => key.startsWith(reports)).map(([, value]) => value),
    room: sessionStorage.getItem("nico-school/1/teacher/" + code),
    stored: [...Object.values(localStorage), ...Object.values(sessionStorage)].join("\n"),
  }), { reports, code });
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatch(/^nlv1\./);
  expect(stored).not.toContain(passphrase);
  expect(stored).not.toContain('"rows"');
  if (owner) {
    expect(room).toMatch(/^nlv1\./);
    expect(stored).not.toContain(owner);
  }
}

test("A saved weekly report survives encryption, a wrong phrase, reload and inactivity", async ({ page }, info) => {
  const lang = info.project.metadata.language === "es-MX" ? "es-MX" : "en";
  await page.clock.install();
  await page.goto("/school/?lang=" + lang);
  // A real pre-vault record, including a missed question and a correct answer with help.
  const legacyKey = reports + "c".repeat(64);
  await page.evaluate(key => {
    const now = new Date();
    const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
    localStorage.setItem(key, JSON.stringify({
      lesson: 1, day, book: 17, lab: "fractions", level: 1, next: 1,
      rows: [{ id: 0, pick: 0, hint: false }, { id: 1, pick: 1, hint: false }, { id: 2, pick: 0, hint: true }],
    }));
  }, legacyKey);
  await page.goto("/school/?reports&book=17&lang=" + lang);
  await expectLocked(page);
  await expect(page.locator("[data-vault-warning]")).toContainText(lang === "es-MX" ? "sin cifrar" : "unencrypted");
  await page.locator(password).fill(passphrase);
  await page.locator("[data-vault-confirm]").fill("A different phrase");
  await page.locator("[data-vault-submit]").click();
  await expect(page.locator("[data-vault-error]")).toBeVisible();
  await expectLocked(page);
  expect(await page.evaluate(key => localStorage.getItem(key), legacyKey)).toContain('"rows"');
  await setUp(page);
  const score = page.locator("[data-report-score] b");
  await expect(score).toHaveText("2/3");
  await expect(page.locator("[data-report-book]")).toHaveValue("17");
  await expect(page.locator("[data-review=miss]")).toHaveCount(1);
  await expect(page.locator("[data-review=hint]")).toHaveCount(1);
  await expectEncrypted(page);

  await page.reload();
  await expectLocked(page);
  await unlock(page, "Another test phrase");
  await expect(page.locator("[data-vault-error]")).toContainText(lang === "es-MX" ? "Revisa tu frase" : "Check your passphrase");
  await expect(page.locator(password)).toHaveValue("");
  await expectLocked(page);
  await unlock(page);
  await expect(score).toHaveText("2/3");
  await page.clock.fastForward(301_000);
  await expectLocked(page);
  await expectEncrypted(page);
});

test("Teacher sessions protect room access and new reports while students can practice or join", async ({ page, context }, info) => {
  const lang = info.project.metadata.language === "es-MX" ? "es-MX" : "en";
  let owner = "";
  let plan: unknown;
  let polls = 0;
  // Replace only the classroom service. Use the browser's own storage and Web Crypto.
  await context.route("**/api/school", route => {
    const request = route.request().postDataJSON();
    if (request.action === "create") {
      owner = request.token;
      plan = request.plan;
      return route.fulfill({ json: { code } });
    }
    if (request.action === "board") {
      polls++;
      if (owner && request.token === owner && request.code === code) {
        const answers = [{ choice: 0, hint: false }, { choice: 1, hint: true }, { choice: 2, hint: false }];
        return route.fulfill({ json: { plan, open: true, expires: Date.now() + 7200000, seats: [{ num: 4, answers }] } });
      }
    }
    if (request.action === "join" && request.code === code && request.token !== owner) {
      return route.fulfill({ json: { plan, seat: { num: 5, answers: [] } } });
    }
    return route.fulfill({ status: 403, json: { error: "denied" } });
  });

  await page.goto("/school/?teach=fractions&lang=" + lang);
  await page.locator("[data-start]").click();
  await expectLocked(page);
  expect(owner).toBe("");
  await setUp(page);
  await expect(page.locator("[data-room]")).toHaveText("ABCD 2345");
  await expect(page.locator("[data-finished]")).toHaveText("1");
  const groups=page.locator("[data-teaching-groups]");
  await groups.locator("summary").click();
  await expect(groups.locator("article h3")).toContainText(/(Seats|Lugares) 4/);
  await page.locator("[data-project]").click();
  await expect(groups).toHaveCount(0);
  await expect(page.locator("[data-seat]")).toHaveCount(0);
  await page.locator("[data-project]").click();
  await page.locator('[data-seat="4"] summary').click();
  await page.locator("[data-save-book]").selectOption("17");
  await page.locator("[data-save-result]").click();
  await expect(page.locator('[data-report-saved="17"]')).toBeVisible();
  await expectEncrypted(page, owner);

  await page.reload();
  await expectLocked(page);
  const prior = polls;
  await unlock(page, "Wrong teacher phrase");
  await expect(page.locator("[data-vault-error]")).toBeVisible();
  await expectLocked(page);
  expect(polls).toBe(prior);
  await unlock(page);
  await expect(page.locator("[data-finished]")).toHaveText("1");
  expect(polls).toBeGreaterThan(prior);

  // A second tab shares encrypted records and receives explicit locks, never an unlocked key.
  const report = await context.newPage();
  await report.goto("/school/?reports&book=17&lang=" + lang);
  await expectLocked(report);
  await unlock(report);
  await expect(report.locator("[data-report-check]")).toHaveCount(1);
  await report.locator("[data-vault-lock]").click();
  await expectLocked(report);
  await page.bringToFront();
  await expectLocked(page);
  expect(await report.pageErrors()).toEqual([]);
  await report.close();

  await page.goto("/school/?lang=" + lang + "#lessons");
  await page.locator("[data-practice=fractions]").click();
  await page.locator(".sch-mission button").click();
  await expect(page.locator(".sch-quiz [data-choice]")).toHaveCount(3);
  await expect(page.locator(privateContent + ", " + password)).toHaveCount(0);
  await page.goto("/school/?join=" + code + "&lang=" + lang);
  await expect(page.locator("[data-code]")).toHaveValue(code);
  await page.locator(".sch-join .sch-yellow").click();
  await expect(page.locator(".sch-status")).toContainText(lang === "es-MX" ? "Lugar 5" : "Seat 5");
  await expect(page.locator(privateContent + ", " + password + ", .sch-nav a[href*=reports]")).toHaveCount(0);
});
