/*
 * Draws what the six worlds and level 256 add to the maze: bosses, moving floors, darkness and noise. What walls are made of is in maze-street.js.
 * js/pacman.js owns the canvas and calls these at the right moments. Everything stays on the 10-pixel tile grid.
 */
window.createMazeSkin = function (kit) {
    'use strict';
    const {pixels, core, sprite, turned, still} = kit, art = window.MazeArt, TILE = pixels.TILE, {DX, DY} = core, NIGHT = '#07040f';
    let own = null; // this skin; js/maze-dream-skin.js adds worlds 7 to 9 to it as dream
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const mix = (c, to, k) => `rgb(${c.map((v, i) => Math.round(v + (to[i] - v) * k)).join()})`, WHITE = [255, 255, 255], DARK = [7, 4, 15];
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

    const {patch, wave} = window.MazeStreet;
    /* Thin Ice: the same snow for the near view, whose camera carries it past: a soft blue edge instead of a black one, and no single bright grains. Hard edges in motion flicker (tests/maze-flash.browser.cjs, NEAR=1). */
    window.MazeStreet.MATERIALS.ice.near = {
        line: '#3c6280',
        top(p) {
            const kind = patch(p.x, p.y), drift = Math.sin(p.x / 9 + p.y / 4) + Math.sin(p.y / 7) > 0.9;
            if (kind === 1 || p.up < 2 + wave(p.x, 0)) return drift ? '#cddbe8' : '#dde8f1';
            if (kind === 2) return drift ? '#d3deea' : p.up < 5 + wave(p.x, 3) ? '#9da7bb' : '#8d96ab';
            return Math.sin(p.x / 5 + p.y / 7) + Math.sin(p.y / 4) > 0.9 ? '#94b8d5' : '#a3c3dd';
        }
    };

    const {figures} = kit, cast = window.MazeCast, mirror = rows => rows.map(row => row + [...row].reverse().join(''));
    const {shaker, ...others} = window.MazeNeighbours;
    for (const [look, one] of Object.entries(others)) figures.add(Number(look), one);
    figures.add('shaker', shaker);
    /* One picture that is only shown now and then: a drawn curtain, a nightcap. */
    const moment = (look, pose) => { const {art, colours} = figures.of(look); return art[pose].map(rows => figures.standing(rows, colours)); };
    const shut = moment(6, 'shut'), nap = moment(9, 'nap');
    const foiled = (rows, colours) => [0, 3, 7].map(torn => { const w = cast.wrap(rows, colours, torn); return sprite(w.rows, w.colours); });
    const portrait = ({rows: half, whole}, colours) => {
        const rows = whole ? half : mirror(half), washed = to => Object.fromEntries(Object.entries(colours).map(([key, c]) => [key, mix(hex(c), to, 0.72)]));
        const normal = sprite(rows, colours);
        return {normal, foil: foiled(rows, colours), pale: sprite(rows, washed([230, 234, 255])), turns: [3, 2, 1, 0].map(d => turned(normal, d))};
    };
    const bosses = art.BOSSES.map(boss => portrait(boss, boss.colours));
    /* On the highest difficulty every boss wears its second set of colors. They are painted once, before the first level that needs them,
       and put into the same list, so that whoever draws a boss draws the right one. */
    let first = null, second = null, worn = false;
    const late = {}; // the bosses that the packs bring, by name
    const other = boss => portrait(boss, boss.second || boss.colours);
    const beside = []; // pictures the packs keep beside a boss's own: a step, a blink
    /* make(colours) paints them. The answer is a function that returns them in the colors that are worn. */
    function outfit(make, colours, change) {
        const sets = [make(colours)], paint = () => { sets[1] = sets[1] || make(change || colours); };
        beside.push(paint); if (second) paint();
        return () => sets[worn ? 1 : 0];
    }
    function wear(on) {
        if (on === worn) return;
        worn = on; first = first || Object.assign([], bosses);
        if (on && !second) { second = [...art.BOSSES.map(other), ...own.dream?.seconds() || []]; for (const look in late) second[look] = other(late[look]); for (const paint of beside) paint(); }
        Object.assign(bosses, on ? second : first);
        own.dream?.wear(on); own.finale?.wear(on); own.large?.wear(on); own.giant?.wear(on);
    }
    const fruit = Object.fromEntries(Object.entries({...art.FRUIT, ...art.ITEMS}).map(([name, rows]) => [name, sprite(rows, art.PALETTE)]));
    const marks = Object.fromEntries(Object.entries(art.MARKS).map(([name, rows]) => [name, sprite(rows, art.PALETTE)]));
    const RINGS = {A: ['#ffb01f', '#fff3a6'], B: ['#3ce6d0', '#d9fff9'], C: ['#ff6fd0', '#ffe0f4']};

    function palette(stage) {
        const p = hex(stage.theme.primary), s = hex(stage.theme.secondary);
        return {light: mix(p, WHITE, 0.5), body: mix(p, DARK, 0.26), speck: mix(p, WHITE, 0.08), dark: mix(p, DARK, 0.66), dot: mix(s, WHITE, 0.3), dotDark: mix(s, DARK, 0.4), faint: mix(p, DARK, 0.86), floor: mix(p, DARK, 0.8), glow: mix(s, DARK, 0.3)};
    }

    /* The parts of the floor that never move, painted once under the walls. */
    function floor(maze, stage, colours) {
        const picture = canvasOf(maze.W * TILE, maze.H * TILE), c = picture.getContext('2d');
        for (let t = 0; t < maze.N; t++) {
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
            if (maze.ice[t]) {
                c.fillStyle = '#28608c'; c.fillRect(x, y, TILE, TILE);
                c.fillStyle = '#3d7ea6';
                for (let k = 0; k < TILE; k++) { const e = (k + (t % 3) * 3) % TILE; c.fillRect(x + e, y + TILE - 1 - k, 1, 1); if (t % 2) c.fillRect(x + (e + 3) % TILE, y + TILE - 1 - k, 1, 1); }
                c.fillStyle = '#a8dcf0'; if (t % 4 === 1) c.fillRect(x + 2, y + 7, 2, 1);
            } else if (maze.floor[t] && stage.art === 'moon' && art.noise(t % maze.W * 3, t) > 0.62) {
                c.fillStyle = art.noise(t, 9) > 0.5 ? '#5b5a86' : '#34335c'; c.fillRect(x + (t * 7) % 9, y + (t * 5) % 9, 1, 1);
            } else if (maze.floor[t] && stage.art === 'cellar' && art.noise(t, t % maze.W) > 0.55) {
                c.fillStyle = colours.faint; c.fillRect(x + (t * 3) % 6, y + (t * 5) % 7, 3, 1);
            }
        }
        return picture;
    }

    /* The last level: the street's ledger spills over its right half. Sums run across the sheets, some of them in red, and loose numbers lie on the floor. */
    function noise(maze, seed) {
        const picture = canvasOf(maze.W * TILE, maze.H * TILE), c = picture.getContext('2d'), rnd = core.random(seed + 256), from = (maze.W >> 1) + 1;
        const digit = (n, x, y, ink) => { c.fillStyle = ink; pixels.DIGITS[n].forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') c.fillRect(x + i, y + j, 1, 1); })); };
        for (let t = 0; t < maze.N; t++) {
            const x = t % maze.W, y = (t / maze.W) | 0, wall = !maze.floor[t] && !maze.house[t] && Math.abs(x - maze.home % maze.W) > 2, chance = rnd(), other = rnd(), n = (rnd() * 10) | 0;
            if (x < from + ((y * 5 + seed) % 4) - 1 || maze.key[t] || (maze.house[t] || !wall && !maze.floor[t])) continue;
            if (!wall) { if (chance > 0.72) digit(n, x * TILE + 1 + (other * 5 | 0), y * TILE + 2 + (chance * 40 | 0) % 4, other > 0.7 ? '#7d3a44' : '#4c5d55'); continue; }
            const red = other > 0.72, ink = red ? '#c4303a' : '#4a4560';
            if (chance > 0.9) { c.fillStyle = '#fffbe6'; c.fillRect(x * TILE + 2, y * TILE - 2, 6, 12); c.fillStyle = '#b5ac88'; for (let k = 0; k < 4; k++) c.fillRect(x * TILE + 3, y * TILE + k * 2, 2 + (k * 7 + n) % 3, 1); c.fillStyle = '#e08a86'; c.fillRect(x * TILE + 3, y * TILE + 8, 4, 1); } // a receipt
            else if (chance > 0.25) { digit(n, x * TILE + 1, y * TILE + 1, ink); digit((n * 7 + 3) % 10, x * TILE + 5, y * TILE + 1, ink); if (red) { c.fillStyle = ink; c.fillRect(x * TILE, y * TILE + 7, TILE, 1); } }
        }
        return picture;
    }

    function chevrons(c, x, y, dir, shift, light, dark) {
        for (let k = 0; k < 2; k++) {
            const along = (shift + k * 5) % TILE;
            for (let i = -3; i <= 3; i++) {
                const a = (along - Math.abs(i) + TILE) % TILE, b = 5 + i; // a runs with the belt, b across it
                c.fillStyle = Math.abs(i) < 3 ? light : dark;
                if (dir === core.RIGHT) c.fillRect(x + a, y + b, 1, 1);
                else if (dir === core.LEFT) c.fillRect(x + 9 - a, y + b, 1, 1);
                else if (dir === core.DOWN) c.fillRect(x + b, y + a, 1, 1);
                else c.fillRect(x + b, y + 9 - a, 1, 1);
            }
        }
    }
    const stripes = c => { for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) if (j < 2 || j > 7) { c.fillStyle = (i + j) % 5 < 3 ? '#ffc21f' : '#1b1420'; c.fillRect(i, j, 1, 1); } };
    let belts = null, beltsFor = null;
    function beltFrames(colours) {
        if (beltsFor === colours) return belts;
        beltsFor = colours;
        belts = [0, 1, 2, 3].map(dir => Array.from({length: 5}, (_, f) => {
            const tile = canvasOf(TILE, TILE), c = tile.getContext('2d');
            c.fillStyle = '#363a49'; c.fillRect(0, 0, TILE, TILE);
            chevrons(c, 0, 0, dir, f * 2, colours.dot, '#4d5265');
            return tile;
        }));
        return belts;
    }

    /* The moon's rings, on top of the walls. Elsewhere a way through is a cellar door or a room's door. */
    function rings(c, game, time) {
        const {maze, stage} = game, moving = !still.matches;
        if (stage.rule !== 'portals' && stage.layout !== 'allatonce') return;
        for (let t = 0; t < maze.N; t++) if (maze.portal[t] >= 0) {
            const [ink, light] = RINGS[maze.rows[(t / maze.W) | 0][t % maze.W]] || RINGS.C, x = (t % maze.W) * TILE + 5, y = ((t / maze.W) | 0) * TILE + 5, turn = moving ? time * 3 : 0;
            for (let k = 0; k < 24; k++) {
                const a = k / 24 * Math.PI * 2, r = 5.4;
                c.fillStyle = (k + Math.floor(turn * 3)) % 6 < 2 ? light : ink; c.fillRect(Math.round(x + Math.cos(a) * r - 0.5), Math.round(y + Math.sin(a) * r - 0.5), 1, 1);
            }
for (let k = 0; k < 16; k++) { const r = 0.5 + k * 0.2, a = k * 0.55 - turn; for (const flip of [0, Math.PI]) { c.fillStyle = k > 11 ? light : ink; c.fillRect(Math.round(x + Math.cos(a + flip) * r - 0.5), Math.round(y + Math.sin(a + flip) * r - 0.5), 1, 1); } }
        }
        for (const g of game.ghosts) if (g.inside > 0) { // somebody is about to come out: the ring swells once, and two eyes look round
            const x = (g.t % maze.W) * TILE + 5, y = ((g.t / maze.W) | 0) * TILE + 5, [ink, light] = RINGS[maze.rows[(g.t / maze.W) | 0][g.t % maze.W]] || RINGS.C, r = 9 - 3 * Math.min(1, g.inside / stage.stirs) * (moving ? 1 : 0);
            c.fillStyle = '#160d2b'; for (let dy = -5; dy <= 5; dy++) { const half = Math.round(Math.sqrt(30 - dy * dy)); c.fillRect(x - half, y + dy, half * 2, 1); }
            for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; c.fillStyle = k % 5 < 2 ? light : ink; c.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 2, 2); }
            const look = game.pac.t % maze.W < g.t % maze.W ? -1 : 1; for (const side of [-3, 1]) { c.fillStyle = '#fff6e0'; c.fillRect(x + side, y - 2, 3, 4); c.fillStyle = '#160d2b'; c.fillRect(x + side + 1 + (look > 0 ? 1 : -1) * 1, y - 1, 1, 2); }
        }
    }

    /* Moving floor: belts, gates, bricks and marks. Drawn between the walls and the dots. */
    function under(c, game, time, colours) {
        const {maze, stage} = game, moving = !still.matches;
        if (maze.hasBelts) {
            const frames = beltFrames(colours), f = moving ? Math.floor(time * 9) % 5 : 0;
            for (let t = 0; t < maze.N; t++) if (maze.belt[t]) {
                const dir = game.beltFlip ? core.reverse(maze.belt[t] - 1) : maze.belt[t] - 1;
                c.drawImage(frames[dir][f], (t % maze.W) * TILE, ((t / maze.W) | 0) * TILE);
            }
        }
        if (maze.variants.length > 1 && stage.rule !== 'soft') for (let t = 0; t < maze.N; t++) if (maze.gate[t]) {
            const shut = maze.gate[t] === game.gate + 1, x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE, soon = game.gateWarned && Math.floor(game.gateLeft * 4) % 2;
            const across = maze.floor[t - 1] && maze.floor[t + 1]; // a gate in a corridor that runs sideways stands upright
            c.fillStyle = soon ? '#ffffff' : maze.gate[t] === 1 ? '#f0b84a' : '#7fd8ff';
            for (let k = 0; k < 5; k++) {
                if (!shut && k > 0 && k < 4) continue;
                if (across) { c.fillRect(x + 3, y + k * 2, 4, 1); if (shut) c.fillRect(x + 4 + k % 2, y + k * 2 + 1, 1, 1); }
                else { c.fillRect(x + k * 2, y + 3, 1, 4); if (shut) c.fillRect(x + k * 2 + 1, y + 4 + k % 2, 1, 1); }
            }
            if (shut) { if (across) { c.fillRect(x + 3, y, 1, TILE); c.fillRect(x + 6, y, 1, TILE); } else { c.fillRect(x, y + 3, TILE, 1); c.fillRect(x, y + 6, TILE, 1); } }
        }
        if (stage.mini) own.minis.under(c, game, time);
        for (const mark of game.marks) for (const t of mark.zone || []) c.drawImage(kit.shape('stripes', TILE, TILE, stripes), (t % maze.W) * TILE, ((t / maze.W) | 0) * TILE);
        if (!stage.mini) for (const mark of game.marks) {
            if (mark.call || mark.plinth) continue; // their world draws them itself
            const kind = stage.boss.key === 'avalanche' ? mark.on ? 'iceout' : 'icicle' : stage.boss.key === 'mothership' ? mark.on ? 'lampon' : 'lampoff' : mark.on ? 'leverdown' : 'lever';
            c.drawImage(marks[kind], (mark.t % maze.W) * TILE, ((mark.t / maze.W) | 0) * TILE);
        }
        if (game.press > 0) for (const t of game.zone) { // the shadow of what is about to come down
            const grow = Math.min(4, Math.floor((0.7 - game.press) * 8));
            c.fillStyle = '#ff4a2e'; c.fillRect((t % maze.W) * TILE + 5 - grow, ((t / maze.W) | 0) * TILE + 5 - grow, grow * 2, grow * 2);
        }
        // A spent token is stamped anew: it rises out of the ground, row by row.
        for (const {t, left, time: whole} of game.regrow) {
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE - 1, rows = Math.min(10, Math.floor((1 - left / whole) * 11)), token = figures.token[0];
            c.fillStyle = '#5a3d22'; c.fillRect(x + 2, y + 9, 7, 2); c.fillStyle = '#24132e'; c.fillRect(x + 3, y + 9, 5, 1);
            if (rows > 0) c.drawImage(token, 0, 0, 11, rows, x, y + 10 - rows, 11, rows);
        }
        for (const brick of game.bricks) {
            const x = (brick.t % maze.W) * TILE, y = ((brick.t / maze.W) | 0) * TILE, weak = brick.left < 1.5;
            c.fillStyle = '#5e2716'; c.fillRect(x, y, TILE, TILE);
            c.fillStyle = weak ? '#a5664c' : '#d0673f';
            for (const [i, j, w] of [[0, 0, 4], [5, 0, 5], [0, 4, 2], [3, 4, 5], [9, 4, 1], [0, 8, 5], [6, 8, 4]]) if (!weak || (i + j) % 3) c.fillRect(x + i, y + j, w, j === 8 ? 2 : 3);
        }
        for (let t = 0; stage.rule === 'glitch' && t < maze.N; t++) if (maze.key[t]) {
            const x = (t % maze.W) * TILE + 2, y = ((t / maze.W) | 0) * TILE, done = [2, 5, 6].indexOf(maze.key[t]) < game.code;
            c.fillStyle = done ? '#ffe14d' : '#8d86a8';
            pixels.DIGITS[maze.key[t]].forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') c.fillRect(x + i * 2, y + j * 2, 2, 2); }));
        }
    }

    /* Bosses, and neighbours with a moment of their own; returns false for everybody who only walks. */
    function ghost(place, g, game, at, time) {
        if (g.kind.mini) { own.minis.ghost(place, g, game, at, time); return true; }
        const {kind} = g, moving = !still.matches;
        if (own.large?.ghost(place, g, game, at, time)) { if (kind.key === 'mothership' && g.scared) place(marks.lampon, at, 0, -16); return true; }
        if (own.dream?.ghost(place, g, game, at, time)) return true;
        if (g.boss) {
            const look = bosses[kind.look], dizzy = g.daze > 0 || (g.stun > 0 && g.flee <= 0);
            const shake = moving && g.hold > 0 && g.run ? Math.round(Math.sin(time * 40)) : 0, bob = moving ? Math.round(Math.sin(time * 4 + g.i)) : 0;
            let picture = g.scared ? look.foil[foilStep(game.fright)] : (dizzy || g.flee > 0) && Math.floor((g.daze + g.stun) * 1.5) % 2 ? look.pale : look.normal;
            if (kind.key === 'avalanche' && g.run && g.hold <= 0) picture = look.turns[moving ? Math.floor(time * 12) % 4 : 0];
            place(picture, at, shake, dizzy ? 0 : bob);
            if (dizzy) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), at, Math.round(Math.cos(a) * 11), -12 + Math.round(Math.sin(a) * 2)); }
            if (g.run && g.hold > 0) alarm(place, at, -17);
            if (kind.key === 'mothership' && g.scared) place(marks.lampon, at, 0, -16);
            return true;
        }
        const walk = moving ? Math.floor(time * 7 + g.i * 0.5) % 2 : 0;
        if (g.small || kind.partner) { const who = figures.of('shaker'); place((g.scared ? who.foil(figures.torn(game.fright)) : who.walk)[g.d][walk], at); return true; }
        if (g.scared) return false;
        if (kind.key === 'bolt' && g.hold > 0 && g.run) { place(figures.of(8).walk[g.d][0], at, moving ? Math.floor(time * 15) % 2 : 0, 1); alarm(place, at, -12); return true; }
        if (kind.key === 'doze' && g.asleep) { place(nap[0], at); const z = moving ? Math.floor(time * 2) % 3 : 1; kit.word(place, at, 7 + z, -9 - z * 2); return true; }
        if (kind.key === 'peep' && g.seen) { place(shut[0], at); return true; }
        return false;
    }
    const foilStep = left => left > 2 ? 0 : left > 1 ? 1 : 2;
    function alarm(place, at, dy) { place(kit.bar('#ff4a2e', 2, 5), at, 0, dy); place(kit.bar('#ff4a2e', 2, 2), at, 0, dy + 5); }

    /* Night: everything outside the lantern is almost black. Eyes, lamps and bright pellets still show. */
    const holes = {};
    let night = null;
    function hole(radius) {
        if (holes[radius]) return holes[radius];
        const size = radius * 2 + 8, picture = canvasOf(size, size), c = picture.getContext('2d'), mid = size / 2;
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
            const r = Math.hypot(x + 0.5 - mid, y + 0.5 - mid);
            if (r < radius - 4 || (r < radius && (x + y) % 2) || (r < radius + 4 && x % 2 && y % 2)) c.fillRect(x, y, 1, 1);
        }
        return (holes[radius] = picture);
    }
    function darkness(c, game, pac, spots, time) {
        const {maze} = game, W = maze.W * TILE, H = maze.H * TILE;
        if (!night || night.width !== W || night.height !== H) night = canvasOf(W, H);
        const n = night.getContext('2d');
        n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, W, H);
        n.fillStyle = game.fright > 0 ? 'rgba(6,3,14,.35)' : 'rgba(6,3,14,.93)'; n.fillRect(0, 0, W, H);
        n.globalCompositeOperation = 'destination-out';
        const cut = (at, radius) => { const h = hole(radius); n.drawImage(h, Math.round((at.x + 0.5) * TILE - h.width / 2), Math.round((at.y + 0.5) * TILE - h.height / 2)); };
        cut(pac, Math.round(game.light * TILE + (still.matches ? 0 : Math.sin(time * 6))));
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) cut({x: t % maze.W, y: (t / maze.W) | 0}, 11); // their green light shows in the dark
        if (game.item) cut({x: game.item.t % maze.W, y: (game.item.t / maze.W) | 0}, 13);
        for (const {t} of game.regrow) cut({x: t % maze.W, y: (t / maze.W) | 0}, 7);
        if (game.mini) cut(game.position(game.ghosts[0]), 15);
        if (game.way >= 0) cut({x: game.way % maze.W, y: (game.way / maze.W) | 0}, 16);
        for (const mark of game.marks) cut({x: mark.t % maze.W, y: (mark.t / maze.W) | 0}, mark.on ? 26 : 9);
        own.shine?.(n, game, time); own.large?.light(n); own.giant?.light(n, game, time);
        c.drawImage(night, 0, 0);
        for (const spot of spots) spot();
    }

    /* Rings and tints for power-ups that are at work. */
    function effects(c, game, at, time) {
        const x = Math.round((at.x + 0.5) * TILE), y = Math.round((at.y + 0.5) * TILE), ring = (r, colour, gap) => {
            c.fillStyle = colour;
            for (let k = 0; k < 32; k++) { if (gap && (k + Math.floor(time * 8)) % gap) continue; const a = k / 32 * Math.PI * 2; c.fillRect(Math.round(x + Math.cos(a) * r - 0.5), Math.round(y + Math.sin(a) * r - 0.5), 1, 1); }
        };
        if (game.shield) ring(9, '#8fe6ff', 0);
        if (game.magnet > 0 && (game.magnet > 2 || Math.floor(game.magnet * 4) % 2)) ring(20, '#ff5566', 4);
        if (game.double > 0 && (game.double > 2 || Math.floor(game.double * 4) % 2)) ring(11, '#58c46c', 3);
        if (game.frozen > 0) for (const g of game.ghosts) if (g.state === 'hunt' || g.state === 'leave') {
            const p = game.position(g), gx = Math.round((p.x + 0.5) * TILE), gy = Math.round((p.y + 0.5) * TILE);
            c.fillStyle = '#dff6ff'; for (const [i, j] of [[-7, -6], [6, -5], [-6, 5], [7, 4], [0, -9]]) c.fillRect(gx + i, gy + j, 2, 2);
        }
    }

    const pressed = {until: 0, tiles: []};
    function slam(c, maze, time) {
        if (time > pressed.until) return;
        for (const t of pressed.tiles) {
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
            c.fillStyle = '#8493a6'; c.fillRect(x, y, TILE, TILE); c.fillStyle = '#c9d3df'; c.fillRect(x, y, TILE, 2); c.fillStyle = '#ffd23f'; c.fillRect(x, y + 7, TILE, 2);
        }
    }

    return own = {
        outfit, palette, floor, noise, under, rings, ghost, darkness, effects, slam, fruit, bosses, wear, foiled, foilStep, marks, pressed,
        wall: name => art.WALLS[name],
        colourOf: kind => kind.boss || kind.mini ? {B: '#ffd93d', L: '#ffffff'} : own.dream?.coloursOf(kind) || figures.of(kind.look).tone,
        /* For packs: a boss from {rows, colours, whole}; kind.look is its name. It is drawn like the first ones unless the pack's look has ghost(). */
        addBoss(look, boss) { late[look] = boss; bosses[look] = portrait(boss, boss.colours); if (first) first[look] = bosses[look]; if (second) { second[look] = other(boss); if (worn) bosses[look] = second[look]; } },
        addFruit(name, rows, colours) { fruit[name] = sprite(rows, colours); },
        /* A still picture of anybody, for the level map. */
        face: kind => (kind.boss ? bosses[kind.look]?.normal : own.dream?.face(kind) || figures.of(kind.look)?.face) || kit.dot('#5a4a6a', 10)
    };
};
