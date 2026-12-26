/*
 * The Kaleidovoid theme of Retro Mode. The page is the tube of a kaleidoscope:
 *   Scope    a sky of the game with the creatures that fell into it: the chamber. Lens folds it between mirrors, for the whole page and for the eyepiece
 *   Field    a strip where the ship flies and shoots; what it hits falls into the chamber and turns up all over the sky
 *   Case     a boss that can be poked: it answers with an attack of its own, in its own colors or its second ones
 *   Route    the way through the page, with the ship on it
 * Sprites, skies, bosses and sounds are the game's own files (js/shooter-*.js). Started by js/game-themes.js.
 */
(() => {
    'use strict';
    const G = window.GameThemes, {canvas, cut, el, watch, sound, go} = G, {WORLDS} = window.ShooterWorlds, {BOSSES} = window.ShooterBosses, {SPRITES} = window.ShooterArt;
    const {floor, round, abs, sin, cos, min, max, PI, hypot, atan2, random} = Math, TAU = PI * 2, clamp = (v, a, b) => min(b, max(a, v)), HOME = 220;
    const SKY_W = 180, SKY_H = 270, ROLES = ['grunt', 'wing', 'heavy', 'captor', 'courier', 'splitter', 'dancer', 'drifter'];
    const CALLS = ['star', 'crab', 'book', 'moth', 'bell', 'ring'];

    /* ---------- Sprites ---------- */
    const cuts = new Map();
    function sprite(name) {
        let s = cuts.get(name);
        if (!s) { const {frames, palette, fps} = SPRITES[name]; s = {name, fps, frames: frames.map(rows => cut(rows, palette))}; cuts.set(name, s); }
        return s;
    }
    const stamp = (ctx, s, x, y, t = 0, big = 1) => { const f = s.frames[floor(t * s.fps) % s.frames.length]; ctx.drawImage(f, round(x - f.width * big / 2), round(y - f.height * big / 2), f.width * big, f.height * big); };
    const icon = (name, side = 18) => { const c = canvas(side, side), f = sprite(name).frames[0]; c.getContext('2d').drawImage(f, floor((side - f.width) / 2), floor((side - f.height) / 2)); c.setAttribute('aria-hidden', 'true'); return c; };

    /* ---------- The chamber and its mirrors ---------- */
    const SPAN = 12, FOLD_X = new Uint8Array(SKY_W * 2 * SPAN), FOLD_Y = new Uint16Array(SKY_H * 2 * SPAN);
    for (let i = 0; i < FOLD_X.length; i++) { const m = i % (SKY_W * 2); FOLD_X[i] = m < SKY_W ? m : SKY_W * 2 - 1 - m; }
    for (let i = 0; i < FOLD_Y.length; i++) { const m = i % (SKY_H * 2); FOLD_Y[i] = m < SKY_H ? m : SKY_H * 2 - 1 - m; }
    const MID_X = SKY_W * SPAN, MID_Y = SKY_H * SPAN;

    class Scope {
        constructor() {
            this.canvas = canvas(SKY_W, SKY_H); this.ctx = this.canvas.getContext('2d', {willReadFrequently: true});
            this.world = 0; this.turn = this.want = .2; this.spin = 0; this.mirrors = 6; this.bits = []; this.time = 6; this.reach = 1e9; this.old = null; this.x = 0; this.y = 0; this.aimX = 0; this.aimY = 0; this.stamp = 0;
            WORLDS[0].prepare(canvas);
        }
        open(world) {
            if (world === this.world) return; this.old = this.pixels ? this.pixels.slice() : null; this.world = world; WORLDS[world].prepare(canvas); this.reach = G.calm ? 1e9 : 0; if (G.calm) this.old = null;
        }
        drop(name, big = 2) {
            const a = random() * TAU, r = 14 + random() * 34;
            this.bits.push({s: sprite(name), a, r, v: (random() < .5 ? -1 : 1) * (.12 + random() * .2), big, born: this.time}); if (this.bits.length > 14) this.bits.shift();
        }
        step(dt) {
            if (!G.calm) this.time += dt; this.want += this.spin * dt + (G.calm ? 0 : .045 * dt);
            /* The tube is heavy: it follows the hand, but never so fast that the splinters would flicker. */
            const most = 2.2 / this.mirrors * dt; this.want = clamp(this.want, this.turn - 1.2, this.turn + 1.2); this.turn += G.calm ? this.want - this.turn : clamp(this.want - this.turn, -most, most); this.spin *= Math.exp(-2.2 * dt); this.reach += dt * 420;
            this.x += (this.aimX - this.x) * min(1, dt * 2.5); this.y += (this.aimY - this.y) * min(1, dt * 2.5);
            const {ctx, time} = this; ctx.imageSmoothingEnabled = false;
            WORLDS[this.world].draw(ctx, time, .5, {W: SKY_W, H: SKY_H, scroll: time * 9, beat: time * 2 % 8, calm: G.calm, final: false, ship: 90});
            for (const b of this.bits) { const fresh = min(1, (time - b.born) * 2 + (G.calm ? 1 : .3)), a = b.a + b.v * time; stamp(ctx, b.s, 90 + cos(a) * b.r * fresh, 135 + sin(a) * b.r * 1.3 * fresh, G.calm ? 0 : time, b.big); }
            this.pixels = new Uint32Array(ctx.getImageData(0, 0, SKY_W, SKY_H).data.buffer);
        }
    }
    /* For every pixel of a picture: where it looks in the first splinter. That is worked out once; turning is two multiplications. */
    class Lens {
        constructor(target) { this.target = target; this.ctx = target.getContext('2d'); }
        shape(w, h, mirrors, middle = .5) {
            if (this.w === w && this.h === h && this.n === mirrors) return; Object.assign(this, {w, h, n: mirrors}); this.target.width = w; this.target.height = h;
            this.image = this.ctx.createImageData(w, h); this.out = new Uint32Array(this.image.data.buffer); const c = this.c = new Float32Array(w * h), s = this.s = new Float32Array(w * h), far = this.far = new Uint16Array(w * h), slice = PI / mirrors;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                const dx = x - w / 2 + .5, dy = y - h * middle + .5, r = hypot(dx, dy); let a = ((atan2(dy, dx) - PI / 2) % (slice * 2) + slice * 2) % (slice * 2); if (a > slice) a = slice * 2 - a;
                c[i] = r * cos(a); s[i] = r * sin(a); far[i] = r;
            }
        }
        paint(scope, zoom = 1) {
            const {c, s, far, out} = this, src = scope.pixels, old = scope.reach < max(this.w, this.h) && scope.old, C = cos(scope.turn) * zoom, S = sin(scope.turn) * zoom, X = MID_X + 90 + scope.x, Y = MID_Y + 135 + scope.y, reach = scope.reach; if (!src) return;
            for (let i = 0; i < out.length; i++) { const at = FOLD_Y[(Y + c[i] * S + s[i] * C) | 0] * SKY_W + FOLD_X[(X + c[i] * C - s[i] * S) | 0]; out[i] = old && far[i] > reach ? old[at] : src[at]; }
            this.ctx.putImageData(this.image, 0, 0);
        }
    }

    /* ---------- Flying and shooting ---------- */
    let scope, caught, tell, pinned, fields;
    const shotSound = v => { if (!sound.tooSoon('shot', .11)) sound.recipe(`pew${v % 5}`, () => window.ShooterPews.pew('plain', {home: HOME, v: v % 5}), {volume: .35}); };
    const popSound = (world, v) => sound.recipe(`pop${world}-${v % 5}`, () => window.ShooterPews.wing(CALLS[world], {home: HOME, v: v % 5, act: true}), {volume: .8, gap: .06});

    class Field {
        constructor(worlds, {label, rows = 1, count = 7, ring = false}) {
            Object.assign(this, {worlds, rows, count, ring, shots: [], bits: [], foes: [], x: 0, y: 0, toX: null, toY: null, holding: false, reload: 0, waiting: 0, shot: 0, keys: new Set(), chase: null, clock: 0});
            this.el = el('canvas', {class: 'kv-field', tabindex: '0', role: 'img', 'aria-label': `${label} Arrow keys fly the ship, Space shoots.`}); this.ctx = this.el.getContext('2d'); this.fill();
            this.item = watch(this.el, dt => this.draw(dt)); const c = this.el;
            const at = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * this.w, (e.clientY - b.top) / b.height * this.h]; };
            c.addEventListener('pointermove', e => { const [x, y] = at(e); if (e.pointerType === 'mouse' || this.holding) { this.toX = x; if (!this.chase) this.toY = e.pointerType === 'mouse' ? clamp(y + 6, this.h * .6, this.h - 12) : null; this.chase = null; this.item.wake(); } });
            c.addEventListener('pointerdown', e => {
                if (e.button) return; const [x, y] = at(e); this.holding = true; this.item.wake(2); let best = null, near = 20;
                for (const f of this.foes) { const d = hypot(f.x - x, f.y - y); if (d < near) { near = d; best = f; } }
                this.chase = best; this.toX = x; this.fire(true);
            });
            const up = () => { this.holding = false; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('pointerleave', up);
            c.addEventListener('keydown', e => { const k = e.key; if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(k)) return; e.preventDefault(); this.keys.add(k); this.chase = null; this.toX = this.toY = null; this.item.wake(2); });
            c.addEventListener('keyup', e => this.keys.delete(e.key)); c.addEventListener('blur', () => this.keys.clear());
        }
        fill() { this.foes = Array.from({length: this.count}, (_, i) => { const world = this.worlds[i % this.worlds.length], role = ROLES[(i * 3 + this.wave) % ROLES.length] || ROLES[i % ROLES.length]; return {world, name: WORLDS[world].looks[role], i, x: 0, y: 0, in: -i * .09, wobble: 0}; }); }
        get wave() { return this.waves || 0; }
        fire(now) { if (this.reload > (now ? .05 : 0) || this.shots.length > 14) return; this.reload = .2; this.shots.push({x: this.x - 4, y: this.y - 8}, {x: this.x + 4, y: this.y - 8}); shotSound(this.shot++); }
        size() {
            const b = this.el.getBoundingClientRect(), k = b.width > 700 ? 3 : 2, w = max(80, round(b.width / k)), h = max(60, round(b.height / k));
            if (w !== this.w || h !== this.h) { this.w = this.el.width = w; this.h = this.el.height = h; this.x ||= w / 2; this.x = min(this.x, w - 12); this.y = h - 14; }
        }
        place(f, t) { // the formation: two rings that turn against each other, or one long wave
            const {w, h} = this;
            if (this.ring) { const inner = f.i % 3 === 0, list = this.count, n = inner ? Math.ceil(list / 3) : list - Math.ceil(list / 3), k = inner ? f.i / 3 : f.i - floor(f.i / 3) - 1, a = k / n * TAU + t * (inner ? -.28 : .2); f.x = w / 2 + cos(a) * min(w / 2 - 14, inner ? h * .42 : h * 1.05); f.y = h * .4 + sin(a) * h * (inner ? .13 : .3); }
            else { const u = (f.i + .5) / this.count; f.x = w / 2 + (u - .5) * min(w - 20, this.count * 44) + sin(t * .5) * 8; f.y = h * .32 + sin(t * 1.1 + f.i * .9) * h * .12; }
            if (f.in < 1) f.y -= (1 - max(0, f.in)) ** 2 * (h * .8);
        }
        pop(f) {
            this.foes.splice(this.foes.indexOf(f), 1); popSound(f.world, f.i); scope.drop(f.name); caught.n++; tell(); G.scopeItem?.wake(2);
            /* It bursts the way everything does in here: in six splinters at once. */
            for (let k = 0; k < 6; k++) this.bits.push({s: sprite(f.name), x: f.x, y: f.y, a: k * TAU / 6 + .26, age: 0});
            if (!this.foes.length) { this.waiting = 2.6; this.waves = this.wave + 1; sound.recipe('clear', () => [0, 7, 12, 19].map((s, i) => ({w: 'tri', f: HOME * 2 ** (s / 12) * 2, t: i * .09, d: .22, k: 4})), {volume: .8, delay: .12}); }
        }
        draw(dt) {
            this.size(); const {ctx, w, h, keys} = this, t = G.calm ? 1 : (this.clock += dt); ctx.clearRect(0, 0, w, h); ctx.imageSmoothingEnabled = false;
            if (this.chase) { if (!this.foes.includes(this.chase)) this.chase = null; else { this.toX = this.chase.x; if (abs(this.x - this.toX) < 5) this.fire(); } }
            const speed = 210 * dt; if (keys.size) { this.x += ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * speed; this.y += ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * speed * .7; if (keys.has(' ')) this.fire(); this.item.wake(.6); }
            const before = this.x; if (this.toX !== null) this.x += clamp((this.toX - this.x) * min(1, dt * 14), -speed * 2.4, speed * 2.4); if (this.toY !== null) this.y += (this.toY - this.y) * min(1, dt * 9);
            this.x = clamp(this.x, 10, w - 10); this.y = clamp(this.y, h * .58, h - 12); this.reload -= dt; if (this.holding && !this.chase) this.fire();
            if (this.waiting > 0 && (this.waiting -= dt) <= 0) this.fill();
            for (const f of this.foes) { f.in = G.calm ? 1 : min(1, f.in + dt * 1.6); this.place(f, t); if (f.in > 0) stamp(ctx, sprite(f.name), f.x, f.y, G.calm ? 0 : t + f.i * .3); }
            ctx.fillStyle = '#ffffff';
            for (let i = this.shots.length - 1; i >= 0; i--) {
                const s = this.shots[i]; s.y -= 330 * dt; const hit = this.foes.find(f => f.in > .5 && abs(f.x - s.x) < 9 && abs(f.y - s.y) < 11);
                if (hit || s.y < -8) { this.shots.splice(i, 1); if (hit) this.pop(hit); continue; }
                ctx.fillStyle = '#5ff2ff'; ctx.fillRect(round(s.x) - 1, round(s.y) - 1, 3, 8); ctx.fillStyle = '#ffffff'; ctx.fillRect(round(s.x), round(s.y) - 2, 1, 7);
            }
            for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i]; b.age += dt * 1.5; if (b.age >= 1) { this.bits.splice(i, 1); continue; } const r = 6 + b.age * 40; ctx.globalAlpha = 1 - b.age * b.age; stamp(ctx, b.s, b.x + cos(b.a) * r, b.y + sin(b.a) * r, 0); ctx.globalAlpha = 1; }
            const lean = this.x - before, f = sprite('ship').frames[lean < -1.1 ? 1 : lean > 1.1 ? 2 : 0]; ctx.drawImage(f, round(this.x - f.width / 2), round(this.y - 8));
            if (!G.calm) { ctx.fillStyle = floor(t * 12) % 2 ? '#ff9a3d' : '#ffe066'; ctx.fillRect(round(this.x) - 4, round(this.y) + 8, 2, 2 + floor(t * 9) % 3); ctx.fillRect(round(this.x) + 2, round(this.y) + 8, 2, 2 + floor(t * 9) % 3); }
            if (this.waiting > 0) window.ShooterLetters.write(ctx, 'STAGE CLEAR', w / 2, h * .34, '#ffe066', {size: 2});
        }
    }

    /* ---------- A boss behind glass ---------- */
    const seen = new Map(); // a sky of the game, painted once as a backdrop
    function backdrop(world) { let c = seen.get(world); if (!c) { WORLDS[world].prepare(canvas); c = canvas(SKY_W, 150); WORLDS[world].draw(c.getContext('2d'), 8, .4, {W: SKY_W, H: SKY_H, scroll: 40, beat: 0, calm: true, final: false, ship: 90}); seen.set(world, c); } return c; }
    const VOID = () => 0;
    class Case {
        constructor(n, name, line) {
            Object.assign(this, {n, boss: BOSSES[`b${n}`], worn: false, look: 90, hurt: 0, push: 0, act: null, at: 0, shots: [], turn: 0});
            this.el = el('canvas', {width: SKY_W, height: 150, tabindex: '0', role: 'button', 'aria-label': name ? `Poke ${name}` : 'Poke this boss'}); this.ctx = this.el.getContext('2d');
            const second = el('button', {type: 'button', class: 'g-button kv-side', 'aria-pressed': 'false', onclick: () => { this.worn = !this.worn; second.setAttribute('aria-pressed', String(this.worn)); this.item.wake(); sound.recipe('turn', () => [{w: 'grain', f: [1800, 5200], grain: [90, 30], tick: .006, d: .22, g: .8}], {volume: .7}); }}, 'Second colors');
            this.box = el('div', {class: 'kv-case'}, this.el, el('div', {}, el('h3', {}, name || 'Not telling'), el('p', {}, line), second)); this.item = watch(this.el, (dt, t) => this.draw(dt, G.calm ? 3 : t + n * 2.3), 30);
            const poke = () => this.poke(); this.el.addEventListener('click', poke); this.el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) poke(); } });
            this.el.addEventListener('pointermove', e => { const b = this.el.getBoundingClientRect(); this.look = clamp((e.clientX - b.left) / b.width * SKY_W, 0, SKY_W); this.item.wake(.5); });
        }
        poke() {
            this.item.wake(4.5); this.push = 1; if (sound.tooSoon('blink', .55)) return; // at most two blinks a second on the whole page
            this.hurt = .09; const list = this.boss.phases[0].attacks, home = HOME; if (!this.act) { this.act = list[this.turn++ % list.length]; this.at = -.8; }
            const found = window.ShooterAttackSounds.find(`b${this.n}`, this.act.id, this.n - 1); sound.recipe(`boss${this.n}${this.act.id}`, () => window.ShooterAttackSounds.hit(found, {home, v: 0}), {volume: 1});
        }
        draw(dt, t) {
            const {ctx, boss} = this, phase = boss.phases[0], out = {x: 90, y: 60}; if (!G.calm) boss.move(t, 0, out);
            this.push = max(0, this.push - dt * 2.6); this.hurt = max(0, this.hurt - dt); const x = 90 + (out.x - 90) * .4 + sin(this.push * 14) * this.push * 5, y = 72 + (out.y - 60) * .3 - this.push * 5;
            const attack = {id: phase.attacks[0].id, state: 'rest', t: 1, p: 0};
            if (this.act) {
                const was = this.at; this.at += dt; attack.id = this.act.id;
                if (this.at < 0) { attack.state = 'tell'; attack.p = 1 + this.at / .8; attack.t = .8 + this.at; }
                else if (this.at < 2.6) {
                    attack.state = 'fire'; attack.t = this.at; attack.p = this.at / 2.6; const shots = this.shots;
                    const api = new Proxy({level: 0, ship: this.look, time: t, random, aim: (dx, dy) => atan2(170 - y - dy, this.look - x - dx), every: (now, step, gap, off = 0) => now - off >= 0 && floor((now - off) / gap) !== floor((now - off - step) / gap), shoot: (dx, dy, a, speed, o) => { const s = {x: x + dx, y: y + dy, vx: cos(a) * speed, vy: sin(a) * speed, big: o?.size || 1}; if (shots.length < 90) shots.push(s); return s; }}, {get: (o, k) => k in o ? o[k] : VOID});
                    try { this.act.step(this.at, max(0, this.at - max(0, was)), api); } catch { this.act = null; }
                } else this.act = null;
            }
            const parts = phase.parts.map(p => ({id: p.id, x: p.x, y: p.y, hp: p.hp || 0, alive: true, open: p.open ? !!p.open(t, attack) : true}));
            ctx.imageSmoothingEnabled = false; ctx.drawImage(backdrop(this.n - 1), 0, 0); window.ShooterBosses.wear(this.worn);
            boss.draw(ctx, {x, y, phase: 0, hp: phase.hp, maxHp: phase.hp, attack, hurt: this.hurt, entering: 0, dying: 0, t, ship: this.look, parts}, t, G.calm); window.ShooterBosses.wear(false);
            const ink = WORLDS[this.n - 1].palette.bullet;
            for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < -4 || s.x > 184 || s.y > 154 || s.y < -4) { this.shots.splice(i, 1); continue; } const r = s.big > 1 ? 3 : 2, a = round(s.x), b = round(s.y); ctx.fillStyle = ink; ctx.fillRect(a - r, b - r + 1, r * 2 + 1, r * 2 - 1); ctx.fillRect(a - r + 1, b - r, r * 2 - 1, r * 2 + 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(a - 1, b - 1, 2, 2); }
        }
    }

    /* ---------- The page ---------- */
    const STOPS = [['nineties-about', 'About', 0, 'w1-wing'], ['nineties-resume', 'Resume', 1, 'w2-splitter'], ['nineties-skills', 'Skills', 2, 'w3-courier'], ['nineties-projects', 'Projects', 0, 'w4-grunt'], ['nineties-guestbook', 'Guestbook', 1, 'w3-grunt'], ['nineties-links', 'Links', 2, 'w5-wing']];
    const PLAY = 'index.html#arcade-shooter';
    let made = [], off = [];
    const listen = (target, type, f, o) => { target.addEventListener(type, f, o); off.push(() => target.removeEventListener(type, f, o)); };
    const put = (where, how, node) => { where[how](node); made.push(node); return node; };

    function start() {
        scope = new Scope(); caught = {n: 0}; pinned = false; fields = [];
        const byId = id => document.getElementById(id), sky = put(document.body, 'prepend', el('canvas', {class: 'kv-sky', 'aria-hidden': 'true'})), lens = new Lens(sky);
        ['w1-courier', 'w2-heavy', 'w3-wing'].forEach(name => scope.drop(name));

        /* The hero */
        const box = document.querySelector('.nineties-title-container'), name = box.querySelector('.nineties-name'), line = box.querySelector('.nineties-subtitle'), logo = canvas(window.ArcadeLettering.W, window.ArcadeLettering.H), ink = logo.getContext('2d');
        window.ArcadeLettering.draw((x, y, w, h, c) => { ink.fillStyle = c; ink.fillRect(x, y, w, h); }, 0, 0); logo.className = 'kv-logo'; logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', 'Kaleidovoid');
        const plate = el('div', {class: 'kv-plate'}), hero = put(box, 'append', el('div', {class: 'kv-hero'}));
        const homes = [name, line].map(node => [node, node.nextSibling]); off.push(() => homes.reverse().forEach(([node, next]) => box.insertBefore(node, next && next.parentNode === box ? next : null)));
        const actions = el('div', {class: 'kv-actions'}, el('a', {class: 'g-button kv-main', href: PLAY}, 'Play Kaleidovoid'), el('a', {class: 'g-button kv-side', href: '#nineties-resume'}, 'Read my resume'), G.soundSwitch('g-button kv-side'));
        plate.append(name, line, actions); hero.append(el('div', {class: 'kv-hero-words'}, logo, plate));
        const first = new Field([0, 1, 2], {label: 'Fifteen creatures circle above your ship.', count: 15, ring: true}); fields.push(first); hero.append(first.el);
        const help = el('p', {class: 'kv-help'}, 'Tap to shoot. Whatever you hit falls into the sky.'); hero.append(help);
        tell = () => { help.textContent = `${caught.n} ${caught.n === 1 ? 'creature has' : 'creatures have'} fallen into the sky.`; };

        /* A strip of the game above every part of the page */
        const more = [[0], [1], [2], [3], [4], [5]];
        STOPS.forEach(([id], i) => { if (!i) return; const f = new Field(more[i], {label: 'A row of creatures and your ship.', count: innerWidth < 700 ? 5 : 8}); fields.push(f); put(byId(id), 'before', el('div', {class: 'kv-stage'}, f.el)); });

        /* The eyepiece */
        const eye = el('canvas', {class: 'kv-eye', tabindex: '0', role: 'slider', 'aria-label': 'Turn the kaleidoscope', 'aria-valuemin': '0', 'aria-valuemax': '359', 'aria-valuenow': '0'}), peek = new Lens(eye), count = el('output', {'aria-live': 'polite'});
        const degrees = () => eye.setAttribute('aria-valuenow', String(round(((scope.want / TAU * 360) % 360 + 360) % 360)));
        const wake = () => { G.scopeItem?.wake(2); eyeItem.wake(2); };
        const mirrors = by => { scope.mirrors = clamp(scope.mirrors + by, 3, 12); count.textContent = `${scope.mirrors} mirrors`; wake(); sound.recipe(`m${scope.mirrors}`, () => [{w: 'tri', f: HOME * 2 ** (scope.mirrors / 6) * 2, d: .16, k: 4}], {volume: .7}); };
        const tray = el('div', {class: 'kv-tray', role: 'group', 'aria-label': 'Creatures to drop into the glass'});
        for (let w = 0; w < 6; w++) ROLES.forEach((role, r) => { const s = WORLDS[w].looks[role]; tray.append(el('button', {type: 'button', 'aria-label': `Drop in creature ${w * ROLES.length + r + 1}`, onclick: () => { scope.drop(s, 2); popSound(w, r); wake(); }}, icon(s))); });
        const skies = el('div', {class: 'kv-knobs', role: 'group', 'aria-label': 'Sky', style: 'margin-top:8px'}, ...WORLDS.slice(0, 3).map((w, i) => el('button', {type: 'button', class: 'g-button kv-side', 'aria-pressed': 'false', onclick: e => { pinned = true; scope.open(i); skies.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); wake(); }}, w.name)));
        const glass = el('section', {class: 'kv-panel g-panel', 'aria-labelledby': 'kv-glass-title', id: 'kv-glass'}, el('h2', {id: 'kv-glass-title', class: 'g-head'}, 'Look into the glass'), el('p', {}, 'Turn it with a finger, the mouse, or the arrow keys. Drop somebody in and watch the whole sky change.'),
            el('div', {class: 'kv-glass'}, el('div', {}, eye), el('div', {}, tray, el('div', {class: 'kv-knobs'}, el('button', {type: 'button', class: 'g-button kv-side', 'aria-label': 'Fewer mirrors', onclick: () => mirrors(-1)}, '−'), count, el('button', {type: 'button', class: 'g-button kv-side', 'aria-label': 'More mirrors', onclick: () => mirrors(1)}, '+'), el('button', {type: 'button', class: 'g-button kv-side', onclick: () => { scope.bits = []; wake(); }}, 'Empty it')), skies)));
        put(byId('nineties-about'), 'after', el('div', {class: 'kv-between'}, el('div', {class: 'kv-stage'}, (() => { const f = new Field([5, 0], {label: 'A row of creatures and your ship.', count: innerWidth < 700 ? 5 : 8}); fields.push(f); return f.el; })()), glass));
        count.textContent = `${scope.mirrors} mirrors`;
        const eyeItem = watch(eye, () => { if (G.calm) scope.step(.01); const side = round(min(200, eye.clientWidth / 2)) || 170; peek.shape(side, side, scope.mirrors); peek.paint(scope, .8); degrees(); }, 30);
        let hold = null; const angle = e => { const b = eye.getBoundingClientRect(); return atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); };
        eye.addEventListener('pointerdown', e => { eye.setPointerCapture(e.pointerId); hold = angle(e); });
        eye.addEventListener('pointermove', e => { if (hold === null) return; const a = angle(e); let d = a - hold; if (d > PI) d -= TAU; if (d < -PI) d += TAU; hold = a; scope.want += d; wake(); if (abs(d) > .04) sound.recipe('grain', () => [{w: 'grain', f: [1800, 5200], grain: [60, 30], tick: .006, d: .16, g: .7}], {volume: .5, gap: .16}); });
        ['pointerup', 'pointercancel'].forEach(type => eye.addEventListener(type, () => { hold = null; }));
        eye.addEventListener('keydown', e => { const by = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[e.key]; if (!by) return; e.preventDefault(); scope.want += by * .12; wake(); });

        /* The bosses */
        const quiet = ['Likes to be watered. Do not stare back.', 'Built from its own plans.', 'Five voices, one note.'];
        const cases = [1, 2, 3, 4, 5, 6].map(n => { const b = BOSSES[`b${n}`]; return new Case(n, n < 4 ? b.name : '', n < 4 ? b.line : quiet[n - 4]); });
        put(byId('nineties-projects'), 'after', el('div', {class: 'kv-between'}, el('div', {class: 'kv-stage'}), el('section', {class: 'kv-panel g-panel', 'aria-labelledby': 'kv-bosses-title', id: 'kv-bosses'}, el('h2', {id: 'kv-bosses-title', class: 'g-head'}, 'Please poke the bosses'), el('p', {}, 'They are behind glass and cannot reach you. In the game, they can.'), el('div', {class: 'kv-cases'}, ...cases.map(c => c.box)))));

        /* The end */
        const end = document.querySelector('.badges-section'); put(end, 'prepend', el('div', {class: 'kv-end'}, el('a', {class: 'g-button kv-main', href: PLAY}, 'Play Kaleidovoid'), el('a', {class: 'g-button kv-side', href: 'index.html#lets-talk'}, 'Talk to me on the main site')));
        put(end, 'before', el('div', {class: 'kv-stage'}));

        /* The route */
        const pilot = canvas(14, 16); pilot.getContext('2d').drawImage(sprite('ship').frames[0], 0, 0); pilot.className = 'kv-pilot'; pilot.setAttribute('aria-hidden', 'true');
        const links = STOPS.map(([id, label, , look]) => el('a', {href: `#${id}`, onclick: e => { e.preventDefault(); history.replaceState(null, '', `#${id}`); go(id); }}, icon(look), el('span', {}, label)));
        const route = put(document.body, 'append', el('nav', {class: 'kv-route', 'aria-label': 'Sections'}, ...links, pilot)); let here = -1, tick = 0;
        const fly = () => {
            tick = 0; const marks = STOPS.map(([id]) => byId(id).getBoundingClientRect().top), line = innerHeight * .4; let i = -1; while (i < 5 && marks[i + 1] <= line) i++; if (innerHeight + scrollY > document.documentElement.scrollHeight - 4) i = 5;
            const part = i < 0 ? 0 : i > 4 ? 0 : clamp((line - marks[i]) / (marks[i + 1] - marks[i]), 0, 1), a = links[max(0, i)], b = links[min(5, max(0, i) + 1)], low = innerWidth <= 1000;
            const mid = n => low ? n.offsetLeft + n.offsetWidth / 2 : n.offsetTop + n.offsetHeight / 2, at = i < 0 ? (low ? 14 : 20) + (mid(a) - (low ? 14 : 20)) * clamp(1 - (marks[0] - line) / max(1, marks[0] + scrollY - line), 0, 1) * .6 : mid(a) + (mid(b) - mid(a)) * part;
            pilot.style.transform = low ? `translateX(${at - 10}px) rotate(90deg)` : `translateY(${at - 16}px) rotate(180deg)`;
            if (i !== here) { here = i; links.forEach((n, k) => k === i ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current')); if (!pinned) { scope.open(i < 0 ? 0 : STOPS[i][2]); G.scopeItem?.wake(1); } }
        };
        const soon = () => { tick ||= requestAnimationFrame(fly); }; listen(window, 'scroll', () => { if (!G.calm) scope.spin = clamp(scope.spin + (scrollY - (soon.y ?? scrollY)) * .0006, -.7, .7); soon.y = scrollY; soon(); }, {passive: true}); listen(window, 'resize', soon); fly();
        off.push(() => cancelAnimationFrame(tick));
        listen(window, 'pointermove', e => { if (G.calm) return; scope.aimX = (e.clientX / innerWidth - .5) * 90; scope.aimY = (e.clientY / innerHeight - .5) * 90; const x = e.clientX - innerWidth / 2; if (soon.x !== undefined && hold === null) scope.spin = clamp(scope.spin + (x - soon.x) * .0009, -.8, .8); soon.x = x; }, {passive: true});

        G.scopeItem = watch(sky, dt => { const k = max(innerWidth > 700 ? 3 : 2, Math.sqrt(innerWidth * innerHeight / 150000)); scope.step(dt); lens.shape(round(innerWidth / k), round(innerHeight / k), scope.mirrors, .56); lens.paint(scope); }, 24);
    }
    function stop() { off.reverse().forEach(f => f()); off = []; made.forEach(node => node.remove()); made = []; G.scopeItem = null; }
    G.add('kaleidovoid', {start, stop});
})();
