/*
 * Draws what the six worlds and level 256 add to the maze: walls, floors, ghosts, bosses, darkness and noise.
 * js/pacman.js owns the canvas and calls these at the right moments. Everything stays on the 10-pixel tile grid.
 */
window.createMazeSkin = function (kit) {
    'use strict';
    const {pixels, core, sprite, turned, tint, still} = kit, art = window.MazeArt, TILE = pixels.TILE, {DX, DY} = core, NIGHT = '#07040f';
    let own = null; // this skin; js/maze-dream-skin.js adds worlds 7 to 9 to it as dream
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const mix = (c, to, k) => `rgb(${c.map((v, i) => Math.round(v + (to[i] - v) * k)).join()})`, WHITE = [255, 255, 255], DARK = [7, 4, 15];
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

    const mirror = rows => rows.map(row => row + [...row].reverse().join(''));
    const looks = art.HEADS.map((head, i) => pixels.FEET.map(feet => [...head, ...feet]));
    const make = (rows, colours) => sprite(rows, {W: colours.L, ...colours});
    const ghosts = looks.map((frames, i) => frames.map(rows => make(rows, art.BODIES[i])));
    const scared = looks.map(frames => frames.map(rows => sprite(rows, pixels.SCARED))), ending = looks.map(frames => frames.map(rows => sprite(rows, pixels.ENDING)));
    const small = [art.BODIES[3], pixels.SCARED, pixels.ENDING].map(c => sprite(art.SMALL, {...c, W: '#ffffff', P: '#24135c'}));
    const bosses = art.BOSSES.map(boss => {
        const rows = boss.whole ? boss.rows : mirror(boss.rows), washed = to => Object.fromEntries(Object.entries(boss.colours).map(([key, c]) => [key, mix(hex(c), to, 0.72)]));
        const normal = sprite(rows, boss.colours);
        return {normal, blue: sprite(rows, washed([63, 80, 234])), pale: sprite(rows, washed([230, 234, 255])), turns: [3, 2, 1, 0].map(d => turned(normal, d))};
    });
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
                c.fillStyle = '#16304f'; c.fillRect(x, y, TILE, TILE);
                c.fillStyle = '#23476e';
                for (let k = 0; k < TILE; k++) { const e = (k + (t % 3) * 3) % TILE; c.fillRect(x + e, y + TILE - 1 - k, 1, 1); if (t % 2) c.fillRect(x + (e + 3) % TILE, y + TILE - 1 - k, 1, 1); }
                c.fillStyle = '#9fd8ff'; if (t % 4 === 1) c.fillRect(x + 2, y + 7, 2, 1);
            } else if (maze.floor[t] && stage.art === 'moon' && art.noise(t % maze.W * 3, t) > 0.62) {
                c.fillStyle = art.noise(t, 9) > 0.5 ? '#5b5a86' : '#34335c'; c.fillRect(x + (t * 7) % 9, y + (t * 5) % 9, 1, 1);
            } else if (maze.floor[t] && stage.art === 'cellar' && art.noise(t, t % maze.W) > 0.55) {
                c.fillStyle = colours.faint; c.fillRect(x + (t * 3) % 6, y + (t * 5) % 7, 3, 1);
            }
        }
        return picture;
    }

    /* Noise for the last level: letters over the right half, on walls and floors alike. */
    function noise(maze, seed) {
        const picture = canvasOf(maze.W * TILE, maze.H * TILE), c = picture.getContext('2d'), rnd = core.random(seed + 256), from = (maze.W >> 1) + 1;
        const inks = ['#ff4dd2', '#3dff9e', '#ffe14d', '#4dc3ff', '#ff5c5c', '#ffffff', '#8a5cff'];
        for (let t = 0; t < maze.N; t++) {
            const x = t % maze.W, y = (t / maze.W) | 0;
            if (x < from || maze.key[t]) continue;
            const wall = !maze.floor[t] && !maze.house[t], chance = rnd(), ink = inks[(rnd() * inks.length) | 0], glyph = art.GLYPHS[(rnd() * art.GLYPHS.length) | 0];
            if (wall) { c.fillStyle = chance < 0.24 ? ink : NIGHT; c.fillRect(x * TILE, y * TILE, TILE, TILE); }
            else if (chance > 0.3) continue;
            c.fillStyle = wall ? chance < 0.24 ? NIGHT : ink : '#3b3553';
            glyph.forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') c.fillRect(x * TILE + 2 + i, y * TILE + 1 + j, 1, 1); }));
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
            c.fillStyle = '#17151f'; c.fillRect(0, 0, TILE, TILE);
            chevrons(c, 0, 0, dir, f * 2, colours.glow, '#2b2836');
            return tile;
        }));
        return belts;
    }

    /* Moving floor: belts, portals, gates, bricks and marks. Drawn between the walls and the dots. */
    function under(c, game, time, colours) {
        const {maze, stage} = game, moving = !still.matches;
        if (maze.hasBelts) {
            const frames = beltFrames(colours), f = moving ? Math.floor(time * 9) % 5 : 0;
            for (let t = 0; t < maze.N; t++) if (maze.belt[t]) {
                const dir = game.beltFlip ? core.reverse(maze.belt[t] - 1) : maze.belt[t] - 1;
                c.drawImage(frames[dir][f], (t % maze.W) * TILE, ((t / maze.W) | 0) * TILE);
            }
        }
        if (stage.art !== 'house') for (let t = 0; t < maze.N; t++) if (maze.portal[t] >= 0) {
            const [ink, light] = RINGS[maze.rows[(t / maze.W) | 0][t % maze.W]] || RINGS.C, x = (t % maze.W) * TILE + 5, y = ((t / maze.W) | 0) * TILE + 5, turn = moving ? time * 3 : 0;
            for (let k = 0; k < 24; k++) {
                const a = k / 24 * Math.PI * 2, r = 5.4;
                c.fillStyle = (k + Math.floor(turn * 3)) % 6 < 2 ? light : ink; c.fillRect(Math.round(x + Math.cos(a) * r - 0.5), Math.round(y + Math.sin(a) * r - 0.5), 1, 1);
            }
for (let k = 0; k < 16; k++) { const r = 0.5 + k * 0.2, a = k * 0.55 - turn; for (const flip of [0, Math.PI]) { c.fillStyle = k > 11 ? light : ink; c.fillRect(Math.round(x + Math.cos(a + flip) * r - 0.5), Math.round(y + Math.sin(a + flip) * r - 0.5), 1, 1); } }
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
        for (const mark of game.marks) for (const t of mark.zone || []) c.drawImage(kit.shape('stripes', TILE, TILE, stripes), (t % maze.W) * TILE, ((t / maze.W) | 0) * TILE);
        for (const mark of game.marks) {
            const kind = stage.boss.key === 'avalanche' ? mark.on ? 'iceout' : 'icicle' : stage.boss.key === 'mothership' ? mark.on ? 'lampon' : 'lampoff' : mark.on ? 'leverdown' : 'lever';
            c.drawImage(marks[kind], (mark.t % maze.W) * TILE, ((mark.t / maze.W) | 0) * TILE);
        }
        if (game.press > 0) for (const t of game.zone) { // the shadow of what is about to come down
            const grow = Math.min(4, Math.floor((0.7 - game.press) * 8));
            c.fillStyle = '#ff4a2e'; c.fillRect((t % maze.W) * TILE + 5 - grow, ((t / maze.W) | 0) * TILE + 5 - grow, grow * 2, grow * 2);
        }
        // An eaten bright pellet grows back: a ring that closes around a seed.
        for (const {t, left, time: whole} of game.regrow) {
            const x = (t % maze.W) * TILE + 5, y = ((t / maze.W) | 0) * TILE + 5, grown = 1 - left / whole, size = 2 * Math.ceil(grown * 2.5);
            for (let k = 0; k < 12; k++) {
                const a = (k / 12 - 0.25) * Math.PI * 2;
                c.fillStyle = k < grown * 12 ? colours.dot : colours.dotDark; c.fillRect(Math.round(x + Math.cos(a) * 4 - 0.5), Math.round(y + Math.sin(a) * 4 - 0.5), 1, 1);
            }
            c.fillStyle = colours.dot; c.fillRect(x - size / 2, y - size / 2, size, size);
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

    /* A ghost of the other worlds; returns false for the four that pacman.js draws itself. */
    function ghost(place, g, game, at, time, eyes, faces) {
        if (own.dream?.ghost(place, g, game, at, time, faces)) return true;
        const {kind} = g, moving = !still.matches;
        if (g.boss) {
            const look = bosses[kind.look], dizzy = g.daze > 0 || (g.stun > 0 && g.flee <= 0), late = game.fright < 2 && Math.floor(game.fright * 4) % 2;
            const shake = moving && g.hold > 0 && g.run ? Math.round(Math.sin(time * 40)) : 0, bob = moving ? Math.round(Math.sin(time * 4 + g.i)) : 0;
            let picture = g.scared ? late ? look.pale : look.blue : (dizzy || g.flee > 0) && Math.floor((g.daze + g.stun) * 4) % 2 ? look.pale : look.normal;
            if (kind.key === 'avalanche' && g.run && g.hold <= 0) picture = look.turns[moving ? Math.floor(time * 12) % 4 : 0];
            place(picture, at, shake, dizzy ? 0 : bob);
            if (g.scared) place(late ? faces.ending : faces.scared, at, 0, dizzy ? 1 : bob + 1);
            if (dizzy) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), at, Math.round(Math.cos(a) * 11), -12 + Math.round(Math.sin(a) * 2)); }
            if (g.run && g.hold > 0) alarm(place, at, -17);
            if (kind.key === 'mothership' && g.scared) place(marks.lampon, at, 0, -16);
            return true;
        }
        if (g.state === 'eyes' || kind.look < 4 && !g.small) return false;
        const late = g.scared && game.fright < 2 && Math.floor(game.fright * 4) % 2 === 1, walk = Math.floor(time * 7 + g.i * 0.5) % 2;
        if (kind.look === 7 && (g.small || kind.partner)) { place(small[g.scared ? late ? 2 : 1 : 0], at, 0, moving ? walk : 0); return true; }
        const crouch = kind.key === 'bolt' && g.hold > 0 && g.run ? 2 : 0, look = kind.look - 4;
        const bob = g.state === 'house' && moving ? Math.round(Math.sin(time * 5 + g.i * 2)) : 0;
        place((g.scared ? late ? ending : scared : ghosts)[look][walk], at, 0, bob + crouch);
        if (g.scared) place(late ? faces.ending : faces.scared, at, 0, bob + 2);
        else if (kind.key === 'doze' && g.asleep) {
            for (const dx of [-3, 3]) place(kit.bar('#24135c', 3), at, dx, 1);
            const z = moving ? Math.floor(time * 2) % 3 : 1; kit.word(place, at, 6 + z, -8 - z * 2);
        } else if (kind.key === 'peep' && g.seen) { for (const dx of [-3, 3]) place(kit.dot('#ffe0ef', 4), at, dx, 1); }
        else place(eyes[g.d], at, 0, bob + crouch + (look === 5 || look === 1 || look === 2 ? 1 : 0));
        if (crouch) alarm(place, at, -12);
        return true;
    }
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
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) cut({x: t % maze.W, y: (t / maze.W) | 0}, 7);
        for (const {t} of game.regrow) cut({x: t % maze.W, y: (t / maze.W) | 0}, 7);
        for (const mark of game.marks) cut({x: mark.t % maze.W, y: (mark.t / maze.W) | 0}, mark.on ? 26 : 9);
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

    return own = {palette, floor, noise, under, ghost, darkness, effects, slam, fruit, bosses, ghosts, small, marks, pressed, wall: name => art.WALLS[name], colourOf: kind => kind.boss ? {B: '#ffd93d', L: '#ffffff'} : own.dream?.coloursOf(kind) || (kind.look < 4 ? pixels.BODIES[kind.look] : art.BODIES[kind.look - 4]),
        /* A still picture of anybody, for the level map. */
        face: kind => kind.boss ? bosses[kind.look].normal : own.dream?.face(kind) || (kind.look < 4 ? kit.art.ghosts[kind.look][0] : ghosts[kind.look - 4][0])};
};
