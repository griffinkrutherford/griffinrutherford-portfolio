/*
 * Kaleidovoid in the browser: drawing, dialog, controls and sound. Loaded by js/arcade.js when somebody picks it.
 * Rules: shooter-core.js. Journey: shooter-stages.js. Looks and music: shooter-worlds, -bosses, -art, -effects, -music.
 * Power-ups: shooter-powers.js, drawn by shooter-power-look.js. Captured fighters: shooter-squad.js and shooter-squad-look.js.
 */
(function () {
    'use strict';
    const core = window.ShooterCore, {W, H, STEP, SHIP_Y, WING, STATES, DIFFICULTIES, CAPSULES} = core;
    const data = {...window.ShooterStages, ...window.ShooterWorlds, ...window.ShooterBosses}, {STAGES, WORLDS, RULES, ASIDE, PLACES} = data, packs = window.ShooterPacks, bosses = window.ShooterBosses;
    const SPRITES = window.ShooterArt.SPRITES, {KINDS, POWERS, MIXTURES, ORDER} = window.ShooterPowers, {FAMILIES, FUSED, FIGHTERS, usual, stronger} = window.ShooterSquad;
    const warning = window.ArcadeWarning, stillMotion = warning.motion('shooter'), fingers = matchMedia('(pointer: coarse)');
    const setting = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (error) { /* storage is blocked */ } return null; };

    /* ---------- Pictures, baked once ---------- */

    const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    /* A picture without its empty edges, square. */
    function trimmed(art) {
        const {width, height} = art, data = art.getContext('2d').getImageData(0, 0, width, height).data;
        let left = width, top = height, right = 0, low = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i]) { const x = (i >> 2) % width, y = (i >> 2) / width | 0; left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); low = Math.max(low, y); }
        const wide = right - left + 1, tall = low - top + 1, side = Math.max(wide, tall), c = makeCanvas(side, side);
        c.getContext('2d').drawImage(art, left, top, wide, tall, side - wide >> 1, side - tall >> 1, wide, tall);
        return c;
    }
    /* A whole picture to paint on the side; like the screen, it never smooths. */
    const sheet = () => { const to = makeCanvas(W, H).getContext('2d'); to.imageSmoothingEnabled = false; return to; };
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
    function bake(rows, colour) {
        const c = makeCanvas(rows[0].length, rows.length), ctx = c.getContext('2d');
        rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') { ctx.fillStyle = colour(row[x]); ctx.fillRect(x, y, 1, 1); } });
        return c;
    }
    const plainText = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/’/g, "'").toUpperCase(); // for the pixel letters
    const looks = new Map();
    const lunaLook = window.ShooterLunaLook.create(makeCanvas);
    const glow = window.ArcadeGlow.create(makeCanvas);
    const squadLook = window.ShooterSquadLook.create(makeCanvas);
    /* One sprite in every version the game needs: plain, lit up when hit, and in both shot colours. */
    function look(name, hues) {
        const key = `${name}|${hues}`;
        if (looks.has(key)) return looks.get(key);
        const sprite = SPRITES[name], {frames, palette, fps = 4} = sprite;
        const tinted = hues.map(hex => { const c = rgb(hex); return {1: mix(c, [255, 255, 255], .62), 2: hex, 3: mix(c, [10, 4, 24], .58)}; });
        const made = {
            fps, plain: frames.map(rows => bake(rows, k => palette[k] || '#fff')),
            // Half way to white: a hit still shows, but a crowd being hit does not strobe (tests/shooter-flash.browser.cjs).
            lit: frames.map(rows => bake(rows, k => palette[k] === '#07040f' ? '#07040f' : mix(rgb(palette[k] || '#ffffff'), [255, 255, 255], .5))),
            // With Reduce Motion the ground stands still, so a hit lights up only a little.
            glow: frames.map(rows => bake(rows, k => palette[k] === '#07040f' ? '#07040f' : mix(rgb(palette[k] || '#ffffff'), [255, 255, 255], .2))),
            hue: tinted.map(tint => frames.map(rows => bake(rows, k => tint[k] || palette[k] || '#fff')))
        };
        looks.set(key, made);
        return made;
    }
    /* Bullets are the same in every world: white core, coloured rim, dark outline. Nothing is drawn over them. */
    const DOT = ['..KKK..', '.KRRRK.', 'KRWWWRK', 'KRWWWRK', 'KRWWWRK', '.KRRRK.', '..KKK..'];
    const BALL = ['...KKKKK...', '.KKRRRRRKK.', '.KRRWWWRRK.', 'KRRWWWWWRRK', 'KRWWWWWWWRK', 'KRWWWWWWWRK', 'KRWWWWWWWRK', 'KRRWWWWWRRK', '.KRRWWWRRK.', '.KKRRRRRKK.', '...KKKKK...'];
    const {DIGITS} = window.PacmanArt; // small numbers, the same in both games

    /* A veil in the sky's own dark tone softens it behind the action: shots, small enemies and the ship come first.
       The strengths were set with the readability measure in tests/shooter.browser.cjs. */
    const VEILS = {w1: 'rgba(8, 10, 52, .3)', w2: 'rgba(22, 8, 40, .16)', w3: 'rgba(14, 7, 26, .4)', w4: 'rgba(18, 8, 32, .1)', w5: 'rgba(10, 14, 44, .4)', w6: 'rgba(9, 5, 22, .16)', w7: 'rgba(6, 4, 14, .46)'};
    function sky(ctx, world, time, intensity, sight) {
        world.draw(ctx, time, intensity, sight);
        ctx.fillStyle = world.veil || VEILS[world.id]; ctx.fillRect(0, 0, W, H);
        if (sight.dark) ctx.drawImage(darkness(), Math.round(sight.ship) - W, Math.round(sight.shipY ?? SHIP_Y) - SHIP_Y);
    }
    /* "Lights out" puts the sky in the dark, but only shades the creatures, so they loom instead of vanishing. */
    const GLOOM = .15;
    let night = null;
    function darkness() {
        if (night) return night;
        // A clear circle round the ship, the rest in shade; the edge is dithered like everything else. Tall enough for a ship that flies forward.
        night = makeCanvas(W * 2, H * 2);
        const c = night.getContext('2d'), image = c.createImageData(W * 2, H * 2), order = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) {
            const d = Math.hypot((x - W) * 1.1, (y - SHIP_Y + 8) * .82), k = Math.max(0, Math.min(1, (d - 58) / 74)), step = Math.floor(k * 4 + order[(y % 4) * 4 + x % 4] / 16) / 4;
            image.data.set([5, 2, 12, step * 205], (y * W * 2 + x) * 4);
        }
        c.putImageData(image, 0, 0);
        return night;
    }

    /* ---------- One screen: the playable game and every demo use it ---------- */

    /* How a sky is seen when nobody flies in it. */
    const REST = {W, H, final: false, stageKind: '', bossPhase: 0, ship: 90, shipY: SHIP_Y, dark: false, eyes: null, flowX: 0, flowY: 0, leanX: 0, flow: 0, held: false};
    function createView(canvas, rim = null) {
        const ctx = canvas.getContext('2d', {alpha: false}), edge = rim?.getContext('2d'), effects = window.ShooterEffects.create();
        ctx.imageSmoothingEnabled = false; // a picture that is squeezed or opens does so by whole rows and columns
        const sight = {W, H, scroll: 0, beat: 0, calm: false, final: false, stageKind: '', bossPhase: 0, ship: 90, shipY: SHIP_Y, dark: false, eyes: null, flowX: 0, flowY: 0, leanX: 0, held: false, flow: 0, faceless: false};
        const pops = Array.from({length: 10}, () => ({text: '', x: 0, y: 0, t: 1, strong: false})), note = {text: '', ink: '', t: 9};
        const prepared = new Set();
        let quiet = 1; // how strongly the rings and sparks round the ship show: a third while bullets are near, so that the orb stands out
        let world = null, roles = {}, ship, stolen, echo, items = {}, powerLook = null, dot, ball, shotLooks = [], slimLooks = [], digitsDark, digitsLight, digitsGold, popAt = 0, intensity = 0, layer = null;

        const digit = colour => DIGITS.map(rows => bake(rows, k => colour));
        /* One picture of a world, for whoever wants to remember it. */
        function still(to, world, time) { if (!prepared.has(world.id)) { prepared.add(world.id); world.prepare?.(makeCanvas); } sky(to, world, time, .4, {...REST, faceless: true, scroll: time * 16, beat: time, calm: true}); }
        function enter(next) {
            world = next;
            const {hues, bullet} = world.palette;
            if (!prepared.has(world.id)) { prepared.add(world.id); world.prepare?.(makeCanvas); if (prepared.size === 1) window.ShooterBosses.prepare?.(makeCanvas); }
            roles = {};
            for (const role of Object.keys(core.ROLES)) roles[role] = look(SPRITES[world.looks?.[role]] ? world.looks[role] : role, hues);
            ship = look('ship', hues); stolen = look('stolen', hues); echo = look('echo', hues);
            powerLook = powerLook || window.ShooterPowerLook.create(makeCanvas);
            for (const kind of KINDS) items[kind] = look(`item-${kind}`, hues);
            items.capsule = look('capsule', hues); items.luna = lunaLook.helmet;
            const ink = k => k === 'K' ? '#07040f' : k === 'W' ? '#fff' : bullet;
            dot = bake(DOT, ink); ball = bake(BALL, ink);
            // The two shot colours differ in shape as well: one long bolt, two short ones.
            shotLooks = [['.W.', '.W.', 'WWW', 'WRW', 'RRR', 'RRR', '.R.', '.R.'], ['.W.', 'WWW', 'RRR', '.R.', '...', '.W.', 'RRR', '.R.']].map((rows, i) => [bake(rows, k => k === 'W' ? '#fff' : hues[i]), bake(['.WWW.', 'WWWWW', ...rows.map(r => `R${r.replace(/\./g, 'R')}R`), '.RRR.'], k => k === 'W' ? '#fff' : hues[i])]);
            /* The fleet's are narrower and shorter, with the same white tip and the same two shapes; on the beat they are longer. */
            slimLooks = [['WW', 'RR', 'RR', 'RR', 'RR'], ['WW', 'RR', '..', 'WW', 'RR']].map((rows, i) => [rows, [...rows, rows[1], rows[1]]].map(of => bake(of, k => k === 'W' ? '#fff' : hues[i])));
            digitsDark = digitsDark || digit('#07040f'); digitsLight = digitsLight || digit('#fff'); digitsGold = digitsGold || digit('#ffd93d');
        }

        const stamp = (picture, x, y) => ctx.drawImage(picture, Math.round(x - picture.width / 2), Math.round(y - picture.height / 2));
        /* Whatever helps the ship lies in the green light (arcade-glow.js), whichever kind it is. */
        const help = (picture, x, y, time, r) => { glow.around(ctx, picture, x, y, time, sight.calm, r); stamp(picture, x, y); };
        /* On joined edges everything near one side also shows on the other. */
        function place(picture, x, y, wrap) {
            stamp(picture, x, y);
            if (!wrap) return;
            if (x < 12) stamp(picture, x + W, y); else if (x > W - 12) stamp(picture, x - W, y);
        }
        const frameOf = (set, time, shift) => Math.floor(time * set.fps + shift) % set.plain.length;

        function drawWells(g, time) {
            for (const w of g.wells) {
                if (!w.on) continue;
                const x = Math.round(w.x), y = Math.round(w.y);
                ctx.fillStyle = '#07040f'; ctx.fillRect(x - 3, y - 4, 6, 8); ctx.fillRect(x - 4, y - 3, 8, 6);
                ctx.fillStyle = world.palette.hues[0];
                for (let ring = 0; ring < 3; ring++) {
                    const r = 30 - ((time * (sight.calm ? 2 : 9) + ring * 9) % 27), n = 10 + ring * 3;
                    ctx.globalAlpha = steps(Math.min(.75, (30 - r) / 14));
                    for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + time * .5 + 9 / r; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 1, 1); }
                }
                ctx.globalAlpha = 1;
            }
        }
        /* Seen through: every second pixel of a colour, or every fourth. Fades go in whole steps. */
        const steps = v => Math.round(Math.max(0, Math.min(1, v)) * 6) / 6, dots = new Map();
        function dotted(colour, thick) {
            const key = colour + thick; let made = dots.get(key);
            if (!made) { const c = makeCanvas(2, 2), to = c.getContext('2d'); to.fillStyle = colour; to.fillRect(0, 0, 1, 1); if (thick) to.fillRect(1, 1, 1, 1); dots.set(key, made = ctx.createPattern(c, 'repeat')); }
            return made;
        }
        function drawSnare(g, e, time) {
            const reach = Math.min(1, Math.max(0, (e.snare - .5) / .6)) * (e.carry ? 0 : Math.min(1, Math.max(0, (3.4 - e.snare) / .3)));
            if (reach <= 0) return;
            const top = e.y + 8, end = top + (Math.max(top, g.ship.y + 8) - top) * reach;
            for (let y = 0; top + y < end; y++) {
                const wide = 3 + y * .115, band = Math.floor((y - time * 14) / 5) & 1;
                ctx.fillStyle = dotted(world.palette.hues[band], band);
                ctx.fillRect(Math.round(e.x - wide), Math.round(top + y), Math.round(wide * 2), 1);
            }
        }
        /* In the house everybody keeps their feet on the wall that is down. */
        const TURNS = [2, 3, 0, 1], turnedArt = new Map();
        function turned(picture, wall) {
            const quarters = TURNS[wall];
            if (!quarters) return picture;
            let set = turnedArt.get(picture);
            if (!set) turnedArt.set(picture, set = []);
            if (!set[quarters]) {
                const odd = quarters & 1, c = set[quarters] = makeCanvas(odd ? picture.height : picture.width, odd ? picture.width : picture.height), to = c.getContext('2d');
                to.translate(c.width / 2, c.height / 2); to.rotate(quarters * Math.PI / 2); to.drawImage(picture, -picture.width / 2, -picture.height / 2);
            }
            return set[quarters];
        }
        /* Before there is colour, enemies are holes: a rim, and through it something bright that goes on behind the picture. */
        const cutouts = new Map();
        function cutout(picture) {
            let made = cutouts.get(picture);
            if (made) return made;
            const {width, height} = picture, data = picture.getContext('2d').getImageData(0, 0, width, height), rim = makeCanvas(width, height), hole = makeCanvas(width, height), r = rim.getContext('2d').createImageData(width, height), h = r.data, m = hole.getContext('2d').createImageData(width, height), [R, G, B] = [95, 216, 232];
            for (let i = 0; i < data.data.length; i += 4) { const inside = data.data[i] === R && data.data[i + 1] === G && data.data[i + 2] === B; for (let k = 0; k < 4; k++) (inside ? m.data : h)[i + k] = data.data[i + k]; }
            rim.getContext('2d').putImageData(r, 0, 0); hole.getContext('2d').putImageData(m, 0, 0);
            cutouts.set(picture, made = {rim, hole});
            return made;
        }
        const rims = picture => cutout(picture).rim;
        const BEHIND = ['#ff5aa0', '#ffb84a', '#fff27a', '#6af0a0', '#5ad8ff', '#a08aff', '#ff8af0', '#ffffff'];
        let behind = null, holeLayer = null;
        function drawHoles(g, time, calm) {
            if (!behind) { // broad folded bands of every colour at once
                behind = makeCanvas(W + 80, H + 120); const c = behind.getContext('2d');
                for (let y = 0; y < behind.height; y += 2) for (let x = 0; x < behind.width; x += 2) { c.fillStyle = BEHIND[Math.floor((Math.sin(x * .031 + Math.sin(y * .023) * 2.2) + Math.sin(y * .041 - x * .013) + 2) * 3.1) % 8]; c.fillRect(x, y, 2, 2); }
                holeLayer = makeCanvas(W, H).getContext('2d');
            }
            holeLayer.globalCompositeOperation = 'source-over'; holeLayer.clearRect(0, 0, W, H);
            for (const e of g.enemies) {
                if (e.state === STATES.OFF || e.hurt > 0 || e.role === 'word') continue;
                const set = roles[e.role], hole = cutout(set.plain[frameOf(set, time, e.n * .37)]).hole;
                holeLayer.drawImage(hole, Math.round(e.x - hole.width / 2), Math.round(e.y - hole.height / 2));
            }
            holeLayer.globalCompositeOperation = 'source-in';
            const go = calm ? 0 : g.flow; holeLayer.drawImage(behind, Math.round(-40 + 38 * Math.sin(go * .33)), Math.round(-60 + 58 * Math.sin(go * .21)));
            ctx.drawImage(holeLayer.canvas, 0, 0);
        }
        /* Time is about to turn, or has: arrows along the edge, and a mark under everything that will come back up. */
        function drawTime(g) {
            if (!g.reversed && !g.timeWarn) return;
            const lit = g.reversed ? 3 : Math.ceil(g.timeWarn * 3);
            for (let k = 0; k < 3; k++) for (let side = 0; side < 2; side++) {
                const x = side ? W - 9 : 3, y = 150 - k * 12;
                ctx.fillStyle = '#07040f'; ctx.fillRect(x - 1, y - 1, 8, 7);
                ctx.fillStyle = k < lit ? '#ffd93d' : '#4a4266'; for (let r = 0; r < 3; r++) { ctx.fillRect(x + 2 - r, y + r, 2, 2); ctx.fillRect(x + 2 + r, y + r, 2, 2); }
            }
            for (const b of g.bullets) if (b.on && b.y > H - 4) mark(b.x);
            for (const e of g.enemies) if (e.state !== STATES.OFF && e.y > H - 4) mark(e.x);
        }
        function mark(x) { x = Math.round(x); ctx.fillStyle = '#07040f'; ctx.fillRect(x - 4, H - 7, 9, 6); ctx.fillStyle = world.palette.bullet; ctx.fillRect(x, H - 6, 1, 1); ctx.fillRect(x - 1, H - 5, 3, 1); ctx.fillRect(x - 2, H - 4, 5, 1); ctx.fillRect(x - 3, H - 3, 7, 1); }
        function drawEnemy(e, g, time) {
            const set = roles[e.role], wrap = g.rules.wrap, frames = e.hurt > 0 ? sight.calm ? set.glow : set.lit : e.hue >= 0 ? set.hue[e.hue] : set.plain, picture = frames[frameOf(set, time, e.n * .37)];
            if (world.holes && e.hurt <= 0 && e.role !== 'word') { stamp(rims(picture), e.x, e.y); return; }
            if (e.role === 'word') { stamp(picture, e.x, e.y); stamp(window.ShooterLetters.letter(e.glyph, '#ffffff', 2, ''), e.x, e.y); return; }
            place(g.rules.room ? turned(picture, g.fall < .5 ? g.wallFrom : g.wall) : picture, e.x, e.y, wrap);
            if (e.hue >= 0) { // a mark under it says the colour in shape: a bar or two dots
                ctx.fillStyle = '#fff';
                const x = Math.round(e.x), y = Math.round(e.y) + 9;
                if (e.hue) { ctx.fillRect(x - 3, y, 2, 1); ctx.fillRect(x + 1, y, 2, 1); } else ctx.fillRect(x - 2, y, 4, 1);
            }
            if (e.cargo) squadLook.held(ctx, e, time, sight.calm);
            if (e.carry && g.ship.taken <= 0) stamp(stolen.plain[0], e.x, e.y - 13);
        }
        function drawBeams(g) {
            for (const b of g.beams) {
                if (!b.on) continue;
                const x = Math.round(b.x), top = Math.round(b.y), tall = H - top;
                if (b.t < b.tell) { // the warning: two edges closing in on a dashed line
                    const k = b.t / b.tell, half = Math.round(b.width / 2 + (1 - k) * 10);
                    ctx.fillStyle = world.palette.bullet;
                    for (let y = top; y < H; y += 6) ctx.fillRect(x, y, 1, 3);
                    ctx.fillRect(x - half, top, 1, tall); ctx.fillRect(x + half, top, 1, tall);
                } else {
                    const w = Math.round(b.width);
                    ctx.fillStyle = '#07040f'; ctx.fillRect(x - (w >> 1) - 1, top, w + 2, tall);
                    ctx.fillStyle = world.palette.bullet; ctx.fillRect(x - (w >> 1), top, w, tall);
                    ctx.fillStyle = '#fff'; ctx.fillRect(x - (w >> 1) + 2, top, w - 4, tall);
                }
            }
        }
        /* Soft walls: gums with a wet edge, and a tooth here and there. */
        function drawThroat(g) {
            const {primary, dark} = world.palette, skin = '#d8405c';
            for (let y = 0; y < H; y += 2) {
                g.throat(y);
                const l = Math.round(g.wallL), r = Math.round(g.wallR), fold = (y + Math.floor(g.scroll * .75)) % 14 < 4;
                ctx.fillStyle = dark; ctx.fillRect(0, y, l, 2); ctx.fillRect(r, y, W - r, 2);
                ctx.fillStyle = primary; ctx.fillRect(Math.max(0, l - (fold ? 14 : 9)), y, fold ? 12 : 7, 2); ctx.fillRect(r + 2, y, fold ? 12 : 7, 2);
                ctx.fillStyle = skin; ctx.fillRect(l - 3, y, 2, 2); ctx.fillRect(r + 1, y, 2, 2);
                ctx.fillStyle = '#07040f'; ctx.fillRect(l - 1, y, 1, 2); ctx.fillRect(r, y, 1, 2);
            }
        }
        /* How much it has eaten: a row of teeth that come in. Full, something is on its way back. */
        function drawTeeth(g) {
            const n = g.teeth, left = Math.round(90 - n * 3.5);
            ctx.fillStyle = '#07040f'; ctx.fillRect(left - 2, 0, n * 7 + 3, 9);
            for (let i = 0; i < n; i++) { const full = i < g.belly; ctx.fillStyle = full ? '#fff2d0' : '#6a3050'; ctx.fillRect(left + i * 7, 0, 5, full ? 6 : 2); if (full) ctx.fillRect(left + i * 7 + 1, 6, 3, 1); }
        }
        /* A part of the orb, at both edges where they are joined. */
        function shine(part, g, time) {
            const {x, y} = g.ship, wrap = g.rules.wrap; squadLook[part](ctx, x, y, time, sight.calm);
            if (wrap && (x < 17 || x > W - 17)) squadLook[part](ctx, x < 17 ? x + W : x - W, y, time, sight.calm);
        }
        function drawShip(g, time) {
            const s = g.ship, wrap = g.rules.wrap;
            if (s.taken > 0) stamp(stolen.plain[0], s.takenX, s.takenY);
            if (g.state === 'over') return;
            const me = squadLook.lead(g, time, sight.calm, g.rules.hue ? world.palette.hues[s.hue] : ''), lead = s.ships >> 1;
            if (s.dead <= 0) { shine('light', g, time); ctx.globalAlpha = quiet; powerLook.around(ctx, g, time, sight.calm, echo.plain[0], place); ctx.globalAlpha = 1; }
            for (let i = 0; i < s.ships; i++) if (i !== lead) {
                const n = i < lead ? i : i - 1, kind = g.wings[n], x = s.x + (i - lead) * WING;
                if (kind && kind !== 'own') place(squadLook.beside(g, n, time, sight.calm), x + (i < lead ? -1 : 1) * squadLook.aside(kind), s.y, wrap); else place(me, x, s.y, wrap);
            }
            if (s.dead > 0) return;
            place(me, s.x, s.y, wrap); squadLook.covers(ctx, g);
            const x = Math.round(s.x);
            if (s.halo || s.safe > 0) {
                ctx.globalAlpha = quiet; ctx.fillStyle = s.halo ? '#7dffb0' : '#fff';
                for (let k = 0; k < 22; k++) { const a = k / 22 * 6.2832 + time * .8; ctx.fillRect(Math.round(s.x + Math.cos(a) * 11), Math.round(s.y + Math.sin(a) * 12), 1, 1); }
                ctx.globalAlpha = 1;
            }
            if (g.rules.beat && g.state !== 'clear') { // two ticks meet under the ship on the beat
                const off = Math.round((1 - g.beat % 1) * 16), near = off < 3 || off > 14, y = Math.round(s.y) + 16;
                ctx.fillStyle = '#07040f'; ctx.fillRect(x - 19, y - 1, 39, 4);
                ctx.fillStyle = near ? '#ffd93d' : '#cfc8e6'; ctx.fillRect(x - off - 2, y, 2, 2); ctx.fillRect(x + off + 1, y, 2, 2);
                ctx.fillStyle = near ? '#ffd93d' : '#6f6590'; ctx.fillRect(x, y, 1, 2);
            }
            if (g.mirrored || g.mirrorWarn) { // arrows that point the way the ship will really go
                ctx.fillStyle = g.mirrored ? '#ffd93d' : '#fff';
                for (let side = -1; side <= 1; side += 2) for (let k = 0; k < 4; k++) ctx.fillRect(x + side * (20 + (s.ships > 1 ? WING : 0) - k * (g.mirrored ? 1 : -1)), Math.round(s.y) - k, 1, 1 + k * 2);
            }
        }
        /* The name of what was caught or mixed, for a moment, over the ship. */
        function drawNote(g) {
            const wide = window.ShooterLetters.wide(note.text) / 2 + 3, rise = Math.min(1, note.t * 3);
            window.ShooterLetters.write(ctx, note.text, Math.max(wide, Math.min(W - wide, g.ship.x)), Math.round(g.ship.y - 22 - rise * 8), note.ink);
        }
        function drawNumber(p) {
            const width = p.text.length * 4 - 1, x = Math.round(Math.max(1, Math.min(W - width - 1, p.x - width / 2))), y = Math.round(p.y - p.t * 9), set = p.strong ? digitsGold : digitsLight;
            for (let i = 0; i < p.text.length; i++) {
                const n = p.text.charCodeAt(i) - 48, dx = x + i * 4;
                ctx.drawImage(digitsDark[n], dx + 1, y + 1); ctx.drawImage(digitsDark[n], dx - 1, y); ctx.drawImage(digitsDark[n], dx, y - 1);
                ctx.drawImage(set[n], dx, y);
            }
        }
        /* A boss arrives as a dark shape and lights up as it settles. Its fine shading would flicker while it slides in;
           one that comes apart in bright pieces (`fades`) goes dark again for the same reason. */
        /* A boss that holds still lights up on the same spot each time it is hit, so with Reduce Motion it does so more seldom. */
        let litAt = -9;
        function drawBoss(b, calm) {
            if (!calm) { drawLit(b, calm); return; }
            if (b.hurt > .9 && Math.abs(b.t - litAt) > 1.2) litAt = b.t;
            if (Math.abs(b.t - litAt) < .2) { drawLit(b, calm); return; }
            const lights = [b, ...b.parts], were = lights.map(p => p.hurt);
            for (const p of lights) p.hurt = 0;
            drawLit(b, calm);
            lights.forEach((p, i) => { p.hurt = were[i]; });
        }
        /* Where the shots of an attack that does not come out of the boss itself will start: four small lights close in on each place. */
        function drawWarn(b, calm) {
            const p = Math.min(1, b.warned), far = Math.round(3 + (1 - p) * 9);
            for (const [x, y] of b.warn) for (let k = 0; k < 4; k++) {
                const a = k * 1.5708 + (calm ? .785 : p * 2), px = Math.round(x + Math.cos(a) * far), py = Math.round(y + Math.sin(a) * far);
                ctx.fillStyle = '#07040f'; ctx.fillRect(px - 2, py - 2, 5, 5); ctx.fillStyle = '#ffe066'; ctx.fillRect(px - 1, py - 1, 3, 3);
            }
        }
        function drawLit(b, calm) {
            const shade = b.dying > 0 ? Math.min(b.def.fades || 0, b.dying * 8) : b.entering > 0 ? Math.min(.72, b.entering * 9) : b.def.dim ? b.def.dim(b) : 0;
            if (!shade) { b.def.draw(ctx, b, b.t, calm); return; }
            if (!layer) layer = sheet();
            layer.globalCompositeOperation = 'source-over'; layer.clearRect(0, 0, W, H);
            b.def.draw(layer, b, b.t, calm);
            layer.globalCompositeOperation = 'source-atop'; layer.globalAlpha = steps(shade); layer.fillStyle = '#0a0618'; layer.fillRect(0, 0, W, H); layer.globalAlpha = 1;
            ctx.drawImage(layer.canvas, 0, 0);
        }
        /* The last one arrives as the sky giving way, and after it the picture warms up again from black. */
        function drawWhole(g, time, calm) {
            const b = g.boss;
            if (b.entering > 0 && g.stage.fine) { // behind the glass nothing is ever half transparent
                if (!layer) layer = sheet(); sky(ctx, world, time, intensity, sight);
                layer.globalCompositeOperation = 'source-over'; b.def.draw(layer, b, b.t, calm); window.ShooterPixels.fade(ctx, layer.canvas, 0, 0, (1 - b.entering) * 1.6); return;
            }
            if (b.entering > 0) { sky(ctx, world, time, intensity, sight); ctx.globalAlpha = steps((1 - b.entering) * 1.6); }
            if (b.entering > 0) { if (!layer) layer = sheet(); layer.globalCompositeOperation = 'source-over'; b.def.draw(layer, b, b.t, calm); ctx.drawImage(layer.canvas, 0, 0); ctx.globalAlpha = 1; } else b.def.draw(ctx, b, b.t, calm);
        }
        /* Over the page: the ship beside the picture, under a number with something behind it. `to` is a clear canvas of
           g.outside.w x g.outside.tall game pixels; its lower edge is a little under the ship. */
        function drawOutside(to, g, shown, time) {
            const {w, tall} = g.outside, def = g.boss.def, s = g.boss.last, calm = stillMotion.matches, n = def.slots(g), up = SHIP_Y + 12 - tall, y = def.lineY(g) - up, text = String(Math.min(shown, 10 ** n - 1)).padStart(n, '0');
            to.clearRect(0, 0, w, tall);
            to.fillStyle = 'rgba(7, 4, 15, .42)'; to.fillRect(0, 0, w, tall - g.outside.glass); // the panel stays in sight: one is flying over it
            to.fillStyle = '#07040f'; to.fillRect(0, y - 11, w, 21);
            for (let i = 0; i < n; i++) {
                const x = Math.round(def.slotX(g, i)), shake = !calm && s.hitT > 0 ? Math.round(Math.sin(time * 40 + i * 2) * 2 * s.hitT) : 0;
                if (i === s.at) { // it holds two digits apart and looks out
                    to.fillStyle = '#8a3a50'; to.fillRect(x - 6, y - 5 + shake, 12, 11); to.fillStyle = '#15060f'; to.fillRect(x - 5, y - 4 + shake, 10, 9);
                    const lid = Math.sin(time * 1.7) > .96 ? 1 : 3, look = Math.max(-2, Math.min(2, Math.round((g.ship.x - x) / 14)));
                    to.fillStyle = '#ffe9e0'; to.fillRect(x - 4, y - lid + shake, 8, lid * 2 + 1); to.fillStyle = '#c0304c'; to.fillRect(x - 2 + look, y - Math.min(2, lid) + shake, 4, Math.min(2, lid) * 2 + 1); to.fillStyle = '#07040f'; to.fillRect(x - 1 + look, y - 1 + shake, 2, 3);
                } else to.drawImage(window.ShooterLetters.letter(text[i], '#ffffff', 2, ''), x - 6, y - 5 + shake);
            }
            for (const b of g.bullets) if (b.on) { const glyph = window.ShooterLetters.letter(String(Math.abs(Math.round(b.a * 1000)) % 10), '#ffd93d', 1); to.drawImage(glyph, Math.round(b.x - 3), Math.round(b.y - up - 3)); }
            const {ship: s2} = g;
            for (const shot of g.shots) if (shot.on) to.drawImage(shotLooks[0][0], Math.round(shot.x - 1), Math.round(shot.y - up - 4));
            if (s2.dead > 0) return;
            squadLook.light(to, s2.x, s2.y - up, time, stillMotion.matches);
            const lead = s2.ships >> 1, me = squadLook.plain('', 1, 0, s2.tilt < -.4 ? -1 : s2.tilt > .4 ? 1 : 0, 0, s2.safe > 0 ? 1 : 0, '', s2.ships > 1 ? 1 : 0);
            for (let i = 0; i < s2.ships; i++) {
                const n = i < lead ? i : i - 1, kind = i !== lead && g.wings[n], crew = kind && kind !== 'own', c = crew ? squadLook.beside(g, n, time, stillMotion.matches) : me;
                to.drawImage(c, Math.round(s2.x + (i - lead) * WING + (crew ? (i < lead ? -1 : 1) * squadLook.aside(kind) : 0) - c.width / 2), Math.round(s2.y - up - c.height / 2));
            }
            squadLook.orb(to, s2.x, s2.y - up, time, stillMotion.matches);
        }
        /* A set that has just been switched on: a line, and the line opens. */
        function warmUp(k, calm) {
            if (calm) { window.ShooterPixels.veil(ctx, '#030205', 1 - k, 0, 0, W, H); return; }
            const wide = Math.round(90 * Math.min(1, k * 5)), tall = Math.round(135 * Math.max(0, (k - .25) / .75) ** 2);
            ctx.fillStyle = '#030205'; ctx.fillRect(0, 0, W, 134 - tall); ctx.fillRect(0, 136 + tall, W, H); if (wide < 90) { ctx.fillRect(0, 134 - tall, 90 - wide, 2 + tall * 2); ctx.fillRect(90 + wide, 134 - tall, 90, 2 + tall * 2); }
            ctx.fillStyle = '#c8ccd8'; ctx.fillRect(90 - wide, 134 - tall, wide * 2, 1); ctx.fillRect(90 - wide, 135 + tall, wide * 2, 1);
        }
        function drawBossBar(g) {
            const b = g.boss, calm = stillMotion.matches; if (b.def.bar?.(ctx, b, world.palette.bullet, b.t, calm)) return;
            if (b.def.title) { const own = b.def.title(b, b.t, calm), letters = window.ShooterLetters, text = own?.text || plainText(b.def.name); letters.write(ctx, text, Math.min(90, W - letters.wide(text) / 2 - 2), 16, '#fff6d8', own || {}); }
            const from = b.def.checkpoint || 0, n = b.def.phases.length - from, at = b.phase - from, wide = Math.floor((W - 20 - (n - 1) * 2) / n);
            for (let i = 0; i < n; i++) {
                const x = 10 + i * (wide + 2), full = i > at ? 1 : i < at ? 0 : Math.max(0, b.hp / b.maxHp);
                ctx.fillStyle = '#07040f'; ctx.fillRect(x - 1, 4, wide + 2, 5);
                ctx.fillStyle = '#4a4266'; ctx.fillRect(x, 5, wide, 3);
                ctx.fillStyle = world.palette.bullet; ctx.fillRect(x, 5, Math.ceil(wide * full), 3);
                ctx.fillStyle = '#fff'; ctx.fillRect(x, 5, Math.ceil(wide * full), 1);
            }
        }

        /* On a phone the sky goes on past the picture, folded back at its edges as in a kaleidoscope. Nothing flies there, so a tall
           screen shows more sky but never more of the fight; it is darker, so that the edges can be seen. */
        let around = null;
        const FOLDS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
        function surround(cols, rows, left, top) {
            if (!cols) { around = null; rim.hidden = true; return; }
            if (around && around.cols === cols && around.rows === rows && around.left === left && around.top === top) return;
            const shade = makeCanvas(cols, rows), c = shade.getContext('2d'), image = c.createImageData(cols, rows);
            for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
                const far = Math.max(left - x, x - left - W + 1, top - y, y - top - H + 1);
                if (far > 0) image.data.set([5, 2, 12, far === 1 ? 205 : 88 + Math.floor(Math.min(3, far / 26) + FOLDS[(y % 4) * 4 + x % 4] / 16) * 28], (y * cols + x) * 4);
            }
            c.putImageData(image, 0, 0);
            around = {cols, rows, left, top, shade}; rim.hidden = false; rim.width = cols; rim.height = rows;
        }
        function drawAround() {
            const {cols, rows, left, top, shade} = around, right = Math.ceil((cols - left) / W), low = Math.ceil((rows - top) / H);
            for (let j = -Math.ceil(top / H); j < low; j++) for (let i = -Math.ceil(left / W); i < right; i++) {
                if (!i && !j) continue;
                const turnX = i & 1 ? -1 : 1, turnY = j & 1 ? -1 : 1;
                edge.setTransform(turnX, 0, 0, turnY, left + (i + (turnX < 0 ? 1 : 0)) * W, top + (j + (turnY < 0 ? 1 : 0)) * H); edge.drawImage(canvas, 0, 0);
            }
            edge.setTransform(1, 0, 0, 1, 0, 0); edge.drawImage(shade, 0, 0);
        }

        function draw(g, time, credits) {
            if (g.world !== world) enter(g.world);
            bosses.wear(g.difficulty === 'abyss'); if (g.stage.kind === 'boss' && !g.boss.dying) bosses.ready(g.stage.boss); // a second set of colors on the highest difficulty, painted while the stage is announced
            const calm = stillMotion.matches, aim = g.stage.intensity;
            intensity += (aim - intensity) * .02; if (calm) intensity = Math.min(intensity, .4);
            sight.scroll = calm ? g.scroll * .1 : g.scroll; sight.beat = g.beat; sight.calm = calm; sight.final = !!g.stage.final; sight.stageKind = g.stage.kind; sight.bossPhase = g.boss.on ? g.boss.phase : 0; sight.ship = g.ship.x; sight.shipY = g.ship.y; sight.dark = !!g.rules.dark; sight.faceless = g.stage.id === 'xl';
            sight.eyes = g.eyes; sight.flowX = calm ? g.flowX * .1 : g.flowX; sight.flowY = calm ? g.flowY * .1 : g.flowY; sight.leanX = g.pullX; sight.flow = calm ? g.flow * .12 : g.flow; sight.held = !!g.rules.room?.held;
            const {def} = g.boss, whole = g.boss.on && (def.fills ? def.fills(g.boss) : def.whole); // it is the picture
            if (whole) g.boss.still = still;
            if (whole) drawWhole(g, time, calm);
            else { sky(ctx, world, time, intensity, sight); world.under?.(ctx, g, time, STATES.SLOT, calm); }
            if (around) drawAround();
            if (g.rules.throat) drawThroat(g);
            drawWells(g, time);
            if (credits) credits.draw(ctx);
            for (const e of g.enemies) if (e.state === STATES.SNARE) drawSnare(g, e, time);
            if (world.holes) drawHoles(g, time, calm);
            for (const e of g.enemies) if (e.state !== STATES.OFF) drawEnemy(e, g, time);
            const deep = g.difficulty === 'abyss'; // the only difficulty where this much was needed
            powerLook.crumbs(ctx, g, world.palette.hues);
            if (g.boss.on && !whole) drawBoss(g.boss, calm);
            if (g.rules.dark) { ctx.globalAlpha = GLOOM; ctx.drawImage(darkness(), Math.round(g.ship.x) - W, Math.round(g.ship.y) - SHIP_Y); ctx.globalAlpha = 1; }
            if (g.boss.on && g.boss.warn && g.state === 'play') drawWarn(g.boss, calm);
            drawBeams(g);
            if (g.out) { drawBossBar(g); return; } // the ship, its shots and what falls are over the page now: drawOutside
            effects.draw(ctx, g.ship, quiet, deep ? .2 : .35);
            for (const item of g.items) if (item.on) help(items[item.kind].plain[0], item.x, item.y + Math.round(Math.sin(item.t * 5)), time);
            squadLook.strays(ctx, g, time, sight.calm, help);
            drawShip(g, time);
            if (whole) def.over?.(ctx, g.boss, g.boss.t, calm);
            powerLook.shots(ctx, g, world.palette.hues);
            const bolts = g.ship.ships > 1 ? slimLooks : shotLooks;
            for (const s of g.shots) if (s.on && !s.p.look) stamp(bolts[s.hue > 0 ? 1 : 0][s.beat ? 1 : 0], s.x, s.y);
            lunaLook.draw(ctx, g, time, sight.calm);
            const shard = g.boss.on && def.shard; // shots with a shape of their own
            if (shard && def.under) for (const b of g.bullets) if (b.on) def.under(ctx, b);
            for (const b of g.bullets) if (b.on) { if (shard && deep && g.ship.ships > 1 && g.power.a && g.stage.id === 'xg') { // here the boss's shots flash together with the fleet's
                    ctx.globalAlpha = .5; def.shard(ctx, b, g.boss); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 2, 2);
                } else if (shard) def.shard(ctx, b, g.boss); else place(b.size > 1 ? ball : dot, b.x, b.y, g.rules.wrap); }
            for (const p of pops) if (p.t < 1) drawNumber(p);
            if (note.t < 1.5) drawNote(g);
            if (whole && g.boss.entering <= 0) def.top?.(ctx, g.boss);
            if (g.time - g.tuned < 1) warmUp(g.time - g.tuned, calm);
            if (g.outcome && g.state === 'clear') { ctx.globalAlpha = steps(g.timer / 1.6); ctx.fillStyle = '#030205'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } // the set warms up
            if (g.rules.swallow && g.state !== 'clear') drawTeeth(g);
            if (g.rules.time && g.state === 'play') drawTime(g);
            if (g.boss.on && !g.boss.dying && !(whole && g.boss.last?.off)) drawBossBar(g);
            if (g.ship.dead > 0 || g.state === 'over' || g.state === 'clear' && g.outcome || g.boss.on && g.boss.off) return;
            if (!g.boss.on || !g.boss.def.orb?.(ctx, g.boss, g.ship.x, g.ship.y)) shine('orb', g, time); // over everything: the one place that can be hit
        }

        return {
            draw(...now) { draw(...now); window.Arcade?.tube.glow(canvas); }, drawOutside, surround, prepare: enter,
            fit(width, height) {
                const ratio = window.devicePixelRatio || 1, room = Math.min(width / W, height / H) * ratio, scale = (room < 1 ? room : Math.floor(room)) / ratio;
                if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
                canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
                canvas.parentElement.style.setProperty('--pixel', `${scale}px`); window.Arcade?.tube.lay(canvas.parentElement, scale);
                return scale;
            },
            show(event, g) {
                effects.event(event, g);
                if (event.type === 'kill' || event.type === 'bossPart') world?.ripple?.(event.x, event.y, event.type === 'kill' ? 1 : 2);
                if (event.type === 'mix' || event.type === 'item' || event.type === 'captured' || event.type === 'fuse') { const p = (event.type === 'mix' ? MIXTURES : event.type === 'item' ? POWERS : FIGHTERS)[event.role]; note.text = plainText(p.name); note.ink = event.type === 'mix' || event.type === 'fuse' ? '#ffd93d' : '#ffffff'; note.t = event.type === 'item' ? .5 : 0; }
                if (event.type === 'luna' || event.type === 'lunaSeen' && event.role) { note.text = plainText(event.role || window.ShooterLuna.name); note.ink = '#ffbe70'; note.t = event.role ? -1.2 : 0; }
                if (event.type === 'bossDown') world?.ripple?.(event.x, event.y, 2);
                if (event.value >= 200 && (event.type === 'kill' || event.type === 'bossPart' || event.type === 'item' || event.type === 'capsule' || event.type === 'rescue' || event.type === 'captured' || event.type === 'bossDown')) {
                    const p = pops[popAt = (popAt + 1) % pops.length];
                    p.text = String(event.value); p.x = event.x; p.y = event.y - 4; p.t = 0; p.strong = event.beat || event.type !== 'kill';
                }
            },
            step(dt, g) {
                let near = false; for (const b of g.bullets) if (b.on && Math.abs(b.x - g.ship.x) < 46 && Math.abs(b.y - g.ship.y) < 46) { near = true; break; }
                quiet += ((near ? 1 / 3 : 1) - quiet) * Math.min(1, dt * 8);
                effects.step(dt, g, stillMotion.matches); for (const p of pops) if (p.t < 1) p.t += dt * 1.3; note.t += dt;
            },
            clear() { effects.clear(); for (const p of pops) p.t = 1; note.t = 9; intensity = 0; }
        };
    }

    /* Fixed 120 Hz steps. Frame times close to a whole number of steps are rounded, so 60 and 120 Hz screens stay even. */
    function createLoop(tick) {
        let frame = 0, last = 0, spare = 0, owed = 0;
        const run = now => {
            frame = requestAnimationFrame(run);
            let passed = Math.min(.1, Math.max(0, (now - last) / 1000)); last = now;
            const whole = Math.round(passed / STEP);
            if (whole && Math.abs(passed - whole * STEP) < .0016) {
                // Rounding always the same way would make the game slower than its music: more than one part in a hundred is paid back.
                owed += passed - whole * STEP; owed -= Math.sign(owed) * Math.min(Math.abs(owed), passed / 100); passed = whole * STEP;
                if (Math.abs(owed) >= STEP) { const step = Math.sign(owed) * STEP; owed -= step; passed += step; }
            }
            spare += passed;
            let steps = 0;
            while (spare >= STEP - 1e-6) { spare -= STEP; steps++; }
            tick(steps, now / 1000);
        };
        return {
            start() { if (!frame) { last = performance.now(); spare = owed = 0; frame = requestAnimationFrame(run); } },
            stop() { cancelAnimationFrame(frame); frame = 0; },
            get running() { return frame !== 0; }
        };
    }

    /* ---------- The game playing itself ---------- */

    /* Only stages everybody can choose from the start, and no bosses: what comes later is a surprise. */
    const REEL = ['1-2', '3-1', '2-2', '1-3', '3-2', '2-1', '1-1', '3-3'];
    function createDemo(view) {
        const pilot = window.ShooterPilot.create();
        let game, at = Math.floor(Math.random() * REEL.length);
        const next = () => { game = core.createGame({data, seed: Math.floor(Math.random() * 1e9), start: REEL[at = (at + 1) % REEL.length], practice: true}); game.timer = .6; view.clear(); };
        next();
        return {
            get game() { return game; },
            run(steps, time, hidden = false) {
                for (let i = 0; i < steps; i++) { game.step(pilot.fly(game)); if (game.state === 'over' || game.state === 'done') next(); }
                for (let i = 0; i < game.eventCount; i++) view.show(game.events[i], game);
                game.drain(); if (!hidden) { view.step(steps * STEP, game); view.draw(game, time); }
            }
        };
    }
    function attract(host) {
        host.innerHTML = `<div class="kv-marquee" aria-hidden="true"><b>Kaleido<wbr>void</b><span>Strange skies</span><span>Stranger bosses</span><span>Four speeds</span></div><span class="kv-tube"><canvas role="img" aria-label="A space shooter playing itself"></canvas></span>`;
        const canvas = host.querySelector('canvas'), view = createView(canvas), demo = createDemo(view);
        const loop = createLoop((steps, time) => demo.run(steps, time));
        const size = () => {
            const ratio = devicePixelRatio || 1, side = host.querySelector('.kv-marquee').offsetWidth ? 188 : 0, width = host.clientWidth - side;
            if (width <= 0) return;
            // The smallest whole-number size that is still a proper picture.
            let k = Math.ceil(350 / H * ratio); while (k > 1 && W * k / ratio > width) k--;
            view.fit(W * k / ratio + .5, H * k / ratio + .5); host.style.height = `${Math.ceil(H * k / ratio)}px`;
            window.Arcade?.pixels.snap(canvas.parentElement);
            if (!loop.running) view.draw(demo.game, 5);
        };
        window.Arcade.watchSize(size, host); size();
        return {
            start() { if (stillMotion.matches) { canvas.dataset.running = 'false'; view.draw(demo.game, 5); return; } canvas.dataset.running = 'true'; loop.start(); },
            stop() { canvas.dataset.running = 'false'; loop.stop(); }
        };
    }

    /* ---------- Sound: silent until a gesture, and it shares the maze's switch ---------- */

    const sound = {
        context: null, music: null, out: null, muted: setting('mazeMuted') === 'true',
        wake() {
            this.keeper = this.keeper || window.ArcadeAudio?.keep({
                needed: () => state === 'closed' ? null : state !== 'paused' || !!tuning, muted: () => this.muted, playing: () => !!this.music?.samples?.music.playing,
                build: (context, exit) => {
                    this.context = context; this.out = context.createGain(); this.level(); this.out.connect(exit);
                    const from = this.music; this.music = window.ShooterMusic.create(context, this.out, window.ArcadeSamples, from, window.ShooterEars); if (from && this.last) this.music.cue(this.last);
                }
            });
            this.keeper?.wake();
        },
        level() { if (this.out) this.out.gain.setValueAtTime(this.muted ? 0 : .2, this.context.currentTime); },
        rest() { this.music?.hush(); this.keeper?.rest(); },
        speak(who, text) { return !!(this.music && !this.muted && this.keeper.live && this.music.speak(who, text, () => this.muted)); },
        play(type, value, kind) { if (this.music && !this.muted && this.keeper.live) this.music.sound(type, value, kind); },
        hear(game) { if (this.music && !this.muted && this.keeper.live) this.music.hear(game); },
        cue(name) { if (this.music && this.last !== name) { this.last = name; this.music.cue(name); } }
    };
    /* How loud the player wants the music and the effects (js/arcade-volume.js). While a flight is paused its sound sleeps; once one of the two
       is moved it wakes up, the music softly and by a count of its own, until the panel is left. The flight finds its beat again as after a mute. */
    let tuning = 0; const WAITING = .7, volumes = window.ArcadeVolume;
    volumes?.watch(() => { if (state !== 'closed') sound.music?.volume(tuning ? WAITING : 1); });
    const example = volumes?.paced(() => setTimeout(() => { if (state !== 'closed') sound.play('capsule'); }, 60));
    function volumeMoved(kind) {
        if (state === 'paused' && !tuning && !sound.muted) {
            const from = game.beat, {bpm} = game, began = performance.now(), turn = () => sound.music?.sync(from + (performance.now() - began) * bpm / 60000, bpm, !sound.muted);
            tuning = setInterval(turn, 40); sound.hear(null); sound.wake(); sound.music?.volume(WAITING); turn();
        }
        if (kind === 'effects' && volumes.on(kind)) example();
    }
    function endTuning() {
        if (!tuning) return;
        clearInterval(tuning); tuning = 0; sound.music?.sync(0, 1, false); sound.music?.volume(1); if (state === 'paused') sound.rest();
    }

    const THEMED = new Set(['title', 'modes', 'more', 'volume', 'map', 'scores', 'help', 'ending']); // screens that have the theme under them

    /* ---------- The dialog ---------- */

    const board = window.ArcadeScores.create({game: 'shooter'});
    const stageOf = id => STAGES.find(s => s.id === id) || ASIDE.find(s => s.id === id);
    const cleared = new Set((setting('shooterCleared') || '').split(',').filter(id => stageOf(id)));
    const codes = window.ArcadeCodes.create({game: 'shooter', levels: STAGES.map(s => s.id)});
    /* The places beside the road open with a code of their own, or once somebody has been there. The later parts of a fight open with its first. */
    const asideCodes = window.ArcadeCodes.create({game: 'x2', levels: ['x2']}), hushed = stage => !!stage.quiet && !met.has(stage.id), label = stage => hushed(stage) ? stage.quiet[0] : stage.no || stage.id; // quiet: what is said of a place before somebody has been there
    const isAside = id => ASIDE.some(s => s.id === id), codeOf = id => isAside(id) ? asideCodes.code(id) : codes.code(id), isOpen = id => isAside(id) ? asideCodes.isOpen('x2') || met.has(id) : codes.isOpen(id);
    /* A counted run earns the code of every later stage it reaches. */
    const codeLine = () => { const code = game && codeOf(game.stage.id); return code ? `Code for ${label(game.stage)}: ${code}` : ''; };
    /* What this device has seen of the power-ups and what they make together. */
    const saved = (key, all) => new Set((setting(key) || '').split(',').filter(id => all.includes(id)));
    const known = saved('shooterPowers', KINDS), mixed = saved('shooterMixtures', ORDER), fighters = saved('shooterFighters', Object.keys(FIGHTERS)), met = saved('shooterMet', ASIDE.map(s => s.id));
    function learn(set, key, id) { if (set.has(id)) return; set.add(id); setting(key, [...set].join()); }
    const bossOf = stage => data.BOSSES[stage.boss] || data.BEHIND[stage.boss];
    const nameOf = stage => hushed(stage) ? stage.quiet[1] : stage.kind === 'boss' ? bossOf(stage).name : stage.name;
    const worldOf = stage => [...WORLDS, ...PLACES].find(w => w.id === stage.world);
    /* The sky behind the first screen: any open stage. */
    const isOpenStage = s => codes.isOpen(s.id), home = window.ArcadeMenu.createHome({key: 'shooterHome', open: () => STAGES.filter(isOpenStage).map(s => s.id), reached: () => STAGES.filter(s => cleared.has(s.id)).at(-1)?.id});
    let aimed = null; // the stage that was chosen when a finger came down: the first tap on another one only chooses it
    let begun = setting('shooterBegun') === 'true', lastPlace = 0, menu = null;
    let difficulty = setting('shooterDifficulty') in DIFFICULTIES ? setting('shooterDifficulty') : 'drift';
    let autoFire = setting('shooterAutofire') ? setting('shooterAutofire') === 'true' : fingers.matches;
    let ui = null, view, demo, loop, game = null, state = 'closed', from = null, fell = false, drag = 0, lift = 0, padRise = 0, hudKey = '', themed = '', startBest = 0, bannerKey = '', chosen = '1-1', padNow = [false, false, false, false, false], holding = false, holdKey = '';
    const input = {move: 0, climb: 0, drag: 0, lift: 0, reach: 24, fire: false, tap: false, shift: false, fuse: false}, held = {left: false, right: false, up: false, down: false, fire: false, touch: false, still: false, exact: false, two: false}, pressed = {tap: false, shift: false, power: false, fuse: false};

    function build() {
        const dialog = document.createElement('dialog');
        dialog.className = 'kv-dialog'; dialog.setAttribute('aria-labelledby', 'kv-title');
        dialog.innerHTML = `
            <div class="kv-panel">
                <h2 id="kv-title" class="visually-hidden">Kaleidovoid</h2>
                <div class="kv-side">
                    <dl class="kv-stats">
                        <div class="kv-wide"><dt>Score</dt><dd data-hud="score">0</dd></div>
                        <div class="kv-wide"><dt>Best</dt><dd data-hud="best">0</dd></div>
                        <div><dt>Stage</dt><dd data-hud="stage">1-1</dd></div>
                        <div><dt>Ships</dt><dd data-hud="lives">3</dd></div>
                        <div><dt>Chain</dt><dd data-hud="chain">x1</dd></div>
                        <div><dt>Capsules</dt><dd data-hud="capsules">0/${CAPSULES}</dd></div>
                    </dl>
                    <p class="kv-power" data-hud="power" hidden><canvas width="12" height="12"></canvas><canvas width="12" height="12"></canvas><b></b><i></i></p>
                    <div class="kv-squad" data-hud="squad" hidden><ul></ul><button type="button" class="glass-btn" data-act="fuse" hidden>Fuse (F)</button></div>
                    <dl class="kv-keys">
                        <div><dt>Fly</dt><dd>Arrows or WASD</dd></div><div><dt>Fire</dt><dd>Space (hold)</dd></div>
                        <div class="kv-color-key" hidden><dt>Color</dt><dd>Shift or X</dd></div><div class="kv-hold-key" hidden><dt>Hold fire</dt><dd>C</dd></div><div><dt>Pause</dt><dd>P or Esc</dd></div>
                    </dl>
                    <div class="kv-hold"><button type="button" class="glass-btn" data-act="hold" aria-pressed="false" hidden>Hold fire</button></div>
                    <div class="kv-tools">
                        <button type="button" class="glass-btn" data-act="pause">Pause</button>
                        <button type="button" class="glass-btn" data-act="mute" aria-pressed="false" aria-label="Sound on" title="Sound on (M)"><i class="arcade-sound" aria-hidden="true"></i></button>
                        <button type="button" class="glass-btn" data-act="close">Close</button>
                    </div>
                </div>
                <canvas class="kv-around" aria-hidden="true" hidden></canvas>
                <div class="kv-stage" tabindex="0" role="application" aria-label="Space shooter. Arrow keys or W, A, S, D fly in every direction, Space fires, Shift changes color, F fuses two fighters, P pauses.">
                    <canvas aria-hidden="true"></canvas>
                    <div class="kv-banner" hidden><strong></strong><span></span><p></p></div>
                    <p class="kv-hint" hidden></p>
                    <div class="kv-screen" hidden></div>
                </div>
                <div class="kv-pad"><p></p><button type="button" class="glass-btn" data-act="shift" hidden>Change color</button><button type="button" class="glass-btn" data-act="fuse" hidden>Fuse</button><button type="button" class="glass-btn" data-act="hold" aria-pressed="false" hidden>Hold fire</button></div>
                <canvas class="kv-outside" aria-hidden="true" hidden></canvas>
                <p class="visually-hidden" role="status" data-hud="status"></p>
            </div>`;
        document.body.append(dialog);
        window.HomeGlass?.add(dialog.querySelector('.kv-panel'), 'dialog');
        const find = s => dialog.querySelector(s), part = n => find(`[data-hud="${n}"]`);
        ui = {dialog, panel: find('.kv-panel'), side: find('.kv-side'), stage: find('.kv-stage'), screen: find('.kv-screen'), banner: find('.kv-banner'), hint: find('.kv-hint'), pad: find('.kv-pad'), outside: find('.kv-outside'), holdKey: find('.kv-hold-key'), pause: find('[data-act="pause"]'), mute: find('[data-act="mute"]'), shift: find('[data-act="shift"]'), holds: [...dialog.querySelectorAll('[data-act="hold"]')], tip: find('.kv-pad p'),
            score: part('score'), best: part('best'), stageName: part('stage'), lives: part('lives'), chain: part('chain'), capsules: part('capsules'), power: part('power'), squad: part('squad'), fuses: [...dialog.querySelectorAll('[data-act="fuse"]')], status: part('status')};
        ui.colorKey = find('.kv-color-key');
        const icon = trimmed(squadLook.plain('', 1, 0, 0, 0, 0, '', 0)), fitIcon = () => ui.lives.style.setProperty('--ship-step', `${icon.width / devicePixelRatio}px`); // one device pixel to each of the picture's
        ui.lives.style.setProperty('--ship', `url(${icon.toDataURL()})`); fitIcon(); window.Arcade?.pixels?.onChange(fitIcon);
        view = createView(find('.kv-stage canvas'), find('.kv-around')); demo = createDemo(view); loop = createLoop(tick);
        ui.screen.addEventListener('pointerdown', () => { aimed = chosen; }, true); ui.screen.addEventListener('keydown', () => { aimed = null; }, true);
        shown.ship = squadLook.plain('', 1, 0, 0, 0, 0, '', 0);
        menu = window.ArcadeMenu.create({screen: ui.screen, look: window.ShooterMenu.create(), motion: stillMotion, info: () => shown, cue: () => sound.play('menu'),
            frame: () => { const read = name => parseFloat(ui.stage.style.getPropertyValue(name)) || 0; return {el: ui.stage, pixel: read('--pixel'), x: read('--play-x'), y: read('--play-y'), W, H}; },
            change: (by, name) => { if (name === 'title') window.Arcade?.change('shooter', window.Arcade.neighbour('shooter', by), by); }});
        dialog.addEventListener('keydown', onKey); dialog.addEventListener('keyup', onKeyUp);
        dialog.addEventListener('cancel', event => { event.preventDefault(); back(); });
        dialog.addEventListener('close', onClosed);
        dialog.addEventListener('click', event => { const target = event.target.closest('[data-act]'); if (target) act(target.dataset.act, target.dataset.value, target, event); });
        hold(); watch();
        window.Arcade.watchSize(fit, ui.side);
        window.addEventListener('resize', () => { if (state !== 'closed') fit(); });
        window.Arcade?.pixels.onChange(() => { if (state !== 'closed') fit(); }); ui.panel.addEventListener('animationend', event => { if (event.target === ui.panel) fit(); });
        document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); if (state !== 'closed') { loop.stop(); sound.rest(); } } else if (state !== 'closed' && state !== 'paused') loop.start(); });
        window.addEventListener('blur', pause); window.addEventListener('pagehide', pause);
    }

    /* Fingers and mouse: drag anywhere on the screen, one to one. The first finger flies, the others tap and change color.
       A new touch fires at once, so tapping can hit the beat. */
    const fingersDown = new Map(), flying = event => state === 'playing' && !event.target.closest('button');
    let flown = setting('shooterFlown') === 'true', travelled = 0;
    function hold() {
        ui.dialog.addEventListener('pointerdown', event => {
            if (!flying(event)) return;
            if (event.isPrimary) fingersDown.clear();
            fingersDown.set(event.pointerId, {x: event.clientX, y: event.clientY});
            pressed.tap = true; held.touch = true; held.two = fingersDown.size > 1;
            try { ui.panel.setPointerCapture(event.pointerId); } catch (error) { /* the finger is already gone */ }
        });
        ui.dialog.addEventListener('pointermove', event => {
            const from = fingersDown.get(event.pointerId);
            if (from === undefined) return;
            const scale = 1.15 / (parseFloat(ui.stage.style.getPropertyValue('--pixel')) || 2), dx = event.clientX - from.x, dy = from.y - event.clientY;
            from.x = event.clientX; from.y = event.clientY;
            if (fingersDown.keys().next().value !== event.pointerId) return;
            drag += dx * scale; lift += dy * scale;
            if (!flown && (travelled += Math.hypot(dx, dy)) > 30) { flown = true; setting('shooterFlown', 'true'); }
        });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) ui.dialog.addEventListener(type, event => { fingersDown.delete(event.pointerId); held.touch = fingersDown.size > 0; held.two = fingersDown.size > 1; });
        // Browsers make no click of a second finger, so Pause, sound and Fuse are pressed here while the first one flies.
