/*
 * The homepage maze: a self-playing demo in #pacman-maze and a playable game in a dialog.
 * Rules and AI live in pacman-core.js, the hand-drawn sprites in pacman-art.js. Sounds are synthesised here.
 */
(function () {
    'use strict';
    const core = window.PacmanCore, pixels = window.PacmanArt;
    const demoCanvas = document.getElementById('pacman-maze');
    if (!core || !pixels || !demoCanvas) return;

    const {UP, LEFT, DOWN, RIGHT, STEP} = core;
    const base = location.pathname.includes('/legacy/') ? '../' : '';
    const stillMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const TILE = pixels.TILE;

    /* ---------- Drawing ---------- */

    /* Turns rows of characters into a small picture. */
    function sprite(rows, palette) {
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.width = rows[0].length; canvas.height = rows.length;
        rows.forEach((row, y) => [...row].forEach((key, x) => {
            if (key === '.') return;
            ctx.fillStyle = palette[key]; ctx.fillRect(x, y, 1, 1);
        }));
        return canvas;
    }
    /* A quarter turn or a mirror keeps every pixel whole. */
    function turned(source, dir) {
        if (dir === RIGHT) return source;
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d'), size = source.width;
        canvas.width = canvas.height = size;
        if (dir === LEFT) { ctx.translate(size, 0); ctx.scale(-1, 1); }
        if (dir === UP) { ctx.translate(0, size); ctx.rotate(-Math.PI / 2); }
        if (dir === DOWN) { ctx.translate(size, 0); ctx.rotate(Math.PI / 2); }
        ctx.drawImage(source, 0, 0);
        return canvas;
    }
    const body = (rows, colours) => sprite(rows, {W: colours.L, ...colours});
    const art = {
        pac: [UP, LEFT, DOWN, RIGHT].map(dir => pixels.PAC.map(rows => turned(sprite(rows, pixels.PALETTE), dir))),
        death: pixels.DEATH.map(rows => sprite(rows, pixels.PALETTE)),
        ghosts: pixels.GHOSTS.map((frames, i) => frames.map(rows => body(rows, pixels.BODIES[i]))),
        scared: pixels.GHOSTS.map(frames => frames.map(rows => body(rows, pixels.SCARED))),
        ending: pixels.GHOSTS.map(frames => frames.map(rows => body(rows, pixels.ENDING))),
        eyes: pixels.EYES.map(rows => sprite(rows, pixels.EYE_COLOURS)),
        scaredFace: sprite(pixels.SCARED_FACE, pixels.SCARED),
        endingFace: sprite(pixels.SCARED_FACE, pixels.ENDING),
        fruit: Object.fromEntries(Object.entries(pixels.FRUIT).map(([name, rows]) => [name, sprite(rows, pixels.PALETTE)]))
    };

    /* Everything is drawn at 10 pixels per tile; the browser enlarges the canvas by a whole number without smoothing. */
    function createView(canvas) {
        const ctx = canvas.getContext('2d');
        let maze = null, walls = null, wallsLit = null, before = [], popups = [], sparks = [], colours = {}, lastTime = 0;

        function readColours() {
            const style = getComputedStyle(document.documentElement);
            const read = (names, fallback) => {
                ctx.fillStyle = fallback; ctx.fillStyle = names.map(n => style.getPropertyValue(n).trim()).find(Boolean) || fallback;
                return [1, 3, 5].map(i => parseInt(ctx.fillStyle.slice(i, i + 2), 16));
            };
            const shade = (c, k) => `rgb(${c.map(v => Math.round(v * k)).join()})`;
            const wall = read(['--ink-primary', '--accent-purple'], '#9d4dff'), dot = read(['--ink-secondary', '--accent-red'], '#ff4d7d');
            // The theme's own strong colour fills the walls; its readable shade lights their edges.
            const deep = style.getPropertyValue('--tint-primary').trim().split(',').map(Number), fill = deep.length === 3 ? deep : wall.map(v => v * 0.5);
            colours = {light: shade(wall, 1), body: shade(fill, 0.82), speck: shade(fill, 1.1), dark: shade(fill, 0.4), dot: shade(dot, 1), dotDark: shade(dot, 0.6)};
        }

        function drawWalls(palette) {
            const W = maze.W * TILE, H = maze.H * TILE, solid = (x, y) => x >= 0 && y >= 0 && x < maze.W && y < maze.H && maze.rows[y][x] === '#';
            const mask = new Uint8Array(W * H), block = (x, y, w, h) => { for (let j = y; j < y + h; j++) mask.fill(1, j * W + x, j * W + x + w); };
            for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
                if (!solid(x, y)) continue;
                const px = x * TILE + 2, py = y * TILE + 2; // walls are 6 pixels thick, centred on their tiles
                block(px, py, 6, 6);
                if (solid(x + 1, y)) block(px, py, 6 + TILE, 6);
                if (solid(x, y + 1)) block(px, py, 6, 6 + TILE);
                if (solid(x + 1, y) && solid(x, y + 1) && solid(x + 1, y + 1)) block(px, py, 6 + TILE, 6 + TILE);
            }
            const picture = document.createElement('canvas'), c = picture.getContext('2d');
            picture.width = W; picture.height = H;
            const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x];
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                if (!at(x, y)) continue;
                const up = at(x, y - 1), down = at(x, y + 1), left = at(x - 1, y), right = at(x + 1, y);
                if ((!up || !down) && (!left || !right)) continue; // corners lose a pixel
                c.fillStyle = !up || !left ? palette.light : !down || !right ? palette.dark : (x + y * 2) % 5 === 0 && y % 2 ? palette.speck : palette.body;
                c.fillRect(x, y, 1, 1);
            }
            const dx = (maze.door % maze.W) * TILE, dy = ((maze.door / maze.W) | 0) * TILE;
            for (let k = -2; k < TILE + 2; k += 2) { c.fillStyle = k % 4 ? colours.dotDark : '#fff'; c.fillRect(dx + k, dy + 4, 2, 2); }
            return picture;
        }
        function paint() {
            readColours();
            walls = drawWalls(colours);
            wallsLit = drawWalls({light: '#fff', body: colours.light, speck: colours.light, dark: colours.body});
        }

        function fit(width, height, nextMaze) {
            maze = nextMaze || maze;
            const ratio = window.devicePixelRatio || 1, W = maze.W * TILE, H = maze.H * TILE;
            const room = Math.min(width / W, height / H) * ratio, scale = (room < 1 ? room : Math.floor(room)) / ratio;
            canvas.width = W; canvas.height = H;
            canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
            canvas.style.imageRendering = 'pixelated';
            canvas.parentElement.style.setProperty('--pixel', scale + 'px');
            paint();
        }

        function remember(game) {
            before = [game.position(game.pac), ...game.ghosts.map(game.position)];
        }

        function between(game, entity, index, blend) {
            const now = game.position(entity), was = before[index];
            if (!was || Math.abs(now.x - was.x) > 1 || Math.abs(now.y - was.y) > 1) return now;
            return {x: was.x + (now.x - was.x) * blend, y: was.y + (now.y - was.y) * blend};
        }

        /* Places a picture on the middle of a tile, and again on the other side while it passes a tunnel. */
        function place(picture, at, dx = 0, dy = 0) {
            const x = Math.round((at.x + 0.5) * TILE - picture.width / 2 + dx), y = Math.round((at.y + 0.5) * TILE - picture.height / 2 + dy), W = maze.W * TILE;
            ctx.drawImage(picture, x, y);
            if (x + picture.width > W) ctx.drawImage(picture, x - W, y);
            if (x < 0) ctx.drawImage(picture, x + W, y);
        }

        function drawPac(game, at, time) {
            if (game.state === 'over') return;
            if (game.state === 'dying') {
                const frame = Math.floor((1.3 - game.timer) / 0.15);
                if (frame < 0) place(art.pac[game.pac.d][1], at);
                else if (frame < art.death.length) place(art.death[frame], at);
                return;
            }
            const step = game.pac.moving && game.state === 'play' ? [0, 1, 2, 1][Math.floor(time * 18) % 4] : 1;
            place(art.pac[game.pac.d][step], at);
        }

        function drawGhost(g, game, at, time) {
            const bob = g.state === 'house' ? Math.round(Math.sin(time * 5 + g.i * 2)) : 0;
            if (g.state === 'eyes') { place(art.eyes[g.d], at, 0, -1); return; }
            const ending = g.scared && game.fright < 2 && Math.floor(game.fright * 4) % 2 === 1;
            const walk = Math.floor(time * 7 + g.i * 0.5) % 2;
            place((g.scared ? ending ? art.ending : art.scared : art.ghosts)[g.i][walk], at, 0, bob);
            if (g.scared) place(ending ? art.endingFace : art.scaredFace, at, 0, bob + 1);
            else place(art.eyes[g.d], at, 0, bob - 1);
        }

        function drawPoints(points, x, y) {
            const digits = [...String(points)], left = Math.max(1, Math.min(maze.W * TILE - digits.length * 4, x - digits.length * 2));
            for (const [colour, ox, oy] of [['#07040f', 1, 1], ['#07040f', -1, 0], ['#07040f', 0, -1], ['#fff', 0, 0]]) {
                ctx.fillStyle = colour;
                digits.forEach((digit, i) => pixels.DIGITS[digit].forEach((row, j) => [...row].forEach((on, k) => { if (on === '#') ctx.fillRect(left + i * 4 + k + ox, y + j + oy, 1, 1); })));
            }
        }

        function draw(game, time, blend = 1) {
            const W = maze.W * TILE, H = maze.H * TILE;
            ctx.fillStyle = '#07040f'; ctx.fillRect(0, 0, W, H);
            ctx.drawImage(game.state === 'clear' && Math.floor(game.timer * 5) % 2 ? wallsLit : walls, 0, 0);
            const big = Math.floor(time * 4) % 2;
            for (let t = 0; t < maze.N; t++) {
                const kind = game.pellets[t];
                if (!kind) continue;
                const x = (t % maze.W) * TILE + 5, y = ((t / maze.W) | 0) * TILE + 5;
                ctx.fillStyle = colours.dot;
                if (kind !== 2) { ctx.fillRect(x - 1, y - 1, 2, 2); continue; }
                // A power pellet: a chunky round button that blinks between two sizes.
                const r = big ? 4 : 3;
                ctx.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2); ctx.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2);
                ctx.fillStyle = colours.dotDark; ctx.fillRect(x - r + 1, y + r - 1, r * 2 - 2, 1); ctx.fillRect(x + r - 1, y - r + 1, 1, r * 2 - 2);
                ctx.fillStyle = '#fff'; ctx.fillRect(x - r + 1, y - r + 1, 2, 1); ctx.fillRect(x - r + 1, y - r + 2, 1, 1);
            }
            if (game.fruit) place(art.fruit[game.fruit.name], {x: game.fruit.t % maze.W, y: (game.fruit.t / maze.W) | 0}, 0, Math.floor(time * 3) % 2 ? -1 : 0);
            const pac = between(game, game.pac, 0, blend);
            drawPac(game, pac, time);
            if (game.state !== 'clear' && !(game.state === 'dying' && game.timer < 1.2)) {
                game.ghosts.forEach((g, i) => { if (!(game.freeze > 0 && g.state === 'eyes' && g.t === popups[popups.length - 1]?.t)) drawGhost(g, game, between(game, g, i + 1, blend), time); });
            }
            const passed = Math.min(0.05, Math.max(0, time - lastTime)); lastTime = time;
            sparks = sparks.filter(s => (s.life -= passed) > 0);
            for (const s of sparks) {
                s.x += s.vx * passed; s.y += s.vy * passed; s.vy += 60 * passed;
                ctx.fillStyle = s.colour; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.life > 0.2 ? s.size : 1, s.life > 0.2 ? s.size : 1);
            }
            popups = popups.filter(p => time - p.time < 0.9);
            for (const p of popups) drawPoints(p.points, (p.t % maze.W) * TILE + 5, Math.max(1, ((p.t / maze.W) | 0) * TILE - 6 - Math.floor((time - p.time) * 7)));
        }

        /* Pixels that fly off when something is eaten or caught. */
        const BURSTS = {pellet: [2, 26, 1], power: [14, 60, 2], ghost: [16, 70, 2], fruit: [12, 55, 2], death: [18, 60, 2]};
        function burst(event, game) {
            if (!(event.type in BURSTS) || stillMotion.matches || sparks.length > 90) return;
            const [count, speed, size] = BURSTS[event.type], at = event.t === undefined ? game.position(game.pac) : {x: event.t % maze.W, y: (event.t / maze.W) | 0};
            const colour = event.type === 'ghost' ? pixels.BODIES[event.i].B : event.type === 'death' ? pixels.PALETTE.Y : colours.dot;
            const light = event.type === 'ghost' ? pixels.BODIES[event.i].L : '#fff';
            for (let i = 0; i < count; i++) {
                const angle = (i + Math.random()) / count * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.6);
                sparks.push({x: (at.x + 0.5) * TILE, y: (at.y + 0.5) * TILE, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 15, life: 0.25 + Math.random() * (size > 1 ? 0.35 : 0.05), size, colour: i % 3 ? colour : light});
            }
        }

        return {
            fit, draw, remember,
            /* Shows what happened in the rules: rising points and flying pixels. */
            show(event, game, time) {
                if (event.type === 'ghost' || event.type === 'fruit') popups.push({points: event.points, t: event.t, time});
                burst(event, game);
            },
            clear() { popups = []; sparks = []; },
            recolour() { if (maze) paint(); },
            hits(game, clientX, clientY) {
                const box = canvas.getBoundingClientRect(), at = game.position(game.pac), tile = box.width / maze.W;
                return Math.hypot(clientX - box.left - (at.x + 0.5) * tile, clientY - box.top - (at.y + 0.5) * tile) <= Math.max(tile, 12);
            }
        };
    }

    /* Fixed 120 Hz steps with blended drawing, so speed and feel match on every display. */
    function createLoop(tick) {
        let frame = 0, last = 0, spare = 0;
        const run = now => {
            frame = requestAnimationFrame(run);
            spare += Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
            let steps = 0;
            while (spare >= STEP) { spare -= STEP; steps++; }
            tick(steps, spare / STEP, now / 1000);
        };
        return {
            start() { if (!frame) { last = performance.now(); spare = 0; frame = requestAnimationFrame(run); } },
            stop() { cancelAnimationFrame(frame); frame = 0; },
            get running() { return frame !== 0; }
        };
    }

    /* ---------- The self-playing demo ---------- */

    const demoMaze = core.mazes.wide, demoView = createView(demoCanvas), demoPilot = core.createPilot(demoMaze);
    let demo, demoVisible = false, gameOpen = false, overSince = 0;
    const newDemo = () => { demo = core.createGame({maze: demoMaze, seed: Date.now() & 0xffffff, pilot: demoPilot}); };
    newDemo();
    const demoLoop = createLoop((steps, blend, time) => {
        for (let i = 0; i < steps; i++) { demoView.remember(demo); demo.step(); }
        for (const event of demo.events) demoView.show(event, demo, time);
        demo.events.length = 0;
        if (demo.state === 'over') { overSince = overSince || time; if (time - overSince > 1.5) { overSince = 0; newDemo(); } }
        demoView.draw(demo, time, blend);
    });
    function updateDemo() {
        const run = demoVisible && !gameOpen && !document.hidden && !stillMotion.matches;
        if (run) demoLoop.start(); else demoLoop.stop();
        demoCanvas.dataset.running = String(run);
    }
    const demoBox = demoCanvas.parentElement;
    new ResizeObserver(([entry]) => {
        // The screen hugs the maze, because a whole-number size rarely fills the width.
        const card = demoBox.matches('.maze-screen');
        demoView.fit(entry.contentRect.width, card ? Infinity : entry.contentRect.height, demoMaze);
        if (card) requestAnimationFrame(() => { demoBox.style.height = `${parseFloat(demoCanvas.style.height) + 12}px`; });
        if (!demoLoop.running) demoView.draw(demo, 0);
    }).observe(demoBox);
    new IntersectionObserver(entries => { demoVisible = entries[entries.length - 1].isIntersecting; updateDemo(); }).observe(demoCanvas);
    document.addEventListener('visibilitychange', updateDemo);
    stillMotion.addEventListener('change', updateDemo);
    let recolouring = 0;
    window.addEventListener('portfolio:theme', () => {
        clearTimeout(recolouring);
        recolouring = setTimeout(() => { demoView.recolour(); if (!demoLoop.running) demoView.draw(demo, 0); }, 120);
    });

    const playButton = document.getElementById('play-game');
    demoCanvas.addEventListener('click', event => {
        // The old hidden route: catching the runner itself opens the secret page.
        if (demoView.hits(demo, event.clientX, event.clientY)) { event.preventDefault(); location.href = base + 'secret.html'; }
        else if (playButton) openGame();
    });
    if (!playButton) return;

    /* ---------- Sound ---------- */

    const setting = (key, value) => {
        try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (error) { /* storage is blocked */ }
        return null;
    };
    const sound = {
        context: null, out: null, muted: setting('mazeMuted') === 'true', bite: 0,
        /* Called only from the Play button, so nothing can sound before a gesture. */
        wake() {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            if (!this.context) {
                try { this.context = new Audio(); } catch (error) { return; }
                this.out = this.context.createGain(); this.out.gain.value = 0.16; this.out.connect(this.context.destination);
            }
            if (this.context.state === 'suspended') this.context.resume().catch(() => {});
        },
        rest() { if (this.context && this.context.state === 'running') this.context.suspend().catch(() => {}); },
        note(from, to, length, type = 'triangle', gain = 1, delay = 0) {
            if (!this.context || this.muted) return;
            const start = this.context.currentTime + delay, tone = this.context.createOscillator(), level = this.context.createGain();
            tone.type = type; tone.frequency.setValueAtTime(from, start); tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
            level.gain.setValueAtTime(0.0001, start); level.gain.linearRampToValueAtTime(gain, start + 0.008); level.gain.exponentialRampToValueAtTime(0.0001, start + length);
            tone.connect(level).connect(this.out); tone.start(start); tone.stop(start + length + 0.02);
        },
        play(type, points = 0) {
            const run = (notes, gap, length, wave, gain) => notes.forEach((n, i) => this.note(n, n * 1.01, length, wave, gain, i * gap));
            if (type === 'pellet') { this.bite ^= 1; this.note(this.bite ? 330 : 415, this.bite ? 392 : 349, 0.06, 'triangle', 0.55); }
            if (type === 'power') { this.note(180, 620, 0.32, 'sawtooth', 0.35); this.note(270, 930, 0.32, 'triangle', 0.6); }
            if (type === 'ghost') { const f = 300 + Math.log2(points / 100) * 90; this.note(f, f * 3, 0.24, 'square', 0.3); this.note(f * 1.5, f * 4, 0.3, 'triangle', 0.7, 0.05); }
            if (type === 'fruit') run([659, 784, 1047], 0.07, 0.14, 'triangle', 0.8);
            if (type === 'life') run([523, 659, 784, 1047, 1319], 0.08, 0.2, 'triangle', 0.8);
            if (type === 'death') { this.note(520, 70, 1, 'sawtooth', 0.32); this.note(390, 52, 1.1, 'triangle', 0.8, 0.06); }
            if (type === 'clear') run([392, 494, 587, 784, 988], 0.1, 0.24, 'triangle', 0.8);
            if (type === 'start') run([294, 370, 440, 587, 440, 587], 0.13, 0.16, 'triangle', 0.7);
        }
    };

    /* ---------- The playable game ---------- */

    const best = core.createStore(() => window.localStorage, 'mazeHighScore');
    const blocks = pixels.ARROW.flatMap((row, y) => [...row].map((on, x) => on === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('');
    const arrow = turn => `<svg viewBox="0 0 8 8" width="24" height="24" aria-hidden="true" shape-rendering="crispEdges" style="transform:rotate(${turn}deg)"><path d="${blocks}" fill="currentColor"/></svg>`;
    let ui = null, view, game, maze, loop, paused = false, shownBest = 0, hud = '';

    function build() {
        const dialog = document.createElement('dialog');
        dialog.className = 'maze-dialog';
        dialog.setAttribute('aria-labelledby', 'maze-title');
        dialog.innerHTML = `
            <div class="maze-panel">
                <h2 id="maze-title" class="visually-hidden">Maze game</h2>
                <div class="maze-hud">
                    <dl class="maze-stats">
                        <div><dt>Score</dt><dd data-hud="score">0</dd></div>
                        <div><dt>Best</dt><dd data-hud="best">0</dd></div>
                        <div><dt>Level</dt><dd data-hud="level">1</dd></div>
                        <div class="maze-lives"><dt>Lives</dt><dd><span class="visually-hidden" data-hud="lives">3</span><span data-hud="pips" aria-hidden="true"></span></dd></div>
                    </dl>
                    <div class="maze-tools">
                        <button type="button" class="glass-btn" data-act="pause">Pause</button>
                        <button type="button" class="glass-btn" data-act="mute" aria-pressed="false">Sound on</button>
                        <button type="button" class="glass-btn" data-act="close">Close</button>
                    </div>
                </div>
                <div class="maze-stage" tabindex="0" role="application" aria-label="Maze. Use the arrow keys or W, A, S and D to move, and P to pause.">
                    <canvas aria-hidden="true"></canvas>
                    <p class="maze-ready" hidden>Ready!</p>
                    <div class="maze-overlay" hidden>
                        <p class="maze-overlay-title"></p>
                        <p class="maze-overlay-text"></p>
                        <div class="maze-overlay-actions">
                            <button type="button" class="glass-btn glass-btn-primary" data-act="resume">Resume</button>
                            <button type="button" class="glass-btn" data-act="restart">Restart</button>
                        </div>
                    </div>
                </div>
                <div class="maze-pad" role="group" aria-label="Direction pad">
                    <button type="button" class="glass-btn" data-dir="${UP}" aria-label="Up">${arrow(0)}</button>
                    <button type="button" class="glass-btn" data-dir="${LEFT}" aria-label="Left">${arrow(-90)}</button>
                    <button type="button" class="glass-btn" data-dir="${RIGHT}" aria-label="Right">${arrow(90)}</button>
                    <button type="button" class="glass-btn" data-dir="${DOWN}" aria-label="Down">${arrow(180)}</button>
                </div>
                <p class="visually-hidden" role="status" data-hud="status"></p>
            </div>`;
        document.body.append(dialog);
        dialog.style.setProperty('--life', `url(${art.pac[RIGHT][2].toDataURL()})`);
        window.HomeGlass?.add(dialog.querySelector('.maze-panel'), 'dialog');
        const find = s => dialog.querySelector(s), part = n => find(`[data-hud="${n}"]`);
        ui = {
            dialog, stage: find('.maze-stage'), ready: find('.maze-ready'), overlay: find('.maze-overlay'), title: find('.maze-overlay-title'), text: find('.maze-overlay-text'),
            pause: find('[data-act="pause"]'), mute: find('[data-act="mute"]'), resume: find('[data-act="resume"]'), restart: find('[data-act="restart"]'),
            score: part('score'), best: part('best'), level: part('level'), lives: part('lives'), pips: part('pips'), status: part('status')
        };
        view = createView(find('canvas'));
        loop = createLoop(tick);
        new ResizeObserver(() => fitGame()).observe(ui.stage);

        dialog.addEventListener('keydown', onKey);
        dialog.addEventListener('cancel', event => { event.preventDefault(); escape(); });
        dialog.addEventListener('close', onClosed);
        dialog.addEventListener('click', event => {
            const act = event.target.closest('[data-act]')?.dataset.act;
            if (act === 'pause') paused ? resume() : pause();
            if (act === 'mute') { sound.muted = !sound.muted; setting('mazeMuted', String(sound.muted)); showMute(); if (!paused) ui.stage.focus(); }
            if (act === 'close') dialog.close();
            if (act === 'resume') resume();
            if (act === 'restart') begin();
        });
        dialog.querySelectorAll('[data-dir]').forEach(button => {
            const go = () => steer(Number(button.dataset.dir));
            button.addEventListener('pointerdown', event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); button.classList.add('is-down'); go(); });
            for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => button.classList.remove('is-down'));
            button.addEventListener('click', event => { if (event.detail === 0) go(); }); // keyboard and assistive technology
            button.addEventListener('contextmenu', event => event.preventDefault());
        });
        // Swipes: every 18 px of travel can set a new turn, without lifting the finger.
        let from = null;
        ui.stage.addEventListener('pointerdown', event => { if (!event.target.closest('button')) from = {x: event.clientX, y: event.clientY, id: event.pointerId}; });
        ui.stage.addEventListener('pointermove', event => {
            if (!from || from.id !== event.pointerId) return;
            const dx = event.clientX - from.x, dy = event.clientY - from.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
            steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP));
            from.x = event.clientX; from.y = event.clientY;
        });
        for (const type of ['pointerup', 'pointercancel', 'pointerleave']) ui.stage.addEventListener(type, () => { from = null; });
        dialog.addEventListener('touchmove', event => event.preventDefault(), {passive: false});
        document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
        window.addEventListener('blur', () => { if (gameOpen) pause(); });
        window.addEventListener('pagehide', () => { if (gameOpen) pause(); });
    }

    const KEYS = {arrowup: UP, w: UP, arrowleft: LEFT, a: LEFT, arrowdown: DOWN, s: DOWN, arrowright: RIGHT, d: RIGHT};
    function onKey(event) {
        const key = event.key.toLowerCase();
        event.stopPropagation(); // the page has its own key sequences
        if (key === 'tab') {
            const stops = [...ui.dialog.querySelectorAll('button, [tabindex="0"]')].filter(el => !el.disabled && el.offsetParent !== null);
            // Safari skips buttons by default, so every step is made here.
            const at = stops.indexOf(document.activeElement), step = event.shiftKey ? -1 : 1;
            event.preventDefault();
            stops[at < 0 ? 0 : (at + step + stops.length) % stops.length].focus();
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (key in KEYS) { event.preventDefault(); steer(KEYS[key]); return; }
        if (key === 'escape') { event.preventDefault(); if (!event.repeat) escape(); return; }
        if (key === 'p' && !event.repeat) { event.preventDefault(); paused ? resume() : pause(); return; }
        if (['pageup', 'pagedown', 'home', 'end'].includes(key) || (key === ' ' && document.activeElement === ui.stage)) event.preventDefault();
    }

    /* Escape first pauses, so a slip never loses a game; from the pause or end screen it closes. */
    const escape = () => { if (paused || game.state === 'over') ui.dialog.close(); else pause(); };
    const steer = dir => { if (!paused && game.state !== 'over') game.turn(dir); };
    const showMute = () => { ui.mute.textContent = sound.muted ? 'Sound off' : 'Sound on'; ui.mute.setAttribute('aria-pressed', String(sound.muted)); };

    function fitGame() {
        // clientWidth ignores the opening animation's scale.
        const {clientWidth: width, clientHeight: height} = ui.stage;
        if (!width || !maze) return;
        view.fit(width, height, maze);
        view.draw(game, performance.now() / 1000);
    }

    function begin() {
        maze = ui.stage.clientHeight > ui.stage.clientWidth * 0.85 ? core.mazes.tall : core.mazes.wide;
        game = core.createGame({maze, seed: Date.now() & 0xffffff});
        paused = false; hud = ''; shownBest = best.get();
        ui.dialog.dataset.state = 'playing';
        ui.overlay.hidden = true; ui.pause.disabled = false; ui.pause.textContent = 'Pause';
        ui.status.textContent = '';
        ui.stage.style.setProperty('--ready-row', ((maze.door / maze.W | 0) + 4 - maze.H / 2 - 0.5) * TILE);
        view.clear(); fitGame(); view.remember(game); showHud(); showMute();
        ui.stage.focus({preventScroll: true});
        sound.play('start');
        loop.start();
    }

    function showOverlay(title, text, canResume) {
        ui.title.textContent = title; ui.text.textContent = text;
        ui.resume.hidden = !canResume; ui.restart.textContent = canResume ? 'Restart' : 'Play again';
        ui.restart.classList.toggle('glass-btn-primary', !canResume);
        ui.overlay.hidden = false;
        (canResume ? ui.resume : ui.restart).focus({preventScroll: true});
    }

    function pause() {
        if (!gameOpen || paused || game.state === 'over') return;
        paused = true; loop.stop(); sound.rest();
        ui.dialog.dataset.state = 'paused'; ui.pause.textContent = 'Resume';
        showOverlay('Paused', matchMedia('(pointer: coarse)').matches ? 'Swipe the maze or use the pad to move.' : 'Move with the arrow keys or W\u00a0A\u00a0S\u00a0D. Press P to carry on, Esc to close.', true);
    }

    function resume() {
        if (!paused) return;
        paused = false; ui.overlay.hidden = true; ui.pause.textContent = 'Pause'; ui.dialog.dataset.state = 'playing';
        sound.wake(); ui.stage.focus({preventScroll: true}); loop.start();
    }

    function finish() {
        loop.stop();
        const record = game.score > 0 && game.score >= shownBest && best.set(game.score) === game.score;
        showHud();
        ui.dialog.dataset.state = 'over'; ui.pause.disabled = true;
        const text = `${record ? 'New best score' : 'Score'}: ${game.score.toLocaleString('en-US')}. You reached level ${game.level}.`;
        ui.status.textContent = `Game over. ${text}`;
        showOverlay('Game over', text, false);
    }

    function showHud() {
        const now = `${game.score}|${game.lives}|${game.level}|${game.state === 'ready'}`;
        if (now === hud) return; // touch the page only when something changed
        hud = now;
        ui.score.textContent = game.score.toLocaleString('en-US');
        ui.best.textContent = Math.max(shownBest, game.score).toLocaleString('en-US');
        ui.level.textContent = game.level; ui.lives.textContent = game.lives;
        while (ui.pips.children.length > Math.min(5, game.lives)) ui.pips.lastChild.remove();
        while (ui.pips.children.length < Math.min(5, game.lives)) ui.pips.append(document.createElement('i'));
        ui.ready.hidden = game.state !== 'ready';
        ui.dialog.dataset.score = game.score;
    }

    function tick(steps, blend, time) {
        for (let i = 0; i < steps; i++) { view.remember(game); game.step(); }
        for (const event of game.events) {
            sound.play(event.type, event.points);
            view.show(event, game, time);
            if (event.type === 'death') { best.set(game.score); ui.status.textContent = `Caught. ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`; }
            if (event.type === 'level') ui.status.textContent = `Level ${game.level}.`;
        }
        game.events.length = 0;
        showHud();
        view.draw(game, time, blend);
        if (game.state === 'over') finish();
    }

    function openGame() {
        if (gameOpen) return;
        if (!ui) build();
        gameOpen = true; updateDemo(); sound.wake();
        // Keep the page still behind the game, without a jump where the scrollbar was.
        const bar = innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-gap', `${bar}px`);
        document.documentElement.classList.add('maze-open');
        ui.dialog.showModal();
        begin();
    }

    function onClosed() {
        loop.stop(); sound.rest();
        if (game) best.set(game.score);
        gameOpen = false; paused = false;
        document.documentElement.classList.remove('maze-open');
        updateDemo();
        playButton.focus({preventScroll: true});
    }

    playButton.addEventListener('click', openGame);
})();
