import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const origin = 'https://nicos-world.com';
function worker(cached, fishing, clip, timberline, games = new Map()) {
  const handlers = new Map(); let networkCalls = 0;
  const context = vm.createContext({
    URL, Response, Headers,
    self: { location: { origin }, addEventListener: (name, handler) => handlers.set(name, handler), skipWaiting() {}, clients: { claim() {} } },
    caches: { match: async key => key === '/index.html' ? cached : key === '/games/starfall-anglers/' ? fishing : key === '/games/timberline-hunt/' ? timberline : key === '/games/starfall-anglers/clips/crown.mp4' ? clip?.clone() : games.get(key) },
    fetch: async () => { networkCalls++; throw new TypeError('Offline'); },
  });
  vm.runInContext(source, context);
  return {
    navigate(path = '/', mode = 'navigate', headers = new Headers()) {
      let answer;
      handlers.get('fetch')({ request: { method: 'GET', url: origin + path, mode, headers }, respondWith: value => { answer = value; } });
      return answer;
    }, calls: () => networkCalls,
  };
}
function shell({ redirected = true, status = 200, contentType = 'text/html; charset=utf-8' } = {}) {
  const response = new Response('<!doctype html><title>Pets</title>', { status, headers: {
    'content-type': contentType, 'cache-control': 'public, max-age=0, must-revalidate, no-transform',
    'referrer-policy': 'no-referrer', 'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'content-encoding': 'zstd', 'content-length': '18',
  } });
  // A production /index.html -> / redirect leaves this bit on the cached 200.
  Object.defineProperty(response, 'redirected', { value: redirected });
  return response;
}
test('a redirected cached document becomes a legal non-redirect navigation response', async () => {
  const answer = await worker(shell()).navigate();
  assert.equal(answer.status, 200); assert.equal(answer.redirected, false);
  assert.equal(await answer.text(), '<!doctype html><title>Pets</title>');
  assert.equal(answer.headers.get('cache-control'), 'public, max-age=0, must-revalidate, no-transform');
  assert.equal(answer.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(answer.headers.get('permissions-policy'), 'camera=(), microphone=(), geolocation=(), payment=()');
  assert.equal(answer.headers.get('content-encoding'), null);
  assert.equal(answer.headers.get('content-length'), null);
});
test('a direct cached document retains its existing response', async () => {
  const cached = shell({ redirected: false }); assert.equal(await worker(cached).navigate(), cached);
});
test('missing cached HTML fails closed', async () => {
  assert.equal((await worker(undefined).navigate()).type, 'error');
});
test('an error or non-HTML cache entry cannot become the offline document', async () => {
  assert.equal((await worker(shell({ status: 404 })).navigate()).type, 'error');
  assert.equal((await worker(shell({ contentType: 'application/json' })).navigate()).type, 'error');
});

test('offline fishing deep links load the game, and returning to the arcade loads the app', async () => {
  const app = shell({ redirected: false });
  const game = new Response('<title>Starfall Anglers</title>', {headers: {'content-type':'text/html'}});
  const sw = worker(app, game);
  for (const path of ['/games/starfall-anglers/', '/games/starfall-anglers/index.html', '/games/starfall-anglers']) {
    assert.equal(await sw.navigate(path), game);
  }
  assert.equal(await sw.navigate('/?play=arcade'), app);
});

test('offline hunting links with all supported URL forms open Timberline Hunt', async () => {
  const game = new Response('<title>Timberline Hunt</title>', {headers: {'content-type':'text/html'}});
  const sw = worker(shell({redirected:false}), undefined, undefined, game);
  for (const path of ['/games/timberline-hunt', '/games/timberline-hunt/?from=arcade', '/games/timberline-hunt/index.html']) {
    assert.equal(await sw.navigate(path), game);
  }
});

test('saved fishing clips support the byte requests used by phone video players', async () => {
  const clip = new Response('0123456789', {headers: {'Content-Type':'video/mp4'}});
  const sw = worker(undefined, undefined, clip);
  const read = range => sw.navigate('/games/starfall-anglers/clips/crown.mp4','cors',new Headers(range ? {Range:range} : {}));
  for (const [range,content,expected] of [['bytes=0-1','01','bytes 0-1/10'],['bytes=7-','789','bytes 7-9/10'],['bytes=-3','789','bytes 7-9/10'],['bytes=8-22','89','bytes 8-9/10']]) {
    const response=await read(range);
    assert.equal(response.status,206);
    assert.equal(response.headers.get('content-range'),expected);
    assert.equal(await response.text(),content);
  }
  assert.equal((await read('bytes=10-')).status,416);
  assert.equal(await (await read(null)).text(),'0123456789');
  assert.equal(sw.calls(),0);
});

test('all standalone games reopen their own offline page from each URL form', async () => {
  const directory = new URL('../public/games/', import.meta.url);
  for (const game of readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory())) {
    const path = '/games/' + game.name + '/';
    const html = readFileSync(new URL(game.name + '/index.html', directory), 'utf8');
    assert.ok(html.includes('<base href="' + path + '">'), path + ' needs a stable asset base');
    const page = new Response(html, { headers: { 'content-type': 'text/html' } });
    const sw = worker(shell(), page, undefined, page, new Map([[path, page]]));
    for (const url of [path, path.slice(0, -1), path + '?from=arcade', path + 'index.html']) {
      assert.equal(await sw.navigate(url), page, url);
    }
  }
});