let thumb = false; // came down while the first one flew, even if that one lifts sooner
        ui.side.addEventListener('pointerdown', () => { thumb = state === 'playing' && fingersDown.size > 0; });
        ui.side.addEventListener('touchend', event => { const button = event.target.closest('button'); if (button && thumb && state === 'playing') { thumb = false; event.preventDefault(); button.click(); } }, {passive: false});
        ui.shift.addEventListener('pointerdown', event => { event.preventDefault(); pressed.shift = true; });
        ui.fuses[1].addEventListener('pointerdown', event => { event.preventDefault(); pressed.fuse = true; });
        ui.pad.querySelector('[data-act="hold"]').addEventListener('pointerdown', event => { event.preventDefault(); holdFire(!holding); });
        ui.stage.addEventListener('contextmenu', event => event.preventDefault());
        ui.dialog.addEventListener('touchmove', event => { if (state === 'playing') event.preventDefault(); }, {passive: false});
        ui.dialog.addEventListener('touchstart', event => { if (flying(event)) event.preventDefault(); }, {passive: false}); // or Safari takes it for its back gesture or a zoom
    }
    function watch() {
        window.Arcade?.swipe(ui.screen, by => { if (state === 'title') window.Arcade.change('shooter', window.Arcade.neighbour('shooter', by), by); });
    }
    /* Any standard pad: stick or cross flies, A fires, B or X changes colour, a shoulder button fuses, Start pauses. */
    let padSeen = false;
    window.addEventListener('gamepadconnected', () => { padSeen = true; });
    /* Whatever is held as the flight begins was pressed for the menu: it counts only once it is pressed again. */
    function holdPad() {
        const pad = navigator.getGamepads?.().find?.(Boolean); if (!pad) return; padSeen = true;
        const on = i => !!pad.buttons[i]?.pressed; [on(0) || on(7), on(1) || on(2), on(9), on(3), on(8), on(4) || on(5)].forEach((down, i) => { padNow[i] = down; });
    }
    function readPad() {
        padRise = 0;
        if (!padSeen) return 0;
        const pad = navigator.getGamepads?.().find?.(Boolean);
        if (!pad) return 0;
        const on = i => !!pad.buttons[i]?.pressed, fire = on(0) || on(7), shift = on(1) || on(2), start = on(9), still = on(3);
        if (fire && !padNow[0]) pressed.tap = true;
        if (shift && !padNow[1]) pressed.shift = true;
        if ((on(4) || on(5)) && !padNow[5]) pressed.fuse = true;
        padNow[5] = on(4) || on(5);
        if (start && !padNow[2]) pauseOrPower();
        if (on(8) && !padNow[4]) act('mute');
        padNow[0] = fire; padNow[1] = shift; padNow[2] = start; padNow[3] = still; padNow[4] = on(8);
        padRise = Math.abs(pad.axes[1]) > .25 ? -pad.axes[1] : (on(12) ? 1 : 0) - (on(13) ? 1 : 0);
        const x = Math.abs(pad.axes[0]) > .25 ? pad.axes[0] : (on(15) ? 1 : 0) - (on(14) ? 1 : 0);
        return x;
    }

    /* A screen that is still a plain page has no drawn menu to read the pad: here the cross goes from button to button, the first button presses, the second goes back. */
    function padOnPage(name) {
        let was = null; requestAnimationFrame(function look() {
            if (state !== name || menu.m.name || !ui.dialog.open) return;
            requestAnimationFrame(look); const pad = navigator.getGamepads?.().find?.(Boolean); if (!pad) return;
            const on = i => !!pad.buttons[i]?.pressed, [x = 0, y = 0] = pad.axes, now = [on(14) || x < -.5 || on(12) || y < -.5, on(15) || x > .5 || on(13) || y > .5, on(0) || on(9), on(1)], old = was, hit = i => now[i] && !old[i]; was = now; if (!old || warning.leaving) return;
            const list = [...ui.screen.querySelectorAll('button:not(:disabled), a[href]')].filter(el => el.offsetParent), at = list.indexOf(document.activeElement), way = hit(1) ? 1 : hit(0) ? -1 : 0;
            if (way && list.length > 1) list[at < 0 ? 0 : (at + way + list.length) % list.length].focus(); else if (way) ui.screen.scrollBy({top: way * ui.screen.clientHeight * .6});
            if (hit(2)) (at < 0 ? list[0] : list[at])?.click(); else if (hit(3)) back();
        });
    }

    const LEFTS = new Set(['arrowleft', 'a']), RIGHTS = new Set(['arrowright', 'd']), UPS = new Set(['arrowup', 'w']), DOWNS = new Set(['arrowdown', 's']), FIRES = new Set([' ', 'z', 'j']), SHIFTS = new Set(['shift', 'x', 'k']), STILLS = new Set(['c']), FUSES = new Set(['f']);
    function onKey(event) {
        const key = event.key.toLowerCase();
        event.stopPropagation(); // the page has its own key sequences
        if (!event.ctrlKey && !event.metaKey && !event.altKey && state !== 'playing' && menu.key(event)) return;
        if (key === 'tab') {
            const stops = [...ui.dialog.querySelectorAll('button, input, [tabindex="0"]')].filter(el => !el.disabled && el.offsetParent !== null && !(el === ui.stage && !ui.screen.hidden));
            const at = stops.indexOf(document.activeElement), by = event.shiftKey ? -1 : 1;
            event.preventDefault(); stops[at < 0 ? 0 : (at + by + stops.length) % stops.length]?.focus();
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if ((state === 'ending' || state === 'map') && event.repeat && (key === 'enter' || key === ' ')) { event.preventDefault(); return; } // still held from before
        if (key === 'escape') { event.preventDefault(); if (!event.repeat) back(); return; }
        if (key === 'p' && (state === 'playing' || state === 'paused') && !event.repeat) { event.preventDefault(); pauseOrPower(); return; }
        if (key === 'm' && !event.repeat) { event.preventDefault(); act('mute'); return; }
        if (state === 'playing') {
            if (key === 'enter' && game.state === 'credits') { event.preventDefault(); skipCredits = true; return; }
            if (document.activeElement !== ui.stage && key === ' ') return; // a focused button keeps its own Space
            if (LEFTS.has(key)) held.left = true; else if (RIGHTS.has(key)) held.right = true; else if (UPS.has(key)) held.up = true; else if (DOWNS.has(key)) held.down = true;
            else if (FIRES.has(key)) { held.fire = true; if (!event.repeat) pressed.tap = true; }
            else if (SHIFTS.has(key)) { held.exact = true; if (!event.repeat) pressed.shift = true; }
            else if (FUSES.has(key)) { if (!event.repeat) pressed.fuse = true; }
            else if (STILLS.has(key)) held.still = true;
            else if (!['pageup', 'pagedown', 'home', 'end'].includes(key)) return;
            event.preventDefault();
        } else if (['pageup', 'pagedown', 'home', 'end'].includes(key)) event.preventDefault();
    }
    function onKeyUp(event) {
        const key = event.key.toLowerCase();
        if (LEFTS.has(key)) held.left = false; if (RIGHTS.has(key)) held.right = false; if (UPS.has(key)) held.up = false; if (DOWNS.has(key)) held.down = false; if (FIRES.has(key)) held.fire = false; if (STILLS.has(key)) held.still = false; if (SHIFTS.has(key)) held.exact = false;
    }
    const letGo = () => { held.left = held.right = held.up = held.down = held.fire = held.touch = held.still = held.exact = held.two = false; pressed.tap = pressed.shift = pressed.fuse = false; drag = lift = 0; fingersDown.clear(); };

    /* ---------- Screens ---------- */

    const lunaPlace = name => name !== 'over' ? {title: 'title', map: 'map', ending: 'ending'}[name] : game.state === 'ending' ? 'ending' : fell ? 'boss' : 'lost'; // fell: a boss was beaten since the last end
    function showScreen(name, html, focus, look = name) { // look: another drawing for a screen inside this one
        endTuning(); drawing = look; state = name; ui.dialog.dataset.state = name;
        ui.screen.className = `kv-screen is-${name}`; ui.screen.innerHTML = html; ui.screen.hidden = false; ui.banner.hidden = ui.hint.hidden = true; bannerKey = hintKey = '';
        ui.pause.disabled = name !== 'paused'; ui.pause.textContent = name === 'paused' ? 'Resume' : 'Pause';
        ui.pad.classList.toggle('is-idle', name !== 'paused');
        if (name !== 'paused') { ui.power.hidden = ui.squad.hidden = true; for (const b of ui.fuses) b.hidden = true; }
        ui.screen.scrollTop = 0;
        const place = ui.screen.querySelector('[data-act="view"]'); if (place) if (window.ArcadeView) window.ArcadeView.button(place); else place.remove();
        const target = ui.screen.querySelector(focus || '[data-act]');
        target?.focus({preventScroll: true});
        window.ArcadeLuna?.visit(ui.screen, 'kaleidovoid', lunaPlace(name), {grow: name === 'over' || name === 'ending'});
        fit(); queueMicrotask(() => { if (state === name && drawing === look) { if (!menu.show(look)) padOnPage(name); snug(); } }); // some screens add their table or list right after this
    }
    let drawing = '';
    const button = (name, text, more = '', primary = false) => `<button type="button" class="glass-btn${primary ? ' glass-btn-primary' : ''}" data-act="${name}" ${more}>${text}</button>`;

    function toTitle(focus) {
        game = null; showBest(); themed = ''; window.Arcade?.theme.restore();
        showScreen('title', `
            <div class="arcade-bar kv-cabinet"></div>
            <p class="kv-logo">Kaleidovoid</p>
            <p class="kv-line">${fingers.matches ? autoFire ? 'Drag one finger anywhere to fly. The ship fires by itself.' : 'Drag one finger anywhere to fly.' : 'One small ship, and more sky than there should be.'}</p>
            <div class="kv-actions">${button('modes', `Difficulty: ${DIFFICULTIES[difficulty].name}`)}${button('map', 'Level select')}${button('play', 'Play', '', true)}${button('scores', 'High scores')}${button('more', 'More')}${button('sky', `Home sky: ${worldOf(STAGES.find(s => s.id === home.id)).name}`)}</div>`, '[data-act="play"]');
        if (window.Arcade) window.Arcade.selector(ui.screen.querySelector('.kv-cabinet'), 'shooter');
        if (focus) ui.screen.querySelector(`[data-step="${focus === 'previous' ? -1 : 1}"]`)?.focus({preventScroll: true});
        loop.start(); sound.cue('title'); begun = true; setting('shooterBegun', 'true');
    }
    function toModes() {
        showScreen('modes', `<h3>Difficulty</h3><div class="kv-modes" role="group" aria-label="Difficulty">${Object.entries(DIFFICULTIES).map(([id, d]) => button('mode', `${d.name}<span class="visually-hidden">. ${d.line}</span>`, `data-value="${id}" aria-pressed="${id === difficulty}"`)).join('')}</div><div class="kv-actions">${button('title', 'Back')}</div>`, `[data-value="${difficulty}"]`);
    }
    /* What is not needed for the first game. */
    /* Music and effects, from More or from a pause; a pause it stays. */
    function toVolume() {
        const paused = state === 'paused';
        showScreen(paused ? 'paused' : 'volume', `<h3>Sound</h3>${button('back', 'Back')}`, '', 'volume'); ui.screen.append(volumes.panel(volumeMoved)); ui.screen.querySelector('[role="slider"]').focus({preventScroll: true});
    }
    function fromVolume() { if (state === 'paused') showPause(); else toMore(); ui.screen.querySelector('[data-act="volume"]')?.focus({preventScroll: true}); }
    function toMore() {
        showScreen('more', `<h3>More</h3><div class="kv-actions">${button('help', 'How to play')}${button('mixtures', 'Mixtures')}${volumes ? button('volume', 'Sound') : ''}${button('auto', '', `aria-pressed="${autoFire}"`)}${button('warning', 'Seizure warning')}${window.ArcadeApp?.offer ? button('app', window.ArcadeApp.offer) : ''}${button('title', 'Back')}</div>`);
        showAuto();
    }
    /* What the drawings of the menus ask about (js/shooter-menu.js). */
    const bright = (hex, least) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), k = Math.max(1, least / Math.max(...v)); return `#${v.map(n => Math.min(255, Math.round(n * k)).toString(16).padStart(2, '0')).join('')}`; };
    const calmSight = {W, H, scroll: 0, beat: 0, calm: false, final: false, stageKind: '', bossPhase: 0, ship: W / 2, shipY: SHIP_Y, dark: false, eyes: null, flowX: 0, flowY: 0, leanX: 0, held: false, flow: 0}, prepared = new Set();
    function paintSky(ctx, id, time) {
        const own = [...WORLDS, ...PLACES].find(w => w.id === id), world = packs.ready(id) ? own : WORLDS.find(w => w.id === ASIDE.find(s => s.world === id).home); // a place that is not here yet has the sky before it
        if (!prepared.has(world.id)) { prepared.add(world.id); world.prepare?.(makeCanvas); }
        calmSight.scroll = time * 16; calmSight.beat = time * world.bpm / 60; calmSight.calm = stillMotion.matches; sky(ctx, world, time, .4, calmSight);
    }
    const shown = {
        muted: () => sound.muted,
        get touch() { return fingers.matches; }, ship: null, chosen: '', score: 0, chain: 0, place: 0, difficulties: Object.entries(DIFFICULTIES).map(([id, {name, lives}]) => ({id, name, lives})),
        get frame() { return canvasElement(); }, get run() { return game; }, get first() { return !begun; }, get best() { return board.best(); }, get rows() { return board.list(); }, get difficulty() { return difficulty; }, get home() { return home.id; },
        get stage() { return game?.stage.id || home.id; }, get label() { return label(stageOf(this.stage)); }, get won() { return !!game && game.state === 'ending'; }, get more() { return !codes.isOpen(STAGES.at(-1).id); },
        get hues() { const {palette} = worldOf(stageOf(state === 'over' ? this.stage : home.id)); return [palette.bullet, palette.hues[0], palette.hues[1], bright(palette.primary, 210), bright(palette.secondary, 210)]; },
        get worlds() { return WORLDS.filter(w => STAGES.some(s => s.world === w.id && codes.isOpen(s.id))).map(w => ({id: w.id, name: w.name, hue: bright(w.palette.primary, 210), stops: STAGES.filter(s => s.world === w.id).map(s => ({id: s.id, name: nameOf(s), kind: s.kind, high: s.id.endsWith('+'), open: codes.isOpen(s.id), cleared: cleared.has(s.id)}))})).concat(PLACES.map(place => ({id: place.id, name: place.name, hue: bright(place.palette.primary, 210), stops: ASIDE.filter(s => (s.place || s.world) === place.id && isOpen(s.id)).map(s => ({id: s.id, label: label(s), name: nameOf(s), kind: s.kind, high: false, open: true, cleared: cleared.has(s.id)}))})).filter(place => place.stops.length)); },
        ending: 'marble', fighter: id => squadLook.picture(id), met: id => fighters.has(id),
        choose: id => choose(id), sky: paintSky, scene(ctx, id, time) { paintSky(ctx, stageOf(id).world, time); }
    };

    /* The map: a road through the skies. Three are open; codes open the rest, and nothing says how many there are. */
    function toMap(news = '') {
        const known = WORLDS.filter(world => STAGES.some(s => s.world === world.id && codes.isOpen(s.id)));
        const stop = (s, world) => {
            const name = `${world.name}, ${s.aside ? '' : `stage ${s.id.replace('+', ' high road')}: `}`, kind = `kv-stop is-${s.kind}${s.id.endsWith('+') ? ' is-high' : ''}`;
            return isOpen(s.id) ? `<button type="button" class="${kind}${cleared.has(s.id) ? ' is-cleared' : ''}" data-act="stop" data-value="${s.id}" aria-label="${name}${nameOf(s)}${cleared.has(s.id) ? ', cleared' : ''}"><i></i></button>` :
                `<span class="kv-lock" data-act="locked" data-stage="${s.id}"><button type="button" class="${kind} is-locked" data-value="${s.id}" disabled aria-label="${name}locked. It needs a code."><i></i></button></span>`; // a locked button hears no click, but what lies round it does
        };
        const row = (world, sign, stages, more = '') => `<li class="${more}" style="--sky:${world.palette.primary};--glow:${world.palette.secondary}"><span class="kv-sky"><b>${sign}</b> ${world.name}</span><span class="kv-road">${stages.map(s => stop(s, world)).join('')}</span></li>`;
        const rows = known.map((world, w) => row(world, w + 1, STAGES.filter(s => s.world === world.id), w === 7 ? 'is-after' : '')).join('') + PLACES.map(place => row(place, '+', ASIDE.filter(s => (s.place || s.world) === place.id && isOpen(s.id)), 'is-after')).filter(li => li.includes('kv-stop')).join('') + (codes.isOpen(STAGES.at(-1).id) ? '' : '<li class="is-locked"><span class="kv-sky"><b aria-hidden="true">?</b><span class="visually-hidden">Something more. It needs a code.</span></span><span class="kv-road"></span></li>');
        showScreen('map', `
            <h3>Level select</h3>
            <p class="kv-note">A run may start anywhere that is open. Its score starts at zero.</p>
            <ol class="kv-map">${rows}</ol>
            <p class="kv-legend"><b><span class="is-formation"></span>Fight</b> <b><span class="is-scroll"></span>Flight</b> <b><span class="is-dance"></span>Dance</b> <b><span class="is-boss"></span>Boss</b></p>
            <p class="kv-pick" role="status"></p>
            <div class="kv-actions">${button('from', 'Start', '', true)}${button('hang', 'Home sky')}${button('title', 'Back')}</div>`, `[data-value="${chosen}"]`);
        const form = window.ArcadeCodes.form(unlock);
        ui.screen.querySelector('.kv-map').before(form.element); form.tell(news);
        fetching = ''; choose(chosen);
    }
    function unlock(text) {
        choose(chosen); // what was said about a locked stage is over: now the code has the word
        if (asideCodes.enter(text)) { chosen = ASIDE[0].id; sound.play('perfect'); toMap(`${worldOf(ASIDE[0]).name} is open.`); return ''; }
        const id = codes.enter(text);
        if (!id) return text.trim() ? 'That code opens nothing.' : 'Type a code first.';
        chosen = id; sound.play('perfect'); toMap(`Every stage up to ${id} is open.`);
        return '';
    }
    /* What the level select has to say stands next to its buttons, which are always in sight. */
    function tell(text, wrong = false) {
        const at = ui.screen.querySelector('.kv-pick') || ui.screen.querySelector('.kv-note'); ui.status.textContent = at ? '' : text;
        if (at) { at.textContent = text; at.classList.toggle('is-wrong', wrong); }
    }
    function choose(id) {
        chosen = shown.chosen = id; const stage = stageOf(id);
        const hang = ui.screen.querySelector('[data-act="hang"]'); if (hang) { hang.setAttribute('aria-pressed', String(home.id === id)); hang.disabled = !!stage.aside; } // the start screen keeps to the skies everybody knows
        for (const stop of ui.screen.querySelectorAll('.kv-stop')) stop.toggleAttribute('data-chosen', stop.dataset.value === id);
        tell(stage.aside ? `${worldOf(stage).name}: ${nameOf(stage)}` : `${id} ${nameOf(stage)}`);
        ready();
    }
    let fetching = '';
    function ready() { const go = ui.screen.querySelector('[data-act="from"]'); if (go) { go.textContent = fetching ? 'Loading' : 'Start'; go.setAttribute('aria-busy', String(!!fetching)); } }
    /* The files of a place that is not here yet. Whoever chooses something else meanwhile is not carried off. */
    const SLOW = 12000, packOf = stage => stage.place || stage.world; // Uncle Static stands in the tenth sky, but his files are with the others behind the glass
    function fetchFor(id) {
        if (fetching === id) return;
        const mine = fetching = id, here = state, still = () => fetching === mine && state === here; ready(); tell(`Loading ${nameOf(stageOf(id))}.`);
        const late = setTimeout(() => { if (still()) tell('This is taking long. Is there a connection?', true); }, SLOW);
        packs.fetch(packOf(stageOf(id))).then(() => { clearTimeout(late); if (still()) { fetching = ''; begin(id); } }, () => { clearTimeout(late); if (still()) { fetching = ''; ready(); tell('This stage could not be loaded. Check the connection and press Start again.', true); } });
    }
    function toScores(place = 0) {
        shown.place = place;
        showScreen('scores', `<h3>High scores</h3><div class="kv-board"></div><div class="kv-actions">${lost() ? button('continue', 'Continue', '', true) : place ? button('new', 'New game', '', true) : ''}${lost() ? button('end', 'Back') : button('title', 'Back')}</div>`);
        ui.screen.querySelector('.kv-board').append(window.ArcadeScores.table(board.list(), {place}));
    }
    const topic = (id, text) => `<button type="button" class="kv-topic" data-act="topic" data-value="${id}">${text}</button>`;
    function toHelp() {
        showScreen('help', `
            <h3>How to play</h3>
            <ul class="kv-help">
                <li>${topic('fly', 'Fly')} ${fingers.matches ? 'Drag anywhere.' : 'Arrow keys, or W, A, S and D. Hold Space to fire.'} Hits pay more the further forward you are. Only the small light in the middle of your ship can be hit.</li>
                <li>${topic('chain', 'Chain')} Quick hits in a row pay up to eight times as much. Getting hit ends it.</li>
                <li>${topic('beat', 'Beat')} From the second sky on, a fresh ${fingers.matches ? 'tap' : 'press'} on the beat scores double.</li>
                <li>${topic('captors', 'Captors')} Shoot one down, and the fighter it holds flies beside you.</li>
                <li>${topic('fuse', 'Fuse')} ${fingers.matches ? 'The Fuse button' : 'F'} turns two captured fighters into one of another kind.</li>
                <li>${topic('power', 'Power-ups')} Catch a second one while the first still works, and they mix.</li>
                <li>${topic('capsules', 'Capsules')} Two open the high road at the next fork: harder, and worth more.</li>
            </ul>
            <div class="kv-actions">${button('auto', '', `aria-pressed="${autoFire}"`)}${button('title', 'Back', '', true)}</div>`);
        showAuto();
    }
    /* A picture on the page, as large as its pixels say (css/shooter.css). */
    const sized = c => { c.classList.add('kv-icon'); c.style.setProperty('--w', c.width); c.style.setProperty('--h', c.height); return c; };
    /* A power-up as a picture. */
    function icon(kind, to) {
        const c = sized(to || makeCanvas(12, 12)), ctx = c.getContext('2d'), art = look(`item-${kind}`, ['#ffffff', '#ffffff']).plain[0];
        ctx.clearRect(0, 0, 12, 12); if (kind) ctx.drawImage(art, 1, 1);
        return c;
    }
    /* Both parts of the page are the same kind of list: what was found, and what each thing is made of. */
    const PARTS = {power: {all: ORDER, of: MIXTURES, bits: POWERS, found: mixed, known, art: kind => icon(kind)}, fighter: {all: [...Object.keys(FAMILIES), ...Object.keys(FUSED)], of: FIGHTERS, bits: FAMILIES, found: fighters, known: fighters, art: kind => face(kind)}};
    const partOf = id => FIGHTERS[id] ? PARTS.fighter : PARTS.power, madeOf = id => { const parts = id.split('+'); return parts.length < 2 ? '' : parts[0] === parts[1] ? `two of ${partOf(id).bits[parts[0]].name}` : parts.map(k => partOf(id).bits[k].name).join(' and '); };
    const hinted = id => id.includes('+') && id.split('+').some(k => partOf(id).known.has(k));
    function toMixtures() {
        const list = (part, label) => `<div class="kv-mixtures" role="group" aria-label="${label}">${part.all.map(id => {
            const found = part.found.has(id), {name} = part.of[id], of = madeOf(id);
            return `<button type="button" class="kv-mix${found ? ' is-found' : hinted(id) ? ' is-hinted' : ''}" data-act="mixture" data-value="${id}" aria-label="${found ? `${name}${of && `: ${of}`}` : hinted(id) ? `Not found yet: ${of}` : 'Not found yet'}"><span></span>${found ? `<b>${name.replace('Kaleidoscope', 'Kaleido\u00adscope').replace('Gatekeeper', 'Gate\u00adkeeper').replace('Sleepwalker', 'Sleep\u00adwalker')}</b>` : ''}</button>`;
        }).join('')}</div>`;
        showScreen('mixtures', `
            <h3>Mixtures</h3>
            <p class="kv-note">Catch a second power-up while the first still works, and they mix. Found: ${mixed.size} of ${ORDER.length}.</p>
            ${list(PARTS.power, 'Mixtures of power-ups')}
            <h3>Fighters</h3>
            <p class="kv-note">Shoot down a captor to win the fighter it holds. Two of them can be fused. Found: ${fighters.size} of ${PARTS.fighter.all.length}.</p>
            ${list(PARTS.fighter, 'Captured and fused fighters')}
            <div class="kv-foot"><p class="kv-pick" role="status"></p><div class="kv-actions">${button('leaf', 'Previous', 'data-value="-1"')}${button('leaf', 'Next', 'data-value="1"')}${button('title', 'Back', '', true)}</div></div>`, '[data-act="title"]');
        for (const b of ui.screen.querySelectorAll('.kv-mix')) {
            const id = b.dataset.value, part = partOf(id), found = part.found.has(id), at = b.firstElementChild;
            if (found && part === PARTS.fighter) at.append(face(id)); else if (found || hinted(id)) at.append(...id.split('+').map(part.art)); else at.textContent = '?';
        }
        for (const type of ['focusin', 'pointermove']) ui.screen.addEventListener(type, pickMixture);
        showMixture(ORDER.find(id => mixed.has(id)) || ORDER[0]);
    }
    const pickMixture = event => { const b = event.target.closest('.kv-mix'); if (b && !b.hasAttribute('data-chosen')) showMixture(b.dataset.value); }; // moving over one, not a mouse that rests where the list opens
    function showMixture(id) {
        const {found, of} = partOf(id), made = madeOf(id);
        for (const b of ui.screen.querySelectorAll('.kv-mix')) b.toggleAttribute('data-chosen', b.dataset.value === id);
        ui.screen.querySelector('.kv-pick').textContent = found.has(id) ? `${of[id].name}${made && ` (${made})`}. ${of[id].line}` : hinted(id) ? `Not found yet. Try ${made}.` : 'Not found yet.';
    }
    const showAuto = () => { const b = ui.screen.querySelector('[data-act="auto"]'); if (b) { b.textContent = autoFire ? 'Auto-fire on' : 'Auto-fire off'; b.setAttribute('aria-pressed', String(autoFire)); } };

    let trial = null; // one fight with a given ship, started by tests/shooter-try.html
    /* A run starts at the first stage or at any open one, and then goes on like every run. */
    function begin(id = null) {
        if (id !== trial?.start) trial = null;
        const stage = id && stageOf(id); if (id && !packs.ready(packOf(stage))) { fetchFor(id); return; }
        if (launch({start: id, wings: id ? usual(stage.home || stage.world) : [], ...(trial && {...trial, practice: true})})) { from = id; fell = false; for (const kind of trial?.powers || []) game.take(kind); }
    }
    /* The run that has just been lost, while its last screens are open. It may go on as often as the player likes: from the same stage (a long one: from its last mark), with all ships and no points. */
    const lost = () => state !== 'playing' && game?.state === 'over';
    function stageAgain() {
        const {entry, checkpoint: mark} = game, stage = stageOf(entry.start);
        fell = false; difficulty = game.difficulty; const on = launch({...entry, ...(mark?.part > 0 && {start: mark}), half: mark?.wall || !!mark?.half, wings: entry.loop ? entry.wings : stronger(entry.wings, stage.home || stage.world)});
        if (on && mark) game.checkpoint ||= {...mark, score: 0, danced: 0}; // whoever is lost again before the next mark goes on from the same one
    }
    /* Returns whether it could be started. */
    function launch(more) {
        let made; try { made = core.createGame({data, difficulty, seed: Date.now() >>> 0, ...more}); } catch (error) { console.error(error); tell('This stage could not be started. Please reload the page.', true); return false; }
        giveBack(); game = made;
        startBest = board.best(); hudKey = powerKey = squadKey = ''; bannerKey = ''; view.clear(); letGo(); sound.last = ''; holdFire(false);
        play(); sound.play('start');
        return true;
    }
    function play() {
        state = 'playing'; ui.dialog.dataset.state = 'playing';
        endTuning(); menu.hide(); ui.screen.hidden = true; ui.screen.innerHTML = ''; ui.pause.disabled = false; ui.pause.textContent = borrowed.power ? 'Power' : 'Pause'; borrowed.key = ''; ui.pad.classList.remove('is-idle');
        window.Arcade?.full.ask(); fit(); ui.stage.focus({preventScroll: true}); sound.wake(); holdPad(); loop.start();
    }
    /* The Pause button, P and Start: while the last boss is the picture, that is its switch. Losing the window always pauses. */
    const pauseOrPower = () => { if (state === 'paused') resume(); else if (game?.state === 'credits') skipCredits = true; else if (borrowed.power) { pressed.power = true; ui.stage.focus({preventScroll: true}); } else pause(); };
    function pause() {
        if (state !== 'playing') return;
        loop.stop(); sound.rest(); letGo(); showPause();
    }
    function showPause() {
        showScreen('paused', `<h3>Paused</h3><p class="kv-note">${label(game.stage)} ${nameOf(game.stage)}</p>${codeLine() ? `<p class="kv-new">${codeLine()}</p>` : ''}<ul class="kv-crew"></ul><div class="kv-actions">${button('resume', 'Resume', '', true)}${button('restart', 'Restart stage')}${volumes ? button('volume', 'Sound') : ''}${button('auto', '', `aria-pressed="${autoFire}"`)}${button('view', '')}${button('calm', '')}${button('leave', from ? 'Level select' : 'Main menu')}</div>`);
        ui.screen.querySelector('.kv-crew').replaceChildren(...rowsOf(besideYou())); warning.button(ui.screen.querySelector('[data-act="calm"]'), 'shooter', fit);
        showAuto();
    }
    const resume = () => { if (state === 'paused') play(); };

    /* The end of a run. The initials come first when the score is one of the best ten; whoever skips them loses only their place in the table. */
    function finish() {
        shown.score = game.score; shown.chain = game.bestChain;
        letGo(); giveBack();
        const {score, stage} = game, [title, text] = endOf();
        ui.status.textContent = `${title}. ${text}`;
        if (game.practice || !board.qualifies(score)) { toEnd(); return; }
        showScreen('over', `<h3>${title}</h3><p class="kv-note">${text}</p><p class="kv-new">You made the top ten. Enter your initials.</p><div class="kv-entry"></div>${button('end', 'Skip')}`);
        const entry = window.ArcadeScores.entry({value: board.initials(), onSave: initials => toScores(board.add({initials, score, level: `${label(stage)}${game.loop ? `r${game.loop + 1}` : ''}`, difficulty: DIFFICULTIES[game.difficulty].name}))});
        ui.screen.querySelector('.kv-entry').append(entry.element); entry.focus();
    }
    function endOf() {
        const {score, stage, loop: round} = game, ended = game.state === 'ending';
        return [ended ? TRUE_ENDINGS[game.outcome]?.[0] || 'You woke up' : game.state === 'done' ? 'Stage clear' : 'All ships lost', `${score.toLocaleString('en-US')} points on ${DIFFICULTIES[game.difficulty].name}, stage ${label(stage)}${round ? `, round ${round + 1}` : ''}. Longest chain ${game.bestChain}.${codeLine() ? ` ${codeLine()}.` : ''}`];
    }
    function toEnd() {
        const [title, text] = endOf(), ended = game.state !== 'over';
        showScreen('over', `<h3>${title}</h3><p class="kv-note">${text}</p>${ended ? '' : `<p class="kv-again">Continue from ${game.checkpoint ? 'your last mark in ' : ''}${label(game.stage)}. ${game.checkpoint?.wall ? 'What you have broken stays broken. ' : ''}Your score starts again at zero.</p>`}<div class="kv-actions">${ended ? button('new', 'New game', '', true) : `${button('continue', 'Continue', '', true)}${button('new', 'New game')}`}${button('map', 'Level select')}${button('scores', 'High scores')}${button('title', 'Main menu')}</div>`);
    }
    /* The seven skies end here, and a run may stop here. But the credits do not. */
    let credits = null, skipCredits = false;
    function startCredits() {
        game.credits(); skipCredits = false; ui.banner.hidden = true; bannerKey = ''; sound.cue('ending');
        credits = window.ShooterCredits.create(STAGES.filter(s => WORLDS.findIndex(w => w.id === s.world) < 7 && s.kind === 'boss').map(nameOf), {calm: stillMotion.matches});
        ui.status.textContent = 'Credits. You can still fly. Press Enter or Pause to skip them.';
    }
    function rollCredits(steps, time) {
        if (credits.run(steps * STEP, game.shots)) sound.play('kill');
        view.step(steps * STEP, game); view.draw(game, time, credits);
        sound.cue(credits.wrong > .5 ? 'last' : 'ending'); sound.music?.sync(game.beat, game.bpm, !sound.muted); sound.hear(game);
        if (credits.wrong && ui.hint.hidden) { ui.hint.hidden = false; ui.hint.textContent = 'It is still on.'; }
        if (credits.done || skipCredits) { credits = null; game.state = 'ending'; toFalseEnd(); }
    }
    function toFalseEnd() {
        letGo(); sound.cue('ending'); shown.ending = 'woke';
        showScreen('ending', `<h3>You woke up</h3>
            <p>The last eye closes. The skies fold back into one, small enough to hold.</p>
            <p>It is a marble. It was always a marble. Then why is there still a picture behind the credits?</p>
            <p class="kv-note">${game.score.toLocaleString('en-US')} points so far. This is an ending. You may stop here.</p>
            <div class="kv-actions">${button('turn', 'Next')}${button('onward', 'Keep flying', '', true)}${button('finish', 'Stop here')}${button('again', `Round ${game.loop + 2}, faster`)}</div>`);
    }
    const TRUE_ENDINGS = {
        free: ['Nobody is missing', 'The dark in the middle was only the hole one looks in through. You left by it, and everyone it ever held fell out behind you, whole.', 'Somewhere a child puts down a cardboard tube and rubs one eye.'],
        out: ['It is off', 'The dot goes out. The room is a room. Somewhere a refrigerator hums, and it is only a refrigerator.', 'You find the plug. It was never in the wall.'],
        kept: ['It is small now', 'It followed you out. It weighs about as much as a marble, and it is warm.', 'It only wanted someone to watch with. You leave a lamp on for it.']
    };
    function toEnding() {
        const last = TRUE_ENDINGS[game.outcome]; shown.ending = last ? game.outcome : 'marble';
        if (last) {
            letGo(); sound.cue('ending'); if (game.outcome === 'free') early = performance.now() + 1000; // there somebody is still flying and firing when it comes
            showScreen('ending', `<h3>${last[0]}</h3><p>${last[1]}</p><p>${last[2]}</p>
                <p class="kv-note">${game.score.toLocaleString('en-US')} points. That is the real number. It always was.</p>
                <div class="kv-actions">${button('turn', 'Next')}${button('finish', 'The end', '', true)}${button('again', `Fly on: round ${game.loop + 2}, faster`)}</div>`);
            return;
        }
        letGo(); sound.cue('ending');
        showScreen('ending', `<h3>The other side</h3>
            <p>The last eye closes. The skies fold back into one, small enough to hold.</p>
            <p>It is a marble. It was always a marble. Somebody dropped it, and you caught it.</p>
            <p class="kv-note">${game.score.toLocaleString('en-US')} points so far.</p>
            <div class="kv-actions">${button('turn', 'Next')}${button('again', `Fly on: round ${game.loop + 2}, faster`, '', true)}${button('finish', 'Stop here')}</div>`);
    }

    /* An ending is told a few rows at a time (js/shooter-menu.js); after the last of them the choice is next. */
    function turnPage(button) {
        const {m} = menu; if (!m.pages) return;
        m.page = (m.page + 1) % m.pages.length; const last = m.page === m.pages.length - 1;
        button.textContent = last ? 'Read again' : 'Next'; if (last) early = performance.now() + 900; // a second quick press was still meant for Next
        (last ? button.nextElementSibling : button).focus({preventScroll: true});
    }
    let early = 0; // until then a press was meant for the picture before
    function act(name, value, target, event) {
        if (['finish', 'again', 'onward', 'turn'].includes(name) && performance.now() < early) return;
        if (name === 'turn') turnPage(target);
        if (name === 'pause') pauseOrPower();
        if (name === 'mute') { sound.muted = !sound.muted; if (borrowed.sound === null) setting('mazeMuted', String(sound.muted)); sound.level(); showMute(); if (state === 'playing') ui.stage.focus(); }
        if (name === 'close') leave();
if (name === 'mode') { difficulty = value; setting('shooterDifficulty', value); toTitle(); }
        if (name === 'modes') toModes();
        if (name === 'more') toMore();
        if (name === 'volume') toVolume();
        if (name === 'back') fromVolume();
        if (name === 'sky') { home.turn(id => STAGES.find(s => s.id === id).world); target.textContent = `Home sky: ${worldOf(STAGES.find(s => s.id === home.id)).name}`; }
        if (name === 'hang') { home.set(chosen); choose(chosen); ui.status.textContent = `${worldOf(STAGES.find(s => s.id === chosen)).name} is now the sky of the start screen.`; }
        if (name === 'play') begin();
        if (name === 'map' || name === 'leave' && from) { giveBack(); game = null; themed = ''; window.Arcade?.theme.restore(); toMap(); loop.start(); sound.wake(); sound.cue('title'); return; }
        if (name === 'leave' || name === 'title') { giveBack(); sound.wake(); toTitle(); }
        if (name === 'scores') toScores();
        if (name === 'help') toHelp();
        if (name === 'topic') target.focus({preventScroll: true}); // Safari does not do it on a click
        if (name === 'warning') warning.read('shooter');
        if (name === 'app') window.ArcadeApp.page();
        if (name === 'mixtures') toMixtures();
        if (name === 'mixture') { showMixture(value); target.focus({preventScroll: true}); }
        if (name === 'leaf') { const {leaves = [ui.screen.querySelectorAll('.kv-mix')].map(all => [...all].map(el => ({el}))), leaf = 0} = menu.m; leaves[(leaf + Number(value) + leaves.length) % leaves.length][0].el.focus({preventScroll: true}); }
        if (name === 'stop') { if (value === (aimed ?? chosen) && menu.m.name) begin(value); else { choose(value); target.focus({preventScroll: true}); } aimed = null; }
        if (name === 'locked') { fetching = ''; ready(); tell(`Stage ${target.dataset.stage.replace('+', ' high road')} is locked. Type its code.`, true); }
        if (name === 'from') begin(chosen);
        if (name === 'continue' && lost() || name === 'restart' && state === 'paused') stageAgain();
        if (name === 'new') begin();
        if (name === 'end') toEnd();
        if (name === 'resume') resume();
        if (name === 'auto') { autoFire = !autoFire; setting('shooterAutofire', String(autoFire)); showAuto(); }
        if (name === 'fuse' && state === 'playing') { if (target !== ui.fuses[1] || fromKeyboard()) pressed.fuse = true; ui.stage.focus({preventScroll: true}); }
        if (name === 'shift' && state === 'playing') { if (fromKeyboard()) pressed.shift = true; ui.stage.focus({preventScroll: true}); }
        if (name === 'hold' && state === 'playing') { if (!ui.pad.contains(target) || target.matches(':focus-visible')) holdFire(!holding); ui.stage.focus({preventScroll: true}); }
        if (name === 'again') { game.again(); sound.last = ''; play(); }
        if (name === 'onward') { game.onward(); sound.last = ''; play(); }
        if (name === 'finish') finish();
    }
    const fromKeyboard = () => document.activeElement === ui.shift && ui.shift.matches(':focus-visible');
    /* Every way out asks first. The flight is paused, everything else stands still until there is an answer. */
    function leave() {
        if (warning.asking) return;
        const under = ['playing', 'paused'].includes(state); pause();
        const ran = loop.running; loop.stop();
        warning.leave('shooter', under, go => { if (go) ui.dialog.close(); else if (ran && state !== 'closed') loop.start(); });
    }
    /* Escape goes one step back. From the game it pauses first, so a slip never loses a run. */
    function back() {
        if (state === 'playing') pauseOrPower();
        else if (drawing === 'volume' && ['paused', 'volume'].includes(state)) fromVolume();
        else if (state === 'scores' && lost()) toEnd();
        else if (['map', 'scores', 'help', 'mixtures', 'modes', 'more'].includes(state)) toTitle();
        else leave();
    }
    const showMute = () => { const label = sound.muted ? 'Sound off' : 'Sound on'; ui.mute.setAttribute('aria-label', label); ui.mute.title = `${label} (M)`; ui.mute.setAttribute('aria-pressed', String(sound.muted)); };
    const showBest = () => { ui.best.textContent = board.best().toLocaleString('en-US'); };

    function showHud() {
        showPower(); showSquad();
        const now = `${game.score}|${game.lives}|${game.stage.id}|${game.multiplier}|${game.capsules}|${game.highRoad}`;
        if (now === hudKey) return; // touch the page only when something changed
        hudKey = now;
        ui.score.textContent = game.score.toLocaleString('en-US');
        ui.best.textContent = Math.max(startBest, game.score).toLocaleString('en-US');
        ui.stageName.textContent = label(game.stage); ui.lives.textContent = Math.max(0, game.lives); ui.chain.textContent = `x${game.multiplier}`; ui.capsules.textContent = `${Math.min(CAPSULES, game.capsules)}/${CAPSULES}`;
        ui.dialog.dataset.score = game.score; ui.dialog.dataset.stage = game.stage.id;
    }
    /* Both slots, what they are together, and how long it lasts. A halo stays until it is used up; on Fever and Abyss it fades. */
    let powerKey = '';
    function showPower() {
        const {power, ship} = game, halo = ship.halo && power.a !== 'halo' && power.b !== 'halo', time = Math.ceil(power.t), shield = halo && power.shield ? ` ${Math.ceil(power.shield)}` : '', key = `${power.id}${time}${halo}${shield}`;
        if (key === powerKey) return;
        const was = ui.power.hidden; powerKey = key; ui.power.hidden = !power.a && !halo; if (was !== ui.power.hidden) fit();
        const [one, two, name, bar] = ui.power.children, spec = power.b ? MIXTURES[power.id] : POWERS[power.a];
        icon(power.a || 'halo', one); two.hidden = !power.b; if (power.b) icon(power.b, two);
        name.textContent = spec ? `${spec.name} ${time}${halo ? ' + Halo' : ''}` : `Halo${shield}`; ui.power.classList.toggle('is-mix', !!power.b);
        bar.style.transform = `scaleX(${spec ? time / power.full : 0})`;
    }
    /* Who flies beside you, and what each one does. */
    let squadKey = '';
    const besideYou = () => Array.from({length: game.ship.ships - 1}, (_, i) => game.wings[i] || 'own');
    const rowsOf = list => list.map(id => { const li = document.createElement('li'), name = document.createElement('b'), line = document.createElement('span'); name.textContent = FIGHTERS[id].name; line.textContent = FIGHTERS[id].line; li.append(face(id), name, line); return li; });
    function showSquad() {
        const list = besideYou(), key = `${list}|${game.fusable}`;
        if (key === squadKey) return;
        squadKey = key; ui.squad.hidden = !list.length; ui.squad.firstElementChild.replaceChildren(...rowsOf(list));
        for (const b of ui.fuses) b.hidden = !game.fusable;
        fit();
        if (game.fusable && !fighters.size) ui.status.textContent = 'Press F to fuse your two fighters, or keep both.';
    }
    /* A fighter as a picture. */
    function face(id) { const c = sized(makeCanvas(26, 26)), art = squadLook.picture(id); c.getContext('2d').drawImage(art, Math.round((26 - art.width) / 2), Math.round((26 - art.height) / 2)); return c; }
    function showBanner() {
        let title = '', small = '', text = '';
        if (game.time - game.tuned < 1.1) title = ''; // first the picture
        else if (game.state === 'ready') {
            const {stage, world} = game;
            title = nameOf(stage); small = stage.aside ? `${label(stage)}: ${world.name}` : stage.kind === 'boss' ? `Boss of ${world.name}` : `${stage.id} ${world.name}`;
            if (codeLine()) small += `. ${codeLine()}`;
            const rule = game.newRules[0];
            text = stage.fine ? `${bossOf(stage).line} ${fingers.matches ? 'A second finger on the glass' : 'Shift'} makes the ship slow and exact.` : stage.kind === 'dance' && !rule ? 'They only dance. Hit them all.' : rule ? game.newRules.map(r => game.newRules.length > 2 ? RULES[r][2] : `${RULES[r][0]}. ${RULES[r][1]}`).join('\n') : stage.id.endsWith('+') ? 'The high road: harder, worth more.' : stage.kind === 'boss' ? bossOf(stage).line : '';
        } else if (game.state === 'clear') {
            const perfect = game.dancers && game.danced === game.dancers;
            title = game.stage.kind === 'dance' ? perfect ? 'Perfect' : `${game.danced} of ${game.dancers}` : game.outcome === 'kept' ? 'It is with you' : game.outcome ? 'It is off' : game.stage.clear || (game.stage.kind === 'boss') ? game.stage.clear || 'It is gone' : 'Clear';
            small = game.bonus ? `Bonus ${game.bonus.toLocaleString('en-US')}` : '';
        } else if (game.mirrorWarn) { title = 'Mirror'; small = `Left is right in ${Math.ceil(game.mirrorLeft)}`; }
        else if (game.mirrored && game.mirrorLeft > 5) { title = 'Mirror'; small = 'Left is right'; }
        else if (game.timeWarn) { title = 'Back'; small = `Time turns in ${Math.ceil(game.timeLeft)}`; }
        const key = title + small;
        if (key === bannerKey) return;
        bannerKey = key; ui.banner.hidden = !key;
        const [strong, span, p] = ui.banner.children;
        strong.textContent = title; span.textContent = small; p.textContent = text; p.hidden = !text;
        if (game.state === 'ready') ui.status.textContent = `${small}: ${title}. ${text}`;
    }
    /* Where a wasted shot is worse than none, a ship that fires by itself needs a way to stop. */
    const restrains = b => typeof b.def.restraint === 'function' ? b.def.restraint(b) : b.def.restraint;
    const restraint = () => !!game && (!!game.rules.swallow || game.boss.on && !!restrains(game.boss));
    /* The button is there with every boss, so that it says nothing about any of them; the last one is not explained in the panel either. */
    const holdable = () => restraint() || !!game && game.stage.kind === 'boss', secret = () => game.boss.on && game.boss.last?.kind === 'feed' && game.hint < 3;
    function holdFire(on) { holding = on; holdKey = ''; showHold(); }
    function showHold() {
        const needed = holdable(), shown = needed && (autoFire || fingers.matches), listed = restraint() && !secret(), key = `${needed}${shown}${listed}${holding}`;
        if (!needed) holding = false;
        if (key === holdKey) return;
        holdKey = key;
        for (const b of ui.holds) { b.hidden = !shown; b.textContent = holding ? 'Fire again' : 'Hold fire'; b.setAttribute('aria-pressed', String(holding)); }
        ui.holdKey.hidden = !listed;
    }
    /* ---------- The last boss borrows the page ---------- */

    /* What it has taken: the Sound button while it lives there, the Pause button while it is a switch, the room beside the picture. */
    const borrowed = {sound: null, power: false, out: false, key: ''};
    const FRAMED = ['frame', 'voice', 'power']; // these need the score, the sound or the switch beside the picture
    const lastPhase = () => game && game.boss.on && game.boss.def.whole && !game.boss.dying ? game.boss.last?.kind || '' : '';
    function borrow() {
        const {last} = game.boss, kind = lastPhase(), ready = kind && game.boss.entering <= 0;
        if (full !== fills()) fit();
        if (kind === 'voice') { if (borrowed.sound === null) borrowed.sound = sound.muted; } else returnSound();
        const power = kind === 'power' && !last.off;
        const key = `${kind}${power}${ready && game.hint}${last?.off > 0}`;
        if (key !== borrowed.key) {
            borrowed.key = key; borrowed.power = power;
            if (state === 'playing') { ui.pause.textContent = power ? 'Power' : 'Pause'; ui.pause.disabled = !!last?.off && kind === 'power'; }
            ui.pause.classList.toggle('is-calling', power && game.hint > 0); ui.mute.classList.toggle('is-calling', kind === 'voice' && game.hint > 0);
            ui.dialog.toggleAttribute('data-off', kind === 'power' && !!last.off);
        }
        if (game.out !== borrowed.out) { borrowed.out = game.out; ui.hint.classList.toggle('is-low', game.out); ui.outside.hidden = !game.out; if (game.out) placeOutside(); else { hudKey = ''; } }
        if (game.out) view.drawOutside(ui.outside.getContext('2d'), game, game.boss.def.shown(game), performance.now() / 1000);
    }
    function returnSound() {
        if (borrowed.sound === null) return;
        const was = borrowed.sound; borrowed.sound = null;
        if (sound.muted !== was) { sound.muted = was; sound.level(); showMute(); }
    }
    /* Everything back to its owner, whatever way the game ends. */
    function giveBack() {
        returnSound(); borrowed.power = borrowed.out = false; borrowed.key = '';
        ui.outside.hidden = true; ui.hint.classList.remove('is-low'); ui.dialog.removeAttribute('data-off');
        for (const b of [ui.pause, ui.mute]) b.classList.remove('is-calling');
    }
    /* The room beside the picture, in game pixels: the whole side panel, down to the ship's own height. On a phone it is the bar above, and the
       ship flies in front of the glass (`glass` pixels of it), or what falls from the score could not be dodged. */
    function placeOutside() {
        const side = ui.side.getBoundingClientRect(), panel = ui.panel.getBoundingClientRect(), stage = ui.stage.getBoundingClientRect(), pixel = parseFloat(ui.stage.style.getPropertyValue('--pixel')) || 2, beside = side.right <= stage.left + 8;
        const top = side.top, bottom = beside ? Math.min(side.bottom, stage.bottom) : stage.top + 88 * pixel, w = Math.min(176, Math.floor(side.width / pixel)), tall = Math.min(270, Math.max(44, Math.floor((bottom - top) / pixel)));
        const number = ui.score.getBoundingClientRect();
        game.outside.w = w; game.outside.tall = tall; game.outside.line = Math.max(8, Math.round((number.top + number.height / 2 - top) / pixel)); game.outside.glass = beside ? 0 : 88;
        ui.outside.width = w; ui.outside.height = tall;
        Object.assign(ui.outside.style, {left: `${side.left - panel.left + (side.width - w * pixel) / 2}px`, top: `${top - panel.top}px`, width: `${w * pixel}px`, height: `${tall * pixel}px`});
    }

    /* A boss with a trick gives itself away, a little more each time. */
    let hintKey = '';
    function showHint() {
        const hints = game.boss.on && game.state === 'play' && game.boss.def.hints, text = trail() || (hints && game.hint ? hintText(hints) : lesson());
        if (text === hintKey) return;
        hintKey = text; ui.hint.hidden = !text; ui.hint.textContent = text;
        if (text) ui.status.textContent = text;
    }
    /* What runs after the ship behind the glass: said while it does so for the first time on this device. */
    let trailed = null;
    function trail() {
        const act = game.state === 'play' && game.boss.on && game.boss.wake?.scrawl && game.boss.wake.acts.find(o => o.id === 'scrawl'); if (!act) return '';
        if (act !== trailed && !setting('shooterTrail')) { trailed = act; setting('shooterTrail', '1'); }
        return act === trailed && act.t < 7 ? 'Fly away. It follows you.' : '';
    }
    /* Said until it has been done once on this device. */
    function lesson() {
        if (game.state !== 'play' || game.stage.kind === 'boss') return '';
        if (!flown && fingers.matches) return 'Drag anywhere to fly.';
        if (!fighters.size && game.enemies.some(e => e.state !== STATES.OFF && e.cargo && e.y > 20)) return 'A captor holds a fighter. Shoot the captor down, and the fighter is yours.';
        if (game.fusable && !fused()) return fingers.matches ? 'Fuse makes your two fighters one of another kind. Or keep both.' : 'F fuses your two fighters into one of another kind. Or keep both.';
        return '';
    }
    const fused = () => [...fighters].some(id => FUSED[id]);
    const hintText = hints => (Array.isArray(hints) ? hints : hints[(game.boss.last || game.boss.wake).key])[game.hint - 1];
    function dress() {
        const {world, stage} = game;
        if (themed !== world.id) { themed = world.id; window.Arcade?.theme.set(world.palette.primary, world.palette.secondary); }
        const tip = game.rules.beat ? 'Tap on the beat for double.' : '';
        if (ui.tip.textContent !== tip) ui.tip.textContent = tip;
        ui.shift.hidden = ui.colorKey.hidden = !game.rules.hue;
        if (game.rules.hue) ui.shift.style.setProperty('--hue', world.palette.hues[game.ship.hue]);
        sound.cue(stage.aside && game.boss.def?.cue ? game.boss.def.cue(game.boss) : game.boss.last && stage.boss === 'last' ? game.boss.last.off ? 'off' : 'last' : game.reversed ? `${world.music}back` : stage.kind === 'boss' ? stage.final ? 'final' : world.bossMusic : world.music);
        sound.music?.intensity?.(stage.intensity);
    }

    /* What lies behind the last stage is fetched while that stage is flown. Who has beaten it waits for it, but not for ever: then the journey ends as it always did. */
    const PATIENCE = 15;
    function ahead() {
        const place = !game.closed && difficulty === 'abyss' && game.stage.final && !game.stage.onward ? ASIDE[0].world : '';
        game.waiting = !!place && !packs.ready(place); if (!game.waiting) return;
        packs.fetch(place).catch(() => {}); if (game.state === 'clear' && game.timer < -PATIENCE) { game.closed = true; game.waiting = false; }
    }
    const timed = {game: null, world: null};
    function tick(steps, time) {
        if (state !== 'playing') { timed.game = null; sound.hear(null); demo.run(steps, time, !!menu.m.name && !menu.m.attract); const hung = home.picked && worldOf(STAGES.find(s => s.id === home.id)); if (THEMED.has(state) && state !== 'ending') sound.cue(hung ? hung.music : 'title'); sound.music?.sync(hung ? time * hung.bpm / 60 : demo.game.beat, hung ? hung.bpm : demo.game.bpm, !sound.muted && THEMED.has(state)); return; }
        const pad = readPad();
        if (state !== 'playing') return;
        input.move = pad || (held.right ? 1 : 0) - (held.left ? 1 : 0);
        input.climb = padRise || (held.up ? 1 : 0) - (held.down ? 1 : 0);
        const quiet = held.still || holding || padNow[3];
        input.exact = held.exact || held.two || padNow[1]; // slow and exact, where the stage allows it
        input.fire = !quiet && (held.fire || autoFire || (held.touch && !autoFire) || padNow[0]);
        const id = game.stage.id; ahead();
        // The beat that is heard at the end of this frame, if the music has been told about this very game and world.
        const pulse = sound.muted || timed.game !== game || timed.world !== game.world ? null : sound.music?.pulse ?? null;
        for (let i = 0; i < steps; i++) {
            input.pulse = pulse === null || timed.world !== game.world ? null : pulse - (steps - 1 - i) * STEP * game.bpm / 60;
            const share = Math.min(1 / (steps - i), input.reach / (Math.hypot(drag, lift) || 1)), part = drag * share; // all of it within this frame
            input.lift = lift * share; lift -= input.lift;
            input.heard = !sound.muted; input.power = pressed.power; pressed.power = false;
            drag -= part; input.drag = part; input.tap = pressed.tap && !quiet; input.shift = pressed.shift; input.fuse = pressed.fuse; pressed.tap = pressed.shift = pressed.fuse = false;
            game.step(input);
        }
        for (let i = 0; i < game.eventCount; i++) {
            const e = game.events[i];
            view.show(e, game); if (!(e.type === 'murmur' && game.boss?.last?.word && sound.speak(game.boss.def.name, game.boss.last.word))) sound.play(e.type, e.value, e.role);
            if (e.type === 'playerHit' && e.role === 'ship') { navigator.vibrate?.(60); ui.status.textContent = `Ship lost. ${game.lives} left.`; }
            if (e.type === 'bossPhase' && game.boss.def.pageMoment?.phase === e.value) window.HomeGlass?.gaze(game.boss.def.pageMoment.seconds);
            if (e.type === 'stage' && isAside(e.role)) learn(met, 'shooterMet', e.role);
            if (e.type === 'name') ui.status.textContent = ['', 'Collide.', 'Avoid.'][e.value];
            if (e.type === 'dot') { holdFire(true); held.fire = false; }
            if (e.type === 'exit') ui.status.textContent = 'You are out of the picture. Your score is above you, and something is behind it.';
            if (e.type === 'stage') window.ArcadeSamples?.hope(); // sounds that could not be had
            if (e.type === 'item') learn(known, 'shooterPowers', e.role);
            if (e.type === 'luna') ui.status.textContent = `${window.ShooterLuna.name}. ${window.ShooterLuna.line}`;
            if (e.type === 'mix') { learn(mixed, 'shooterMixtures', e.role); ui.status.textContent = `${MIXTURES[e.role].name}. ${MIXTURES[e.role].line}`; }
            if (e.type === 'captured' || e.type === 'fuse') { learn(fighters, 'shooterFighters', e.role); ui.status.textContent = `${FIGHTERS[e.role].name}. ${FIGHTERS[e.role].line}`; }
            if (e.type === 'capture') ui.status.textContent = 'A captor took a ship. Shoot it down to win the ship back.';
            if (e.type === 'rescue') ui.status.textContent = `Ship won back. ${game.ship.ships} side by side.`;
            if (e.type === 'clear' && game.stage.kind === 'boss') fell = true;
            if ((e.type === 'clear' || e.type === 'perfect') && !cleared.has(id)) { cleared.add(id); setting('shooterCleared', [...cleared].join()); }
        }
        game.drain();
        if (game.state === 'credits') { rollCredits(steps, time); return; }
        dress(); if (game.boss.last || game.boss.wake || borrowed.key) borrow(); showHud(); showBanner(); showHint(); showHold();
        sound.music?.sync(game.beat, game.bpm, !sound.muted); timed.game = game; timed.world = game.world; sound.hear(game);
        view.step(steps * STEP, game); view.draw(game, time);
        if (game.state === 'over' || game.state === 'done') finish(); // done: only a trial fight stops after its stage
        if (game.state === 'ending') { if (game.stage.onward) startCredits(); else toEnding(); }
    }

    const canvasElement = () => ui.stage.querySelector('canvas');
    /* A menu that is wider than its place, or a title that is taller, draws closer together, step by step (css/shooter.css, data-snug). */
    function snug() {
        const {screen} = ui, over = () => screen.scrollWidth > screen.clientWidth + 1 || state === 'title' && innerWidth >= 700 && screen.scrollHeight > screen.clientHeight + 1;
        screen.dataset.snug = '0'; if (screen.hidden) return;
        const logo = screen.querySelector('.kv-logo'); if (logo) window.Arcade?.letter(logo, 'shooter', Math.min(2.5, (screen.clientWidth - 8) / window.ArcadeLettering.W));
        for (let n = 1; n < 4 && over(); n++) screen.dataset.snug = String(n);
        if (logo) window.Arcade?.pixels.snap(logo);
    }
    /* The panel beside the picture never grows out of the window: first the list of keys goes, then what each fighter does, then the space between. */
    function trim() {
        ui.side.dataset.trim = '0';
        for (let n = 1; n < 4 && (ui.dialog.dataset.view ? ui.side.offsetHeight + 16 : ui.panel.offsetHeight) > innerHeight; n++) ui.side.dataset.trim = String(n);
    }
    /* On a phone or a tablet the picture is the screen: the sky runs to every edge, with one line over it. */
    let full = false;
    const fills = () => !ui.dialog.dataset.view && !FRAMED.includes(lastPhase());
    /* Where the playfield lies on the stage, in CSS pixels: --play-x, --play-y, --play-w and --play-h. Always 180 to 270, in menus too. */
    function placed(x, y, scale) { for (const [name, v] of [['x', x], ['y', y], ['w', W * scale], ['h', H * scale]]) for (const el of [ui.stage, ui.dialog]) el.style.setProperty(`--play-${name}`, `${v}px`); ui.dialog.style.setProperty('--pixel', ui.stage.style.getPropertyValue('--pixel')); }
    function fillScreen() {
        const {clientWidth: width, clientHeight: height} = ui.dialog, scale = view.fit(width, height), cols = Math.ceil(width / scale - .01), rows = Math.ceil(height / scale - .01), spare = rows - H;
        ui.stage.style.width = ui.stage.style.height = ui.stage.style.translate = ui.panel.style.translate = '';
        // Upright, most of the spare sky lies below: that is where the thumb is, and the color button.
        const line = Math.ceil((ui.side.offsetTop + parseFloat(ui.dialog.style.getPropertyValue('--tap'))) / scale), foot = Math.ceil(58 / scale), left = (cols - W) >> 1, top = height > width ? Math.max(0, Math.min(spare - foot, Math.max(line, Math.round(spare * .3)))) : spare >> 1, picture = canvasElement();
        view.surround(cols, rows, left, top);
        picture.style.translate = `${left * scale}px ${top * scale}px`; // left and top would be rounded to 1/64 of a pixel
        placed(left * scale, top * scale, scale);
        const rim = ui.panel.querySelector('.kv-around'); rim.style.width = `${cols * scale}px`; rim.style.height = `${rows * scale}px`;
    }
    function fit() {
        if (!ui || state === 'closed') return;
        full = fills(); ui.dialog.toggleAttribute('data-full', full);
        const unit = window.Arcade?.pixels.ui || 1.5; ui.dialog.style.setProperty('--tap', `${Math.ceil(44 / unit + .01) * unit}px`);
        ui.dialog.toggleAttribute('data-slim', innerWidth < 240 * unit);
        if (full) {
            ui.dialog.removeAttribute('data-spread'); ui.side.dataset.trim = '0'; fillScreen();
            // On a wide window the buttons of a menu hang beside the picture, out of their bar: what is only text starts below them.
            const line = ui.side.offsetTop + ui.side.offsetHeight, hangs = state === 'playing' ? 0 : ui.side.querySelector('[data-act="close"]').getBoundingClientRect().bottom - ui.panel.getBoundingClientRect().top;
            ui.panel.style.setProperty('--below', `${Math.max(line, Math.ceil(hangs))}px`);
            snug(); if (!loop.running) view.draw(game || demo.game, 5);
            menu.fit();
            return;
        }
        view.surround(0); canvasElement().style.translate = '';
        const wide = matchMedia('(min-width: 700px)').matches, style = getComputedStyle(ui.panel), pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight), tall = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom), gap = parseFloat(style.rowGap) || 0;
        const spare = Math.ceil(16 / unit) * 2 * unit;
        const roomX = innerWidth - pad - (wide ? ui.side.offsetWidth + gap + spare + (getComputedStyle(ui.pad).gridColumnStart === '3' ? ui.pad.offsetWidth + gap : 0) : 0), roomY = innerHeight - tall - (wide ? innerHeight > 560 ? Math.ceil(6 / unit) * 2 * unit : 0 : ui.side.offsetHeight + 60 + gap * 2);
        const scale = view.fit(...(window.ArcadeView?.room('shooter') || [roomX, roomY])); // in the cabinet view the glass decides
        ui.stage.style.width = `${W * scale}px`; ui.stage.style.height = `${H * scale}px`; placed(0, 0, scale);
        const spread = wide && !ui.dialog.dataset.view && W * scale < 250 * unit, picture = canvasElement(); ui.dialog.toggleAttribute('data-spread', spread); ui.panel.style.setProperty('--beside', `${ui.side.offsetLeft + ui.side.offsetWidth + gap}px`);
        if (wide) trim(); else ui.side.dataset.trim = '0';
        ui.panel.style.setProperty('--below', `${ui.side.offsetTop + ui.side.offsetHeight + gap}px`);
        window.Arcade?.pixels.snap(ui.panel); // a moved stage would hold the menus that lie beside it
        const free = (spread || !wide) && state !== 'playing'; (free ? ui.stage : picture).style.translate = 'none'; window.Arcade?.pixels.snap(free ? picture : ui.stage);
        snug();
        if (borrowed.out) placeOutside();
        if (!loop.running) view.draw(game || demo.game, 5);
        menu.fit();
    }

    /* Every way into the game leads past the warning. */
    let asking = false;
    function open(options) {
        if (state !== 'closed' && !ui.dialog.open) { ui.dialog.addEventListener('close', () => open(options), {once: true}); return; } // pressed while it is still closing
        if (state !== 'closed' || asking) return;
        asking = true;
        warning.before('shooter', () => { asking = false; enterGame(options); }, () => { asking = false; window.Arcade?.closed(); });
    }
    function enterGame({focus} = {}) {
        if (!ui) build();
        document.documentElement.style.setProperty('--scrollbar-gap', `${innerWidth - document.documentElement.clientWidth}px`);
        document.documentElement.classList.add('maze-open');
        state = 'title'; sound.muted = setting('mazeMuted') === null ? sound.muted : setting('mazeMuted') === 'true'; sound.wake(); sound.level(); sound.last = '';
        window.Arcade?.full.take(() => state === 'playing' ? pause() : back(), pause); ui.dialog.showModal(); showMute(); toTitle(focus); fit();
    }
    function onClosed() {
        endTuning(); menu.hide(); giveBack(); loop.stop(); sound.rest(); sound.music?.stop(); letGo(); state = 'closed'; game = null; themed = '';
        document.documentElement.classList.remove('maze-open');
        window.Arcade?.full.leave(); window.Arcade?.closed();
    }

    /* {start, difficulty, wings, powers, balance}: straight into one stage, not scored. */
    function tryOut(given) {
        if (state !== 'closed' || asking) return;
        asking = true;
        warning.before('shooter', () => { asking = false; enterGame({}); trial = given; chosen = given.start; begin(given.start); }, () => { asking = false; window.Arcade?.closed(); });
    }

    window.ShooterGame = {open, tryOut, sky, GLOOM, createView, close() { if (ui?.dialog.open) { ui.dialog.close(); } }, attract, get game() { return game; }};
})();
