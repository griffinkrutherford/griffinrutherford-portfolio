/* The worker of the arcade apps with stand-ins for the browser: whole releases only, nothing of anybody else touched, and the way back. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const code = name => fs.readFileSync(path.join(__dirname, '..', 'tools/arcade-app', name), 'utf8'), HOME = 'https://site.test/kaleidovoid/';
const sum = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 32);

/* A browser's storage and line. site: address -> text; a release lists [address, kind] with the texts of its own site. */
function machine() {
    const boxes = new Map(), site = new Map(), asked = [], net = {down: false};
    const caches = {
        async open(name) { if (!boxes.has(name)) boxes.set(name, new Map()); const box = boxes.get(name), key = r => typeof r === 'string' ? r : r.url; return {keys: async () => [...box.keys()].map(url => ({url})), match: async r => box.get(key(r))?.clone(), put: async (r, a) => { if (net.full) throw Object.assign(new Error('full'), {name: 'QuotaExceededError'}); box.set(key(r), a); }, delete: async r => box.delete(key(r))}; },
        async delete(name) { return boxes.delete(name); }, async keys() { return [...boxes.keys()]; }
    };
    const fetch = async request => { const url = typeof request === 'string' ? request : request.url; asked.push(url); if (net.down) throw new TypeError('no line'); const file = url.split('?')[0]; return site.has(file) ? new Response(site.get(file)) : new Response('Not here', {status: 404}); };
    const release = (version, files) => ({app: 'kaleidovoid', version, files: files.map(([address, text, kind]) => { site.set(new URL(address.split('?')[0], HOME).href, kind === 2 ? `<html data-release="${sum(text)}">${text}` : text); return [address, sum(text), text.length, kind]; })});
    function worker(list, {active = false, windows = [], off = false} = {}) {
        const heard = {}, did = {skipped: false, gone: false}, self = {location: new URL(`${HOME}sw.js`), registration: {scope: HOME, active: active ? {} : null, unregister: async () => { did.gone = true; }}, clients: {matchAll: async () => windows.map(url => ({url}))}, skipWaiting: async () => { did.skipped = true; }, addEventListener: (type, run) => { heard[type] = run; }};
        vm.runInNewContext(off ? code('off.js') : `const RELEASE = ${JSON.stringify(list)};\n${code('worker.js')}`, {self, caches, fetch, URL, Response, TextDecoder, Uint8Array, crypto: globalThis.crypto, Date, setInterval, clearInterval});
        const send = async (type, more = {}) => { let work, reply; heard[type]?.({...more, waitUntil: p => { work = p; }, respondWith: p => { reply = p; }}); await work; return reply; };
        return {did, install: () => send('install'), activate: () => send('activate'), get: (url, mode = 'cors', method = 'GET') => send('fetch', {request: {url: new URL(url, HOME).href, mode, method}}), async say(type) { const said = []; await send('message', {data: {type}, ports: [{postMessage: m => said.push(m)}]}); return said; }};
    }
    return {boxes, site, asked, net, release, worker, kept: () => [...boxes.get('arcade-app:kaleidovoid')?.keys() || []].filter(k => k.includes('kept')).length};
}
const ONE = [['./', 'page one', 2], ['../js/a.js?v=1', 'a one', 1], ['../js/b.js?v=1', 'b', 1], ['../audio/x.mp3?v=1', 'x one', 0]], TWO = [['./', 'page two', 2], ['../js/a.js?v=1', 'a two', 1], ['../js/b.js?v=1', 'b', 1], ['../audio/x.mp3?v=1', 'x two', 0]];
const body = async answer => (await answer).text();

