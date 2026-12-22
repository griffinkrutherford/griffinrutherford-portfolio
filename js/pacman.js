/*
 * The homepage maze: a self-playing demo in #pacman-maze and a playable game in a dialog.
 * Rules and AI live in pacman-core.js. All shapes and sounds here are drawn and synthesised in code.
 */
(function () {
    'use strict';
    const core = window.PacmanCore;
    const demoCanvas = document.getElementById('pacman-maze');
    if (!core || !demoCanvas) return;

    const {UP, LEFT, DOWN, RIGHT, STEP} = core;
    const base = location.pathname.includes('/legacy/') ? '../' : '';
    const stillMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const GHOSTS = ['#ff6f61', '#d493ff', '#4fe0d2', '#ffbf57'];
    const TAU = Math.PI * 2;
    const FACING = [-Math.PI / 2, Math.PI, Math.PI / 2, 0];

    /* ---------- Drawing ---------- */

    function createView(canvas) {
        const ctx = canvas.getContext('2d');
        const walls = document.createElement('canvas');
        let maze = null, size = 0, before = [], popups = [], colours = {};

        function readColours() {
            const style = getComputedStyle(document.documentElement);
            const read = (names, fallback) => names.map(n => style.getPropertyValue(n).trim()).find(Boolean) || fallback;
            colours = {wall: read(['--ink-primary', '--accent-purple'], '#9D4DFF'), dot: read(['--ink-secondary', '--accent-red'], '#FF4D7D')};
        }

        function drawWalls() {
            walls.width = canvas.width; walls.height = canvas.height;
            const c = walls.getContext('2d'), s = size, solid = (x, y) => x >= 0 && y >= 0 && x < maze.W && y < maze.H && maze.rows[y][x] === '#';
            const shape = new Path2D(), fill = new Path2D();
            for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
                if (!solid(x, y)) continue;
                const cx = (x + 0.5) * s, cy = (y + 0.5) * s;
                shape.moveTo(cx, cy); shape.lineTo(cx + 0.01, cy);
                if (solid(x + 1, y)) { shape.moveTo(cx, cy); shape.lineTo(cx + s, cy); }
                if (solid(x, y + 1)) { shape.moveTo(cx, cy); shape.lineTo(cx, cy + s); }
                if (solid(x + 1, y) && solid(x, y + 1) && solid(x + 1, y + 1)) fill.rect(cx, cy, s, s);
            }
            c.lineCap = c.lineJoin = 'round';
            const layer = (width, colour, glow) => {
                c.shadowBlur = glow || 0; c.shadowColor = colour;
                c.strokeStyle = c.fillStyle = colour; c.lineWidth = width;
                c.stroke(shape); if (!glow) c.fill(fill);
            };
            // A lit rim around a dark glass body.
            layer(s * 0.58, colours.wall, s * 0.45);
            layer(s * 0.58, colours.wall);
            layer(s * 0.58 - Math.max(2, s * 0.13), '#0c0818');
            c.globalCompositeOperation = 'source-atop';
            const sheen = c.createLinearGradient(0, 0, walls.width, walls.height);
            sheen.addColorStop(0, 'rgba(255,255,255,.2)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(255,255,255,.1)');
            c.fillStyle = sheen; c.fillRect(0, 0, walls.width, walls.height);
            c.globalCompositeOperation = 'source-over';
            const dx = maze.door % maze.W, dy = (maze.door / maze.W) | 0;
            c.fillStyle = 'rgba(255,255,255,.75)';
            c.fillRect(dx * s - s * 0.2, dy * s + s * 0.42, s * 1.4, Math.max(2, s * 0.14));
        }

        /* Text and lines stay crisp because a tile is a whole number of device pixels. */
        function fit(width, height, nextMaze) {
            maze = nextMaze || maze;
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const wanted = Math.max(6, Math.floor(Math.min(width / maze.W, height / maze.H) * ratio));
            if (wanted === size && canvas.width === wanted * maze.W && canvas.height === wanted * maze.H) return;
            size = wanted;
            canvas.width = size * maze.W; canvas.height = size * maze.H;
            canvas.style.width = canvas.width / ratio + 'px'; canvas.style.height = canvas.height / ratio + 'px';
            readColours(); drawWalls();
        }

        function remember(game) {
            before = [game.position(game.pac), ...game.ghosts.map(game.position)];
        }

        function between(game, entity, index, blend) {
            const now = game.position(entity), was = before[index];
            if (!was || Math.abs(now.x - was.x) > 1 || Math.abs(now.y - was.y) > 1) return now;
            return {x: was.x + (now.x - was.x) * blend, y: was.y + (now.y - was.y) * blend};
        }

        function twice(x, draw) {
            draw(x);
            if (x > maze.W - 1.5) draw(x - maze.W);
            if (x < 0.5) draw(x + maze.W);
        }

        function drawPac(game, at, time) {
            const r = size * 0.44;
            let mouth = game.pac.moving && game.state === 'play' ? 0.08 + 0.24 * Math.abs(Math.sin(time * 11)) : 0.14;
            if (game.state === 'dying') mouth = Math.min(0.995, 0.15 + (1.5 - game.timer) * 0.75);
            if (mouth > 0.98) return;
            twice(at.x, x => {
                ctx.save();
                ctx.translate((x + 0.5) * size, (at.y + 0.5) * size);
                if (game.pac.d === LEFT) ctx.scale(-1, 1); else ctx.rotate(FACING[game.pac.d]);
                const skin = ctx.createRadialGradient(-r * 0.3, -r * 0.45, r * 0.1, 0, 0, r);
                skin.addColorStop(0, '#fff6b8'); skin.addColorStop(0.4, '#ffdf45'); skin.addColorStop(1, '#f5a91f');
                ctx.fillStyle = skin;
                ctx.beginPath(); ctx.moveTo(-r * 0.15, 0); ctx.arc(0, 0, r, mouth * Math.PI, TAU - mouth * Math.PI); ctx.closePath(); ctx.fill();
                if (game.state !== 'dying') {
                    ctx.fillStyle = '#2a1500'; ctx.beginPath(); ctx.arc(r * 0.08, -r * 0.55, r * 0.14, 0, TAU); ctx.fill();
                    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.52, r * 0.2, r * 0.1, -0.7, 0, TAU); ctx.fill();
                }
                ctx.restore();
            });
        }

        function drawGhost(game, g, at, time) {
            const r = size * 0.42, eyes = g.state === 'eyes';
            const ending = g.scared && game.fright < 2 && Math.floor(game.fright * 4) % 2 === 1;
            const bob = g.state === 'house' ? Math.sin(time * 5 + g.i * 2) * size * 0.08 : 0;
            twice(at.x, x => {
                ctx.save();
                ctx.translate((x + 0.5) * size, (at.y + 0.5) * size + bob);
                if (!eyes) {
                    const colour = g.scared ? (ending ? '#eef2ff' : '#3a4be0') : GHOSTS[g.i];
                    ctx.fillStyle = ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1.5, r * 0.17); ctx.lineCap = 'round';
                    // Each one is recognisable by its outline as well as its colour.
                    ctx.beginPath();
                    if (g.i === 0) { ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(-r * 0.75, -r * 1.12); ctx.moveTo(r * 0.6, -r * 0.6); ctx.lineTo(r * 0.75, -r * 1.12); }
                    if (g.i === 1) { ctx.moveTo(0, -r * 0.8); ctx.lineTo(0, -r * 1.12); }
                    if (g.i === 2) { ctx.moveTo(-r * 0.85, 0); ctx.lineTo(-r * 1.15, -r * 0.35); ctx.moveTo(r * 0.85, 0); ctx.lineTo(r * 1.15, -r * 0.35); }
                    if (g.i === 3) { ctx.moveTo(-r * 0.05, -r * 0.85); ctx.quadraticCurveTo(r * 0.1, -r * 1.25, r * 0.4, -r * 1.05); }
                    ctx.stroke();
                    if (g.i === 1) { ctx.beginPath(); ctx.arc(0, -r * 1.12, r * 0.16, 0, TAU); ctx.fill(); }
                    ctx.beginPath(); ctx.arc(0, -r * 0.05, r * 0.88, Math.PI, 0);
                    const foot = r * 0.72, wave = Math.sin(time * 9 + g.i) * r * 0.1;
                    for (let k = 0; k < 3; k++) {
                        const right = r * 0.88 - k * r * 0.587;
                        ctx.lineTo(right, foot);
                        ctx.quadraticCurveTo(right - r * 0.29, foot + r * 0.34 + (k % 2 ? -wave : wave), right - r * 0.587, foot);
                    }
                    ctx.closePath(); ctx.fill();
                    const gloss = ctx.createLinearGradient(0, -r, 0, r);
                    gloss.addColorStop(0, 'rgba(255,255,255,.5)'); gloss.addColorStop(0.45, 'rgba(255,255,255,0)'); gloss.addColorStop(1, 'rgba(20,0,60,.28)');
                    ctx.fillStyle = gloss; ctx.fill();
                }
                if (g.scared) {
                    ctx.fillStyle = ending ? '#c02648' : '#fff';
                    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.2, r * 0.13, 0, TAU); ctx.arc(r * 0.3, -r * 0.2, r * 0.13, 0, TAU); ctx.fill();
                    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = Math.max(1, r * 0.11);
                    ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.34);
                    for (let k = 1; k <= 4; k++) ctx.lineTo(-r * 0.42 + k * r * 0.21, r * (k % 2 ? 0.18 : 0.34));
                    ctx.stroke();
                } else {
                    const lx = [0, -1, 0, 1][g.d] * r * 0.1, ly = [-1, 0, 1, 0][g.d] * r * 0.12;
                    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.18, r * 0.23, r * 0.29, 0, 0, TAU); ctx.ellipse(r * 0.32, -r * 0.18, r * 0.23, r * 0.29, 0, 0, TAU); ctx.fill();
                    ctx.fillStyle = '#1b1140'; ctx.beginPath(); ctx.arc(-r * 0.32 + lx, -r * 0.18 + ly, r * 0.13, 0, TAU); ctx.arc(r * 0.32 + lx, -r * 0.18 + ly, r * 0.13, 0, TAU); ctx.fill();
                }
                ctx.restore();
            });
        }

        function drawFruit(fruit) {
            const r = size * 0.4;
            ctx.save();
            ctx.translate((fruit.t % maze.W + 0.5) * size, (((fruit.t / maze.W) | 0) + 0.5) * size);
            const dot = (x, y, q, colour) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x * r, y * r, q * r, 0, TAU); ctx.fill(); };
            const leaf = () => { ctx.fillStyle = '#6fdc7c'; ctx.beginPath(); ctx.ellipse(r * 0.25, -r * 0.8, r * 0.36, r * 0.16, -0.5, 0, TAU); ctx.fill(); };
            if (fruit.name === 'berry') { [[-0.35, -0.2], [0.35, -0.2], [0, 0.35], [0, -0.35]].forEach(([x, y]) => dot(x, y, 0.42, '#7f6bff')); leaf(); }
            else if (fruit.name === 'orange') { dot(0, 0.1, 0.82, '#ff9f3d'); dot(-0.28, -0.18, 0.18, '#ffd9a8'); leaf(); }
            else if (fruit.name === 'pear') { dot(0, 0.3, 0.68, '#c9e265'); dot(0, -0.35, 0.42, '#c9e265'); leaf(); }
            else if (fruit.name === 'melon') {
                ctx.beginPath(); ctx.arc(0, -r * 0.35, r, 0, Math.PI); ctx.fillStyle = '#4fbf6a'; ctx.fill();
                ctx.beginPath(); ctx.arc(0, -r * 0.35, r * 0.78, 0, Math.PI); ctx.fillStyle = '#ff6b7d'; ctx.fill();
                dot(-0.3, 0, 0.08, '#40101c'); dot(0.3, 0, 0.08, '#40101c'); dot(0, 0.2, 0.08, '#40101c');
            } else {
                const points = fruit.name === 'star' ? 10 : 6;
                ctx.beginPath();
                for (let k = 0; k < points; k++) { const q = r * (points === 10 && k % 2 ? 0.45 : 0.95), a = k / points * TAU - Math.PI / 2; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
                ctx.closePath(); ctx.fillStyle = points === 10 ? '#ffe36b' : '#7be9ff'; ctx.fill(); dot(-0.2, -0.25, 0.16, 'rgba(255,255,255,.8)');
            }
            ctx.restore();
        }

        function draw(game, time, blend = 1) {
            ctx.fillStyle = '#07040f'; ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalAlpha = game.state === 'clear' ? 0.65 + 0.35 * Math.cos(game.timer * 7) : 1;
            ctx.drawImage(walls, 0, 0);
            ctx.globalAlpha = 1;
            ctx.fillStyle = colours.dot;
            const small = Math.max(1.3, size * 0.1), big = size * (0.26 + 0.05 * Math.sin(time * 5));
            ctx.beginPath();
            for (let t = 0; t < maze.N; t++) {
                const kind = game.pellets[t];
                if (!kind) continue;
                const x = (t % maze.W + 0.5) * size, y = (((t / maze.W) | 0) + 0.5) * size, r = kind === 2 ? big : small;
                ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
            }
            ctx.fill();
            if (game.fruit) drawFruit(game.fruit);
            const pac = between(game, game.pac, 0, blend);
            drawPac(game, pac, time);
            if (game.state !== 'clear' && !(game.state === 'dying' && game.timer < 1.2)) {
                game.ghosts.forEach((g, i) => { if (!(game.freeze > 0 && g.state === 'eyes' && g.t === popups[popups.length - 1]?.t)) drawGhost(game, g, between(game, g, i + 1, blend), time); });
            }
            popups = popups.filter(p => time - p.time < 0.9);
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
            ctx.font = `700 ${Math.round(size * 0.62)}px Arial, sans-serif`;
            for (const p of popups) ctx.fillText(p.points, (p.t % maze.W + 0.5) * size, (((p.t / maze.W) | 0) + 0.5) * size - (time - p.time) * size * 0.5);
        }

        return {
            fit, draw, remember,
            popup: (points, t, time) => popups.push({points, t, time}),
            recolour() { if (maze && size) { readColours(); drawWalls(); } },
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
        for (const event of demo.events) if (event.type === 'ghost' || event.type === 'fruit') demoView.popup(event.points, event.t, time);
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
        demoView.fit(entry.contentRect.width, entry.contentRect.height, demoMaze);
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
    const arrow = turn => `<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" style="transform:rotate(${turn}deg)"><path d="M12 5l7 9H5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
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
                    <p class="maze-ready" hidden>Ready</p>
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
            const first = stops[0], last = stops[stops.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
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
        fitGame(); view.remember(game); showHud(); showMute();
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
        showOverlay('Paused', matchMedia('(pointer: coarse)').matches ? 'Swipe the maze or use the pad to move.' : 'Move with the arrow keys or W A S D. Press P to carry on, Esc to close.', true);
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
            if (event.type === 'ghost' || event.type === 'fruit') view.popup(event.points, event.t, time);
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
