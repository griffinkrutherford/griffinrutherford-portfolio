/*
 * Draws worlds 7 to 9. Their walls are not tiles but a field: the distance from every pixel to the nearest wall. A wall that
 * breathes, swells shut or only shows where a sound touches it is the same field with another edge.
 * look(stage, maze, colours) makes one world's picture: back() under everything, over() on the floor, dots(), front() on top,
 * and hear() for what happens. js/pacman.js calls them. The last boss draws itself in maze-finale-view.js.
 */
window.createMazeDreamSkin = function (kit, skin) {
    'use strict';
    const {pixels, core, sprite, art, still} = kit, own = window.MazeDreamArt, TILE = pixels.TILE, {DX, DY} = core, NIGHT = '#07040f';
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const rgb = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = c => `rgb(${c.join()})`;
    const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const mirrored = source => { const c = canvasOf(source.width, source.height), x = c.getContext('2d'); x.translate(source.width, 0); x.scale(-1, 1); x.drawImage(source, 0, 0); return c; };
    const flipped = source => { const c = canvasOf(source.width, source.height), x = c.getContext('2d'); x.translate(0, source.height); x.scale(1, -1); x.drawImage(source, 0, 0); return c; };
    const tinted = (source, colour, alpha = 1) => { const c = canvasOf(source.width, source.height), x = c.getContext('2d'); x.drawImage(source, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = alpha; x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height); return c; };

    /* ---------- The field ---------- */

    const solid = (maze, x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && maze.rows[y][x] === '#';
    const fields = new WeakMap();
    /* Distance to the nearest wall in pixels: below zero inside it. Thin walls are 6 pixels thick, like everywhere else. */
    function fieldOf(maze) {
        if (fields.has(maze)) return fields.get(maze);
        const W = maze.W * TILE, H = maze.H * TILE, field = new Float32Array(W * H), clamp = v => v < 0 ? 0 : v > TILE ? TILE : v;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const tx = (x / TILE) | 0, ty = (y / TILE) | 0;
            let best = 900;
            for (let sy = ty - 1; sy <= ty + 1; sy++) for (let sx = tx - 1; sx <= tx + 1; sx++) {
                if (!solid(maze, sx, sy)) continue;
                const dx = x + 0.5 - sx * TILE - 5, dy = y + 0.5 - sy * TILE - 5, right = solid(maze, sx + 1, sy), down = solid(maze, sx, sy + 1), ax = dx - clamp(dx), ay = dy - clamp(dy);
                best = Math.min(best, dx * dx + dy * dy);
                if (right) best = Math.min(best, ax * ax + dy * dy);
                if (down) best = Math.min(best, dx * dx + ay * ay);
                if (right && down && solid(maze, sx + 1, sy + 1)) best = Math.min(best, ax * ax + ay * ay);
            }
            field[y * W + x] = Math.sqrt(best) - 3;
        }
        const made = {W, H, field, spots: spotsOf(maze)};
        fields.set(maze, made);
        return made;
    }
    /* Places inside thick walls with room for something: an eyelid, a picture. */
    function spotsOf(maze) {
        const spots = [];
        for (let y = 1; y < maze.H - 2; y++) for (let x = 1; x < maze.W - 2; x++) {
            if (!(solid(maze, x, y) && solid(maze, x + 1, y) && solid(maze, x, y + 1) && solid(maze, x + 1, y + 1))) continue;
            const wide = solid(maze, x + 2, y) && solid(maze, x + 2, y + 1), at = {x: (x + (wide ? 1.5 : 1)) * TILE, y: (y + 1) * TILE};
            if (spots.every(s => Math.hypot(s.x - at.x, s.y - at.y) > 34)) spots.push(at);
        }
        return spots;
    }

    /* Paints everything whose margin is above zero, lit from the upper left. margin(x, y) says how deep a pixel lies in the wall. */
    function paintWall(x0, y0, w, h, margin, tones, texture) {
        const picture = canvasOf(w, h), c = picture.getContext('2d'), image = c.createImageData(w, h), {data} = image;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const px = x + x0, py = y + y0;
            if (margin(px, py) <= 0) continue;
            const up = margin(px, py - 1) > 0, left = margin(px - 1, py) > 0, down = margin(px, py + 1) > 0, right = margin(px + 1, py) > 0;
            const tone = !up || !left ? tones.light : !down || !right ? tones.dark : tones[texture(px, py)] || tones.body, at = (y * w + x) * 4;
            data[at] = tone[0]; data[at + 1] = tone[1]; data[at + 2] = tone[2]; data[at + 3] = 255;
        }
        c.putImageData(image, 0, 0);
        return picture;
    }

    /* Every other pixel of a picture: what is half there, without half colours. */
    const thin = new WeakMap(), thinned = source => {
        if (!thin.has(source)) { const c = canvasOf(source.width, source.height), x = c.getContext('2d'); x.drawImage(source, 0, 0); for (let j = 0; j < c.height; j++) for (let i = j % 2; i < c.width; i += 2) x.clearRect(i, j, 1, 1); thin.set(source, c); }
        return thin.get(source);
    };

    let spare = null;
    /* Shifts whole rows sideways, so walls, dots and everybody bend together. shift(y) is in pixels. */
    function warp(c, shift) {
        const {width: W, height: H} = c.canvas;
        if (!spare || spare.width !== W || spare.height !== H) spare = canvasOf(W, H);
        const s = spare.getContext('2d');
        s.drawImage(c.canvas, 0, 0);
        for (let y = 0; y < H;) {
            const by = Math.round(shift(y));
            let end = y + 1;
            while (end < H && Math.round(shift(end)) === by) end++;
            if (by) {
                c.drawImage(spare, 0, y, W, end - y, by, y, W, end - y);
                if (by > 0) c.drawImage(spare, W - by, y, by, end - y, 0, y, by, end - y); else c.drawImage(spare, 0, y, -by, end - y, W + by, y, -by, end - y);
            }
            y = end;
        }
    }

    /* ---------- Ghosts and bosses ---------- */

    const {figures} = kit;
    /* The first four, as far as the last world remembers them: rows out of step, colours beside each other.
       The colours are dim and the rows move slowly: five of them on one spot must not flash (maze-flash). */
    function melted(source, phase) {
        const W = source.width + 6, H = source.height, c = canvasOf(W, H), x = c.getContext('2d');
        for (const [colour, dx] of [['#8c2450', -2], ['#1b7a80', 2], [null, 0]]) {
            const layer = colour ? tinted(source, colour) : source;
            for (let y = 0; y < source.height; y++) x.drawImage(layer, 0, y, source.width, 1, 3 + dx + Math.round(Math.sin(y * 0.9 + phase * Math.PI / 2) * (y > 8 ? 1.6 : 0.8)), y, source.width, 1);
        }
        return c;
    }
    const remembered = [0, 1, 2, 3].map(look => [0, 1, 2, 3].map(phase => melted(figures.of(look).walk[2][phase & 1], phase)));
    /* On the ceiling: turned over, feet against the upper edge of the tile. */
    const upside = [0, 1, 2, 3].map(look => figures.of(look).walk.map(frames => frames.map(flipped)));
    const through = figures.clasp.walk.map(frames => frames.map(thinned));
    const watching = figures.standing(figures.of(14).art.watch[0], figures.of(14).colours);

    const disc = (size, paint) => { const c = canvasOf(size, size), x = c.getContext('2d'), mid = size / 2; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const colour = paint(i + 0.5 - mid, j + 0.5 - mid, i, j); if (colour) { x.fillStyle = colour; x.fillRect(i, j, 1, 1); } } return c; };
    /* Wide Awake: a ball of an eye. lid is how much of it has gone to sleep, 0 to 1. */
    const LID = {rim: '#33254f', lash: '#8d76b5', lid: '#7a63a5', edge: '#b7a7d6', vein: '#b48ad0', shade: '#cfc2e4', white: '#f6f0ff', ring: '#0f5a66', iris: '#3cc7bd'};
    /* The same eye on the highest difficulty: up since dawn, with an apricot lid and an iris like a cornflower. */
    const DAWN = {rim: '#4a2438', lash: '#d89878', lid: '#c47c68', edge: '#f4c8a4', vein: '#e8a498', shade: '#ecc8a4', white: '#ffeed4', ring: '#28408c', iris: '#6c94f0'};
    const eyeball = (lid, ink) => disc(28, (x, y, i, j) => {
        const r = Math.hypot(x, y * 1.12), edge = -12 + lid * 23 + Math.abs(x) * 0.12;
        if (r > 13) return null;
        if (y < edge) return r > 12 || y > edge - 1.2 ? ink.rim : (i + j * 2) % 7 === 0 ? ink.lash : ink.lid;
        if (r > 12) return ink.rim;
        if (y < edge + 1.4) return ink.edge;
        const angle = Math.atan2(y, x), vein = r > 7.5 && Math.abs(Math.sin(angle * 5 + r * 0.7)) < 0.2;
        return vein ? ink.vein : x + y > 11 ? ink.shade : ink.white;
    });
    const {STAYED} = own, stayedRows = STAYED.rows.map(row => row + [...row].reverse().join('')), stayedAt = colours => sprite(stayedRows, colours);
    const stare = disc(8, (x, y) => { const r = Math.hypot(x, y); return r > 4 ? null : r > 3 ? '#2c2a1c' : '#ffffff'; }), pupil = kit.dot('#1b0f2e', 2);
    const portrait = (picture, extra) => { const c = canvasOf(picture.width, picture.height), x = c.getContext('2d'); x.drawImage(picture, 0, 0); extra(x); return c; };
    const pale = picture => tinted(picture, '#e6eaff', 0.7);
    /* Foil round something that is not made of rows: any picture's outline, creased. */
    const rowsOf = picture => { const {data} = picture.getContext('2d').getImageData(0, 0, picture.width, picture.height); return Array.from({length: picture.height}, (_, y) => Array.from({length: picture.width}, (_, x) => data[(y * picture.width + x) * 4 + 3] ? 'a' : '.').join('')); };
    let ball = null; // the outline of the eye, read once while everything is still being made
    /* Both of them in one set of colors: their moving parts, and what the list of bosses holds. */
    function both(ink, coat, light) {
        const eyes = [0.06, 0.34, 0.6, 0.98].map(lid => eyeball(lid, ink)), iris = disc(11, (x, y) => { const r = Math.hypot(x, y); return r > 5.4 ? null : x < -0.6 && y < -0.6 && r > 1.4 && r < 3.4 ? '#ffffff' : r < 2.8 ? '#0d0a22' : r > 4.5 ? ink.ring : ink.iris; });
        const stayed = [stayedAt(coat), stayedAt({...coat, ...light})]; ball = ball || rowsOf(eyes[0]);
        const heads = [portrait(eyes[0], x => x.drawImage(iris, 9, 10)), portrait(stayed[0], x => { for (const i of [4, 14]) { x.drawImage(stare, i, 7); x.drawImage(pupil, i + 3, 10); } })];
        return {eyes, iris, stayed, list: heads.map((picture, i) => ({normal: picture, foil: i ? skin.foiled(stayedRows, coat) : skin.foiled(ball, {a: ink.lid}), pale: pale(picture), turns: [picture, picture, picture, picture]}))};
    }
    const plain = both(LID, STAYED.colours, {R: '#d2c89a', L: '#f3ecc8'}); let {eyes, iris, stayed} = plain, other = null;
    const second = () => other || (other = both(DAWN, STAYED.second, {R: '#d0a0b4', L: '#fae0e4'}));
    plain.list.forEach((look, i) => { skin.bosses[7 + i] = look; });
    const wear = on => { ({eyes, iris, stayed} = on ? second() : plain); };

    const looking = (from, to, reach) => { const dx = to.x - from.x, dy = to.y - from.y, far = Math.hypot(dx, dy) || 1, k = Math.min(1, far / 2) * reach / far; return [Math.round(dx * k), Math.round(dy * k)]; };
    const alarm = (place, at, dy) => { place(kit.bar('#ff4a2e', 2, 5), at, 0, dy); place(kit.bar('#ff4a2e', 2, 2), at, 0, dy + 5); };

    /* Returns true when it has drawn the ghost. */
    function ghost(place, g, game, at, time, faces) {
        const {kind} = g, moving = !still.matches, {art: world} = game.stage;
        if (kind.partner && g.boss) return true;
        if (g.state === 'eyes') return false;
        const walk = moving ? Math.floor(time * 7 + g.i * 0.5) % 2 : 0, target = game.position(game.pac), bob = moving ? Math.round(Math.sin(time * 4 + g.i)) : 0;
        if (g.boss && g.scared && (kind.key === 'awake' || kind.key === 'stayed')) { place(skin.bosses[kind.look].foil[skin.foilStep(game.fright)], at, 0, bob); return true; }
        if (kind.key === 'awake') {
            const asleep = Math.floor(3 * (1 - game.boss.hp / game.boss.max)), dizzy = g.daze > 0 || (g.stun > 0 && g.flee <= 0), blink = moving && !dizzy && time % 5 < 0.12;
            place(eyes[blink ? 3 : dizzy ? Math.min(3, asleep + 1) : asleep], at, 0, bob);
            if (asleep < 3 && !blink && !(dizzy && asleep > 1)) { const [dx, dy] = dizzy ? [Math.round(Math.cos(time * 5) * 3), 3] : looking(at, target, 4); place(iris, at, dx, bob + Math.max(asleep * 2, dy + 2)); }
            if (dizzy) kit.word(place, at, 12 + (moving ? Math.floor(time * 2) % 3 : 1), -13 - (moving ? Math.floor(time * 2) % 3 : 1));
            return true;
        }
        if (kind.key === 'stayed') {
            const dizzy = g.daze > 0 || g.stun > 0;
            place(stayed[dizzy && Math.floor((g.daze + g.stun) * 4) % 2 ? 1 : 0], at, 0, bob);
            const [dx, dy] = dizzy ? [0, -1] : looking(at, target, 2);
            for (const side of [-5, 5]) { place(stare, at, side, bob - 1); place(pupil, at, side + dx, bob - 1 + dy); }
            return true;
        }
        if (g.hop) {
            const k = 1 - Math.max(0, g.hold) / g.hop.seconds, spot = t => ({x: t % game.maze.W, y: (t / game.maze.W) | 0}), a = spot(g.hop.from), b = spot(g.hop.to), body = figures.of(kind.look).walk[g.d];
            if (kind.key === 'knock') { // gone from here, and at the door
                if (k < 0.4) place(body[walk], a, 0, Math.round(k * 20));
                const beat = moving ? Math.floor(k * 9) % 3 : 0;
                place(marks.knocker, b, beat === 1 ? 1 : beat === 2 ? -1 : 0, 0); alarm(place, b, -12);
                return true;
            }
            place(kit.bar('#120a24', 9, 2), {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k}, 0, 6);
            const over = {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k}, lift = -Math.round(Math.sin(k * Math.PI) * 12);
            place(body[k < 0.5 ? 0 : 1], over, 0, lift);
            return true;
        }
        if (g.scared) return false;
        const lift = g.state === 'house' && moving ? Math.round(Math.sin(time * 5 + g.i * 2)) : 0;
        if (kind.look < 4 && !g.small) {
            if (world === 'house') { place(upside[kind.look][g.d][walk], at, 0, lift); return true; }
            if (world !== 'flesh') return false;
            place(figures.of(kind.look).walk[g.d][moving ? Math.floor(time * 2.5 + g.i) % 2 : 0], at, 0, lift); // somebody is dreaming them: they walk in their sleep
            const z = moving ? Math.floor(time * 1.5 + g.i) % 3 : 1; kit.word(place, at, 8 + z, -9 - z * 2);
            return true;
        }
        if (kind.look > 16 && kind.look < 21) { place(remembered[kind.look - 17][moving ? Math.floor(time * 1.5 + g.i) % 4 : 0], at, 0, lift); return true; }
        if (kind.key === 'auntie' && g.watching) { place(watching, at, 0, lift); return true; }
        return false;
    }

    /* ---------- World 7: flesh, asleep ---------- */

    const marks = Object.fromEntries(Object.entries(own.MARKS).map(([name, rows]) => [name, sprite(rows, own.PALETTE)]));
    function flesh(stage, maze, colours) {
        const {W, H, field, spots} = fieldOf(maze), body = rgb(colours.body), light = rgb(colours.light), dark = rgb(colours.dark);
        const tones = {light: mix(light, [255, 226, 214], 0.45), body: mix(body, [214, 130, 140], 0.18), dark, speck: mix(body, light, 0.32), vein: mix(body, [60, 30, 96], 0.5)};
        const texture = (x, y) => Math.abs((y + Math.sin(x / 9) * 5 + Math.sin(x / 23) * 9) % 31) < 0.8 ? 'vein' : (x * 5 + y * 3 + ((x * y) >> 4)) % 19 === 0 ? 'speck' : 'body';
        const inside = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 99 : field[y * W + x];
        const breaths = [-0.5, 0.1, 0.7, 1.3].map(deep => paintWall(0, 0, W, H, (x, y) => deep - inside(x, y), tones, texture));
        const stretches = soften();
        const ground = canvasOf(W, H), g = ground.getContext('2d');
        g.fillStyle = '#0e0614'; g.fillRect(0, 0, W, H);
        for (let t = 0; t < maze.N; t++) {
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
            if (maze.gate[t]) { // gums: this stretch can close
                g.fillStyle = css(mix(body, [14, 6, 20], 0.62)); g.fillRect(x - 2, y - 2, TILE + 4, TILE + 4);
                g.fillStyle = css(mix(body, [14, 6, 20], 0.4));
                const across = maze.floor[t - 1] && maze.floor[t + 1] || maze.gate[t - 1] || maze.gate[t + 1];
                for (let k = 1; k < TILE; k += 4) if (across) g.fillRect(x + k, y - 1, 1, TILE + 2); else g.fillRect(x - 1, y + k, TILE + 2, 1);
            } else if (maze.floor[t] && hash(t, 3) > 0.7) { g.fillStyle = '#1c0d24'; g.fillRect(x + 1 + (t * 3) % 6, y + 2 + (t * 5) % 6, 3, 1); }
        }
        const lids = lidPictures(tones), home = kit.picture(kit.street.fixtures(maze, 'flesh', true));

        /* Every soft stretch by itself, in eight steps from open to shut: the walls swell towards each other. */
        function soften() {
            const seen = new Set(), out = [];
            for (let t = 0; t < maze.N; t++) {
                if (!maze.gate[t] || seen.has(t)) continue;
                const tiles = [t]; seen.add(t);
                for (const n of tiles) for (let d = 0; d < 4; d++) { const next = n + DX[d] + DY[d] * maze.W; if (maze.gate[next] === maze.gate[t] && !seen.has(next)) { seen.add(next); tiles.push(next); } }
                const xs = tiles.map(n => n % maze.W), ys = tiles.map(n => (n / maze.W) | 0), x0 = Math.min(...xs) * TILE - 5, y0 = Math.min(...ys) * TILE - 5, w = (Math.max(...xs) + 1) * TILE + 5 - x0, h = (Math.max(...ys) + 1) * TILE + 5 - y0;
                const ends = [];
                for (const n of tiles) for (let d = 0; d < 4; d++) { const next = maze.open[n * 4 + d]; if (next >= 0 && maze.gate[next] !== maze.gate[t]) ends.push(next); }
                const room = (x, y) => { let far = 9; for (const n of ends) { const cx = (n % maze.W) * TILE, cy = ((n / maze.W) | 0) * TILE; far = Math.min(far, Math.hypot(Math.max(cx - x - 0.5, 0, x + 0.5 - cx - TILE), Math.max(cy - y - 0.5, 0, y + 0.5 - cy - TILE))); } return Math.min(1, (far + 1.5) / 6); };
                const ours = (x, y) => tiles.some(n => { const cx = (n % maze.W) * TILE, cy = ((n / maze.W) | 0) * TILE; return x >= cx - 3 && x < cx + TILE + 3 && y >= cy - 3 && y < cy + TILE + 3; });
                const swell = new Float32Array((w + 2) * (h + 2));
                for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) swell[(y + 1) * (w + 2) + x + 1] = ours(x + x0, y + y0) ? room(x + x0, y + y0) : 0;
                out.push({group: maze.gate[t], x: x0, y: y0, steps: Array.from({length: 8}, (_, k) => paintWall(x0, y0, w, h, (x, y) => Math.max(0.2, (k + 1) / 8 * 7.8 * (swell[(y - y0 + 1) * (w + 2) + x - x0 + 1] || 0)) - inside(x, y), tones, texture))});
            }
            return out;
        }
        let since = 9, was = 0;
        return {
            back(c, game, time) {
                const {period, warn} = stage.gate, count = maze.variants.length, now = game.gate + 1, next = now % count + 1, before = (now + count - 2) % count + 1;
                since = period - game.gateLeft;
                const slow = still.matches ? 1 : 1.5 + 1.5 * Math.sin((since / period) * Math.PI * 2 - 1);
                was = Math.max(0, Math.min(3, Math.round(slow)));
                c.drawImage(ground, 0, 0); c.drawImage(breaths[was], 0, 0);
                for (const s of stretches) {
                    const grow = s.group === now ? Math.min(1, 0.8 + since * 1.5) : s.group === before && since < 0.5 ? 1 - since * 2 : s.group === next && game.gateLeft < warn ? 0.8 * (1 - game.gateLeft / warn) : 0, step = Math.round(grow * 8);
                    if (step > 0) c.drawImage(s.steps[step - 1], s.x, s.y);
                }
                c.drawImage(home, 0, 0);
                const pac = game.position(game.pac), staring = game.boss && game.boss.hp > 0;
                spots.forEach((spot, i) => {
                    const turn = time / 6.5 + hash(i) * 9, part = turn % 1, wakes = !still.matches && hash(Math.floor(turn), i) > 0.72;
                    const open = staring ? 3 * (1 - game.boss.hp / game.boss.max) < 1 + i % 3 ? 2 : 0 : wakes && part < 0.3 ? part < 0.03 || part > 0.27 ? 1 : 2 : 0, picture = lids[open];
                    c.drawImage(picture, Math.round(spot.x - 7), Math.round(spot.y - 5));
                    if (open === 2) { const [dx, dy] = looking({x: spot.x / TILE - 0.5, y: spot.y / TILE - 0.5}, pac, 2); c.fillStyle = '#1a0d2c'; c.fillRect(Math.round(spot.x) - 1 + dx, Math.round(spot.y) - 1 + (dy > 0 ? 1 : 0), 3, 3); }
                });
            },
            ownWalls: true,
            dots: teeth,
            front(c, game, pac, time, place) {
                if (!game.swallowed) return;
                place(kit.shape(`bulge${stage.id}`, 18, 18, x => { x.drawImage(disc(18, (i, j) => { const r = Math.hypot(i, j); return r > 8.6 ? null : r > 7.4 ? css(i + j < 0 ? tones.light : tones.dark) : css(i + j < -7 ? tones.speck : tones.body); }), 0, 0); }), pac);
                place(through[game.pac.d][Math.floor(time * 10) % 4], pac); // you, showing through the skin
            }
        };
        function teeth(c, game, time) {
            for (let t = 0; t < maze.N; t++) {
                const kind = game.pellets[t];
                if (!kind) continue;
                const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
                if (kind === 1) c.drawImage(marks.tooth, x + 3, y + 3); else c.drawImage(figures.token[still.matches ? 0 : figures.glint(time, t)], x, y - 1);
            }
        }
    }
    function lidPictures(tones) {
        const draw = paint => { const c = canvasOf(15, 11), x = c.getContext('2d'); paint((colour, i, j, w = 1, h = 1) => { x.fillStyle = css(colour); x.fillRect(i, j, w, h); }); return c; }, ink = mix(tones.dark, [20, 8, 30], 0.5), arc = [5, 6, 7, 7, 8, 8, 8, 8, 8, 7, 7, 6, 5];
        return [
            draw(put => { arc.forEach((y, i) => { put(tones.speck, i + 1, 10 - y, 1, y * 2 - 9 > 0 ? y * 2 - 9 : 1); put(ink, i + 1, y - 1); if (i % 3 === 0) put(ink, i + 1 + (i < 6 ? -1 : i > 6 ? 1 : 0), y); }); }),
            draw(put => { arc.forEach((y, i) => { put(ink, i + 1, 10 - y); put(ink, i + 1, y - 2); if (y > 6) put([255, 244, 236], i + 1, 11 - y, 1, y * 2 - 13 > 0 ? y * 2 - 13 : 1); }); }),
            draw(put => { arc.forEach((y, i) => { put(ink, i + 1, 9 - y); put([255, 244, 236], i + 1, 10 - y, 1, y * 2 - 9 > 0 ? y * 2 - 9 : 1); put(ink, i + 1, y); }); })
        ];
    }

    /* ---------- World 8: a house that does not add up ---------- */

    /* Which floor a tile has: [from x, from y, to x, to y, floor], the first that fits. */
    const ROOMS = {
        wide: [[0, 0, 8, 6, 'kitchen'], [18, 0, 26, 7, 'sky'], [0, 7, 8, 15, 'boards'], [20, 8, 26, 15, 'bath'], [10, 7, 16, 9, 'sky'], [0, 0, 26, 15, 'carpet']],
        tall: [[0, 0, 7, 5, 'kitchen'], [10, 0, 16, 5, 'sky'], [5, 7, 11, 9, 'sky'], [0, 13, 7, 20, 'boards'], [11, 12, 16, 20, 'bath'], [0, 0, 16, 20, 'carpet']]
    };
    const FLOORS = {
        kitchen: (x, y) => ((x / 5 | 0) + (y / 5 | 0)) % 2 ? '#28443f' : '#121f22',
        boards: (x, y) => y % 5 === 0 ? '#170d0b' : (x + (y / 5 | 0) * 17) % 31 === 0 ? '#170d0b' : (x * 3 + (y / 5 | 0) * 5) % 13 === 0 ? '#3d2619' : '#301d15',
        bath: (x, y) => x % 4 === 0 || y % 4 === 0 ? '#101a26' : ((x >> 2) + (y >> 2)) % 5 === 0 ? '#2c4a63' : '#1d3246',
        carpet: (x, y) => { const a = x % 12 - 6, b = y % 12 - 6, d = Math.abs(a) + Math.abs(b); return d === 5 ? '#4a2136' : d === 2 ? '#5c3a2a' : d === 0 ? '#6b4a30' : '#24101f'; }
    };
    const DOORS = {A: 'round', B: 'tri', C: 'box', D: 'cross'}, SIGNS = {round: ['.##.', '#..#', '#..#', '.##.'], tri: ['.#..', '.##.', '####', '....'], box: ['####', '#..#', '#..#', '####'], cross: ['#..#', '.##.', '.##.', '#..#']}, LIGHTS = {A: '#ffe9a8', B: '#a8f0ff', C: '#ffb8e0', D: '#c8ffb0'};
    let clouds = null;
    function cloudBand() {
        if (clouds) return clouds;
        const W = 400, H = 210, picture = canvasOf(W, H), c = picture.getContext('2d');
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const a = x / W * Math.PI * 2, v = Math.sin(a * 3 + y / 17) + Math.sin(a * 5 - y / 9 + 1.3) * 0.7 + Math.sin(a * 11 + y / 6) * 0.35 + Math.sin(y / 13) * 0.6, dither = (x + y) % 2 * 0.22;
            c.fillStyle = v + dither > 1.35 ? '#5f7fb0' : v + dither > 0.95 ? '#3f5c92' : hash(x, y) > 0.994 ? '#c9d8ff' : '#1c2f5c'; c.fillRect(x, y, 1, 1);
        }
        return (clouds = picture);
    }
    const past = figures.clasp.walk.map(set => set.map(picture => { const c = tinted(picture, '#9fc4e8', 0.72), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-out'; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if ((i + j * 2) % 5 === 0) x.fillRect(i, j, 1, 1); return c; }));
    const pastScared = past.map(set => set.map(picture => tinted(picture, '#e0a02c', 0.6)));
    const pastThin = past.map(set => set.map(thinned));
    function house(stage, maze) {
        const rooms = ROOMS[maze.H > maze.W ? 'tall' : 'wide'], ground = canvasOf(maze.W * TILE, maze.H * TILE), g = ground.getContext('2d'), sky = [], doors = [], {spots} = fieldOf(maze);
        const roomOf = (x, y) => rooms.find(r => x >= r[0] && y >= r[1] && x <= r[2] && y <= r[3])[4];
        for (let ty = 0; ty < maze.H; ty++) for (let tx = 0; tx < maze.W; tx++) {
            const room = roomOf(tx, ty);
            if (room === 'sky') { sky.push([tx * TILE, ty * TILE]); continue; }
            for (let y = ty * TILE; y < ty * TILE + TILE; y++) for (let x = tx * TILE; x < tx * TILE + TILE; x++) { g.fillStyle = FLOORS[room](x, y); g.fillRect(x, y, 1, 1); }
        }
        for (let t = 0; t < maze.N; t++) if (maze.portal[t] >= 0) {
            const letter = maze.rows[(t / maze.W) | 0][t % maze.W], picture = canvasOf(12, 13), c = picture.getContext('2d'), sign = SIGNS[DOORS[letter]];
            c.drawImage(marks.door, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = LIGHTS[letter]; c.fillRect(2, 2, 5, 11); c.fillStyle = '#7a3a1c'; c.fillRect(7, 2, 3, 11);
            c.globalCompositeOperation = 'source-over'; c.fillStyle = '#1a1020'; sign.forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') c.fillRect(2.5 + i | 0, 4 + j, 1, 1); }));
            doors.push([picture, (t % maze.W) * TILE - 1, ((t / maze.W) | 0) * TILE - 2]);
        }
        const frame = kit.shape('frame', 12, 12, c => { for (const [colour, x, y, w, h] of [['#e6b44c', 0, 0, 12, 12], ['#8a5a1c', 1, 1, 11, 11], ['#2b1c30', 2, 2, 8, 8], ['#8f9a86', 5, 2, 2, 1], ['#8f9a86', 3, 3, 6, 1], ['#59634f', 3, 4, 6, 1], ['#b3a56e', 2, 5, 8, 4], ['#fff', 3, 5, 2, 2], ['#fff', 7, 5, 2, 2], ['#4b4632', 3, 9, 2, 1], ['#4b4632', 7, 9, 2, 1]]) { c.fillStyle = colour; c.fillRect(x, y, w, h); } }); // an old purse, sitting for its portrait
        return {
            back(c, game, time) {
                c.drawImage(ground, 0, 0);
                const band = cloudBand(), shift = still.matches ? 0 : Math.floor(time * 5) % band.width;
                for (const [x, y] of sky) { const from = (x + shift) % band.width, w = Math.min(TILE, band.width - from); c.drawImage(band, from, y, w, TILE, x, y, w, TILE); if (w < TILE) c.drawImage(band, 0, y, TILE - w, TILE, x + w, y, TILE - w, TILE); }
            },
            over(c, game, time) {
                const pac = game.position(game.pac);
                for (const spot of spots) { // family pictures; all of the same person
                    const x = Math.round(spot.x) - 6, y = Math.round(spot.y) - 6, [dx, dy] = looking({x: spot.x / TILE - 0.5, y: spot.y / TILE - 0.5}, pac, 1);
                    c.drawImage(frame, x, y); c.fillStyle = '#1b0f2e'; c.fillRect(x + 3 + (dx > 0 ? 1 : 0), y + 5 + (dy > 0 ? 1 : 0), 1, 1); c.fillRect(x + 7 + (dx > 0 ? 1 : 0), y + 5 + (dy > 0 ? 1 : 0), 1, 1);
                }
                for (const [picture, x, y] of doors) c.drawImage(picture, x, y);
                footprints(c, game);
            },
            front(c, game, pac, time, place) {
                for (const self of game.selves) {
                    if (self.at < 0) continue;
                    const at = game.position(self), frame = still.matches ? 0 : Math.floor(time * 12 + self.i) % 4, scared = game.fright > 0;
                    if (!self.on) { if (self.away > 1.5) continue; place(pastThin[self.d][frame], at); continue; }
                    place((scared ? pastScared : past)[self.d][frame], at);
                }
            }
        };
    }
    /* The way each past self is about to take: your own steps, still on the floor. */
    function footprints(c, game) {
        const {steps, maze} = game, keep = steps.t.length;
        for (const self of game.selves) {
            const until = self.i ? game.selves[self.i - 1].at : steps.count;
            for (let k = Math.ceil(Math.max(0, self.at) / 24) * 24, n = 0; k < until; k += 24, n++) {
                const i = k % keep, d = steps.d[i], x = ((steps.t[i] % maze.W) + DX[d] * steps.p[i] + 0.5) * TILE, y = (((steps.t[i] / maze.W) | 0) + DY[d] * steps.p[i] + 0.5) * TILE, side = (k / 24) & 1 ? 2 : -3;
                c.fillStyle = n < 6 ? '#dff1ff' : '#7f9ab8';
                if (DX[d]) c.fillRect(Math.round(x) - 1, Math.round(y) + side, 2, 1); else c.fillRect(Math.round(x) + side, Math.round(y) - 1, 1, 2);
            }
        }
    }

    /* ---------- World 9: nothing is painted; sound shows it ---------- */

    const WHEEL = 120, wheel = new Uint8Array(WHEEL * 3);
    [[176, 108, 232], [122, 214, 190], [255, 178, 92], [255, 226, 110], [232, 116, 214], [255, 96, 128]].forEach((from, k, all) => { const to = all[(k + 1) % all.length]; for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) wheel[(k * 20 + i) * 3 + j] = from[j] + (to[j] - from[j]) * i / 20; });
    /* Moving interference: two slow stones in the same pond, seen in five dark steps, as fine as the maze. */
    function createPond(W, H, shades) {
        const w = W, h = H, picture = canvasOf(w, h), c = picture.getContext('2d'), image = c.createImageData(w, h), pixels32 = new Uint32Array(image.data.buffer), inks = Uint32Array.from(shades.map(s => { const [r, g, b] = rgb(s); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; })), wave = Float32Array.from({length: 1024}, (_, i) => Math.sin(i / 1024 * Math.PI * 2));
        let drawn = -1;
        return (into, time) => {
            const tick = Math.floor(time * 15);
            if (tick !== drawn) {
                drawn = tick;
                const ax = w * (0.5 + 0.34 * Math.sin(time * 0.13)), ay = h * (0.5 + 0.4 * Math.cos(time * 0.17)), bx = w * (0.5 - 0.38 * Math.cos(time * 0.11)), by = h * (0.5 - 0.36 * Math.sin(time * 0.19)), phase = time * 70;
                for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
                    const one = Math.sqrt((x - ax) * (x - ax) + (y - ay) * (y - ay)), two = Math.sqrt((x - bx) * (x - bx) + (y - by) * (y - by));
                    const v = wave[(one * 23 - phase) & 1023] + wave[(two * 19.5 + phase + one * 4.5) & 1023];
                    pixels32[i] = inks[v > 1.1 ? 4 : v > 0.45 ? 3 : v > -0.3 ? 2 : v > -1.1 ? 1 : 0];
                }
                c.putImageData(image, 0, 0);
            }
            into.drawImage(picture, 0, 0);
        };
    }
    function hum(stage, maze) {
        const {W, H, field} = fieldOf(maze), pond = createPond(W, H, ['#05030c', '#080512', '#0c0718', '#110a20', '#170e2b']);
        const spots = [], picture = canvasOf(W, H), p = picture.getContext('2d'), image = p.createImageData(W, H), {data} = image;
        const earlier = ['street', 'ice', 'cellar', 'factory', 'moon', 'clock'].map(name => skin.wall(name).at);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (field[y * W + x] < 0.4) spots.push(y * W + x);
        const count = spots.length, place = Int32Array.from(spots), xs = new Float32Array(count), ys = new Float32Array(count), glow = new Float32Array(count), rest = new Float32Array(count), hue = new Uint8Array(count);
        for (let i = 0; i < count; i++) {
            const x = place[i] % W, y = (place[i] / W) | 0, deep = field[place[i]], melt = x + Math.sin(y / 9) * 9 + Math.sin(y / 4) * 3, world = earlier[(Math.floor(melt / 45) + Math.floor((y + Math.sin(x / 11) * 8) / 70) * 2 + 12) % 6];
            const tone = world(Math.abs(Math.round(melt)), y);
            xs[i] = x; ys[i] = y; hue[i] = Math.floor(x * 0.32 + y * 0.45 + Math.sin(x / 19) * 10 + 240) % WHEEL;
            rest[i] = deep > -0.75 ? 1 : tone === 'light' ? 0.62 : tone === 'speck' ? 0.5 : tone === 'dark' ? 0.12 : 0.3;
        }
        const coins = [figures.coins[0], figures.coins[2]].map(coin => tinted(coin, '#b9a9e6')), token = figures.token[0];
        const home = kit.picture(kit.street.fixtures(maze, 'hum', false)), RINGS = 6, rings = Array.from({length: RINGS}, () => ({x: 0, y: 0, r: 999, power: 0}));
        let turn = 0, last = 0, wait = 0;
        const ring = (x, y, power) => { const one = rings[turn = (turn + 1) % RINGS]; one.x = x; one.y = y; one.r = 0; one.power = power; };
        return {
            ownWalls: true,
            back(c, game, time) {
                const calm = still.matches, passed = Math.min(0.05, Math.max(0, time - last)), fade = Math.exp(-passed * 0.95), shift = calm ? 0 : Math.floor(time * 9);
                last = time; wait -= passed;
                pond(c, calm ? 4 : time);
                if (stage.layout === 'allatonce') iceFloor(c, maze);
                for (const one of rings) if (one.r < 400) one.r += passed * 105;
                for (let i = 0; i < count; i++) {
                    let g = calm ? 0.75 : glow[i] * fade;
                    if (!calm) for (let k = 0; k < RINGS; k++) {
                        const one = rings[k];
                        if (one.r > 190) continue;
                        const dx = xs[i] - one.x, dy = ys[i] - one.y, gap = Math.abs(Math.sqrt(dx * dx + dy * dy) - one.r);
                        if (gap < 7) { const now = one.power * (1 - one.r / 200) * (1 - gap / 9); if (now > g) g = now; }
                    }
                    glow[i] = g;
                    const at = place[i] * 4, ink = ((hue[i] + shift) % WHEEL) * 3, edge = rest[i] === 1, shine = edge ? 0.4 + g * 0.65 : (0.62 + g * 0.55) * rest[i], white = g > 0.8 ? (g - 0.8) * 200 : 0;
                    data[at] = wheel[ink] + white; data[at + 1] = wheel[ink + 1] + white; data[at + 2] = wheel[ink + 2] + white; data[at + 3] = shine > 1 ? 255 : Math.round(shine * 5) * 51; // six steps, no smooth fade
                }
                p.putImageData(image, 0, 0);
                c.drawImage(picture, 0, 0);
                c.drawImage(home, 0, 0);
            },
            hear(event, game) {
                const at = event.t === undefined ? game.pac.t : event.t, x = (at % maze.W) * TILE + 5, y = ((at / maze.W) | 0) * TILE + 5;
                if (event.type === 'pellet') { if (wait <= 0) { wait = 0.26; ring(x, y, 0.95); } }
                else if (event.type === 'sing') ring(x, y, 1.1);
                else if (['power', 'ghost', 'death', 'fruit', 'item', 'portal', 'gate', 'belts'].includes(event.type)) ring(x, y, 1.15);
            },
            dots(c, game, time) {
                const beat = still.matches ? 0 : Math.floor(time * 3) % 3;
                for (let t = 0; t < maze.N; t++) {
                    const kind = game.pellets[t];
                    if (!kind) continue;
                    const x = (t % maze.W) * TILE + 5, y = ((t / maze.W) | 0) * TILE + 5;
                    if (kind === 1) { const coin = coins[figures.shine(time, t) ? 1 : 0]; c.drawImage(coin, x - (coin.width >> 1), y - (coin.height >> 1)); continue; }
                    c.drawImage(token, x - (token.width >> 1), y - (token.height >> 1)); // it hums
                    const r = 5 + beat; c.fillStyle = beat === 2 ? '#7a74b0' : '#c9c4ff';
                    c.fillRect(x - 1, y - r - 1, 2, 1); c.fillRect(x - 1, y + r, 2, 1); c.fillRect(x - r - 1, y - 1, 1, 2); c.fillRect(x + r, y - 1, 1, 2);
                }
            },
            front(c, game, pac, time) {
                if (still.matches) return;
                c.fillStyle = '#6a63a0';
                for (const one of rings) {
                    if (one.r > 150) continue;
                    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2 + one.r * 0.01; c.fillRect(Math.round(one.x + Math.cos(a) * one.r), Math.round(one.y + Math.sin(a) * one.r), 1, 1); }
                }
                if (maze.quiet > 1.2 && game.state === 'play') hush(c, pac, time);
                const strong = stage.layout === 'allatonce' ? 2.4 : 1.4;
                warp(c, y => Math.sin(y / 23 + time * 0.7) * strong * (0.6 + 0.4 * Math.sin(time * 0.31)));
            }
        };
    }
    /* Nobody hears you: a soft broken ring around the runner. */
    function hush(c, at, time) {
        c.fillStyle = '#8d86c8';
        for (let k = 0; k < 20; k++) { if ((k + Math.floor(time * 3)) % 4 > 1) continue; const a = k / 20 * Math.PI * 2; c.fillRect(Math.round((at.x + 0.5) * TILE + Math.cos(a) * 9 - 0.5), Math.round((at.y + 0.5) * TILE + Math.sin(a) * 9 - 0.5), 1, 1); }
    }
    function iceFloor(c, maze) {
        for (let t = 0; t < maze.N; t++) if (maze.ice[t]) { const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE; c.fillStyle = '#132a46'; c.fillRect(x, y, TILE, TILE); c.fillStyle = '#2f5a86'; for (let k = 1; k < 8; k += 1) c.fillRect(x + (k + t * 3) % TILE, y + 8 - k, 1, 1); }
    }

    /* ---------- */

    Object.assign(skin.fruit, Object.fromEntries(Object.entries(own.FRUIT).map(([name, rows]) => [name, sprite(rows, own.PALETTE)])));
    const LOOKS = {flesh, house, hum};
    return {
        LOOKS, fieldOf, thinned, warp, paintWall, canvasOf, rgb, mix, css, hash, looking, disc, tinted, mirrored, createPond, ghost, get eyes() { return eyes; }, NIGHT, wear, seconds: () => second().list,
        look: (stage, maze, colours) => LOOKS[stage.art] ? LOOKS[stage.art](stage, maze, colours) : null,
        /* A still picture of anybody, for the level map. */
        face: kind => kind.look > 16 && kind.look < 21 ? remembered[kind.look - 17][0] : null, coloursOf: kind => kind.look > 16 && kind.look < 21 ? figures.of(kind.look - 17).tone : null
    };
};