test('a first visit saves the game, and the sounds when the page asks; then it plays without a line', async () => {
    const m = machine(), w = m.worker(m.release('1', ONE)); await w.install(); assert.equal(m.kept(), 3); await w.activate();
    const said = await w.say('fill'); assert.equal(said.at(-1).state, 'ready'); assert.equal(said.at(-1).share, 1); m.net.down = true;
    assert.match(await body(w.get('./', 'navigate')), /page one/); assert.match(await body(w.get('./?from=home#x', 'navigate')), /page one/); assert.equal(await body(w.get('../js/a.js?v=1')), 'a one'); assert.equal(await body(w.get('../audio/x.mp3?v=1')), 'x one');
});
test('what is not in the list goes past the worker: other numbers, other pages, other sites, other methods', async () => {
    const m = machine(), w = m.worker(m.release('1', ONE)); await w.install();
    for (const [url, mode, method] of [['../js/a.js?v=2'], ['../js/a.js'], ['/', 'navigate'], ['/amazement/', 'navigate'], ['https://other.test/js/a.js?v=1'], ['../js/a.js?v=1', 'cors', 'POST']]) assert.equal(await w.get(url, mode, method), undefined, url);
});
test('a new release fetches what changed, beside the old one, and tidies up only when it begins', async () => {
    const m = machine(), one = m.worker(m.release('1', ONE)); await one.install(); await one.say('fill'); const two = m.worker(m.release('2', TWO), {active: true}); m.asked.length = 0; await two.install();
    assert.equal(m.asked.length, 3, 'b.js is here already'); assert.equal(await body(one.get('../js/a.js?v=1')), 'a one', 'the running game keeps its own'); assert.equal(two.did.skipped, false, 'it waits');
    m.boxes.set('somebody-else', new Map()); await two.activate(); assert.equal(m.kept(), 4); assert(m.boxes.has('somebody-else')); m.net.down = true; assert.equal(await body(two.get('../js/a.js?v=1')), 'a two'); assert.equal(await body(two.get('../audio/x.mp3?v=1')), 'x two');
});
test('a release with a missing or a wrong file is dropped, and the old one still plays', async () => {
    for (const wrong of [null, 'a one', '<html>Sorry</html>']) for (const file of ['js/a.js', 'audio/x.mp3']) {
        const m = machine(), one = m.worker(m.release('1', ONE)); await one.install(); await one.say('fill'); const two = m.worker(m.release('2', TWO), {active: true}), at = `https://site.test/${file}`;
        if (wrong === null) m.site.delete(at); else m.site.set(at, wrong); await assert.rejects(two.install()); m.net.down = true; assert.equal(await body(one.get('../js/a.js?v=1')), 'a one'); assert.equal(await body(one.get('../audio/x.mp3?v=1')), 'x one');
    }
});
test('the page of another release is not taken for this one', async () => { const m = machine(), one = m.release('1', ONE); m.release('2', TWO); await assert.rejects(m.worker(one).install()); });
test('it begins at once only when a single page of the app is open', async () => {
    const m = machine(), list = m.release('1', ONE), two = m.worker(list, {windows: [HOME, HOME]}), one = m.worker(list, {windows: [HOME, 'https://site.test/']});
    assert.deepEqual(await two.say('begin'), [false]); assert.equal(two.did.skipped, false); assert.deepEqual(await one.say('begin'), []); assert.equal(one.did.skipped, true);
});
test('when the browser has thrown away a part, everything comes from the network until it is whole', async () => {
    const m = machine(), list = m.release('1', ONE); await m.worker(list).install(); const box = m.boxes.get('arcade-app:kaleidovoid'); box.delete([...box.keys()].find(k => k.includes(sum('b'))));
    const w = m.worker(list); m.asked.length = 0; await body(w.get('../js/a.js?v=1')); assert.equal(m.asked.length, 1); assert.equal((await w.say('fill')).at(-1).state, 'ready'); m.net.down = true; assert.equal(await body(w.get('../js/b.js?v=1')), 'b');
});
test('no room, and no line', async () => {
    const m = machine(), list = m.release('1', ONE), w = m.worker(list); await w.install(); m.net.full = true; assert.equal((await w.say('fill')).at(-1).state, 'full'); m.net.full = false; m.net.down = true; assert.equal((await w.say('fill')).at(-1).state, 'lost');
    const none = machine(); const first = none.worker(none.release('1', ONE)); none.net.full = true; await assert.rejects(first.install());
});
test('the way back removes the worker and its own shelf, nothing else', async () => {
    const m = machine(); await m.worker(m.release('1', ONE)).install(); m.boxes.set('arcade-app:amazement', new Map()); m.boxes.set('somebody-else', new Map());
    const off = m.worker(null, {off: true}); await off.install(); assert(off.did.skipped); await off.activate(); assert(off.did.gone); assert.deepEqual([...m.boxes.keys()], ['arcade-app:amazement', 'somebody-else']); assert.equal(await off.get('./', 'navigate'), undefined);
    assert.equal(JSON.stringify(await off.say('fill')), '[{"state":"","share":0}]'); assert.deepEqual(await off.say('begin'), [false]);
});
