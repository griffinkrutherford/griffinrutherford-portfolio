/*
 * The Shell, the first form of Void. Rules only; the picture is in shooter-x2-shell-look.js, painted with js/shooter-shell-*.js.
 * Three phases and an end (boss.phase):
 *   0 asleep    it hangs in a tank. The first shot wakes it. Four tubes feed it; when all are cut, the glass gives way
 *   1 whole     a mask on an egg. Its mood is the warning: one mood for each attack, always the same (MOODS). The mark to go on from is here
 *   2 cracked   two halves. A glove comes with tape: whoever shoots it keeps the crack open
 *   the end     those who look after it let go, the shell opens, and somebody looks out. The fight after this one is Void's
 * Those who look after it (boss.wake.crew) never leave their places but for the moth, and only one of them does something at a time.
 * The ship stays below all of them (`roof`), so nothing can hurt but shots and the moth on the way it has shown.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-x2.js')); else root.ShooterX2Shell = make(root.ShooterX2);
})(typeof self !== 'undefined' ? self : this, function (X2) {
    'use strict';
    const {sin, cos, abs, min, max, floor, hypot, sqrt, PI} = Math, DOWN = PI / 2, W = 180;
    const clamp = (v, low = 0, high = 1) => v < low ? low : v > high ? high : v, ease = v => (v = clamp(v)) * v * (3 - 2 * v), by = (api, ...four) => four[api.level];

    /* Where the egg hangs and half its size. RIM: how low it reaches at each x; the same outline as in shooter-shell-mask.js. */
    const X = 90, Y = 113, A = 50, B = 65, ROOF = 192;
    const wide = v => sqrt(max(0, 1 - v * v)) * (.9 + .16 * v - .03 * v * v);
    const RIM = Float32Array.from({length: W}, (_, x) => { for (let y = B; y > 0; y--) if (wide(y / B) * A > abs(x + .5 - X)) return Y + y; return -99; });

    /* The tubes, where one can cut them, and the glass. */
    const TUBES = [[38, 146], [33, 84], [156, 166], [150, 62]], GLASS = {l: 46, r: 134, top: 71, low: 190};
    const MOODS = {smile: 'charming', yawn: 'bored', glare: 'offended', tears: 'pleading'};
    const TELL = [1.6, 1.3, 1.1, .95], LEAST = [38, 42, 45, 48], MOST = [50, 54, 58, 62], CUT = [4, 4.4, 4.8, 5.2], OPENS = 6.4, DRAIN = 1.3, SELF = 14; // SELF: after so long it wakes without being shot at. LEAST, MOST: seconds in which the mask, whole or cracked, wears off (X2.band). CUT: so long at least for each tube

    const call = (s, id, seconds) => { const c = {id, seconds, n: s.called++, off: false}; s.calls.push(c); if (s.calls.length > 8) s.calls.shift(); return c; };
    const say = (s, word, seconds = 3.2) => { if (s.said[word]) return; s.said[word] = true; s.word = word; s.wordT = seconds; };
    /* A shot of somebody else than the mask: from says whose, so that the ears tell them apart. */
    const send = (api, o, dx, dy, a, speed, more) => api.shoot(o.x + dx - api.boss.x, o.y + dy - api.boss.y, a, speed, {from: o.kind, ...more});

    /* ---------- What the mask does ---------- d: 1 once it is cracked */
    const cracked = api => api.boss.phase === 2 ? 1 : 0;
    const ATTACKS = {
        /* Row upon row of teeth, as wide as the smile. One place in each row is empty, and the next is never far from it. */
        smile: {length: [3.6, 3.7, 3.7, 3.8], rest: .8, step(t, dt, api) {
            const s = api.boss.wake, n = by(api, 7, 9, 10, 11), every = by(api, 1.5, 1.25, 1.1, 1) - .1 * cracked(api); if (t > dt && !api.every(t, dt, every)) return;
            s.gap = clamp((t <= dt ? 1 + floor(api.random() * (n - 3)) : s.gap + floor(api.random() * 5) - 2), 0, n - 2);
            for (let i = 0; i < n; i++) if (i !== s.gap && i !== s.gap + 1) { const k = i / (n - 1) - .5; api.shoot(k * 66, 34 + 26 * (.25 - k * k), DOWN - k * 1.9, 50); }
        }},
        /* Slow rings, each turned a little against the last. */
        yawn: {length: [3.5, 3.5, 3.6, 3.6], rest: .8, step(t, dt, api) {
            const s = api.boss.wake, n = by(api, 9, 11, 13, 14) + cracked(api), every = by(api, 1.45, 1.25, 1.1, .95); if (t > dt && !api.every(t, dt, every)) return;
            if (t <= dt) s.row = 0; const half = s.row++ & 1; for (let i = 0; i < n; i++) { const a = .1 + (i + (half ? .5 : 0)) / n * (PI - .2); api.shoot(12 * cos(a), 36 + 9 * sin(a), a, 36, {size: 2}); } // open from the start: a heap of shots in one spot would flash
        }},
        /* Three at a time out of one eye and then the other, straight at the ship. */
        glare: {length: [3.3, 3.4, 3.5, 3.5], rest: .8, step(t, dt, api) {
            const s = api.boss.wake, every = by(api, 1.1, .9, .78, .68), k = floor(t / every), into = t - k * every, x = k & 1 ? 20 : -18; if (into < dt) s.look = api.aim(x, -8);
            for (let i = 0; i < 3; i++) if (into >= i * .09 && into - dt < i * .09) { api.shoot(x, -8, s.look, 74); if (api.level + cracked(api) > 1) for (const w of [-.34, .34]) api.shoot(x, -8, s.look + w, 74); }
        }},
        /* They run down both cheeks and spread. */
        tears: {length: [3.6, 3.7, 3.8, 3.9], rest: .8, step(t, dt, api) {
            const every = by(api, .52, .4, .34, .29) - .03 * cracked(api); if (!api.every(t, dt, every)) return; const k = floor(t / every);
            for (const side of [-1, 1]) api.shoot(side * 20, 6, DOWN - side * (.12 + .62 * (.5 + .5 * sin(k * 1.9 + side))), 34, {accel: 16, size: k % 3 ? 1 : 2});
        }}
    };
    const ORDER = [['smile', 'yawn', 'glare', 'tears'], ['tears', 'glare', 'smile', 'yawn']];
    const attack = (id, level) => ({id, tell: TELL[level], length: ATTACKS[id].length[level], rest: ATTACKS[id].rest, step: ATTACKS[id].step});
    /* What runs out of the tubes. from: where, and lights gather there first. */
    const leak = level => ({id: 'leak', tell: TELL[level], length: 2.4, rest: 1.1, from: [], step(t, dt, api) {
        if (t < 2 && api.every(t, dt, by(api, .5, .4, .34, .3))) this.from.forEach(([x, y], i) => api.shoot(x - api.boss.x, y + 4 - api.boss.y, DOWN + (x < 90 ? -1 : 1) * .5 * sin(t * 2.6 + i), 48));
    }});

    /* ---------- Those who look after it ---------- half: half their size. home: where they stay, for the side -1 or 1 */
    const CREW = {
        door: {hp: 9, half: [14, 20], home: side => [90 + side * 46, 160], act(api, s, o) { const a = aimed(api, o, 0, 12); for (const w of by(api, [0], [0], [-.2, .2], [-.24, .24])) send(api, o, 0, 12, a + w, 46, {size: 2}); }},
        ladder: {hp: 6, half: [12, 30], home: side => [90 + side * 76, 148], lasts: .8, act(api, s, o, dt) { const n = by(api, 3, 4, 4, 5); while (o.n < n && o.at >= o.n * .14) { send(api, o, -o.side * o.n * 17, 22, DOWN, 46, {size: 2}); o.n++; } }},
        moth: {hp: 4, half: [16, 12], home: side => [90 + side * 66, 96], lasts: [2.3, 2, 1.8, 1.6]},
        umbrella: {hp: 6, half: [15, 22], home: side => [90 + side * 68, 93], act(api, s, o) { const n = by(api, 4, 5, 6, 7); for (let i = 0; i < n; i++) { const k = i / (n - 1) - .5; send(api, o, k * 32, -8, DOWN - k * 1.7, 42); } }},
        choir: {hp: 8, half: [30, 12], home: side => [90 + side * 56, 45], lasts: 1.1, act(api, s, o) { while (o.n < 3 && o.at >= o.n * .36) { const x = (o.n - 1.2) * 19, a = aimed(api, o, x, 6); for (const w of [-.2, .2]) send(api, o, x, 6, a + w, 52); o.n++; } }}
    };
    const KINDS = Object.keys(CREW), APART = {umbrella: ['moth', 'umbrella'], moth: ['umbrella', 'moth'], choir: ['choir'], door: ['door'], ladder: ['ladder']}; // who would stand in whose way
    const aimed = (api, o, dx, dy) => Math.atan2(api.g.ship.y - o.y - dy, api.g.ship.x - o.x - dx);
    const LIMIT = [2, 3, 3, 4], here = s => s.crew.filter(o => o.state !== 'gone');
    const free = (s, kind, side, but) => !s.crew.some(o => o !== but && o.state !== 'gone' && o.side === side && APART[kind].includes(o.kind));

    function join(api, s) {
        if (!s.bag.length) { s.bag = [...KINDS]; for (let i = s.bag.length - 1; i > 0; i--) { const k = floor(api.random() * (i + 1)); [s.bag[i], s.bag[k]] = [s.bag[k], s.bag[i]]; } }
        const kind = s.bag.pop(); if (here(s).some(o => o.kind === kind)) return; const first = here(s).reduce((n, o) => n + o.side, 0) || (api.random() < .5 ? 1 : -1), side = [-Math.sign(first), Math.sign(first)].find(v => free(s, kind, v)); if (!side) return;
        const [x, y] = CREW[kind].home(side), hp = CREW[kind].hp * by(api, .7, 1, 1.1, 1.2); s.crew.push({kind, side, x: 90 + side * 130, y, hx: x, hy: y, hp, state: 'come', t: 0, at: 0, n: 0, hurt: 0, way: null, call: null});
    }
    /* Shot often enough, it gives up and goes. Nobody here is destroyed. */
    function leave(o) { o.state = 'gone'; o.at = 0; o.way = null; if (o.call) o.call.off = true; o.call = null; }
    /* The moth comes down through the place where the ship is now, and that whole way is marked first. */
    const along = (w, k) => { const q = 1 - k; return [q * q * w[0] + 2 * q * k * w[2] + k * k * w[4], q * q * w[1] + 2 * q * k * w[3] + k * k * w[5]]; };
    function route(api, s, o) { const {ship} = api.g, side = free(s, 'moth', -o.side, o) ? -o.side : o.side, [x, y] = CREW.moth.home(side), u = clamp(ship.x, 24, 156), v = clamp(ship.y, 212, 238); o.to = side; o.lasts = lasts(api, 'moth'); o.way = [o.x, o.y, 2 * u - (o.x + x) / 2, 2 * v - (o.y + y) / 2, x, y]; }
    const lasts = (api, kind) => { const v = CREW[kind].lasts || .3; return Array.isArray(v) ? v[api.level] : v; };

    function crew(api, s, dt) {
        const {ship} = api.g, busy = s.crew.some(o => o.state === 'tell' || o.state === 'act'); s.next -= dt; s.turn -= dt;
        if (s.next <= 0 && here(s).filter(o => o.kind !== 'glove').length < LIMIT[api.level]) { join(api, s); s.next = by(api, 3.4, 2.4, 2, 1.6); }
        if (!busy && s.turn <= 0) { const list = s.crew.filter(o => o.state === 'stay' && o.at > .7), o = list[floor(api.random() * list.length)]; if (o) { o.state = 'tell'; o.at = 0; o.n = 0; o.wait = TELL[api.level]; o.call = call(s, o.kind, o.wait); if (o.kind === 'moth') route(api, s, o); s.turn = by(api, 4.4, 3.6, 3.1, 2.7); } }
        for (const o of s.crew) {
            o.t += dt; o.at += dt; o.hurt = max(0, o.hurt - dt * 5); if (o.kind === 'glove') continue;
            if (o.state === 'gone') { o.x += o.side * (10 + 70 * o.at) * dt; o.y -= (o.kind === 'moth' || o.kind === 'umbrella' ? 34 : 0) * dt; continue; }
            if (o.state === 'come') { o.x += (o.hx - o.x) * min(1, dt * 3.4); if (abs(o.x - o.hx) < 1) { o.state = 'stay'; o.at = 0; } }
            else if (o.state === 'tell') { if (o.at >= o.wait) { o.state = 'act'; o.at = 0; o.call = null; } }
            else if (o.state === 'act') {
                const long = lasts(api, o.kind);
                if (o.kind === 'moth') { const k = clamp(o.at / long); [o.x, o.y] = along(o.way, k); if (ship.dead <= 0 && hypot((ship.x - o.x) / 13, (ship.y - o.y) / 10) < 1) api.struck(); }
                else if (CREW[o.kind].lasts) CREW[o.kind].act(api, s, o, dt); else if (!o.n++) CREW[o.kind].act(api, s, o, dt);
                if (o.at >= long) { o.state = 'stay'; o.at = 0; if (o.way) { o.way = null; o.side = o.to; [o.hx, o.hy] = CREW.moth.home(o.side); } }
            }
        }
        s.crew = s.crew.filter(o => o.state !== 'gone' || o.at < 2.2);
    }

    /* ---------- The glove with the tape ---------- Two places low on the shell. What has been torn open twice stays open, and it is mended twice at most. */
    const SITES = [[110, 171, 1], [68, 171, -1]], TAPES = [4.6, 3.9, 3.3, 2.9], HEALS = .07, TRIES = 2;
    function mend(api, s, dt) {
        const b = api.boss, o = s.crew.find(q => q.kind === 'glove' && q.state !== 'gone');
        if (!o) {
            s.mendIn -= dt; const site = s.sites.findIndex(q => !q.taped && q.torn < TRIES); if (s.mendIn > 0 || site < 0 || b.hp < b.maxHp * .16) return;
            const [x, y, side] = SITES[site]; s.crew.push({kind: 'glove', side, site, x: 90 + side * 120, y: y + 6, hx: x, hy: y, hp: by(api, 3, 4, 5, 6), state: 'come', t: 0, at: 0, n: 0, hurt: 0, way: null, call: null}); return;
        }
        const site = s.sites[o.site]; if (o.state === 'come') { const k = min(1, dt * 3); o.x += (o.hx - o.x) * k; o.y += (o.hy - o.y) * k; if (abs(o.x - o.hx) < 1.5) { o.state = 'tape'; o.at = 0; o.wait = TAPES[api.level]; o.call = call(s, 'tape', o.wait); } return; }
        site.k = clamp(o.at / o.wait); o.x = o.hx + (site.k - .5) * 26 * o.side; if (site.k < 1) return;
        site.taped = true; o.call = null; b.hp = min(b.maxHp, b.hp + b.maxHp * HEALS); s.mendIn = by(api, 8, 7, 6, 5.5); leave(o);
    }
    function torn(api, s, o) { const site = s.sites[o.site]; site.torn++; site.k = 0; s.mendIn = by(api, 8, 7, 6, 5.5); }

    /* ---------- The boss ---------- */
    const fresh = (seed, kiln) => ({seed, kiln, age: 0, awake: 0, tubes: TUBES.map(([x, y]) => ({x, y, hp: 1, full: 1, hurt: 0, cut: 0})), drain: 0, mood: '', warp: 0, gap: 3, row: 0, look: DOWN, crew: [], bag: [], next: .2, turn: 2.6, give: 0, worn: 0, mendIn: 2.6, sites: SITES.map(() => ({k: 0, taped: false, torn: 0})), calls: [], called: 0, word: '', wordT: 0, said: {}, end: null, stuck: 0, since: 0});
    /* How far the mask has gone from its resting face to that of the attack. All of it is there well before the first shot, and it goes back while it rests. */
    function warp(b, s, dt) {
        const a = b.attack, on = a.state === 'tell' || a.state === 'fire' && a.p < .92; if (a.state === 'tell' && MOODS[a.id]) { if (s.mood !== MOODS[a.id]) { s.mood = MOODS[a.id]; s.warp = 0; } }
        s.warp = clamp(s.warp + (on && s.mood ? dt / .6 : -dt / .7));
    }
    function boss(look) {
        const shell = {id: 'shell', x: 0, y: 0, w: 90, h: 120, weak: true}, idle = [...ORDER[0], 'leak'].map(id => ({id, tell: 1.3, length: 1, rest: 1, step() {}})); // start() puts the real ones in; these tell the ears what there will be
        return {
            id: 'xs', lamp: true, name: 'The Shell', line: 'Somebody is asleep.', w: 100, h: 130, enter: 2.6, trick: true, slow: true, whole: true, checkpoint: 1, fills: () => true, cue: () => 'xs', roof: () => ROOF,
            move(t, phase, out) { out.x = X; out.y = Y; },
            tells: (id, level) => [TELL[level], TELL[level]],
            phases: [{hp: 100, parts: [shell], attacks: idle}, {hp: 60, parts: [shell], attacks: idle}, {hp: 60, parts: [shell], attacks: idle}],
            start(api) {
                const {boss: b, g} = api, n = b.phase, s = b.wake ||= fresh(api.random(), api.level === 3);
                s.since = s.age; s.worn = 0; b.attacks = n ? ORDER[n - 1].map(id => attack(id, api.level)) : [leak(api.level)]; b.attack.id = b.attacks[0].id; s.mood = ''; s.warp = 0;
                if (!n) { const hp = by(api, 4.5, 5.5, 6, 6.5); for (const q of s.tubes) q.hp = q.full = hp; g.outcome = ''; g.safety = false; g.checkpoint = {id: g.stage.id, part: 0, score: g.score, danced: 0}; }
                if (n === 1) { s.drain = api.half ? 1 : 0; for (const q of s.tubes) q.cut ||= 9; }
                for (const o of s.crew) if (o.state === 'tell' || o.state === 'act') { o.state = 'stay'; o.at = 0; o.call = null; if (o.way) o.way = null; } s.turn = 3;
            },
            steer(api, phase, out, dt) {
                const b = api.boss, s = b.wake; s.age += dt; s.wordT = max(0, s.wordT - dt); if (b.entering > 0) { if (!b.phase) say(s, 'SHH.', 4.5); return; }
                if (b.phase) s.drain = min(1, s.drain + dt / DRAIN); if (b.ease > 0) return; const a = b.attack;
                if (!b.phase) {
                    if (!s.awake) { a.state = 'rest'; a.t = 0; s.stuck += dt; if (s.stuck > SELF) s.awake = dt; return; }
                    s.awake += dt; s.give = min(1, s.give + dt / CUT[api.level]); for (const q of s.tubes) { q.hurt = max(0, q.hurt - dt * 5); if (q.cut) q.cut += dt; }
                    if (a.state === 'rest') s.gathers = false; else if (!s.gathers) { s.gathers = true; const cut = s.tubes.filter(q => q.cut), list = cut.length ? cut : s.tubes, most = by(api, 1, 2, 2, 3), {from} = b.attacks[0]; from.length = 0; for (let i = floor(api.random() * list.length), n = 0; n < min(most, list.length); n++) { const q = list[(i + n) % list.length]; from.push([q.x, q.y]); } }
                    if (s.tubes.every(q => q.cut)) api.endPhase(); return;
                }
                s.worn += dt; if (X2.band(b, s.worn, LEAST[api.level], MOST[api.level]) <= 0) { api.endPhase(); return; } warp(b, s, dt); crew(api, s, dt); if (b.phase === 2) { mend(api, s, dt); if (b.hp < b.maxHp * .8) say(s, "PLEASE. IT ISN'T READY."); }
            },
            shot(api, shot) {
                const b = api.boss, s = b.wake; if (b.entering > 0 || b.ease > 0) return false; const force = (shot.p?.force || 1) * (shot.weight || 1);
                if (!b.phase) {
                    for (const q of s.tubes) if (!q.cut && abs(shot.x - q.x) < 11 && abs(shot.y - q.y) < 9) { s.awake ||= .001; q.hurt = 1; const bit = min(q.full * s.give, api.counts(force)); s.give -= bit / q.full; q.hp -= bit; api.emit('hit', shot.x, shot.y, 1, 'boss'); if (q.hp <= 0) { q.cut = .001; api.emit('bossPart', q.x, q.y, api.gain(1000 * api.g.multiplier), 'tube'); } return true; }
                    if (shot.x < GLASS.l || shot.x > GLASS.r || shot.y > GLASS.low - 6 || shot.y < GLASS.top) return false; s.awake ||= .001; api.emit('deflect', shot.x, shot.y); return true;
                }
                for (const o of s.crew) {
                    if (o.state === 'gone') continue; const [w, h] = o.kind === 'glove' ? [15, 14] : CREW[o.kind].half; if (abs(shot.x - o.x) > w || abs(shot.y - o.y) > h) continue;
                    o.hurt = 1; o.hp -= force; api.emit('hit', shot.x, shot.y, 1, 'boss'); if (o.hp <= 0) { api.emit('kill', o.x, o.y, api.gain(500 * api.g.multiplier), 'grunt'); if (o.kind === 'glove') torn(api, s, o); leave(o); } return true;
                }
                if (shot.x < 0 || shot.x >= W || shot.y > RIM[floor(shot.x)] - 5 || shot.y < Y) return false;
                b.hp -= api.counts(shot.weight || 1); const least = b.maxHp * (1 - s.worn / LEAST[api.level]); if (least > 0) b.hp = max(b.hp, least); api.gain(10 * api.g.multiplier); api.emit('hit', shot.x, shot.y, 1, 'boss'); if (b.hp <= 0) api.endPhase(); return true;
            },
            dies: () => OPENS,
            die(api, dt) {
                const s = api.boss.wake, {g} = api; g.ship.safe = 2; if (!s.end) { s.end = {t: 0}; s.word = ''; for (const o of s.crew) { if (o.call) o.call.off = true; o.call = null; o.way = null; o.state = 'gone'; o.at = -.4 - .25 * api.random(); } }
                s.age += dt; s.end.t += dt; for (const o of s.crew) { o.at += dt; o.t += dt; if (o.at > 0) { o.x += o.side * 34 * dt; if (o.kind === 'moth' || o.kind === 'umbrella') o.y -= 9 * dt; } }
            },
            hand(g, input) { input.exact = false; },
            targets(g, consider) {
                const b = g.boss, s = b.wake; if (b.entering > 0 || b.ease > 0 || !s) return; if (!b.phase) { if (!s.awake) consider(90, 180, 0, 60, -1); for (const q of s.tubes) if (!q.cut) consider(q.x, q.y, 0, 70, -1); return; }
                consider(X, Y + 50, 0, 70, -1); for (const o of s.crew) if (o.state !== 'gone' && o.state !== 'come' && o.x > 9 && o.x < 171) consider(o.x, o.y, 0, o.kind === 'glove' ? 120 : 66, -1);
            },
            dangers(g, danger) {
                const s = g.boss.wake; if (!s) return; for (const o of s.crew) if (o.way) { const long = o.lasts, from = o.state === 'act' ? o.at / long : 0, wait = o.state === 'act' ? 0 : o.wait - o.at; if (wait > .7) continue; for (let k = from; k <= min(1, from + (1.1 - wait) / long); k += .04) { const [x, y] = along(o.way, k); if (y > 180) danger(x, y, 0, 0, 13, 10, 900); } }
            },
            draw(ctx, b, t, calm) { look?.draw(ctx, b, t, calm); }, over(ctx, b, t, calm) { look?.over(ctx, b, t, calm); }, top(ctx, b) { look?.top(ctx, b); }, eye: () => look?.eye() || null, bar: (ctx, b, color, t, calm) => look ? (look.bar(ctx, b, t, calm), true) : false
        };
    }
    /* Void's own fight as it is; only when the first world is there again at its end, they are there as well. */
    const after = (one, look) => look ? {...one, over(ctx, b, t, calm) { const e = b.wake?.end; if (e && (e.step === 'home' || e.step === 'off')) look.back(ctx, e.step === 'home' ? e.t : 9, calm); one.over(ctx, b, t, calm); }} : one;
    return {boss, after, ATTACKS, MOODS, CREW, KINDS, LIMIT, LEAST, MOST, CUT, SITES, TRIES, TUBES, GLASS, TELL, RIM, ROOF, X, Y, A, B, OPENS, along, fresh, clamp, ease};
});
