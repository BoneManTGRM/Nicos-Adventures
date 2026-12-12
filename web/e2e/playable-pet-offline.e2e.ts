import { ownedOrigin } from './ownedOrigin';
import { expect, test } from '@playwright/test';
import { TRICKS } from '../src/world/petPlay';

test.use({ serviceWorkers: 'allow' });

test('cached pet play survives Chromium offline or a WebKit origin outage', async ({ page, context, browser, browserName }, info) => {
  test.setTimeout(120_000);
  const es = info.project.metadata.language === 'es-MX';
  const upstream = info.project.use.baseURL;
  if (!upstream) throw new Error('The exact preview or production origin is required');
  // Pinned WebKit rejects SW responses under setOffline, including literal HTML.
  // https://github.com/microsoft/playwright/issues/42775
  // Use a real stopped origin, with a no-worker negative control, not a skip or a fake offline flag.
  const mirror = browserName === 'webkit' ? await ownedOrigin(upstream) : null;
  const origin = mirror?.url ?? upstream;
  const evidence: Record<string, unknown> = {
    upstream, origin, browserName,
    mode: mirror ? 'origin-unavailable-control' : 'browser-offline-emulation',
    limitation: mirror ? 'Origin outage is not OS-level or physical-iPhone offline certification; Playwright issue 42775.' : null,
  };
  if (mirror) info.annotations.push({ type: 'qualification-scope', description: 'WebKit: real origin outage, not setOffline emulation (Playwright #42775).' });
  try {
    await page.goto(origin);
    await expect(page.getByTestId('continue-world')).toBeVisible();
    await page.evaluate(({ es, tricks }) => {
      const key = 'nicos-world-local-save-v4';
      const store = JSON.parse(localStorage.getItem(key)!);
      const profile = store.profiles.find((item: { id: string }) => item.id === store.activeProfileId);
      Object.assign(profile, {
        selectedSection: 'pet-workshop', language: es ? 'es-MX' : 'en', activePetId: 'offline-sparky',
        pets: [{ id: 'offline-sparky', name: 'Sparky', species: 'Robot Dog', color: 'Blue', accessory: 'Explorer Scarf', personality: 'Playful', bond: 73, tricks }],
      });
      localStorage.setItem(key, JSON.stringify(store));
    }, { es, tricks: TRICKS.map(trick => trick.id) });
    await page.reload();
    await expect(page.locator('.pet-haven')).toBeVisible();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), undefined, { timeout: 60_000 });
    const cached = await page.evaluate(async () => {
      // Activation removes earlier releases before the worker claims the page.
      const worldCaches = (await caches.keys()).filter(name => /^nicos-world-static-v\d+$/.test(name));
      if (worldCaches.length !== 1) throw new Error('Expected one active world cache, found ' + worldCaches.join(', '));
      const cache = await caches.open(worldCaches[0]);
      return (await cache.keys()).map(request => new URL(request.url).pathname);
    });
    expect(cached.filter(path => /\/PetWorkshop-.*\.(?:js|css)$/.test(path))).toHaveLength(2);
    expect(cached.filter(path => /\/sparky-(?:idle|sit|high-five|fetch-tool)-v2-.*\.webp$/.test(path))).toHaveLength(4);
    expect(cached.filter(path => /\/crew-[a-z-]+-v3-.*\.webp$/.test(path))).toHaveLength(8);
    for (const asset of ['companion.mjs', 'trials.mjs', 'life.mjs', 'postcard.mjs', 'pocket.css', 'charms.webp', 'baloo.woff', 'nunito.woff', 'coral.webp', 'mint.webp', 'violet.webp']) {
      expect(cached).toContain('/games/luma-lagoon/' + asset);
    }
    evidence.cachedAssets = cached;
    evidence.cachedDocument = await page.evaluate(async () => {
      const response = await caches.match('/index.html');
      return { status: response?.status, redirected: response?.redirected, contentType: response?.headers.get('content-type') };
    });
    if (mirror) {
      await mirror.stop(); expect(mirror.listening()).toBe(false);
      evidence.originListening = mirror.listening();
      const negative = await browser.newContext({ serviceWorkers: 'block' });
      try {
        const controlPage = await negative.newPage();
        const failsWithoutWorker = await controlPage.goto(origin, { timeout: 10_000 }).then(() => false, () => true);
        expect(failsWithoutWorker).toBe(true); evidence.negativeControlFailedNavigation = failsWithoutWorker;
      } finally { await negative.close(); }
    } else {
      await context.setOffline(true);
    }
    const requestsBefore = mirror?.count();
    const restored = await page.reload({ waitUntil: 'domcontentloaded' });
    expect(restored?.status()).toBe(200);
    expect(restored?.fromServiceWorker()).toBe(true);
    evidence.navigation = { status: restored?.status(), fromServiceWorker: restored?.fromServiceWorker() };
    await expect(page.locator('.pet-haven__bond')).toContainText('73/100');
    await expect.poll(() => page.locator('.pet-haven__actor img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await page.locator('.pet-haven__nav').getByRole('button', { name: es ? 'Trucos' : 'Train', exact: true }).click();
    for (const [index, pose] of [[0, 'sit'], [3, 'high-five'], [2, 'fetch-tool']] as const) {
      await page.locator('.pet-haven__tricks article').nth(index).getByRole('button', { name: es ? 'Ver truco' : 'Perform', exact: true }).click();
      await expect(page.locator('.pet-haven__actor img')).toHaveAttribute('src', new RegExp(`sparky-${pose}-v2-`));
      await expect.poll(() => page.locator('.pet-haven__actor img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    if (mirror) {
      evidence.originRequestsDuringOutage = mirror.count() - requestsBefore!;
      expect(evidence.originRequestsDuringOutage).toBe(0);
    }
    await info.attach('cached-sparky-performance', { body: await page.screenshot(), contentType: 'image/png' });
  } finally {
    await info.attach('network-disruption-evidence', { body: Buffer.from(JSON.stringify(evidence, null, 2)), contentType: 'application/json' });
    await mirror?.stop();
  }
});
