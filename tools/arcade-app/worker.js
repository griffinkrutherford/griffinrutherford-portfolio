/*
 * The worker of one arcade app. tools/arcade-app/build.cjs puts it, with the list of a release, into kaleidovoid/sw.js and amazement/sw.js. Each looks after
 * its own folder only: the homepage and every other page never meet it.
 *
 *   RELEASE = {app, version, files: [[address, sum of its content, size, kind]]}    kind 0: may come later (sound, pictures), 1: the game itself, 2: the page
 *
 * Files are kept under the sum of their content, and nothing is kept whose sum is not the one in the list. So a release is always whole and never mixed:
 *   A new release fetches only what has changed, beside the old one, and is dropped if anything is missing or different. What was saved stays for the next try.
 *   It begins when no page of the old one is open. Only then is what nobody needs any more thrown away.
 *   If the browser has thrown away a part of the game itself, everything comes from the network until it is whole again.
 */
/* global RELEASE */
'use strict';
const SHELF = `arcade-app:${RELEASE.app}`, HOME = self.registration.scope, LATER = 0, PAGE = 2, SHARE = 20000; // ms of saving for one request of the page
const files = new Map(RELEASE.files.map(([address, sum, size, kind]) => [new URL(address, HOME).href, {url: new URL(address, HOME).href, sum, size, kind}]));
const spot = file => `${HOME}?kept=${file.sum}`;
const shelf = () => caches.open(SHELF);
async function present() { return new Set((await (await shelf()).keys()).map(request => new URL(request.url).searchParams.get('kept'))); }

/* The answer if it is the file of this release, or null. A page may have been rewritten a little on its way (Netlify does that to links), so it carries a mark. */
async function check(file, answer) {
    if (!answer.ok || answer.redirected) return null;
    const data = await answer.clone().arrayBuffer();
    if (file.kind === PAGE) return new TextDecoder().decode(data).includes(file.sum) ? answer : null;
    const sum = [...new Uint8Array(await crypto.subtle.digest('SHA-256', data))].map(v => v.toString(16).padStart(2, '0')).join('');
    return sum.startsWith(file.sum) ? answer : null;
}
async function bring(file) {
    const answer = await fetch(file.url, {cache: 'no-cache', credentials: 'same-origin', priority: 'low'}), good = await check(file, answer);
    if (!good) throw new Error(`Not of this release: ${file.url}`);
    await (await shelf()).put(spot(file), good);
}
/* A few at a time. Stops at the first that fails and hands its error on. */
async function bringAll(list, until = () => false) {
    const queue = [...list]; let error = null;
    await Promise.all([0, 1, 2].map(async () => { while (queue.length && !error && !until()) await bring(queue.shift()).catch(problem => { error = problem; }); }));
    if (error) throw error;
}

let whole = null; // whether all of the game itself is here; looked up once in the life of a worker
const isWhole = () => whole ??= present().then(have => [...files.values()].every(file => !file.kind || have.has(file.sum)), () => false);

self.addEventListener('install', event => event.waitUntil((async () => {
    const have = await present(), all = [...files.values()];
    // Whoever could play everything without a connection can still do so afterwards: then the new sounds have to be here, too.
    const complete = !!self.registration.active && !!await (await shelf()).match(`${HOME}?complete`);
    await bringAll(all.filter(file => (file.kind || complete) && !have.has(file.sum)));
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    const box = await shelf(), needed = new Set([...files.values()].map(file => file.sum));
    for (const request of await box.keys()) { const sum = new URL(request.url).searchParams.get('kept'); if (sum && !needed.has(sum)) await box.delete(request); }
})()));

async function answer(file, request) {
    if (!await isWhole()) return fetch(request);
    const kept = await (await shelf()).match(spot(file)).catch(() => null);
    if (kept) return kept;
    return fetch(request);
}
self.addEventListener('fetch', event => {
    const {request} = event, url = new URL(request.url); if (request.method !== 'GET' || url.origin !== self.location.origin) return;
    if (request.mode === 'navigate') { if (url.pathname !== new URL(HOME).pathname && url.pathname !== `${new URL(HOME).pathname}index.html`) return; url.search = ''; url.pathname = new URL(HOME).pathname; }
    url.hash = ''; const file = files.get(url.href); if (file) event.respondWith(answer(file, request)); // anything else, also another ?v= of the same file, is none of its business
});

/* The page asks, over and over, to save what is missing. It is told how much is here and how it stands. */
async function fill(port) {
    const all = [...files.values()], total = all.reduce((sum, file) => sum + file.size, 0), end = Date.now() + SHARE; let timer = 0;
    const tell = async state => { const have = await present(); port.postMessage({state, share: all.reduce((sum, file) => sum + (have.has(file.sum) ? file.size : 0), 0) / total}); };
    try {
        const have = await present(), missing = all.filter(file => !have.has(file.sum)).sort((a, b) => b.kind - a.kind);
        if (missing.length) { timer = setInterval(() => tell('saving'), 2000); await bringAll(missing, () => Date.now() > end); }
        clearInterval(timer); whole = null; const now = await present();
        if (!all.every(file => now.has(file.sum))) return tell('more');
        await (await shelf()).put(`${HOME}?complete`, new Response('yes')); return tell('ready');
    } catch (error) { clearInterval(timer); return tell(error.name === 'QuotaExceededError' ? 'full' : 'lost').catch(() => port.postMessage({state: 'full', share: 0})); }
}
/* Begins at once if the page that asks is the only one there. */
async function begin(port) {
    const pages = (await self.clients.matchAll({type: 'window', includeUncontrolled: true})).filter(client => client.url.startsWith(HOME));
    if (pages.length > 1) port.postMessage(false); else await self.skipWaiting();
}
self.addEventListener('message', event => {
    const port = event.ports[0]; if (!port) return;
    if (event.data?.type === 'fill') event.waitUntil(fill(port));
    if (event.data?.type === 'begin') event.waitUntil(begin(port));
});
