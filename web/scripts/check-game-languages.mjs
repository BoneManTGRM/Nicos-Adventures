// Run with node scripts/check-game-languages.mjs from web/. No server or saved player data required.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';

const read = file => readFileSync(resolve(import.meta.dirname, '..', file), 'utf8');
const key = 'nicos-world-local-save-v4';
const guest = 'nicos-world-guest-language';
const source = read('public/games/language.js');
const entries = {
  AppleHollow: 'apple-hollow', Moonpaw: 'moonpaw', Timberline: 'timberline-hunt',
  Tlalmanalco: 'tlalmanalco', Mascaras: 'mascaras-del-volcan', LumaLagoon: 'luma-lagoon',
  Starfall: 'starfall-anglers', Skullwing: 'skullwing', NicoVolcanCup: 'nico-volcan-cup',
};

function load(storage, search = '', browser = 'en-US') {
  const context = {
    window: {}, document: {documentElement: {}, addEventListener() {}},
    navigator: {language: browser}, URL, URLSearchParams,
    location: new URL('https://example.org/games/test/' + search),
    history: {replaceState(_state, _title, url) { context.location = url; }},
    localStorage: {getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v)},
  };
  runInNewContext(source, context);
  return context;
}

const world = () => ({activeProfileId:'second', profiles:[
  {id:'first', language:'en', stars:29},
  {id:'second', language:'en', stars:31, arcadeScores:{dash:25}},
]});
for (const [entry, slug] of Object.entries(entries)) {
  const route = 'games/' + slug + '/';
  const card = read(entry === 'NicoVolcanCup' ? 'src/labs/volcanCup.ts' : 'src/world/' + entry + 'Entry.tsx');
  const html = read((entry === 'Tlalmanalco' ? '' : 'public/') + route + 'index.html');
  const query = entry === 'AppleHollow' ? 'play=wildwood&' : '';
  for (const lang of ['en','es-MX']) {
    assert.ok(card.includes('/' + route + '?' + query + 'lang=' + lang + '"'), slug + ' ' + lang);
  }
  assert.ok(html.includes('src="/games/language.js"'), slug);
  if (!html.includes('data-nico-language')) continue;
  const example = {
    AppleHollow: ['Apple Hollow', 'Valle Manzana'],
    Moonpaw: ['Difficulty', 'Dificultad'],
    Timberline: ['Wildlife Photo Safari', 'Safari fotográfico'],
  }[entry];
  const data = new Map([[key, JSON.stringify(world())]]);
  const ctx = load(data, '?play=wildwood&lang=es-MX');
  ctx.NicoLocale = ctx.window.NicoLocale;
  for (const [,file] of html.matchAll(/src="((?:home-)?es\.js)"/g))
    runInNewContext(read('public/' + route + file), ctx);
  const locale = ctx.NicoLocale;
  assert.equal(locale.text(example[0]), example[1]);
  if (entry === 'Timberline') {
    const { animals, places } = await import('../public/games/timberline-hunt/field-guide.js');
    for (const { name } of Object.values(places)) assert.notEqual(locale.text(name), name, name);
    for (const { name, clue, fact, question, options } of Object.values(animals)) {
      for (const line of [name, clue, fact, question, ...options]) {
        assert.notEqual(locale.text(line), line, 'Missing Spanish in photo safari: ' + line);
      }
    }
  }
  for (const language of ['en','es-MX']) {
    locale.choose(language);
    assert.equal(locale.text(example[0]), example[Number(language !== 'en')]);
    assert.equal(ctx.location.searchParams.get('play'), 'wildwood');
    assert.equal(ctx.location.searchParams.get('lang'), language);
    const expected = world();
    expected.profiles[1].language = language;
    assert.deepEqual(JSON.parse(data.get(key)), expected);
    assert.equal(load(data).window.NicoLocale.language, language);
  }
  // Never write a stale game's choice into another player's profile.
  const changed = JSON.stringify({...world(), activeProfileId:'first'});
  data.set(key, changed);
  locale.choose('es');
  assert.equal(data.get(key), changed);
}
const data = new Map();
load(data).window.NicoLocale.choose('es');
assert.equal(data.get(guest), 'es-MX');
assert.equal(load(data).window.NicoLocale.language, 'es-MX');
assert.equal(load(data, '?lang=en').window.NicoLocale.language, 'en');
data.set(key, 'invalid');
load(data).window.NicoLocale.choose('en');
assert.equal(data.get(key), 'invalid');
console.log('Passed bilingual game links, dictionaries, language persistence and save isolation.');
