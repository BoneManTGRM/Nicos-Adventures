import { mkdir, writeFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const origin = 'https://nicos-world.com';
const expected = process.env.EXPECTED_SHA;
if (!/^[a-f0-9]{40}$/i.test(expected ?? '')) throw new Error('EXPECTED_SHA must be an exact commit SHA.');
await mkdir('production-proof', { recursive: true });
const evidence = { origin, expectedCommit: expected, startedAt: new Date().toISOString(), checks: [], release: null };
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
let browser;
try {
  // Cloudflare builds independently from this workflow. Wait for its exact
  // release, never approve whichever older version happens to be online.
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      const response = await fetch(`${origin}/release.json?verification=${expected}`, {
        cache: 'no-store', signal: AbortSignal.timeout(15000),
      });
      if (response.ok) {
        const release = await response.json();
        if (release.commitSha === expected) { evidence.release = release; break; }
      }
    } catch (error) { console.log(`Release not ready: ${error.message}`); }
    await wait(5000);
  }
  if (!evidence.release) throw new Error('The expected commit did not reach nicos-world.com within the deployment window.');
  evidence.checks.push('exact-production-commit');
  browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-US' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(origin, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const tv = page.locator('.nico-video-card');
  await expect(tv).toBeVisible({ timeout: 30000 });
  await tv.scrollIntoViewIfNeeded();
  const separate = await tv.evaluate(card => {
    const a = card.querySelector('.nico-video-card__copy').getBoundingClientRect();
    const b = card.querySelector('.nico-video-card__frame').getBoundingClientRect();
    return a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1;
  });
  expect(separate).toBe(true);
  await expect(page.locator('.nico-video-card__play')).toBeEnabled({ timeout: 30000 });
  await page.locator('.nico-video-card__play').click();
  await expect.poll(() => page.locator('.nico-video-card video').evaluate(video => video.currentTime), { timeout: 20000 }).toBeGreaterThan(0);
  await page.screenshot({ path: 'production-proof/nico-tv-desktop.png' });
  evidence.checks.push('desktop-tv-layout-and-playback');
  const destination = title => page.locator('.fw-destination-grid > .fw-destination').filter({ has: page.getByText(title, { exact: true }) });
  await destination('Robot Home').click();
  const room = page.locator('.living-home__room');
  await expect(room).toBeVisible();
  await page.locator('[data-home-select="nico"]').click();
  const x = Number(await room.getAttribute('data-home-x'));
  await room.focus(); await page.keyboard.down('ArrowRight');
  try { await expect.poll(async () => Number(await room.getAttribute('data-home-x'))).toBeGreaterThan(x + 3); }
  finally { await page.keyboard.up('ArrowRight'); }
  await page.locator('[data-home-activity="dance"]').click();
  await expect(room).toHaveAttribute('data-home-action', 'dance', { timeout: 15000 });
  await expect(page.locator('[data-home-activity="dance"] small')).toHaveText('✓');
  await room.scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'production-proof/living-home.png' });
  evidence.checks.push('home-movement-and-activity');
  await page.locator('.fw-brand').click();
  await destination('Game Arcade').click();
  await page.getByTestId('open-star-tag').click();
  await expect(page.getByTestId('tag-start')).toBeEnabled({ timeout: 30000 });
  await page.getByRole('button', { name: 'Big screen', exact: true }).click();
  await page.getByTestId('tag-start').click();
  const arena = page.locator('.star-tag');
  await expect(arena).toHaveAttribute('data-tag-status', 'playing');
  await arena.focus(); await page.keyboard.down('KeyW'); await page.keyboard.down('Space');
  try {
    await expect.poll(async () => Number(await arena.getAttribute('data-tag-distance'))).toBeGreaterThan(1);
    await expect.poll(async () => Number(await arena.getAttribute('data-tag-shots'))).toBeGreaterThan(1);
  } finally { await page.keyboard.up('KeyW'); await page.keyboard.up('Space'); }
  await page.screenshot({ path: 'production-proof/star-tag-arena.png' });
  await arena.focus(); await page.keyboard.press('Escape');
  await expect(arena).toHaveAttribute('data-tag-status', 'paused');
  evidence.checks.push('3d-arena-start-movement-fire-and-pause');
  // A visible Listen button alone cannot catch a missing browser speech engine.
  // Start in a clean profile. Do not answer questions or modify learner scores.
  const lab = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'en-US'});
  lab.on('pageerror', error => errors.push(error.message));
  lab.on('response', res => {
    if (/English-|elSpeak/.test(res.url())) console.log('Lab asset',res.status(),res.headers()['content-type'],res.url());
  });
  const sound = async (name, rate, label) => {
    const button = lab.getByRole('button',{name,exact:true}).first();
    await expect(button).toBeEnabled({timeout:30000});
    await button.tap();
    const audio = lab.locator('audio[data-english-prompt]').first();
    await expect.poll(() => audio.evaluate((el,speed) =>
      !el.paused && !el.muted && el.volume>0 && !el.error && el.duration>0 &&
      Math.abs(el.playbackRate-speed)<0.01 && el.currentTime>0.1,rate),
      {timeout:7000,intervals:[50,100,150]}).toBe(true);
    evidence.checks.push('english-audio-'+label);
  };
  await lab.goto(origin+'/?play=nico-labs&lab=english&lang=en',{waitUntil:'domcontentloaded'});
  await sound('▶ Listen',1,'course');
  await sound('Slowly',0.76,'slow');
  await lab.getByRole('button',{name:'■ Stop',exact:true}).tap();
  await expect.poll(()=>lab.locator('audio[data-english-prompt]').first().evaluate(el=>el.paused)).toBe(true);
  const hunt = lab.locator('section.th');
  const tapHunt = name => hunt.getByRole('button',{name,exact:true}).tap({timeout:12000});
  await lab.locator('button.th-banner').tap({timeout:15000});
  await tapHunt('Coral Cove');
  await sound('▶ Listen',1,'treasure');
  const stickers = new Set();
  for (let turn=1;turn<=4;turn++) {
    await expect(hunt.locator('.th-turn')).toContainText('Clue '+turn+'/4');
    await tapHunt('Read clue');
    const clue = await hunt.locator('.th-turn .ep-text').innerText();
    const match = /^Find the (.+)!$/.exec(clue);
    expect(match).toBeTruthy();
    stickers.add(match[1]);
    await tapHunt(match[1]);
    await expect(hunt).toContainText('Album · '+turn+'/32');
    if (turn===1) {
      // A child may leave while the success animation is still playing.
      await tapHunt('Album · 1/32');
      await tapHunt(match[1]);
      await expect(hunt.locator('.th-word b')).toHaveText(match[1]);
      await lab.reload({waitUntil:'domcontentloaded'});
      await lab.locator('button.th-banner').tap({timeout:20000});
      await tapHunt('Resume · Coral Cove · Find it 2/4 →');
    } else if (turn<4) await tapHunt('Next clue →');
  }
  expect(stickers.size).toBe(4);
  await expect(hunt).toContainText('★ 1/24');
  await tapHunt('See my star ★');
  await tapHunt('See my stickers');
  await expect(hunt.locator('.th-stickers button')).toHaveCount(4);
  await tapHunt('‹ Map');
  await tapHunt('‹ Course');
  evidence.checks.push('treasure-instant-save-resume-award');
  // Play a complete round on a disposable mobile profile. A retry should
  // earn a badge and keep just the missed radio clue available to revisit.
  await lab.locator('button.mc-intro').tap({timeout:15000});
  const club = lab.locator('.ep-path .mc');
  const tapClub = name => club.getByRole('button',{name,exact:true}).tap({timeout:12000});
  await club.locator('.mc-grid button').first().tap();
  await tapClub('turtle');
  await tapClub('Next →');
  await sound('▶ Listen',1,'rescue-radio');
  await tapClub('a bird');
  await expect(club.locator('.mc-coach')).toContainText('blue sea');
  await tapClub('the turtle');
  await tapClub('Next →');
  await tapClub('swim');
  await tapClub('Next →');
  for (const part of ['The turtle','likes the','blue sea.']) await tapClub(part);
  await tapClub('Next →');
  await club.getByRole('textbox',{name:'Missing word'}).fill('turtle');
  await tapClub('Check');
  await tapClub('Next →');
  await tapClub('I said it!');
  await tapClub('Collect badge →');
  await expect(club).toContainText('1/44');
  await club.locator('.mc-coach button').first().tap();
  await tapClub('the turtle');
  await tapClub('Back to map');
  await expect(club.locator('.mc-coach')).toHaveCount(0);
  await expect(club.locator('.mc-grid')).toBeVisible();
  await club.screenshot({path:'production-proof/rescue-club.png'});
  evidence.checks.push('rescue-club-scene-radio-reading-order-spelling-speaking-badge-and-retry');
  // Verify real on-device generation in Chromium, including module and WASM
  // delivery. The test sends only fixed examples to the same-origin worker.
  const speech = await lab.evaluate(async () => {
    const worker = new Worker('/luna-worker.mjs',{type:'module'});
    try {
      const speak = (id,text,mx) => new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Voice timed out')),85000);
        worker.onerror=e=>{clearTimeout(timer);reject(Error(e.message || 'Voice worker failed'))};
        worker.onmessage=({data})=>{
          if(data.id!==id)return;
          clearTimeout(timer);
          const pcm=data.pcm;
          resolve(Boolean(pcm && pcm.length>9000 && pcm.every(Number.isFinite) && pcm.some(x=>Math.abs(x)>.05)));
        };
        worker.postMessage({id,text,mx});
      });
      return [await speak(1,'Milo made a stage out of sand.',false),await speak(2,'Hola, amigo.',true)];
    } finally {worker.terminate()}
  });
  expect(speech).toEqual([true,true]);
  evidence.checks.push('luna-local-english-and-spanish-speech');
  await lab.getByRole('button',{name:'★ Play',exact:true}).tap();
  await sound('▶ Listen',1,'game');
  await lab.goto(origin+'/?play=nico-labs&lab=english&lang=es-MX',{waitUntil:'domcontentloaded'});
  await lab.getByRole('button',{name:/^Prueba inicial ·/}).tap({timeout:30000});
  await sound('▶ Escucha',1,'assessment-es');
  // Exercise placement with a disposable profile, separate from lesson scores.
  await lab.goto(origin+'/?play=nico-labs&lab=english&lang=en',{waitUntil:'domcontentloaded'});
  const placement = lab.locator('.ep-path article.sp');
  const placeTap = name => placement.getByRole('button',{name,exact:true}).tap({timeout:9000});
  const placementTab = lab.getByRole('button',{name:'Placement',exact:true});
  await placementTab.tap({timeout:30000});
  await placeTap('Young Learners · Pre A1 – A2 →');
  await sound('▶ Listen',1,'placement');
  const submitChoice = async name => { await placeTap(name); await placeTap('Confirm →'); };
  await submitChoice('🍌');
  await placeTap('Pause');
  await lab.reload({waitUntil:'domcontentloaded'});
  await placementTab.tap({timeout:30000});
  await placeTap('Resume · Young Learners →');
  await expect(placement).toContainText('Which pet?');
  evidence.checks.push('placement-resume');
  for (const answer of ['🐇','a bag','3','are','feet','the red pencil','played football','to catch the bus','eleven','saw','drawing']) {
    await submitChoice(answer);
  }
  await expect(placement).toContainText('Round 3');
  for (let i=0;i<6;i++) await submitChoice('I don’t know');
  await expect(placement).toContainText('12/18');
  await placeTap('Open course · A1 Movers →');
  await expect(lab.getByRole('combobox',{name:'Course level'})).toHaveValue('1');
  await expect(placement).toContainText('Starting check · 0/6');
  evidence.checks.push('placement-adaptive-movers-and-score-isolation');
  await placementTab.tap();
  await placeTap('← Placement tests');
  await placeTap('Young Learners · Pre A1 – A2 →');
  await expect(placement).toContainText('🍏');
  evidence.checks.push('placement-alternate-form');
  await lab.close();
  expect(errors).toEqual([]);
  evidence.checks.push('no-uncaught-browser-errors');
  evidence.status = 'passed';
} catch (error) {
  evidence.status = 'failed'; evidence.error = error.stack ?? error.message;
  throw error;
} finally {
  evidence.finishedAt = new Date().toISOString();
  await writeFile('production-proof/verification.json', `${JSON.stringify(evidence, null, 2)}\n`);
  await browser?.close();
  console.log(JSON.stringify(evidence, null, 2));
}
