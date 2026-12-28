/*
 * What the last boss looks like. First it wears bodies (maze-finale-bodies.js), in a street that falls apart around them. Then it has none: it is the background, a slow face that keeps folding into itself behind the walls.
 *   createMazeFinaleView(kit, skin).look(stage, maze)    the picture, used by js/pacman.js like every other world
 *   .controls(game parts)                                its voice, the call button on the Pause screen, and the initials it writes
 * The rules are in maze-finale.js. Nothing here reads or writes the real scores.
 */
window.createMazeFinaleView = function (kit, skin) {
    'use strict';
    const {still} = kit, {dream} = skin, {canvasOf, rgb, disc, looking} = dream, TILE = kit.pixels.TILE, rules = window.MazeFinale, bodies = window.createMazeFinaleBodies(kit, dream);
    { const whole = bodies.foil(bodies.face, false), torn = bodies.foil(bodies.face, true); skin.bosses[9] = {normal: bodies.face, foil: [whole, whole, torn], pale: dream.tinted(bodies.face, '#e6eaff', 0.7)}; }
    const word = colours => Uint32Array.from(colours.map(colour => { const [r, g, b] = rgb(colour); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; }));
    const FLESH = word(['#06030a', '#0e050d', '#190812', '#280b16', '#3a0f1b', '#4d1420', '#631b26', '#7a272c', '#923a38', '#aa5548']);
    /* On the highest difficulty it is the color of the money it swallowed: tarnished brass, every tone as dark as the flesh it stands for. */
    const BRASS = word(['#040402', '#090801', '#100e02', '#181503', '#221f05', '#2e290a', '#3d3514', '#4e431d', '#635628', '#7e6c36']);
    let worn = false;
    /* Where help has reached it, the places it swallowed show through. */
    const FREED = word(['#05040d', '#070814', '#0a0d1f', '#0d132c', '#101a3a', '#13234a', '#172f58', '#1e3f64', '#2a5670', '#4a7a80']);
    const wave = Float32Array.from({length: 1024}, (_, i) => Math.sin(i / 1024 * Math.PI * 2)), sin = v => wave[(v * 162.97466) & 1023];
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);

    /* As fine as the maze. Every second row is painted anew, twenty times a second, like an old screen: it is slow anyway. */
    function createFace(W, H) {
        const w = W / 2, h = H / 2, picture = canvasOf(W, H), c = picture.getContext('2d'), image = c.createImageData(W, H), out = new Uint32Array(image.data.buffer), unit = Math.min(w, h * 1.35);
        let drawn = -1;
        return (into, mood, time) => {
            const flesh = worn ? BRASS : FLESH, tick = Math.floor(time * 20);
            if (tick !== drawn) {
                const first = drawn < 0; drawn = tick;
                const t = time * 0.5, zoom = 2.5 / unit / mood.size, eyeX = 0.56 + 0.05 * sin(t * 0.6), eyeY = -0.42 + 0.06 * sin(t * 0.37), open = mood.open, gape = mood.gape, hurt = mood.hurt;
                for (let row = first ? 0 : tick & 1; row < H; row += first ? 1 : 2) {
                    let i = row * W;
                    const y = row / 2, ny = (y - h * mood.high) * zoom, slide = 0.13 * sin(ny * 2.6 + t * 0.9);
                    for (let column = 0; column < W; column++, i++) {
                        const x = column / 2, nx = (x - w / 2) * zoom + slide, side = nx < 0 ? 0 : 1, ax = nx < 0 ? -nx : nx;
                        // It turns inside itself: the plane is bent by its own bend.
                        const a = ax + 0.17 * sin(ny * 3.3 + t + sin(ax * 2.1 - t * 0.7)), b = ny + 0.15 * sin(ax * 3.9 - t * 0.8 + sin(ny * 2.7 + t * 0.5));
                        const ex = (a - eyeX) * 1.05, ey = (b - eyeY + (side ? 0.05 : -0.03)) * (1.9 - open * 0.55), eye = Math.sqrt(ex * ex + ey * ey);
                        const mx = a * (1.7 - gape * 0.5), my = (b - 0.42) * (1.5 - gape * 0.7), mouth = Math.sqrt(mx * mx + my * my), far = Math.sqrt(a * a + b * b);
                        let v = 0.5 + 0.17 * sin(eye * 13 - t * 1.7) + 0.13 * sin(mouth * 11 + t * 1.3) + 0.12 * sin(a * 7 + b * 5 + sin(b * 4 - t) * 1.6) - far * 0.13;
                        const lit = side ? mood.right : mood.left;
                        if (eye < 0.3) v = eye < 0.23 ? v * 0.1 : v + 0.2 * lit; // hollows, and a rim around them
                        if (mouth < 0.36 + gape * 0.1) v *= mouth < 0.3 + gape * 0.1 ? 0.12 : 1.25;
                        v = v * mood.bright + BAYER[(column & 3) + (row & 3) * 4] * 0.1;
                        const shade = v <= 0 ? 0 : v >= 0.999 ? 9 : (v * 10) | 0;
                        out[i] = hurt > 0 && 0.5 + 0.28 * sin(nx * 3.1 + t * 0.4 + 2) + 0.27 * sin(ny * 3.7 - t * 0.3 + nx) < hurt ? FREED[shade] : flesh[shade];
                    }
                }
                c.putImageData(image, 0, 0);
            }
            into.drawImage(picture, 0, 0);
            return {eyeX: eyePlace(W, mood), eyeY: H * mood.high - 0.42 * mood.size * (unit * 2) / 2.5};
        };
        function eyePlace(width, mood) { return 0.6 * mood.size * (unit * 2) / 2.5; }
    }

    const [red, gold] = [['#ffd9c8', '#b0484a'], ['#f4f0c8', '#8a7424']].map(([light, ring]) => [5, 9, 13, 17].map(size => disc(size, (x, y) => { const r = Math.hypot(x, y) / size * 2; return r > 1.02 ? null : x < 0 && y < 0 && r > 0.35 && r < 0.75 ? light : r < 0.6 ? '#050207' : ring; })));
    const glance = disc(9, (x, y) => { const r = Math.hypot(x, y); return r > 4.4 ? null : r > 3.6 ? '#7a2a30' : '#ffe9dc'; }), shutEye = disc(9, (x, y) => Math.hypot(x, y) > 4.4 ? null : Math.abs(y - 1) < 0.6 ? '#2a0a14' : '#8d3a40');
    /* Where they stand: how many tiles from you, and how far to the side of the line to the face. */
    const NEAR = [[2.3, -0.33], [2.3, 0.33], [2.3, -1], [2.3, 1]], FAR = [[4.9, 0], [4.9, -0.62], [4.9, 0.62], [7.9, 0], [7.9, -0.38], [7.9, 0.38], [7.9, -0.76], [7.9, 0.76]];
    /* Shaded: many bright pictures side by side flicker when the whole company moves (maze-flash). */
    const shaded = new Map();
    const friendly = look => {
        if (look < 4) return null; const picture = skin.bosses[look - 10].normal; let one = shaded.get(picture);
        if (!one) { one = document.createElement('canvas'); one.width = picture.width; one.height = picture.height; const c = one.getContext('2d'); c.drawImage(picture, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55; c.fillStyle = '#170c20'; c.fillRect(0, 0, one.width, one.height); shaded.set(picture, one); }
        return one;
    };

    function look(stage, maze) {
        const {W, H, field} = dream.fieldOf(maze), face = createFace(W, H), high = maze.H > maze.W ? 0.5 : 0.47;
        /* Where the house stood (js/maze-giant-view.js) the lining is torn open: nothing hides what looks out of there. A ragged edge is left. */
        const hall = skin.giant?.GIANTS.everything.hall[maze.W > maze.H ? 'wide' : 'tall'], inHall = (x, y) => { if (!hall) return -1; const [a, b, c, d] = hall.map(v => v * TILE); return Math.min(x - a, a + c - 1 - x, y - b, b + d - 1 - y) - Math.max(0, Math.round(1.6 * Math.sin(x * .31 + y * .23) + 1.2 * Math.sin(x * .13 - y * .37))); };
        const walls = canvasOf(W, H), w = walls.getContext('2d'), image = w.createImageData(W, H);
        /* The walls are the lining of a pocket: quilted cloth with a seam of brass thread, a thick hem in front, and worn so thin in places that the face shows through. */
        for (let i = 0; i < W * H; i++) {
            const deep = field[i], x = i % W, y = i / W | 0;
            if (inHall(x, y) > 2) continue;
            if (deep > 0.3) continue;
            const below = y + 1 < H ? field[i + W] : -9, hem = below > 0.3 || (y + 2 < H && field[i + 2 * W] > 0.3), quilt = (x + y) % 8 === 0 || (x - y + 800) % 8 === 0;
            const worn = deep < -2 && Math.sin(x * 0.21 + Math.sin(y * 0.17) * 2) + Math.sin(y * 0.26 - x * 0.09) > 1.05 && (x + y) % 2;
            const tone = worn ? null : below > 0.3 ? [34, 10, 26] : hem ? [142, 74, 92] : deep > -0.8 ? [44, 16, 34] : deep > -1.8 && (x + y) % 4 < 2 ? [226, 164, 92] : quilt ? [66, 28, 50] : [92, 42, 66];
            if (tone) image.data.set([...tone, 255], i * 4);
        }
        w.putImageData(image, 0, 0);
        const street = bodies.street(maze), sets = [null, street, bodies.slipped(street, 1), bodies.slipped(street, 0.45)];
        const mood = {size: 1, open: 0.5, gape: 0.1, hurt: 0, bright: 0.9, left: 1, right: 1, high};
        let last = 0, calm = 0, stirred = 0, shove = 0, follow = null, eaten = -9, seen = {eyeX: 40, eyeY: 40};
        const ease = (name, to, speed) => { mood[name] += (to - mood[name]) * Math.min(1, speed); };
        return {
            ownWalls: true,
            back(c, game, time) {
                const f = game.finale, passed = Math.min(0.05, Math.max(0, time - last)), slow = still.matches ? 1 : passed * 1.6; last = time;
                if (f.phase === 0) { pretend(c, game, f, time); return; }
                if (f.turning > 0) mood.bright = Math.min(mood.bright, 0.95 - f.turning * 0.09);
                const first = f.phase === 1, leaning = first ? f.doubt : 0;
                shove = Math.max(0, shove - passed * 1.6);
                const {hush, rage} = f.fight; // a held breath before the great ones; anger after a hit
                stirred += (Math.min(1.2, (first ? f.notice : f.phase === 2 ? 0.45 + f.notice * 0.4 : 0.3) + (rage > 0 ? 0.3 : 0)) - stirred) * Math.min(1, passed * 3); calm += ((first && f.doubt > 0 ? 1 : 0) - calm) * Math.min(1, passed * 2.5);
                ease('size', (first ? 1 + leaning * 0.85 + f.notice * 0.12 : f.phase === 2 ? 1.25 + f.notice * 0.3 : 0.55), slow);
                ease('open', hush > 0 ? 1.25 : first ? 0.35 + stirred * 0.8 - leaning * 0.5 : f.phase === 2 ? 1 : 0.2, slow);
                ease('gape', first ? f.notice * 0.7 : f.phase === 2 ? 0.25 + f.notice * 0.75 : 0.05, slow);
                ease('hurt', f.phase === 1 ? 0 : Math.min(1, f.hurt / 100) * (f.phase > 2 ? 0.95 : 0.82), slow * 0.5);
                ease('bright', hush > 0 ? 0.42 : first ? 1.08 + f.notice * 0.2 - leaning * 0.62 : f.phase === 2 ? 1.12 : f.known ? 0.62 : 0.28, slow);
                ease('left', first && f.pieces > 0 ? 0 : 1, slow); ease('right', first && f.pieces > 1 ? 0 : 1, slow);
                const pace = still.matches ? 3 : time * 0.8;
                seen = face(c, mood, pace);
                pupils(c, game, f, time);
                c.drawImage(walls, 0, 0);
            },
            dots(c, game, time) {
                if (game.finale.phase === 0) { bodies.coins(c, game, time); return; }
                const pac = game.position(game.pac), f = game.finale, awake = game.pac.moving || f.phase > 1;
                c.fillStyle = '#ffd2c2';
                for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 1) { const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE; c.fillRect(x + 3, y + 4, 4, 1); c.fillRect(x + 4, y + 5, 2, 1); } // coins, seen from the side
                for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) { // they look back
                    const x = t % maze.W, y = (t / maze.W) | 0, blink = !still.matches && (time + t) % 4.3 < 0.14;
                    c.drawImage(blink || (f.phase === 1 && f.doubt > 0.55) ? shutEye : glance, x * TILE + 0.5 | 0, y * TILE + 0.5 | 0);
                    if (blink || (f.phase === 1 && f.doubt > 0.55)) continue;
                    const [dx, dy] = awake ? looking({x, y}, pac, 2) : [0, 1];
                    c.fillStyle = '#1b0812'; c.fillRect(x * TILE + 3 + dx, y * TILE + 3 + dy, 3, 3);
                }
            },
            hear(event) { if (event.type === 'swallowed') eaten = -1; if (event.type === 'struck') shove = 1; },
            front(c, game, pac, time, place, runner) {
                if (game.finale.phase === 0) return;
                const f = game.finale, x = (pac.x + 0.5) * TILE, y = (pac.y + 0.5) * TILE;
                if (f.friends.length) company(c, game, f, pac, time);
                if (f.phase < 3) closing(c, x, y, f.phase === 1 ? f.notice : f.friends.length ? f.notice * 0.55 : f.notice, f.phase === 1 ? calm * (0.25 + f.doubt * 0.75) : 0, time);
                skin.attacks(c, game, time); runner?.(); // the dark hides no danger, and no danger hides the runner
                skin.attacks.jaws(c, game, x, y, time);
                if (eaten === -1) eaten = time;
                const gone = time - eaten; // swallowed: dark, and slowly back
                if (gone < 1.1) { c.fillStyle = kit.veil('#050208', gone < 0.7 ? 1 : (1.1 - gone) / 0.4); c.fillRect(0, 0, W, H); }
                if (f.fight.safe > 0 && f.phase < 4) { // for a moment nothing can hit you: a quiet frame, no blinking
                    c.fillStyle = '#ffe9c9'; const a = Math.round(x) - 9, b = Math.round(y) - 9;
                    for (const [i, j] of [[0, 0], [14, 0], [0, 17], [14, 17]]) c.fillRect(a + i, b + j, 4, 1); for (const [i, j] of [[0, 0], [17, 0], [0, 14], [17, 14]]) c.fillRect(a + i, b + j, 1, 4);
                }
                if (still.matches) return;
                const bend = shove * 5 + 1.2 + stirred * 3.2 + mood.hurt * 1.5, lean = 1 - calm * 0.8;
                dream.warp(c, row => bend * lean * Math.sin(row / 31 + time * 0.6) * Math.sin(row / H * Math.PI) + (f.phase === 1 ? 0 : Math.sin(row / 7 + time) * mood.hurt * 0.7));
            }
        };

        /* The street; then the street as somebody remembers it, with something moving under the paving; then hardly any street. */
        function pretend(c, game, f, time) {
            const since = still.matches ? 9 : f.clock, shown = f.form;
            Object.assign(mood, {size: 0.8 + shown * 0.12, open: 0.25 + shown * 0.12, gape: 0.05, hurt: 0, left: 1, right: 1});
            mood.bright = shown === 3 ? 0.72 : 0.6;
            if (shown < 3) c.drawImage(sets[shown], 0, 0);
            if (shown > 1) { c.globalAlpha = shown === 3 ? 1 : 0.2; seen = face(c, mood, still.matches ? 3 : time * 0.8); c.globalAlpha = 1; }
            if (shown === 3) { c.drawImage(sets[3], 0, 0); c.drawImage(walls, 0, 0); } // the way through is always drawn last
            if (shown > 1 && since < 1.4) { c.globalAlpha = 1 - since / 1.4; c.drawImage(sets[shown - 1], 0, 0); c.globalAlpha = 1; }
        }

        function pupils(c, game, f, time) {
            const pac = game.position(game.pac), awake = f.phase === 1 ? game.pac.moving || f.touched > 0 : f.phase === 2;
            for (const side of [0, 1]) {
                if (f.phase === 1 && (side ? f.pieces > 1 : f.pieces > 0)) continue; // that one has stopped looking
                if (f.phase > 2 && f.known < 2 + side) continue;
                const x = W / 2 + (side ? 1 : -1) * seen.eyeX, y = seen.eyeY + (side ? -3 : 2), drift = still.matches ? 0 : time * 0.5 + side * 2;
                const reach = 7 * mood.size, [dx, dy] = awake ? looking({x: x / TILE - 0.5, y: y / TILE - 0.5}, pac, reach) : [Math.round(Math.cos(drift) * reach * 0.8), Math.round(Math.sin(drift * 0.7) * reach * 0.5)];
                const picture = (worn ? gold : red)[awake ? 3 : f.doubt > 0.6 ? 0 : f.doubt > 0.25 ? 1 : 2];
                c.drawImage(picture, Math.round(x + dx - picture.width / 2), Math.round(y + dy - picture.height / 2));
            }
        }
        /* The dark around the runner. While it hunts there are teeth on it; while it doubts it is only quiet. */
        function closing(c, x, y, near, quiet, time) {
            if (near < 0.04 && quiet < 0.04) return;
            const far = Math.max(W, H), r = near > 0.04 ? 16 + (far * 0.78 - 16) * (1 - near) ** 1.4 : far;
            if (near > 0.04) {
                const teeth = 22, turn = still.matches ? 0 : time * 0.12, points = Array.from({length: teeth * 2}, (_, k) => { const a = k / teeth * Math.PI + turn, s = k % 2 ? r * (1 - near * 0.26) : r; return [x + Math.cos(a) * s, y + Math.sin(a) * s]; });
                c.fillStyle = kit.veil('#08020a', 0.35 + near * 0.55);
                around(c, row => points.flatMap(([ax, ay], k) => { const [bx, by] = points[(k + 1) % points.length]; return ay <= row !== by <= row ? [ax + (row - ay) / (by - ay) * (bx - ax)] : []; }).sort((p, q) => p - q));
            }
            if (quiet > 0.04) {
                const round = Math.max(17, far * (1 - quiet * 0.9));
                c.fillStyle = kit.veil('#04040c', quiet * 0.7);
                around(c, row => { const half = Math.sqrt(Math.max(0, round * round - (row - y) ** 2)); return half ? [x - half, x + half] : []; });
            }
        }
        /* Fills everything but a shape, row by row on whole pixels. edges(row) lists where the shape's outline crosses a row, from the left. */
        function around(c, edges) {
            for (let row = 0; row < H; row++) {
                let from = 0;
                const cuts = edges(row + 0.5);
                for (let k = 0; k + 1 < cuts.length; k += 2) { const a = Math.round(cuts[k]), b = Math.round(cuts[k + 1]); if (a > from) c.fillRect(from, row, a - from, 1); from = Math.max(from, b); }
                if (from < W) c.fillRect(from, row, W - from, 1);
            }
        }
        /* Everybody you called comes through the walls and stands between you and the face, looking at it. */
        function company(c, game, f, pac, time) {
            const step = follow && Math.hypot(follow.x - pac.x, follow.y - pac.y) < 9 ? 0.04 : 1;
            follow = follow ? {x: follow.x + (pac.x - follow.x) * step, y: follow.y + (pac.y - follow.y) * step} : {x: pac.x, y: pac.y};
            const small = f.friends.filter(one => one.look < 4).length, towards = Math.atan2(H * mood.high / TILE - 0.5 - follow.y, W / 2 / TILE - 0.5 - follow.x);
            for (const one of f.friends) { // whoever was knocked aside stands apart
                const tiny = one.look < 4, [r, off] = tiny ? NEAR[one.place] : FAR[one.place - small], a = towards + off, k = Math.min(1, one.age / 3.2), near = 1 - (1 - k) ** 2, away = 14 * (1 - near);
                const back = (one.hit > 0 ? Math.sin(one.hit * 9) * 0.25 : 0) + (f.fight.down > 0 && one === f.friends[f.friends.length - 1] ? 2.4 : 0), at = {x: follow.x + Math.cos(a) * (r + away + back), y: follow.y + Math.sin(a) * (r + away + back)}, half = tiny ? 7 : 12;
                const x = Math.max(half, Math.min(W - half, (at.x + 0.5) * TILE)), y = Math.max(half, Math.min(H - half, (at.y + 0.5) * TILE)), bob = still.matches ? 0 : Math.round(Math.abs(Math.sin(time * (k < 1 ? 4 : 2) + one.place)) * -2);
                const picture = tiny ? kit.figures.of(one.look).walk[Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? Math.cos(a) > 0 ? 3 : 1 : Math.sin(a) > 0 ? 2 : 0][Math.floor(time * 5 + one.place) % 2] : friendly(one.look), px = Math.round(x - picture.width / 2), py = Math.round(y - picture.height / 2) + bob;
                c.drawImage(k < 0.5 && !still.matches ? dream.thinned(picture, px + py & 1) : picture, px, py);
                if (one.hit > 0.9) { c.fillStyle = '#ffe9a8'; for (let n = 0; n < 5; n++) c.fillRect(Math.round(x + Math.cos(a + n - 2) * (half + 2)), Math.round(y + Math.sin(a + n - 2) * (half + 2)), 2, 2); }
            }
        }
    }

    /* ---------- What is said, called and written ---------- */

    function controls({ui, say, note, sound}) {
        const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
        const voice = el('p', 'maze-voice'), panel = el('div', 'maze-naming'), slots = el('div', 'maze-naming-slots'), eraser = el('button', 'glass-btn glass-btn-primary', 'Erase'), rows = el('ol', 'maze-naming-rows'), prompt = el('p', 'maze-naming-prompt', 'Enter your initials');
        voice.hidden = panel.hidden = true; voice.setAttribute('aria-hidden', 'true'); eraser.type = 'button'; eraser.dataset.erase = '';
        panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', 'It is entering its name as your initials. Erase it. The arrow keys still move you.');
        const letters = [0, 1, 2].map(i => { const slot = el('button', 'maze-naming-slot'); slot.type = 'button'; slot.tabIndex = -1; slot.dataset.slot = i; slots.append(slot); return slot; });
        panel.append(el('p', 'maze-naming-title', 'New best score'), el('p', 'maze-naming-score', '999,999,999'), prompt, slots, eraser, rows);
        const meant = el('p', 'maze-meant'); meant.hidden = true; meant.setAttribute('aria-hidden', 'true');
        for (const [at, letters] of [['a', 'a'], ['maze', 'MAZE'], ['meant', 'ment']]) { const piece = el('span', `is-${at}`); for (const letter of letters) piece.append(el('i', '', letter)); if (at === 'meant') piece.lastChild.previousSibling.before(el('i', 'is-late', 'a')); meant.append(piece); }
        ui.stage.append(voice, panel, meant);
        let line = '', heard = 1, written = 0, spoken = 0, game = null, shown = '';
        const rub = slot => { if (game?.finale.erase(slot)) { eraser.classList.add('is-down'); setTimeout(() => eraser.classList.remove('is-down'), 70); } };
        panel.addEventListener('pointerdown', event => { const node = event.target.closest('button'); if (!node) return; event.preventDefault(); event.stopPropagation(); eraser.focus({preventScroll: true}); rub(node.dataset.slot === undefined ? undefined : Number(node.dataset.slot)); });
        panel.addEventListener('click', event => { if (event.detail === 0 && event.target.closest('button')) rub(); }); // keyboard, gamepad and assistive technology

        /* A narrow maze has room for two short lines above the letters: a long line comes there in pages, and the title steps aside for it. */
        let narrow = false, pages = [], page = 0, held = 0;
        function paged(text) {
            const rows = ['']; for (const word of text.split(' ')) { const now = rows[rows.length - 1]; if (now && now.length + word.length > 13) rows.push(word); else rows[rows.length - 1] = now ? `${now} ${word}` : word; }
            pages = []; for (let i = 0; i < rows.length; i += 2) pages.push(rows.slice(i, i + 2).join(' ')); page = written = held = 0;
        }
        function speakInPages(steps) {
            if (spoken !== line) { spoken = line; paged(line); }
            const whole = pages[page] || '', busy = page < pages.length && line !== '';
            panel.classList.toggle('is-spoken-over', busy); voice.hidden = !busy; if (!busy) return;
            written = still.matches ? whole.length : Math.min(whole.length, written + steps / 120 * 26);
            const text = whole.slice(0, Math.ceil(written)); if (voice.textContent !== text) { voice.textContent = text; const done = text.length === whole.length; if ((text.length % 3 === 1 || done) && !sound.syllable?.(done ? /(\.{3}|[?!])\W*$/.exec(whole)?.[1] || '' : '', done) && text.length % 3 === 1) sound.play('murmur'); }
            if (written >= whole.length && (held += steps / 120) > 1.8) { page++; written = held = 0; }
        }
        /* Its words never lie over whoever walks: where the screen is small they step aside, over or under the runner, whatever is nearer and still on the glass. */
        let aside = 0, look = 0;
        function stepAside() {
            if (look-- > 0) return; look = 7; const canvas = ui.stage.querySelector('canvas'), pic = canvas?.getBoundingClientRect(); if (!pic?.width || voice.hidden || !voice.textContent) return;
            const at = game.position(game.pac), {maze} = game, tile = pic.width / maze.W, x = pic.left + at.x * tile, y = pic.top + (maze.deck ? at.y % maze.deck : at.y) * tile, glass = ui.stage.getBoundingClientRect(), box = voice.getBoundingClientRect(), top = box.top - aside, bottom = box.bottom - aside, AIR = 6;
            const lowest = Math.max(0, glass.top + 4 - top), highest = Math.min(0, glass.bottom - 4 - bottom), clear = by => x + tile + AIR < box.left || x - AIR > box.right || y + tile + AIR <= top + by || y - AIR >= bottom + by, fits = by => top + by >= glass.top && bottom + by <= glass.bottom;
            const base = lowest || highest, ways = [base, y - AIR - bottom, y + tile + AIR - top].filter(by => clear(by) && fits(by)).sort((a, b) => Math.abs(a - base) - Math.abs(b - base)), next = Math.round(ways[0] ?? base);
            if (next !== aside) { aside = next; voice.style.translate = aside ? `0 ${aside}px` : ''; }
        }
        function place(maze) {
            narrow = maze.H > maze.W;
            const top = (maze.door / maze.W | 0) + 1, tall = maze.rows.filter(row => row.includes('HHH')).length;
            ui.stage.style.setProperty('--voice-y', (top + tall / 2 - maze.H / 2) * TILE); ui.stage.style.setProperty('--voice-w', (maze.H > maze.W ? 12 : 14.4) * TILE);
        }
        return {
            start(now) { game = now; line = shown = spoken = ''; panel.classList.remove('is-spoken-over'); written = 0; voice.hidden = false; voice.textContent = ''; voice.className = 'maze-voice'; panel.hidden = meant.hidden = true; rows.replaceChildren(); place(game.maze); },
            stop() { game = null; voice.hidden = panel.hidden = meant.hidden = true; ui.pause.classList.remove('is-ringing'); ui.stage.classList.remove('is-naming', 'is-narrow'); },
            get naming() { return !!game && game.finale.phase === 3 && !panel.hidden; },
            /* Keys while it signs. Returns true when the key was used. */
            key(event) {
                const key = event.key.toLowerCase();
                if (key.startsWith('arrow') || key.length === 1 && 'wasd'.includes(key)) return false; // the feet are still yours
                if (key === 'backspace' || key === 'delete') { event.preventDefault(); if (!event.repeat) rub(); return true; }
                if ((key === 'enter' || key === ' ') && event.repeat) { event.preventDefault(); return true; }
                return key.length === 1 && key !== 'p' && key !== ' ';
            },
            hear(event) {
                if (event.type === 'say') { line = event.text; written = 0; say(line); }
                if (event.type === 'aid') note(event.text), say(event.text);
                if (event.type === 'hint') { note(event.text); say(event.text); }
                if (event.type === 'signed') { const row = el('li', '', `${rules.NAME.slice(0, game.finale.known)}  999,999,999`); rows.append(row); while (rows.children.length > 4) rows.firstChild.remove(); }
            },
            frame(steps) {
                const f = game.finale;
                const title = f.phase === 1 && f.turning > 2; // first the name of the game comes apart, then it is said
                if (meant.hidden === title) { meant.hidden = !title; voice.hidden = title; written = 0; }
                const loud = f.fight.hush > 0 ? 0.03 : f.fight.rage > 0 && f.phase > 1 ? 1.15 : f.phase === 1 ? 1 - f.doubt * 0.95 : f.phase === 3 ? 0.5 : 1; // it holds its breath
                if (Math.abs(loud - heard) > 0.06) { heard = loud; sound.mood?.(loud); }
                if (narrow && !panel.hidden && f.phase === 3) speakInPages(steps);
                else if (written < line.length || spoken !== line) { written = still.matches ? line.length : Math.min(line.length, written + steps / 120 * 26); const text = line.slice(0, Math.ceil(written)); if (voice.textContent !== text) { voice.textContent = text; const done = text.length === line.length; if ((text.length % 3 === 1 || done) && !sound.syllable?.(done ? /(\.{3}|[?!])\W*$/.exec(line)?.[1] || '' : '', done) && text.length % 3 === 1) sound.play('murmur'); } if (written >= line.length) spoken = line; }
                const mood = f.phase === 1 && f.doubt > 0.5 ? 'maze-voice is-near' : 'maze-voice'; if (voice.className !== mood) voice.className = mood;
                if (f.phase === 3) { if (aside) { aside = 0; voice.style.translate = ''; } } else stepAside();
                ui.pause.classList.toggle('is-ringing', f.phase === 2 && f.arriving <= 0 && f.clock > 2);
                if (f.phase === 3 && f.clock < 2) return; // first look who came
                if (f.phase === 3 && panel.hidden) { panel.hidden = false; ui.stage.classList.add('is-naming'); if (narrow) { ui.stage.classList.add('is-narrow'); spoken = ''; } eraser.focus({preventScroll: true}); }
                if (f.phase !== 3) { if (!panel.hidden) { panel.hidden = true; voice.hidden = false; spoken = ''; written = 0; ui.stage.classList.remove('is-naming', 'is-narrow'); } return; }
                const state = `${f.ink}|${f.known}|${f.fight.fled}`;
                if (state === shown) return;
                shown = state;
                letters.forEach((slot, i) => { slot.textContent = f.ink[i] ? rules.NAME[i] : f.known ? '' : '-'; slot.dataset.ink = f.ink[i]; slot.classList.toggle('is-lost', i >= f.known); slot.classList.toggle('is-away', i === f.fight.fled); });
                eraser.disabled = f.known === 0; prompt.textContent = f.known ? 'Enter your initials' : 'No name';
            },
            /* The Pause screen: is there somebody to call? */
            caller: () => game && game.finale.phase === 2 ? game.finale.next() : null,
            waiting: () => !!game && game.finale.phase === 2 && game.finale.arriving > 0,
            call: () => game?.finale.call() || null,
            lives: () => game && game.finale.phase > 0 && game.finale.phase < 4 ? game.finale.lives : null
        };
    }
    return {look, controls, body: bodies.draw, wear(on) { worn = on; }};
};
