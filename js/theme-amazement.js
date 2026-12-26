/*
 * The aMAZEment theme of Retro Mode. The page is a street:
 *   Town     the map at the top. Clasp walks it by arrow keys or taps; every house is a part of the page, and the neighbors have their habits
 *   Street   a bit of road between two parts, with somebody on it who can be greeted
 *   Lane     one neighbor and Clasp alone, so that the habit can be seen
 *   Cell     a mini boss in the cabinet: open, wrap in foil, snap shut
 *   Row      the six doors at the bottom of the window, and Clasp walking from one to the next as the page scrolls
 * People, houses, walls, coins and foil are the game's own files (js/maze-*.js). Started by js/game-themes.js.
 */
(() => {
    'use strict';
    const G = window.GameThemes, {canvas, cut, el, watch, sound, go, keep} = G, Cast = window.MazeCast, Others = window.MazeNeighbours, Street = window.MazeStreet, T = Street.TILE;
    const {floor, round, abs, sin, min, max, hypot, random} = Math, clamp = (v, a, b) => min(b, max(a, v)), pick = list => list[floor(random() * list.length)];
    const PLAY = 'index.html#arcade-maze';
    const HOUSES = [['nineties-about', 'About', 'street'], ['nineties-resume', 'Resume', 'clock'], ['nineties-skills', 'Skills', 'factory'], ['nineties-projects', 'Projects', 'cellar'], ['nineties-guestbook', 'Guestbook', 'ice'], ['nineties-links', 'Links', 'moon']];

    /* ---------- Pictures ---------- */
    const shelf = new Map(), once = (key, make) => { let v = shelf.get(key); if (!v) shelf.set(key, v = make()); return v; };
    const looks = (key, art, colours) => once(key, () => Object.fromEntries(Object.entries(art).filter(([, f]) => Array.isArray(f) && Array.isArray(f[0])).map(([view, frames]) => [view, frames.map(rows => ({plain: cut(rows, colours), flip: cut(rows, colours, true), rows}))])));
    const clasp = () => looks('clasp', Cast.CLASP, Cast.LEATHER), look = n => looks(n.name, n.art, n.colours);
    const foil = n => once(`foil-${n.name}`, () => n.art.front.map(rows => { const w = Cast.wrap(rows, n.colours); return cut(w.rows, w.colours); }));
    /* Everybody stands on the bottom row of their picture: x is the middle, y the ground. */
    const stand = (ctx, c, x, y) => ctx.drawImage(c, round(x - c.width / 2), round(y - c.height));
    const face = (set, dx, dy, step) => { const view = dy < 0 ? 'back' : dy > 0 || !dx ? 'front' : 'side', f = set[view][floor(step) % set[view].length]; return dx < 0 ? f.flip : f.plain; };
    const small = (rows, colours) => { const c = cut(rows, colours); c.setAttribute('aria-hidden', 'true'); return c; };
    function drawn(w, h, paint) { const b = Street.createBoard(w, h), c = canvas(w, h); paint(b.put.bind(b)); c.getContext('2d').putImageData(new ImageData(b.data, w, h), 0, 0); return c; }
    /* A house has clear corners, so what the painter does not touch must stay clear: the board starts empty. */
    const house = (kind, open) => once(`house-${kind}-${open}`, () => drawn(50, 50, put => Street.home(put, 0, 8, open / 4, kind)));

    /* ---------- Sounds, the notes of js/pacman.js ---------- */
    const run = (notes, gap, length, wave = 'triangle', gain = .7) => notes.forEach((n, i) => sound.note(n, n * 1.01, length, wave, gain, i * gap));
    const play = {
        coin() { if (sound.tooSoon('coin', .05)) return; sound.note(1320, 1333, .045, 'triangle', .5); sound.note(2079, 2079, .07, 'sine', .25, .012); },
        foil() { sound.note(1900, 1500, .03, 'square', .2); sound.note(180, 620, .32, 'triangle', .55, .04); run([1319, 1661, 1976, 1760, 2093], .045, .05, 'triangle', .2); },
        snap() { sound.note(1500, 700, .035, 'square', .32); sound.note(520, 525, .16, 'triangle', .7, .05); sound.note(780, 780, .22, 'triangle', .55, .13); },
        door() { sound.note(140, 90, .12, 'square', .3); sound.note(220, 180, .1, 'triangle', .6, .06); },
        find() { run([659, 784, 1047], .07, .14); }, hello() { if (!sound.tooSoon('hello', .25)) run([587, 880], .06, .1, 'triangle', .5); }, all() { run([392, 494, 587, 784, 988], .1, .24); }
    };

    /* ---------- What has been found ---------- */
    const FINDS = Object.keys(Cast.TREATS); let coins, found, purse, bag;
    function count() { purse.textContent = String(coins); bag.forEach((c, i) => c.classList.toggle('am-missing', !found.has(FINDS[i]))); }
    function treat() { const left = FINDS.filter(f => !found.has(f)); if (!left.length) return ''; const one = pick(left); found.add(one); count(); play.find(); keep('mazeThemeFinds', [...found].join(' ')); return `${/^[aeiou]/.test(one) ? 'An' : 'A'} ${one}, for you.`; }

    /* ---------- The people ---------- */
    const [CINDER, VIOLET, MINTY, CUSTARD] = Cast.NEIGHBOURS, SAY = {
        [CINDER.name]: ['There you are!', 'I was about to come and find you.', 'Something is on the stove. Always.'], [VIOLET.name]: ['I knew you would come this way.', 'I was already there.'], [MINTY.name]: ['Boo. From the other side.', 'We nearly had you between us.'], [CUSTARD.name]: ['Oh. You are quite close.', 'I left something at home, I think.'],
        [Others[8].name]: ['On your marks.', 'Too fast? Sorry. Not sorry.'], [Others[6].name]: ['You are looking at me again.', 'I did not move. Ask anybody.'], [Others[10].name]: ['Is that a light?', 'I go around. It is what I do.'], [Others[4].name]: ['Hello. Hello.', 'You first. You first.']
    }, PLAIN = ['Good evening.', 'Mind the coins.', 'Nice night for a walk.', 'I live further up.'];
    const line = n => pick(SAY[n.name] || PLAIN);

    /* ---------- The town ---------- */
    const PLANS = {
        wide: {w: 34, h: 17, houses: [[2, 1], [15, 1], [27, 1], [2, 10], [15, 10], [27, 10]], blocks: [[8, 1, 6, 4], [21, 1, 5, 2], [21, 4, 5, 1], [2, 7, 8, 2], [12, 7, 10, 2], [24, 7, 8, 2], [8, 10, 6, 1], [8, 12, 6, 2], [21, 10, 5, 4]], tokens: [[0, 0], [33, 0], [0, 16], [33, 16]], start: [17, 6], folk: [[10, 5], [23, 6], [11, 14], [23, 15], [7, 9]]},
        tall: {w: 17, h: 23, houses: [[2, 1], [10, 1], [2, 9], [10, 9], [2, 17], [10, 17]], blocks: [[8, 1, 1, 4], [2, 7, 5, 1], [8, 7, 7, 1], [8, 9, 1, 4], [2, 15, 8, 1], [11, 15, 4, 1], [8, 17, 1, 4]], tokens: [[0, 0], [16, 0], [0, 22], [16, 22]], start: [8, 6], folk: [[3, 6], [14, 8], [2, 14], [14, 16]]}
    };
    const WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    class Town {
        constructor(say, tell) {
            this.say = say; this.tell = tell; this.el = el('canvas', {tabindex: '0', role: 'img', 'aria-label': 'A map of the street. Arrow keys walk Clasp, the purse. Stand on a doormat and press Enter to go in.'}); this.ctx = this.el.getContext('2d'); this.box = el('div', {class: 'am-town'}, this.el);
            this.doors = HOUSES.map(([, name], i) => el('button', {type: 'button', class: 'am-door', onclick: () => this.visit(i)}, el('span', {}, name))); this.bubble = el('div', {class: 'am-say', hidden: true}); this.box.append(...this.doors, this.bubble);
            this.keys = []; this.plan(); this.item = watch(this.el, (dt, t) => this.draw(dt, t));
            this.el.addEventListener('pointerdown', e => { if (e.button) return; this.down = [e.clientX, e.clientY]; });
            this.el.addEventListener('pointerup', e => { if (!this.down || hypot(e.clientX - this.down[0], e.clientY - this.down[1]) > 12) return; this.down = null; const b = this.el.getBoundingClientRect(); this.tap((e.clientX - b.left) / b.width * this.map.w * T, (e.clientY - b.top) / b.height * this.map.h * T); });
            const KEY = {ArrowRight: 0, d: 0, ArrowLeft: 1, a: 1, ArrowDown: 2, s: 2, ArrowUp: 3, w: 3};
            this.el.addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = this.at(this.me.tx, this.me.ty); if (i >= 0 && !e.repeat) this.enter(i); return; } const k = KEY[e.key]; if (k === undefined) return; e.preventDefault(); this.path = []; this.goal = -1; if (!this.keys.includes(k)) this.keys.unshift(k); this.item.wake(3); });
            this.el.addEventListener('keyup', e => { this.keys = this.keys.filter(k => k !== KEY[e.key]); }); this.el.addEventListener('blur', () => { this.keys = []; });
        }
        plan() {
            const name = innerWidth > 700 ? 'wide' : 'tall'; if (this.name === name) return; this.name = name; const m = this.map = PLANS[name], {w, h} = m; this.el.width = w * T; this.el.height = h * T;
            this.solid = new Uint8Array(w * h); this.built = new Uint8Array(w * h); const fill = (list, x, y, a, b) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) list[j * w + i] = 1; };
            m.blocks.forEach(([x, y, a, b]) => { fill(this.solid, x, y, a, b); fill(this.built, x, y, a, b); }); m.houses.forEach(([x, y]) => fill(this.solid, x, y, 5, 4));
            this.ground = drawn(w * T, h * T, put => { Street.floor(put, w * T, h * T, 'street'); Street.walls(put, (x, y) => x >= 0 && y >= 0 && x < w && y < h && !!this.built[y * w + x], w, h, 'street'); });
            this.mats = m.houses.map(([x, y]) => [x + 2, y + 4]); this.open = m.houses.map(() => 0); this.doors.forEach((d, i) => { const [x, y] = m.houses[i]; d.style.cssText = `left:${x / w * 100}%;top:${(y * T - 4) / (h * T) * 100}%;width:${5 / w * 100}%;height:${47 / (h * T) * 100}%`; });
            const [x, y] = m.start; this.me = {tx: x, ty: y, x, y, dx: 0, dy: 0, step: 0}; this.path = []; this.goal = -1; this.power = 0; this.bits = []; this.lay();
            this.folk = m.folk.map(([fx, fy], i) => ({who: [CINDER, VIOLET, CUSTARD, Others[8], MINTY][i], x: fx, y: fy, tx: fx, ty: fy, dx: 0, dy: 1, step: 0, quiet: 0, home: 0, rest: 0}));
        }
        lay() { const {w, h} = this.map; this.coins = new Uint8Array(w * h); this.left = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!this.solid[y * w + x] && (x + y) % 2 === 0 && this.at(x, y) < 0) { this.coins[y * w + x] = 1; this.left++; } this.map.tokens.forEach(([x, y]) => { const at = y * w + x; if (!this.coins[at]) this.left++; this.coins[at] = 2; }); }
        at(x, y) { return this.mats.findIndex(m => m[0] === x && m[1] === y); }
        free(x, y) { const {w, h} = this.map; return x >= 0 && y >= 0 && x < w && y < h && !this.solid[y * w + x]; }
        route(from, to) { // the shortest way, tile by tile
            const {w, h} = this.map, back = new Int32Array(w * h).fill(-1), first = from[1] * w + from[0], end = to[1] * w + to[0], line = [first]; back[first] = first;
            for (let i = 0; i < line.length && back[end] < 0; i++) { const x = line[i] % w, y = floor(line[i] / w); for (const [dx, dy] of WAYS) if (this.free(x + dx, y + dy) && back[(y + dy) * w + x + dx] < 0) { back[(y + dy) * w + x + dx] = line[i]; line.push((y + dy) * w + x + dx); } }
            const way = []; if (back[end] < 0) return way; for (let at = end; at !== first; at = back[at]) way.unshift([at % w, floor(at / w)]); return way;
        }
        tap(px, py) {
            this.item.wake(6); const near = this.folk.find(f => !f.home && hypot(f.x * T + 5 - px, f.y * T + 2 - py) < 11); if (near) this.greet(near, true);
            let best = null, gap = 1e9; const {w, h} = this.map; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (this.free(x, y)) { const d = hypot(x * T + 5 - px, y * T + 5 - py); if (d < gap) { gap = d; best = [x, y]; } } this.goal = -1; if (gap < 40) this.path = this.route([this.me.tx, this.me.ty], best);
        }
        visit(i) { if (this.goal === i || this.at(this.me.tx, this.me.ty) === i && !this.path.length) return this.enter(i); this.goal = i; this.path = this.route([this.me.tx, this.me.ty], this.mats[i]); this.item.wake(8); this.tell(`Clasp is on the way to ${HOUSES[i][1]}. Tap again to go straight in.`); }
        enter(i) { this.goal = -1; this.path = []; this.item.wake(2); if (this.open[i] < 1) play.door(); this.open[i] = Math.max(this.open[i], .01); clearTimeout(this.leave); this.leave = setTimeout(() => { go(HOUSES[i][0]); this.tell(`You went in at ${HOUSES[i][1]}.`); }, G.calm ? 0 : 380); }
        greet(f, asked) {
            if (f.quiet > 0 && !asked) return; f.quiet = 9; f.rest = 1.6; play.hello(); const gift = random() < .4 ? treat() : ''; this.speak(gift || line(f.who), f);
        }
        speak(text, f) { this.bubble.textContent = text; this.bubble.hidden = false; this.talk = {f, left: 2.8}; this.item.wake(3); }
        next(f) { // where each of them would like to be: the habits of the game, at a stroll
            const m = this.me, far = abs(f.tx - m.tx) + abs(f.ty - m.ty), {w, h} = this.map;
            if (this.power > 0) return [w - 1 - m.tx, h - 1 - m.ty];
            if (f.quiet > 0) return f.away ||= [floor(random() * w), floor(random() * h)]; f.away = null;
            if (f.who === CINDER) return [m.tx, m.ty]; if (f.who === VIOLET) return [m.tx + m.dx * 4, m.ty + m.dy * 4]; if (f.who === MINTY) { const c = this.folk[0]; return [m.tx * 2 - c.tx, m.ty * 2 - c.ty]; }
            if (f.who === CUSTARD) return far > 7 ? [m.tx, m.ty] : [0, h - 1]; return [m.tx, m.ty];
        }
        stroll(f, dt) {
            if (f.home > 0) { f.home -= dt; if (f.home <= 0) { const i = this.folk.indexOf(f), [x, y] = this.mats[i]; Object.assign(f, {x, y, tx: x, ty: y, quiet: 4, home: 0}); this.open[i] = Math.max(this.open[i], .01); } return; }
            f.quiet -= dt; if ((f.rest -= dt) > 0) return; const gap = hypot(f.tx - f.x, f.ty - f.y), bolt = f.who === Others[8];
            if (gap < .02) {
                const straight = bolt && (this.me.tx === f.tx || this.me.ty === f.ty) && f.quiet <= 0; if (bolt && straight && !f.dash) { f.dash = 1; f.rest = .5; return; } if (!straight) f.dash = 0; // it crouches, and then it bolts
                const [gx, gy] = this.next(f), ways = WAYS.filter(([dx, dy]) => this.free(f.tx + dx, f.ty + dy) && !(dx === -f.dx && dy === -f.dy)), all = ways.length ? ways : WAYS.filter(([dx, dy]) => this.free(f.tx + dx, f.ty + dy));
                const [dx, dy] = all.reduce((a, b) => hypot(f.tx + a[0] - gx, f.ty + a[1] - gy) <= hypot(f.tx + b[0] - gx, f.ty + b[1] - gy) ? a : b); Object.assign(f, {dx, dy, tx: f.tx + dx, ty: f.ty + dy});
            }
            const go = min(hypot(f.tx - f.x, f.ty - f.y), dt * (this.power > 0 ? 2 : bolt ? f.dash ? 7 : 2 : 3)); f.x += Math.sign(round((f.tx - f.x) * 1e3)) * go; f.y += Math.sign(round((f.ty - f.y) * 1e3)) * go; f.step += go * 2.2; if (hypot(f.tx - f.x, f.ty - f.y) < .01) { f.x = f.tx; f.y = f.ty; }
        }
        walk(dt) {
            const m = this.me; let left = dt * (this.path.length > 12 ? 11 : 7.5);
            while (left > 0) {
                const gap = abs(m.tx - m.x) + abs(m.ty - m.y);
                if (gap < 1e-6) {
                    this.arrive(); let to = null; if (this.path.length) to = this.path.shift(); else for (const k of this.keys) { const [dx, dy] = WAYS[k]; if (this.free(m.tx + dx, m.ty + dy)) { to = [m.tx + dx, m.ty + dy]; break; } }
                    if (!to) { if (this.goal >= 0) this.enter(this.goal); break; } m.dx = to[0] - m.tx; m.dy = to[1] - m.ty; [m.tx, m.ty] = to; this.item.wake(.8); continue;
                }
                const by = min(left, gap); m.x += m.dx * by; m.y += m.dy * by; m.step += by * 1.8; left -= by; if (abs(m.tx - m.x) + abs(m.ty - m.y) < 1e-6) { m.x = m.tx; m.y = m.ty; }
            }
        }
        arrive() {
            const m = this.me, {w} = this.map, at = m.ty * w + m.tx, what = this.coins[at]; if (!what) return; this.coins[at] = 0; this.left--; if (what === 1) { coins++; play.coin(); } else { this.power = 8; play.foil(); this.tell('Foil! Touch a neighbor and they snap shut and go home.'); } count();
            if (!this.left) { play.all(); this.tell('Every coin on the street. It has all been put out again.'); this.lay(); }
        }
        draw(dt, t) {
            const {ctx, map: {w, h}, me} = this; this.walk(dt); this.power -= dt; ctx.drawImage(this.ground, 0, 0); const tick = G.calm ? 0 : t;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = this.coins[y * w + x]; if (c === 1) stand(ctx, once(`coin${(x * 7 + y) % 2}`, () => cut(Cast.COINS[(x * 7 + y) % 2], Cast.METAL)), x * T + 5, y * T + 7); else if (c === 2) { const f = Cast.TOKEN, k = floor(tick * 5 + x) % f.length; stand(ctx, once(`token${k}`, () => cut(f[k], Cast.METAL)), x * T + 5, y * T + 10); } }
            this.map.houses.forEach(([x, y], i) => { const near = abs(me.x - this.mats[i][0]) + abs(me.y - this.mats[i][1]) < 1.2 || this.folk[i]?.home > 0 && this.folk[i].home < .5; this.open[i] = clamp(this.open[i] + (near || this.open[i] > 0 && this.goal === i ? 4 : -2.5) * dt, 0, 1); ctx.drawImage(house(HOUSES[i][2], round(this.open[i] * 4)), x * T, y * T - 3); });
            for (const f of this.folk) { if (!G.calm) this.stroll(f, dt); if (f.home > 0) continue; if (hypot(f.x - me.x, f.y - me.y) < .9) { if (this.power > 0) { play.snap(); coins += 5; count(); for (let k = 0; k < 6; k++) this.bits.push({x: f.x * T + 5, y: f.y * T, a: k * 1.047, age: 0}); f.home = 3; this.tell(`${f.who.name} snapped shut and went home. Five coins for you.`); continue; } this.greet(f); } }
            const all = [...this.folk.filter(f => !(f.home > 0)), me].sort((a, b) => a.y - b.y);
            for (const f of all) { const x = f.x * T + 5, y = f.y * T + 10; if (f === me) { const s = clasp(), moving = me.x !== me.tx || me.y !== me.ty; stand(ctx, moving ? face(s, me.dx, me.dy, me.step) : s.front[floor(tick * 2) % 8 === 7 ? 2 : 0].plain, x, y); } else if (this.power > 0 && (this.power > 2 || floor(this.power * 3) % 2)) { const c = foil(f.who); stand(ctx, c[floor(f.step) % c.length], x, y); } else stand(ctx, face(look(f.who), f.dx, f.dy, f.step), x, y); }
            for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.age += dt * 1.6; if (b.age > 1) { this.bits.splice(i, 1); continue; } stand(ctx, once('coin0', () => cut(Cast.COINS[0], Cast.METAL)), b.x + Math.cos(b.a) * b.age * 22, b.y + sin(b.a) * b.age * 16 + b.age * b.age * 10); }
            if (this.talk) { this.talk.left -= dt; const {f} = this.talk; if (this.talk.left <= 0) { this.talk = null; this.bubble.hidden = true; } else { const half = this.bubble.offsetWidth / 2, W = this.box.clientWidth, k = W / (w * T), high = this.bubble.offsetHeight; this.bubble.style.left = `${clamp((f.x * T + 5) * k, half, W - half)}px`; this.bubble.style.top = `${max(high, (f.y * T - 8) * k)}px`; } }
        }
    }

    /* ---------- A bit of road ---------- */
    class Road {
        constructor(kind, people) {
            this.kind = kind; this.el = el('canvas', {role: 'img', 'aria-label': 'Neighbors out for a walk'}); this.ctx = this.el.getContext('2d'); this.bubble = el('div', {class: 'am-say', hidden: true}); this.box = el('div', {class: 'am-street'}, this.el, this.bubble);
            this.folk = people.map((who, i) => ({who, u: (i + .5) / people.length, v: (i % 2 ? -1 : 1) * (7 + i * 2), hop: 0, rest: 0, step: 0})); this.item = watch(this.el, dt => this.draw(dt), 30);
            this.el.addEventListener('pointerdown', e => { const b = this.el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * this.w; let one = null, gap = 26; for (const f of this.folk) if (abs(f.x - x) < gap) { gap = abs(f.x - x); one = f; } if (!one) return; one.hop = 1; one.rest = 2.4; play.hello(); this.bubble.textContent = random() < .5 && treat() || line(one.who); this.bubble.hidden = false; this.talk = {f: one, left: 2.4}; this.item.wake(3); });
        }
        draw(dt) {
            const b = this.el.getBoundingClientRect(), k = innerWidth > 700 ? 3 : 2, w = max(60, round(b.width / k)), h = round(b.height / k);
            if (w !== this.w || h !== this.h) { this.w = this.el.width = w; this.h = this.el.height = h; const n = Math.ceil(w / T); this.ground = drawn(w, h, put => { Street.floor(put, w, h, this.kind); Street.walls(put, (x, y) => y === 0 && x >= 0 && x < n && x % 9 !== 8, n, 1, this.kind); }); this.folk.forEach(f => { f.x = f.u * w; }); }
            const {ctx} = this; ctx.drawImage(this.ground, 0, 0); for (let x = 9; x < w; x += 18) ctx.drawImage(once('coin0', () => cut(Cast.COINS[0], Cast.METAL)), x, h - 5);
            for (const f of this.folk) { f.hop = max(0, f.hop - dt * 2.2); f.rest -= dt; const still = G.calm || f.rest > 0; if (!still) { f.x += f.v * dt; f.step += abs(f.v) * dt * .22; if (f.x < 10 || f.x > w - 10) { f.v = -f.v; f.x = clamp(f.x, 10, w - 10); } } stand(ctx, face(look(f.who), f.rest > 0 ? 0 : f.v, 0, f.step), f.x, h - 6 - sin(f.hop * Math.PI) * 7); }
            if (this.talk) { this.talk.left -= dt; if (this.talk.left <= 0) { this.talk = null; this.bubble.hidden = true; } else { const half = this.bubble.offsetWidth / 2; this.bubble.style.left = `${clamp(this.talk.f.x / w * b.width, half, b.width - half)}px`; this.bubble.style.top = `${(h - 24) * k}px`; } }
        }
    }

    /* ---------- One neighbor, one habit ---------- */
    const HABITS = {
        chase: (f, m, dt) => { f.x += clamp(m.x - Math.sign(m.x - f.x) * 14 - f.x, -34 * dt, 34 * dt); },
        ahead: (f, m, dt) => { f.x += clamp(m.x + m.way * 34 - f.x, -52 * dt, 52 * dt); },
        behind: (f, m, dt, w) => { f.x += clamp((m.x < w / 2 ? m.x + 40 : m.x - 40) - f.x, -44 * dt, 44 * dt); },
        shy: (f, m, dt, w) => { const near = abs(m.x - f.x) < 38, to = near ? (f.x > m.x ? w - 10 : 10) : m.x; f.x += clamp(to - f.x, near ? -70 * dt : -18 * dt, near ? 70 * dt : 18 * dt); if (near && (f.x > w - 12 || f.x < 12) && abs(m.x - f.x) < 20) f.x = f.x > w / 2 ? 10 : w - 10; },
        mirror: (f, m, dt, w) => { f.x = w - m.x; },
        bolt: (f, m, dt, w) => { f.wait = (f.wait || 0) + dt; if (!f.to && f.wait > 1.3) { f.to = f.x < m.x ? min(w - 10, m.x + 30) : max(10, m.x - 30); f.wait = 0; } if (f.to) { f.x += clamp(f.to - f.x, -170 * dt, 170 * dt); if (abs(f.to - f.x) < 1) { f.to = 0; f.wait = 0; } } },
        still: (f, m, dt) => { if (m.way * (f.x - m.x) > 0) { f.seen = true; return; } f.seen = false; f.x += clamp(m.x - Math.sign(m.x - f.x) * 16 - f.x, -42 * dt, 42 * dt); },
        circle: (f, m, dt, w, t) => { f.x = w / 2 + sin(t * 1.6) * 26; f.lift = 4 + Math.cos(t * 1.6) * 4; }
    };
    class Lane {
        constructor(who, habit, text, kind) {
            Object.assign(this, {who, habit, kind, me: {x: 30, to: 30, way: 1, step: 0}, foe: {x: 100, last: 100, way: -1, step: 0, lift: 0}, held: 0});
            this.el = el('canvas', {tabindex: '0', role: 'img', 'aria-label': `Clasp and ${who.name}. Left and right arrow keys walk Clasp.`}); this.ctx = this.el.getContext('2d'); this.box = el('div', {class: 'am-person'}, this.el, el('h3', {}, who.name), el('p', {}, text)); this.item = watch(this.el, (dt, t) => this.draw(dt, t));
            const to = e => { const b = this.el.getBoundingClientRect(); this.me.to = clamp((e.clientX - b.left) / b.width * this.w, 10, this.w - 10); this.held = 3; this.item.wake(3); }; this.el.addEventListener('pointermove', to); this.el.addEventListener('pointerdown', e => { to(e); play.hello(); });
            this.el.addEventListener('keydown', e => { const by = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (!by) return; e.preventDefault(); this.me.to = clamp(this.me.x + by * 22, 10, this.w - 10); this.held = 3; this.item.wake(3); });
        }
        draw(dt, t) {
            const b = this.el.getBoundingClientRect(), w = max(80, round(b.width / 3)), h = round(b.height / 3), {ctx, me, foe} = this;
            if (w !== this.w) { this.w = this.el.width = w; this.h = this.el.height = h; this.ground = drawn(w, h, put => { Street.floor(put, w, h, this.kind); Street.walls(put, (x, y) => y === 0 && x >= 0 && x * T < w, Math.ceil(w / T), 1, this.kind); }); foe.x = min(foe.x, w - 12); }
            if ((this.held -= dt) < 0 && !G.calm && abs(me.to - me.x) < 1) me.to = me.x > w / 2 ? 14 : w - 14; // nobody steers, so Clasp walks up and down
            const by = clamp(me.to - me.x, -46 * dt, 46 * dt); me.x += by; if (abs(by) > .05) me.way = Math.sign(by); me.step += abs(by) * .2; if (!G.calm || this.held > 0) HABITS[this.habit](foe, me, dt, w, t); foe.x = clamp(foe.x, 9, w - 9);
            const move = foe.x - foe.last; foe.last = foe.x; foe.step += abs(move) * .2; if (abs(move) > .05) foe.way = Math.sign(move); ctx.drawImage(this.ground, 0, 0); if (this.habit === 'circle') stand(ctx, once('token0', () => cut(Cast.TOKEN[0], Cast.METAL)), w / 2, h - 5);
            const s = look(this.who), art = this.habit === 'still' && foe.seen && s.shut ? s.shut[0].plain : face(s, abs(move) > .05 ? foe.way : 0, 0, foe.step); stand(ctx, art, foe.x, h - 3 - foe.lift); stand(ctx, abs(by) > .05 ? face(clasp(), me.way, 0, me.step) : clasp().front[0].plain, me.x, h - 2);
        }
    }

    /* ---------- The cabinet ---------- */
    class Cell {
        constructor(n, name) {
            Object.assign(this, {name: name || 'Somebody', boss: window.MazeArt.BOSSES[n], n, state: 0, worn: 0, swing: 0, bits: [], pop: 0}); this.el = el('canvas', {width: 96, height: 60, 'aria-hidden': 'true'}); this.ctx = this.el.getContext('2d'); this.button = el('button', {type: 'button', onclick: () => this.press()}, 'Open the door'); this.note = el('p', {'aria-live': 'polite'}, 'Something moves in there.'); this.box = el('div', {class: 'am-cell'}, this.el, this.note, this.button); this.el.addEventListener('click', () => this.press()); this.item = watch(this.el, (dt, t) => this.draw(dt, t), 30);
        }
        press() {
            this.item.wake(2); this.state = this.state === 3 ? 1 : this.state + 1;
            if (this.state === 1) { if (this.swing > .5) this.worn = 1 - this.worn; play.door(); this.pop = 0; this.note.textContent = this.worn ? 'Back again, in other colors.' : `${this.name} ${name0(this.n)}`; this.button.textContent = 'Wrap in foil'; }
            if (this.state === 2) { play.foil(); this.note.textContent = 'All wrapped up.'; this.button.textContent = 'Snap it shut'; }
            if (this.state === 3) { play.snap(); this.pop = .01; for (let k = 0; k < 10; k++) this.bits.push({a: k * .628, age: 0}); coins += 10; count(); this.note.textContent = 'Snap. Ten coins for you.'; this.button.textContent = 'Call them back'; }
        }
        draw(dt, t) {
            const {ctx, boss, n} = this, rows = once(`rows${n}`, () => boss.whole ? boss.rows : boss.rows.map(r => r + [...r].reverse().join(''))), inks = this.worn ? boss.second : boss.colours; this.swing = min(1, this.swing + (this.state ? dt * 3.4 : 0)); if (this.pop) this.pop = min(1, this.pop + dt * 3);
            ctx.imageSmoothingEnabled = false; ctx.drawImage(once(`cell${n}`, () => drawn(96, 60, put => { Street.floor(put, 96, 60, ['street', 'ice', 'cellar'][n % 3]); put(0, 52, 96, 8, '#3b2417'); put(0, 52, 96, 1, '#8a5f3e'); })), 0, 0);
            const art = once(`boss${n}${this.worn}`, () => cut(rows, inks)), shiny = once(`bossfoil${n}`, () => { const w = Cast.wrap(rows, inks); return cut(w.rows, w.colours); }), c = this.state === 2 ? shiny : art, bob = G.calm ? 0 : sin(t * 2.4 + n) * 1.5, side = G.calm ? 0 : sin(t * .9 + n * 2) * 14;
            if (this.pop < 1) { const k = this.pop ? 1 - this.pop : 1, w = round(c.width * 2 * k), h = round(c.height * 2 * (this.pop ? k : 1)); ctx.drawImage(this.pop ? shiny : c, round(48 + (this.state === 2 ? (G.calm ? 0 : sin(t * 22) * 1) : side) - w / 2), round(52 - h + (this.state === 2 ? 0 : min(0, bob - 1.5))), w, h); }
            for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.age += dt * 1.3; if (b.age > 1) { this.bits.splice(i, 1); continue; } const coin = once('coin0', () => cut(Cast.COINS[0], Cast.METAL)); ctx.drawImage(coin, round(48 + Math.cos(b.a) * b.age * 44) - 4, round(30 + sin(b.a) * b.age * 24 + b.age * b.age * 14), 8, 6); }
            const leaf = round(48 * (1 - this.swing)); if (leaf > 0) for (const s of [0, 1]) { const x = s ? 96 - leaf : 0; ctx.fillStyle = '#76502f'; const pane = leaf - 16; if (pane > 2) { ctx.fillRect(x, 0, leaf, 9); ctx.fillRect(x, 41, leaf, 19); ctx.fillRect(x, 9, 8, 32); ctx.fillRect(x + leaf - 8, 9, 8, 32); ctx.fillStyle = '#54361f'; ctx.fillRect(x + 7, 8, pane + 2, 1); ctx.fillRect(x + 7, 41, pane + 2, 1); ctx.fillRect(x + 7, 9, 1, 32); ctx.fillRect(x + leaf - 8, 9, 1, 32); ctx.fillRect(x + (leaf >> 1), 9, 1, 32); ctx.fillRect(x + 8, 25, pane, 1); } else { ctx.fillRect(x, 0, leaf, 60); ctx.fillStyle = '#54361f'; } ctx.fillRect(x, 50, leaf, 1); ctx.fillRect(s ? x : x + leaf - 1, 0, 1, 60); ctx.fillStyle = '#f5bd3f'; if (leaf > 8) ctx.fillRect(s ? x + 4 : x + leaf - 7, 29, 3, 4); }
        }
    }
    const name0 = n => ['keeps what it is given.', 'came down all at once.', 'lands wherever there is a lamp.', 'is on a break.', 'is up early.', '', 'is never late.'][n] || 'says good evening.';

    /* ---------- The page ---------- */
    let made = [], off = [];
    const listen = (target, type, f, o) => { target.addEventListener(type, f, o); off.push(() => target.removeEventListener(type, f, o)); }, put = (where, how, node) => { where[how](node); made.push(node); return node; };
    function start() {
        coins = 0; found = new Set((keep('mazeThemeFinds') || '').split(' ').filter(f => FINDS.includes(f))); const byId = id => document.getElementById(id);
        const tile = drawn(120, 120, p => Street.floor(p, 120, 120, 'street')); document.body.style.backgroundImage = `url(${once('ground', () => { const c = canvas(360, 360), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(tile, 0, 0, 360, 360); return c; }).toDataURL()})`; off.push(() => { document.body.style.backgroundImage = ''; document.body.style.removeProperty('--am-coin'); });
        document.body.style.setProperty('--am-coin', `url(${once('bar', () => { const c = canvas(14, 14), x = c.getContext('2d'), a = cut(Cast.COINS[0], Cast.METAL); x.fillStyle = '#f5bd3f'; x.fillRect(0, 0, 14, 14); x.drawImage(a, 5, 6); return c; }).toDataURL()})`);

        const box = document.querySelector('.nineties-title-container'), name = box.querySelector('.nineties-name'), under = box.querySelector('.nineties-subtitle'), logo = canvas(Street.WORD.W + 4, Street.WORD.H + 6); { const b = Street.createBoard(logo.width, logo.height); Street.wordmark(b.put.bind(b), 2, 2); logo.getContext('2d').putImageData(new ImageData(b.data, b.w, b.h), 0, 0); }
        logo.className = 'am-logo'; logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', 'aMAZEment'); const homes = [name, under].map(node => [node, node.nextSibling]); off.push(() => homes.reverse().forEach(([node, next]) => box.insertBefore(node, next && next.parentNode === box ? next : null)));
        const note = el('p', {role: 'status'}, 'Walk with the arrow keys, or tap where you want to go. Every house is a part of this page.'), say = text => { note.textContent = text; }; purse = el('b', {}, '0'); bag = FINDS.map(f => small(Cast.TREATS[f], Cast.FOUND));
        const town = new Town(null, say), hero = put(box, 'append', el('div', {class: 'am-hero'}));
        hero.append(el('div', {class: 'am-words'}, logo, name, under, el('div', {class: 'am-actions'}, el('a', {class: 'g-button am-main', href: PLAY}, 'Play aMAZEment'), G.soundSwitch('g-button am-plain'))), town.box, el('div', {class: 'am-purse'}, note, el('span', {}, 'Coins ', purse), el('span', {class: 'am-finds', role: 'img', 'aria-label': 'Things the neighbors gave you'}, ...bag))); count();
        off.push(() => clearTimeout(town.leave)); listen(window, 'resize', () => town.plan());

        const walkers = [[Others[10], CINDER, Others[13]], [Others[9], VIOLET, Others[5]], [Others[7], Others[8], MINTY], [Others[15], CUSTARD, Others[11]], [Others[6], Others[12], CINDER], [Others[14], Others[4], VIOLET]], kinds = ['street', 'clock', 'factory', 'cellar', 'ice', 'moon'];
        HOUSES.forEach(([id], i) => put(byId(id), 'before', new Road(kinds[i], innerWidth < 700 ? walkers[i].slice(0, 2) : walkers[i]).box));
        const lanes = [[CINDER, 'chase', 'Comes straight at you.'], [VIOLET, 'ahead', 'Goes where you are about to be.'], [MINTY, 'behind', 'Closes in from the other side.'], [CUSTARD, 'shy', 'Loses its nerve up close.'], [Others[4], 'mirror', 'Does what you do, on the other side.'], [Others[8], 'bolt', 'Crouches, then bolts in a straight line.'], [Others[6], 'still', 'Stands still while you look at it.'], [Others[10], 'circle', 'Circles whatever shines.']].map((l, i) => new Lane(...l, i < 4 ? 'street' : 'ice'));
        const street = i => new Road(kinds[i], innerWidth < 700 ? walkers[(i + 3) % 6].slice(0, 2) : walkers[(i + 3) % 6]).box;
        put(byId('nineties-about'), 'after', el('div', {}, street(4), el('section', {class: 'am-panel g-panel', id: 'am-neighbors', 'aria-labelledby': 'am-neighbors-title'}, el('h2', {class: 'g-head', id: 'am-neighbors-title'}, 'Meet the neighbors'), el('p', {}, 'Each of them has one habit. Walk Clasp up and down with the mouse, a finger, or the arrow keys, and see what they do.'), el('div', {class: 'am-people'}, ...lanes.map(l => l.box)))));
        const cells = [[0, 'The Landlord'], [1, 'Avalanche'], [2, 'The Mothership'], [3], [4], [6]].map(c => new Cell(...c));
        put(byId('nineties-projects'), 'after', el('div', {}, street(3), el('section', {class: 'am-panel g-panel', id: 'am-cabinet', 'aria-labelledby': 'am-cabinet-title'}, el('h2', {class: 'g-head', id: 'am-cabinet-title'}, 'The cabinet'), el('p', {}, 'The mini bosses wait in here between games. Open a door, wrap whoever is inside in foil, and snap.'), el('div', {class: 'am-cabinet'}, ...cells.map(c => c.box)))));
        put(document.querySelector('.badges-section'), 'prepend', el('div', {class: 'am-end'}, el('a', {class: 'g-button am-main', href: PLAY}, 'Play aMAZEment'), el('a', {class: 'g-button am-plain', href: 'index.html#lets-talk'}, 'Talk to me on the main site')));

        /* The six doors at the bottom */
        const door = kind => { const c = canvas(16, 22); c.getContext('2d').drawImage(house(kind, 0), -17, -21); c.setAttribute('aria-hidden', 'true'); return c; };
        const links = HOUSES.map(([id, label, kind]) => el('a', {href: `#${id}`, onclick: e => { e.preventDefault(); history.replaceState(null, '', `#${id}`); play.door(); go(id); }}, door(kind), el('span', {}, label))), walker = canvas(18, 18), pen = walker.getContext('2d'); walker.className = 'am-walker'; walker.setAttribute('aria-hidden', 'true');
        const row = put(document.body, 'append', el('nav', {class: 'am-row', 'aria-label': 'Sections'}, el('div', {}, ...links, walker))); let here = -2, x = null, step = 0;
        watch(row, dt => {
            const marks = HOUSES.map(([id]) => byId(id).getBoundingClientRect().top), at = innerHeight * .4; let i = -1; while (i < 5 && marks[i + 1] <= at) i++; if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) i = 5;
            if (i !== here) { here = i; links.forEach((n, k) => k === i ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')); }
            const a = links[max(0, i)], to = i < 0 ? 12 : a.offsetLeft + a.offsetWidth / 2 - walker.offsetWidth / 2 - 24, was = x ?? to; x = G.calm ? to : was + clamp(to - was, -260 * dt, 260 * dt); const by = x - was; step += abs(by) * .09; walker.style.transform = `translateX(${round(x)}px)`; pen.clearRect(0, 0, 18, 18); stand(pen, abs(by) > .2 ? face(clasp(), by, 0, step) : clasp().front[0].plain, 9, 18);
        }, 30); listen(window, 'scroll', () => G.wake?.(row), {passive: true});
    }
    function stop() { off.reverse().forEach(f => f()); off = []; made.forEach(node => node.remove()); made = []; }
    G.add('amazement', {start, stop});
})();
