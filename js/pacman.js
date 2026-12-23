/*
 * The homepage maze: a self-playing demo in #pacman-maze and a playable game in a dialog.
 * Rules and AI live in pacman-core.js, the hand-drawn sprites in pacman-art.js. Sounds are synthesised here;
 * js/maze-recordings.js plays recorded ones over them.
 * The nine worlds, their art and the level map (maze-*.js) are loaded when the card comes near the screen.
 *
 * window.MazeGame: start() opens a new game from level 1, levels() opens the level map, stop() and close() close the game,
 * attract(false) rests the self-playing demo and attract(true) lets it run again while it is on screen.
 */
(function () {
    'use strict';
    const core = window.PacmanCore, pixels = window.PacmanArt;
    const demoCanvas = document.getElementById('pacman-maze');
    if (!core || !pixels || !demoCanvas) return;

    const {UP, LEFT, DOWN, RIGHT, STEP} = core;
    const base = location.pathname.includes('/legacy/') ? '../' : '';
    const here = document.currentScript ? new URL('.', document.currentScript.src).href : `${base}js/`;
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

    /* Little shapes and letters for the other worlds, made once. */
    const shapes = {};
    const shape = (key, w, h, paint) => shapes[key] || (shapes[key] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c; })());
    const kit = {
        pixels, core, sprite, turned, art, shape, still: stillMotion,
        dot: (colour, size) => shape(`dot${colour}${size}`, size, size, c => { c.fillStyle = colour; c.fillRect(0, 0, size, size); }),
        bar: (colour, w, h = 1) => shape(`bar${colour}${w}x${h}`, w, h, c => { c.fillStyle = colour; c.fillRect(0, 0, w, h); }),
        word: (place, at, dx, dy) => place(shape('z', 3, 5, c => { c.fillStyle = '#fff'; for (const [x, y, w] of [[0, 0, 3], [2, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 3]]) c.fillRect(x, y, w, 1); }), at, dx, dy)
    };
    let skin = null; // the look of the other worlds, once it has loaded

    /* Everything is drawn at 10 pixels per tile; the browser enlarges the canvas by a whole number without smoothing. */
    function createView(canvas) {
        const ctx = canvas.getContext('2d');
        let maze = null, stage = null, deep = null, walls = null, wallsLit = null, ground = null, noise = null, noiseAt = -1, before = [], popups = [], sparks = [], colours = {}, lastTime = 0;

        function readColours() {
            if (stage) { colours = skin.palette(stage); return; } // a stage has its own colours, whatever the page wears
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
            const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x], stuff = stage && skin.wall(stage.art);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
                if (!at(x, y)) continue;
                const up = at(x, y - 1), down = at(x, y + 1), left = at(x - 1, y), right = at(x + 1, y);
                if ((!up || !down) && (!left || !right)) continue; // corners lose a pixel
                c.fillStyle = stuff ? !up ? stuff.cap || palette.light : !left ? palette.light : !down || !right ? palette.dark : palette[stuff.at(x, y)] : !up || !left ? palette.light : !down || !right ? palette.dark : (x + y * 2) % 5 === 0 && y % 2 ? palette.speck : palette.body;
                c.fillRect(x, y, 1, 1);
            }
            const dx = (maze.door % maze.W) * TILE, dy = ((maze.door / maze.W) | 0) * TILE;
            for (let k = -2; k < TILE + 2; k += 2) { c.fillStyle = k % 4 ? colours.dotDark : '#fff'; c.fillRect(dx + k, dy + 4, 2, 2); }
            return picture;
        }
        function paint() {
            readColours();
            deep = stage ? skin.dream.look(stage, maze, colours) : null; // worlds 7 to 9 paint themselves
            walls = deep?.ownWalls ? null : drawWalls(colours);
            wallsLit = deep?.ownWalls ? null : drawWalls({light: '#fff', body: colours.light, speck: colours.light, dark: colours.body});
            ground = stage && !deep ? skin.floor(maze, stage, colours) : null;
            noise = null; noiseAt = -1;
        }

        function fit(width, height, nextMaze, nextStage = null) {
            const same = maze === nextMaze && stage === nextStage && (walls || deep);
            maze = nextMaze || maze; stage = nextStage;
            const ratio = window.devicePixelRatio || 1, W = maze.W * TILE, H = maze.H * TILE;
            const room = Math.min(width / W, height / H) * ratio, scale = (room < 1 ? room : Math.floor(room)) / ratio;
            if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
            canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
            canvas.style.imageRendering = 'pixelated';
            canvas.parentElement.style.setProperty('--pixel', scale + 'px');
            if (!same) paint();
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
            if (g.state === 'gone') return;
            if (stage && skin.ghost(place, g, game, at, time, art.eyes, {scared: art.scaredFace, ending: art.endingFace})) return;
            const bob = g.state === 'house' ? Math.round(Math.sin(time * 5 + g.i * 2)) : 0;
            if (g.state === 'eyes') { place(art.eyes[g.d], at, 0, -1); return; }
            const ending = g.scared && game.fright < 2 && Math.floor(game.fright * 4) % 2 === 1;
            const walk = Math.floor(time * 7 + g.i * 0.5) % 2;
            place((g.scared ? ending ? art.ending : art.scared : art.ghosts)[g.kind.look][walk], at, 0, bob);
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
            if (!maze) return; // Hidden behind the other game, it has no size yet.
            const W = maze.W * TILE, H = maze.H * TILE;
            ctx.fillStyle = '#07040f'; ctx.fillRect(0, 0, W, H);
            if (deep) deep.back(ctx, game, time); else if (ground) ctx.drawImage(ground, 0, 0);
            if (stage) skin.under(ctx, game, time, colours);
            if (walls) ctx.drawImage(game.state === 'clear' && Math.floor(game.timer * 4) % 2 && !stillMotion.matches ? wallsLit : walls, 0, 0);
            if (stage && stage.rule === 'glitch') {
                const now = stillMotion.matches ? 0 : Math.floor(time / 1.6); // the mess shifts slowly: no flashing
                if (now !== noiseAt) { noise = skin.noise(maze, now % 5); noiseAt = now; }
                ctx.drawImage(noise, 0, 0);
            }
            if (stage) skin.slam(ctx, maze, time);
            deep?.over?.(ctx, game, time);
            const big = Math.floor(time * 4) % 2;
            if (deep?.dots) deep.dots(ctx, game, time);
            else for (let t = 0; t < maze.N; t++) {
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
            const prize = game.fruit || game.item;
            if (prize && !(prize.left < 2 && Math.floor(prize.left * 4) % 2)) place(art.fruit[prize.name] || skin.fruit[prize.name], {x: prize.t % maze.W, y: (prize.t / maze.W) | 0}, 0, Math.floor(time * 3) % 2 ? -1 : 0);
            const pac = between(game, game.pac, 0, blend);
            drawPac(game, pac, time);
            if (game.state !== 'clear' && !(game.state === 'dying' && game.timer < 1.2)) {
                game.ghosts.forEach((g, i) => { if (!(game.freeze > 0 && g.state === 'eyes' && g.t === popups[popups.length - 1]?.t)) drawGhost(g, game, between(game, g, i + 1, blend), time); });
            }
            if (stage) {
                skin.effects(ctx, game, pac, time);
                if (stage.rule === 'dark' && game.state !== 'clear') skin.darkness(ctx, game, pac, game.ghosts.filter(g => !g.scared && g.state !== 'gone' && !g.asleep).map(g => () => place(art.eyes[g.d], between(game, g, g.i + 1, blend), 0, -1)), time);
            }
            deep?.front?.(ctx, game, pac, time, place);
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
        const BURSTS = {pellet: [2, 26, 1], power: [14, 60, 2], ghost: [16, 70, 2], fruit: [12, 55, 2], death: [18, 60, 2], item: [14, 55, 2], brick: [10, 45, 2], shield: [16, 70, 2], crash: [18, 80, 2], 'boss-hit': [22, 90, 2], 'boss-down': [40, 110, 2], split: [8, 50, 1], portal: [8, 40, 1], lamp: [12, 50, 1], press: [20, 90, 2], overflow: [40, 110, 2], bowled: [18, 90, 2], tooth: [5, 30, 1], 'forgot-self': [16, 60, 1], knock: [6, 40, 1], erase: [0, 0, 1], helped: [30, 110, 2]};
        function burst(event, game) {
            if (!maze || !(event.type in BURSTS) || stillMotion.matches || sparks.length > 90) return;
            const whose = event.i !== undefined && event.type !== 'death' ? skin ? skin.colourOf(game.ghosts[event.i].kind) : pixels.BODIES[event.i] : null;
            const [count, speed, size] = BURSTS[event.type], at = event.t === undefined ? game.position(game.pac) : {x: event.t % maze.W, y: (event.t / maze.W) | 0};
            const colour = whose ? whose.B : event.type === 'death' ? pixels.PALETTE.Y : colours.dot;
            const light = whose ? whose.L : '#fff';
            for (let i = 0; i < count; i++) {
                const angle = (i + Math.random()) / count * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.6);
                sparks.push({x: (at.x + 0.5) * TILE, y: (at.y + 0.5) * TILE, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 15, life: 0.25 + Math.random() * (size > 1 ? 0.35 : 0.05), size, colour: i % 3 ? colour : light});
            }
        }

        return {
            fit, draw, remember,
            /* Shows what happened in the rules: rising points and flying pixels. */
            show(event, game, time) {
                if (event.points) popups.push({points: event.points, t: event.t, time});
                if (event.type === 'press') { skin.pressed.tiles = game.zone.slice(); skin.pressed.until = time + 0.35; }
                deep?.hear?.(event, game);
                burst(event, game);
            },
            clear() { popups = []; sparks = []; },
            recolour() { if (maze && !stage) paint(); },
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

    let demo, demoMaze = core.mazes.wide, demoStage = null, demoVisible = false, demoWanted = true, gameOpen = false, overSince = 0, tour = 0;
    const demoView = createView(demoCanvas), pilots = new Map();
    const pilotFor = maze => { if (!pilots.has(maze)) pilots.set(maze, core.createPilot(maze)); return pilots.get(maze); };
    /* Attract mode: the pilot starts in the classic maze and then tours the first three worlds. What comes later is a surprise. */
    function newDemo() {
        const seed = Date.now() & 0xffffff, levels = playable && window.MazeLevels, stages = levels ? levels.STAGES.filter(stage => !stage.boss && /^[123]-/.test(stage.id)) : [];
        demoStage = stages.length && tour ? stages[(tour * 5) % stages.length] : null; // five steps at a time: a new world each time
        tour++;
        if (demoStage) {
            const setup = levels.setup(demoStage, levels.DIFFICULTIES[1]);
            demoMaze = setup.maze; demo = core.createGame({...setup, lives: 1, seed, pilot: pilotFor(demoMaze)});
        } else { demoMaze = core.mazes.wide; demo = core.createGame({maze: demoMaze, seed, pilot: pilotFor(demoMaze)}); }
        if (demoCaption) demoCaption.textContent = demoStage ? `Now showing ${demoStage.id} ${demoStage.name}` : 'Now showing the classic maze';
        if (demoSize) demoView.fit(...demoSize, demoMaze, demoStage);
        demoView.clear(); demoView.remember(demo);
    }
    const playable = !!document.getElementById('play-game'), demoCaption = document.getElementById('maze-caption');
    let demoSize = null;
    newDemo();
    const demoLoop = createLoop((steps, blend, time) => {
        for (let i = 0; i < steps; i++) { demoView.remember(demo); demo.step(); }
        for (const event of demo.events) demoView.show(event, demo, time);
        const cleared = demo.events.some(event => event.type === 'level');
        demo.events.length = 0;
        // Half a minute is enough to see how a level works.
        if (demo.state === 'over' || demo.state === 'won' || cleared || (skin && demo.time > 32 && demo.state === 'play')) { overSince = overSince || time; if (time - overSince > (demo.state === 'over' ? 1.5 : 0)) { overSince = 0; newDemo(); } }
        demoView.draw(demo, time, blend);
    });
    function updateDemo() {
        const run = demoVisible && demoWanted && !gameOpen && !document.hidden && !stillMotion.matches;
        if (run) demoLoop.start(); else demoLoop.stop();
        demoCanvas.dataset.running = String(run);
    }
    const demoBox = demoCanvas.parentElement;
    new ResizeObserver(([entry]) => {
        // The screen hugs the maze, because a whole-number size rarely fills the width.
        const card = demoBox.matches('.maze-screen');
        demoSize = [entry.contentRect.width, card ? Infinity : entry.contentRect.height];
        demoView.fit(...demoSize, demoMaze, demoStage);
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

    /* ---------- The other worlds, fetched once and only when they may be needed ---------- */

    let extras = null;
    const tag = file => file.startsWith('maze-') ? 8 : 4; // raise it when a file changes
    function loadExtras() {
        const add = file => new Promise((done, fail) => {
            const css = file.endsWith('.css');
            if (document.querySelector(css ? `link[href*="${file}"]` : `script[src*="js/${file}"]`)) { done(); return; } // the shooter shares some
            const el = document.createElement(css ? 'link' : 'script');
            if (css) { el.rel = 'stylesheet'; el.href = new URL(`../css/${file}?v=${tag(file)}`, here).href; } else { el.async = false; el.src = `${here}${file}?v=${tag(file)}`; }
            el.onload = done; el.onerror = fail;
            document.head.append(el);
        });
        return extras || (extras = Promise.all(['arcade-scores.css', 'maze-worlds.css', 'arcade-luna.css', 'arcade-scores.js', 'arcade-codes.js', 'arcade-luna.js', 'maze-layouts.js', 'maze-dream-layouts.js', 'maze-ghosts.js', 'maze-bosses.js', 'maze-finale.js', 'maze-dreams.js', 'maze-levels.js', 'maze-progress.js',
            'maze-art.js', 'maze-dream-art.js', 'maze-skin.js', 'maze-dream-skin.js', 'maze-finale-view.js', 'maze-dream-sound.js', 'arcade-sound-list.js', 'arcade-samples.js', 'maze-recordings.js', 'maze-screens.js'].map(add))
            .then(() => {
                const made = window.createMazeSkin(kit);
                made.dream = window.createMazeDreamSkin(kit, made); made.finale = window.createMazeFinaleView(kit, made); made.dream.LOOKS.hollow = made.finale.look;
                window.addMazeDreamSound(sound); window.addMazeRecordings(sound); skin = made;
                return true;
            })
            .catch(() => false)); // without them the classic maze still plays
    }
    new IntersectionObserver((entries, watcher) => { if (entries.some(entry => entry.isIntersecting)) { watcher.disconnect(); loadExtras(); } }, {rootMargin: '900px'}).observe(demoCanvas);

    /* ---------- Sound ---------- */

    const setting = (key, value) => {
        try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (error) { /* storage is blocked */ }
        return null;
    };
    const sound = {
        context: null, out: null, muted: setting('mazeMuted') === 'true',
        /* Called only from the Play button, so nothing can sound before a gesture. */
        wake() {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if (!Audio) return;
            if (!this.context) {
                try { this.context = new Audio(); } catch (error) { return; }
                this.out = this.context.createGain(); this.out.gain.value = 0.16; this.out.connect(this.context.destination);
            }
            this.context.resume().catch(() => {});
        },
        /* Asked for even while the context is still waking, or music would come up under the Pause screen. */
        rest() { this.context?.suspend().catch(() => {}); },
        note(from, to, length, type = 'triangle', gain = 1, delay = 0) {
            if (!this.context || this.muted) return;
            const start = this.context.currentTime + delay, tone = this.context.createOscillator(), level = this.context.createGain();
            tone.type = type; tone.frequency.setValueAtTime(from, start); tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
            level.gain.setValueAtTime(0.0001, start); level.gain.linearRampToValueAtTime(gain, start + 0.008); level.gain.exponentialRampToValueAtTime(0.0001, start + length);
            tone.connect(level).connect(this.out); tone.start(start); tone.stop(start + length + 0.02);
        },
        /* Each world has its own tune, waveform and tick for a dot: the first note of `bite`, always the same one, never two in turn. */
        voices: {
            classic: {wave: 'triangle', bite: [330, 392, 415, 349], tune: [294, 370, 440, 587, 440, 587], power: [180, 620]},
            ice: {wave: 'sine', bite: [784, 988, 880, 1047], tune: [659, 784, 988, 1319, 988, 1568], power: [500, 1500]},
            cellar: {wave: 'triangle', bite: [196, 220, 233, 208], tune: [220, 262, 247, 208, 220, 165], power: [110, 440]},
            factory: {wave: 'square', bite: [165, 175, 196, 185], tune: [196, 196, 262, 196, 294, 262], power: [90, 360], soft: 0.35},
            moon: {wave: 'sine', bite: [440, 660, 554, 831], tune: [440, 554, 659, 831, 1109, 1661], power: [220, 1760]},
            clock: {wave: 'triangle', bite: [523, 519, 392, 388], tune: [659, 523, 587, 392, 392, 587], power: [262, 784]},
            glitch: {wave: 'square', bite: [330, 1320, 415, 104], tune: [294, 370, 440, 1175, 110, 587], power: [620, 90], soft: 0.3}
        },
        voice: null,
        play(type, points = 0) {
            const run = (notes, gap, length, wave, gain) => notes.forEach((n, i) => this.note(n, n * 1.01, length, wave, gain, i * gap));
            const {wave, bite, tune, power, soft = 1} = this.voice || this.voices.classic;
            if (type === 'pellet') { this.note(bite[0], bite[0] * 1.02, 0.05, wave, 0.5 * soft); }
            if (type === 'power') { this.note(power[0], power[1], 0.32, 'sawtooth', 0.35); this.note(power[0] * 1.5, power[1] * 1.5, 0.32, wave, 0.6 * soft); }
            if (type === 'ghost') { const f = 300 + Math.log2(points / 100) * 90; this.note(f, f * 3, 0.24, 'square', 0.3); this.note(f * 1.5, f * 4, 0.3, 'triangle', 0.7, 0.05); }
            if (type === 'fruit') run([659, 784, 1047], 0.07, 0.14, 'triangle', 0.8);
            if (type === 'life') run([523, 659, 784, 1047, 1319], 0.08, 0.2, 'triangle', 0.8);
            if (type === 'death') { this.note(520, 70, 1, 'sawtooth', 0.32); this.note(390, 52, 1.1, 'triangle', 0.8, 0.06); }
            if (type === 'clear') run([392, 494, 587, 784, 988], 0.1, 0.24, 'triangle', 0.8);
            if (type === 'start') run(tune, 0.13, 0.16, wave, 0.7 * soft);
            if (type === 'chain') run([880, 1175], 0.05, 0.1, 'triangle', 0.5);
            if (type === 'item') run([523, 784, 1047, 1568], 0.05, 0.12, 'square', 0.25);
            if (type === 'portal') this.note(300, 1200, 0.16, 'sine', 0.6);
            if (type === 'tell') this.note(880, 860, 0.12, 'square', 0.22);
            if (type === 'gate') { this.note(140, 90, 0.12, 'square', 0.3); this.note(220, 180, 0.1, 'triangle', 0.6, 0.06); }
            if (type === 'gate-warn') run([1047, 784], 0.25, 0.07, 'triangle', 0.4);
            if (type === 'belts') this.note(120, 240, 0.35, 'sawtooth', 0.2);
            if (type === 'brick') this.note(200, 80, 0.1, 'square', 0.3);
            if (type === 'crash' || type === 'press') { this.note(120, 35, 0.4, 'sawtooth', 0.5); this.note(70, 30, 0.5, 'triangle', 1); }
            if (type === 'lamp') run([587, 880], 0.06, 0.2, 'sine', 0.7);
            if (type === 'snuff') this.note(500, 160, 0.25, 'sine', 0.6);
            if (type === 'dazzle') run([523, 659, 784, 1047, 1319, 1568], 0.05, 0.25, 'triangle', 0.6);
            if (type === 'dazed') this.note(400, 1000, 0.2, 'triangle', 0.7);
            if (type === 'regrow') this.note(440, 880, 0.18, 'sine', 0.4);
            if (type === 'boss-blue') run([220, 165], 0.09, 0.16, 'triangle', 0.6);
            if (type === 'shield') this.note(1400, 300, 0.25, 'square', 0.3);
            if (type === 'boss-hit') { this.note(300, 60, 0.45, 'square', 0.4); run([392, 523, 659], 0.07, 0.15, 'triangle', 0.7); }
            if (type === 'boss-down') run([784, 659, 523, 392, 523, 659, 784, 1047, 1319], 0.09, 0.22, 'triangle', 0.8);
            if (type === 'code') run([256, 512], 0.08, 0.2, 'square', 0.3);
            if (type === 'overflow') run([256, 512, 1024, 2048, 1024, 512, 256, 128], 0.09, 0.2, 'square', 0.3);
            if (type === 'award') run([784, 988, 1175, 1568], 0.08, 0.18, 'triangle', 0.7);
        }
    };

    /* ---------- The page's colours ---------- */

    /* A level lends the page its colours. The visitor's own choice is never touched, unless they keep a look. */
    const wear = (() => {
        const parts = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
        const blend = (from, to, k) => '#' + parts(from).map((v, i) => Math.round(v + (parts(to)[i] - v) * k).toString(16).padStart(2, '0')).join('');
        const chosen = () => ['primary-color', 'secondary-color'].map(id => document.getElementById(id)?.value || '#6c1aff');
        let timer = 0, shown = null;
        return theme => {
            const page = window.Arcade?.theme;
            if (!page || (!theme && !shown)) return;
            clearInterval(timer);
            const from = shown || chosen(), to = theme ? [theme.primary, theme.secondary] : chosen();
            shown = theme ? to : null;
            let step = stillMotion.matches ? 11 : 0;
            timer = setInterval(() => {
                step++;
                if (step < 12) { page.set(blend(from[0], to[0], step / 12), blend(from[1], to[1], step / 12)); return; }
                clearInterval(timer);
                if (theme) page.set(...to); else page.restore();
            }, 55);
        };
    })();
    /* Keeping a look is the same as picking its two colours in the page's own menu. */
    function keepLook({primary, secondary}) {
        for (const [id, colour] of [['primary-color', primary], ['secondary-color', secondary]]) {
            const input = document.getElementById(id);
            if (input) { input.value = colour; input.dispatchEvent(new Event('input', {bubbles: true})); }
        }
    }

    /* ---------- The playable game ---------- */

    const best = core.createStore(() => window.localStorage, 'mazeHighScore');
    const blocks = pixels.ARROW.flatMap((row, y) => [...row].map((on, x) => on === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('');
    const arrow = turn => `<svg viewBox="0 0 8 8" width="24" height="24" aria-hidden="true" shape-rendering="crispEdges" style="transform:rotate(${turn}deg)"><path d="${blocks}" fill="currentColor"/></svg>`;
    let ui = null, view, game, maze, loop, paused = false, shownBest = 0, hud = '';
    /* The run: one try from level 1 that counts, or practice on a chosen level that does not. */
    let again = null, owed = null, run = null, stage = null, board = null, progress = null, codes = null, screens = null, entry = null, waiting = 0, finale = null;

    function build() {
        const dialog = document.createElement('dialog');
        dialog.className = 'maze-dialog';
        dialog.setAttribute('aria-labelledby', 'maze-title');
        dialog.innerHTML = `
            <div class="maze-panel">
                <h2 id="maze-title" class="visually-hidden">aMAZEment</h2>
                <div class="maze-hud">
                    <dl class="maze-stats">
                        <div><dt>Score</dt><dd data-hud="score">0</dd></div>
                        <div><dt data-hud="best-name">Best</dt><dd data-hud="best">0</dd></div>
                        <div><dt>Level</dt><dd data-hud="level">1</dd></div>
                        <div class="maze-lives"><dt>Lives</dt><dd><span class="visually-hidden" data-hud="lives">3</span><span data-hud="pips" aria-hidden="true"></span></dd></div>
                    </dl>
                    <div class="maze-tools">
                        <button type="button" class="glass-btn" data-act="pause">Pause</button>
                        <button type="button" class="glass-btn" data-act="mute" aria-pressed="false" aria-label="Sound on" title="Sound on (M)"><i class="arcade-sound" aria-hidden="true"></i></button>
                        <button type="button" class="glass-btn" data-act="close">Close</button>
                    </div>
                </div>
                <div class="maze-stage" tabindex="0" role="application" aria-label="aMAZEment. Use the arrow keys or W, A, S and D to move, and P to pause.">
                    <canvas aria-hidden="true"></canvas>
                    <div class="maze-boss" hidden><span data-hud="boss-name"></span><span class="maze-boss-bar" role="img" data-hud="boss"></span></div>
                    <div class="maze-title-card" hidden><p data-hud="card-name"></p><p data-hud="card-hint"></p><p data-hud="card-code" hidden></p></div>
                    <p class="maze-ready" hidden>Ready!</p>
                    <p class="maze-swipe" hidden>Swipe anywhere to turn</p>
                    <div class="maze-overlay maze-scroll" hidden>
                        <p class="maze-overlay-title"></p>
                        <p class="maze-overlay-text"></p>
                        <div class="maze-entry" hidden></div>
                        <div class="maze-overlay-actions">
                            <button type="button" class="glass-btn glass-btn-primary" data-act="resume">Resume</button>
                            <button type="button" class="glass-btn glass-btn-primary" data-act="next">Next level</button>
                            <button type="button" class="glass-btn glass-btn-primary maze-call" data-act="call" hidden>Call someone</button>
                            <button type="button" class="glass-btn" data-act="restart">Restart</button>
                            <button type="button" class="glass-btn" data-act="map">Levels</button>
                            <button type="button" class="glass-btn" data-act="scores">Scores</button>
                            <button type="button" class="glass-btn" data-act="keep">Keep this look</button>
                            <button type="button" class="glass-btn" data-act="pad">Hide pad</button>
                        </div>
                    </div>
                </div>
                <div class="maze-pad" role="group" aria-label="Direction pad">
                    <button type="button" class="glass-btn" data-dir="${UP}" aria-label="Up">${arrow(0)}</button>
                    <button type="button" class="glass-btn" data-dir="${LEFT}" aria-label="Left">${arrow(-90)}</button>
                    <button type="button" class="glass-btn" data-dir="${RIGHT}" aria-label="Right">${arrow(90)}</button>
                    <button type="button" class="glass-btn" data-dir="${DOWN}" aria-label="Down">${arrow(180)}</button>
                </div>
                <div class="maze-screens maze-scroll" hidden></div>
                <p class="visually-hidden" role="status" data-hud="status"></p>
            </div>`;
        document.body.append(dialog);
        dialog.style.setProperty('--life', `url(${art.pac[RIGHT][2].toDataURL()})`);
        window.HomeGlass?.add(dialog.querySelector('.maze-panel'), 'dialog');
        const find = s => dialog.querySelector(s), part = n => find(`[data-hud="${n}"]`), act = n => find(`[data-act="${n}"]`);
        ui = {
            dialog, stage: find('.maze-stage'), pad: find('.maze-pad'), canvas: find('canvas'), ready: find('.maze-ready'), swipe: find('.maze-swipe'), overlay: find('.maze-overlay'), title: find('.maze-overlay-title'), text: find('.maze-overlay-text'),
            entry: find('.maze-entry'), screens: find('.maze-screens'), boss: find('.maze-boss'), card: find('.maze-title-card'),
            pause: act('pause'), mute: act('mute'), resume: act('resume'), next: act('next'), call: act('call'), restart: act('restart'), map: act('map'), scoresButton: act('scores'), keep: act('keep'), padSwitch: act('pad'),
            score: part('score'), best: part('best'), bestName: part('best-name'), level: part('level'), lives: part('lives'), pips: part('pips'), status: part('status'),
            bossName: part('boss-name'), bossBar: part('boss'), cardName: part('card-name'), cardHint: part('card-hint'), cardCode: part('card-code')
        };
        addEventListener('resize', sizeStage);
        view = createView(ui.canvas);
        loop = createLoop(tick);
        new ResizeObserver(() => fitGame()).observe(ui.stage);

        dialog.addEventListener('keydown', onKey);
        dialog.addEventListener('cancel', event => { event.preventDefault(); escape(); });
        dialog.addEventListener('close', onClosed);
        const actions = {
            pause: () => paused ? resume() : pause(),
            mute() { sound.muted = !sound.muted; setting('mazeMuted', String(sound.muted)); showMute(); sound.mood?.(1); if (!paused && game.state !== 'over') ui.stage.focus(); },
            close: () => dialog.close(), resume, next: () => advance(), call: () => callSomeone(),
            restart() { if (saveEntry()) begin(run); },
            map() { if (saveEntry()) openScreen('map'); },
            scores() { if (saveEntry()) openScreen('scores'); },
            pad() { const was = howTo(); padHidden = !padHidden; setting('mazePad', padHidden ? 'hidden' : 'shown'); showPad(); ui.text.textContent = ui.text.textContent.replace(was, howTo()); },
            keep() { keepLook(stage.theme); ui.keep.textContent = 'Look kept'; ui.keep.disabled = true; ui.status.textContent = 'The page keeps these colors.'; (ui.resume.hidden ? ui.restart : ui.resume).focus(); }
        };
        dialog.addEventListener('click', event => { const name = event.target.closest('[data-act]')?.dataset.act; if (actions[name]) { actions[name](); event.stopPropagation(); } });
        dialog.querySelectorAll('[data-dir]').forEach(button => {
            const go = () => steer(Number(button.dataset.dir));
            button.addEventListener('pointerdown', event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); button.classList.add('is-down'); go(); });
            for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => button.classList.remove('is-down'));
            button.addEventListener('click', event => { if (event.detail === 0) go(); }); // keyboard and assistive technology
            button.addEventListener('contextmenu', event => event.preventDefault());
        });
        swipes(dialog); showPad();
        document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
        window.addEventListener('blur', () => { if (gameOpen) pause(); });
        window.addEventListener('pagehide', () => { if (gameOpen) pause(); });
    }

    /* Swipes, anywhere on the screen but on a button. Every REACH px set a turn, so one finger can take corner after corner;
       a quick flick needs only FLICK px. Less than that is a tap and turns nothing. */
    const REACH = 14, FLICK = 9, FLICK_MS = 250;
    let padHidden = setting('mazePad') === 'hidden', swiped = setting('mazeSwiped') === 'true';
    function swipes(dialog) {
        const steering = event => dialog.dataset.state === 'playing' && !event.target.closest('button');
        let from = null;
        const turn = (event, least) => {
            const dx = event.clientX - from.x, dy = event.clientY - from.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < least) return;
            steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP));
            from.x = event.clientX; from.y = event.clientY; from.turned = true;
            if (!swiped) { swiped = true; setting('mazeSwiped', 'true'); showSwipe(); }
        };
        dialog.addEventListener('pointerdown', event => {
            if (dialog.dataset.state === 'scene') { if (event.target.closest('.maze-stage')) screens.skipScene(); return; }
            if (!steering(event)) return;
            from = {x: event.clientX, y: event.clientY, id: event.pointerId, at: event.timeStamp, turned: false};
            try { dialog.setPointerCapture(event.pointerId); } catch (error) { /* the finger is already gone */ }
        });
        dialog.addEventListener('pointermove', event => { if (from?.id === event.pointerId) turn(event, REACH); });
        dialog.addEventListener('pointerup', event => {
            if (from?.id !== event.pointerId) return;
            if (!from.turned && event.timeStamp - from.at < FLICK_MS) turn(event, FLICK);
            from = null;
        });
        for (const type of ['pointercancel', 'lostpointercapture']) dialog.addEventListener(type, event => { if (from?.id === event.pointerId) from = null; });
        dialog.addEventListener('touchmove', event => { if (!event.target.closest('.maze-scroll')) event.preventDefault(); }, {passive: false});
        dialog.addEventListener('touchstart', event => { if (steering(event)) event.preventDefault(); }, {passive: false}); // or Safari takes it for its back gesture or a zoom
    }
    const showSwipe = () => { ui.swipe.hidden = swiped || !matchMedia('(pointer: coarse)').matches; };
    function showPad() {
        ui.pad.classList.toggle('is-away', padHidden); ui.padSwitch.textContent = padHidden ? 'Show pad' : 'Hide pad'; sizeStage();
    }

    const KEYS = {arrowup: UP, w: UP, arrowleft: LEFT, a: LEFT, arrowdown: DOWN, s: DOWN, arrowright: RIGHT, d: RIGHT};
    function onKey(event) {
        const key = event.key.toLowerCase(), state = ui.dialog.dataset.state;
        event.stopPropagation(); // the page has its own key sequences
        if (key === 'tab') {
            const stops = [...ui.dialog.querySelectorAll('button, input, [tabindex="0"]')].filter(el => !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null);
            // Safari skips buttons by default, so every step is made here.
            const at = stops.indexOf(document.activeElement), step = event.shiftKey ? -1 : 1;
            event.preventDefault();
            stops[at < 0 ? 0 : (at + step + stops.length) % stops.length].focus();
            return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (key === 'escape') { event.preventDefault(); if (!event.repeat) escape(); return; }
        if (finale?.naming && !paused && state === 'playing' && finale.key(event)) return;
        if (state === 'screen') { screens.key(event); return; }
        if (state === 'scene') { event.preventDefault(); if (!event.repeat) screens.skipScene(); return; }
        if (entry && key !== 'enter' && key !== ' ' && (key.length === 1 || key.startsWith('arrow'))) { // typing a name works from any button
            event.preventDefault(); entry.focus();
            document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key: event.key, bubbles: true}));
            return;
        }
        if (key in KEYS) {
            event.preventDefault();
            if (ui.overlay.hidden) steer(KEYS[key]);
            else if (key.startsWith('arrow')) { // move between the buttons of a menu
                const list = [...ui.overlay.querySelectorAll('button')].filter(el => !el.disabled && el.offsetParent !== null), at = list.indexOf(document.activeElement);
                list[(at + (KEYS[key] === LEFT || KEYS[key] === UP ? -1 : 1) + list.length) % list.length]?.focus();
            }
            return;
        }
        if (key === 'p' && !event.repeat) { event.preventDefault(); paused ? resume() : pause(); return; }
        if (['pageup', 'pagedown', 'home', 'end'].includes(key) || (key === ' ' && document.activeElement === ui.stage)) event.preventDefault();
    }

    /* A small gamepad reader: the stick or the cross steers, A presses, B goes back, Start pauses. */
    let padTimer = 0, padWas = '';
    function readPad() {
        const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
        if (!pad) return;
        const on = i => pad.buttons[i]?.pressed, [x = 0, y = 0] = pad.axes;
        const now = on(12) || y < -0.55 ? 'ArrowUp' : on(13) || y > 0.55 ? 'ArrowDown' : on(14) || x < -0.55 ? 'ArrowLeft' : on(15) || x > 0.55 ? 'ArrowRight' : on(0) ? 'a' : on(1) ? 'b' : on(9) ? 'start' : '';
        if (now === padWas) return;
        padWas = now;
        const active = ui.dialog.contains(document.activeElement) ? document.activeElement : ui.stage;
        if (now.startsWith('Arrow')) active.dispatchEvent(new KeyboardEvent('keydown', {key: now, bubbles: true}));
        if (now === 'a') { if (active.matches('button')) active.click(); else active.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})); }
        if (now === 'b') escape();
        if (now === 'start') active.dispatchEvent(new KeyboardEvent('keydown', {key: 'p', bubbles: true}));
    }

    /* Escape first pauses, so a slip never loses a game; from the pause or end screen it closes. */
    function escape() {
        const state = ui.dialog.dataset.state;
        if (state === 'screen') { if (!screens.back()) ui.dialog.close(); }
        else if (state === 'scene') screens.skipScene();
        else if (paused || !game || state === 'over' || state === 'loading' || state === 'cleared') { saveEntry(true); ui.dialog.close(); }
        else pause();
    }
    const steer = dir => { if (game && !paused && game.state !== 'over') game.turn(dir); };
    const showMute = () => { const label = sound.muted ? 'Sound off' : 'Sound on'; ui.mute.setAttribute('aria-label', label); ui.mute.title = `${label} (M)`; ui.mute.setAttribute('aria-pressed', String(sound.muted)); };
    const say = text => { ui.status.textContent = text; };

    /* On large screens the panel hugs the maze at the largest whole-number size that fits, so no part of it stays empty. */
    function sizeStage() {
        if (!gameOpen) return;
        const large = matchMedia('(min-width: 769px) and (min-height: 561px)').matches, {W, H} = core.mazes.wide, panel = ui.stage.parentElement;
        if (!large) { panel.style.width = ui.stage.style.height = ''; return; }
        const ratio = window.devicePixelRatio || 1, style = getComputedStyle(panel), pads = parseFloat(style.paddingLeft) * 2, chrome = parseFloat(style.paddingTop) * 2 + parseFloat(style.rowGap) + panel.firstElementChild.nextElementSibling.offsetHeight + (ui.pad.offsetHeight ? ui.pad.offsetHeight + parseFloat(style.rowGap) : 0);
        const room = Math.min((innerWidth - 24 - pads) / (W * TILE), (innerHeight - 20 - chrome) / (H * TILE)) * ratio, scale = Math.max(1, Math.floor(room)) / ratio;
        panel.style.width = `${W * TILE * scale + pads}px`; ui.stage.style.height = `${H * TILE * scale}px`;
    }

    function fitGame() {
        // clientWidth ignores the opening animation's scale.
        const {clientWidth: width, clientHeight: height} = ui.stage;
        if (!width || !maze || ui.dialog.dataset.state === 'scene') return;
        view.fit(width, height, maze, stage);
        view.draw(game, performance.now() / 1000);
    }

    /* Starts a new try: from level 1, or on one level for practice. */
    function begin({practice = false, index = 0, difficulty} = {}) {
        const levels = skin && window.MazeLevels;
        settle(); again = null; run = {practice, index, start: index, difficulty: difficulty || progress?.difficulty || 'normal', fruit: 0, deaths: 0};
        startStage(levels ? {} : null);
        sound.play('start');
    }

    /* carry holds what goes on from the level before: score, lives and the next extra life. */
    function startStage(carry) {
        const shape = ui.stage.clientHeight > ui.stage.clientWidth * 0.85 ? 'tall' : 'wide', seed = Date.now() & 0xffffff, levels = window.MazeLevels;
        hideScreens();
        if (carry) {
            const mode = levels.DIFFICULTIES.find(d => d.key === run.difficulty);
            stage = levels.ALL[run.index];
            const setup = levels.setup(stage, mode, shape);
            maze = setup.maze; game = core.createGame({...setup, seed, ...carry});
            game.timer = carry.score ? 2.6 : 1.7;
            wear(stage.theme); sound.art = stage.art; sound.voice = sound.voices[stage.art] || null;
            ui.cardName.textContent = `${stage.id} ${stage.name}`; ui.cardHint.textContent = stage.hint;
            if (!run.practice) progress.reach(run.index);
            ui.cardCode.textContent = codeLine(); ui.cardCode.hidden = !codeLine();
            say(`Level ${stage.id}, ${stage.name}. ${stage.hint} ${codeLine()}${run.practice ? ' Practice: this does not count for the high scores.' : ''}`);
        } else { stage = null; maze = core.mazes[shape]; game = core.createGame({maze, seed}); sound.art = ''; sound.voice = null; }
        paused = false; waiting = 0; hud = ''; shownBest = run.practice ? progress.best(run.index) : Math.max(best.get(), board?.best() || 0);
        ui.bestName.textContent = run.practice ? 'Practice best' : 'Best';
        ui.dialog.dataset.state = 'playing'; ui.dialog.dataset.level = stage ? stage.id : '';
        ui.overlay.hidden = true; ui.pause.disabled = false; ui.pause.textContent = 'Pause'; ui.keep.disabled = false; ui.keep.textContent = 'Keep this look';
        ui.boss.hidden = !game.boss; if (game.boss) ui.bossName.textContent = game.boss.name;
        ui.ready.textContent = 'Ready!';
        if (game.finale) (finale = finale || skin.finale.controls({ui, say, note: text => screens.note(text), sound})).start(game); else finale?.stop();
        sound.ambient?.(stage && !stage.boss?.partner ? stage.art : stage ? 'hollow' : null, {boss: !!stage?.boss && !game.finale, last: !!game.finale});
        ui.stage.style.setProperty('--ready-row', ((maze.door / maze.W | 0) + 4 - maze.H / 2 - 0.5) * TILE);
        view.clear(); fitGame(); view.remember(game); showHud(); showMute(); showSwipe();
        ui.stage.focus({preventScroll: true});
        loop.start();
    }

    /* A counted run earns the code of every later level it reaches. */
    const codeLine = () => { const code = stage && !run.practice && codes.code(stage.id); return code ? `Code for ${stage.id}: ${code}` : ''; };

    const lunaPlace = title => { const state = ui.dialog.dataset.state; return state === 'over' ? {'Game over': 'lost', 'The end': 'ending'}[title] || 'boss' : state === 'cleared' && game.boss ? 'boss' : ''; };
    function showOverlay(title, text, buttons, first) {
        ui.title.textContent = title; ui.text.textContent = text;
        for (const name of ['resume', 'next', 'call', 'restart', 'map', 'scoresButton', 'keep', 'padSwitch']) ui[name].hidden = !buttons.includes(name) || (!skin && ['map', 'scoresButton', 'keep'].includes(name)) || (name === 'keep' && !window.Arcade);
        ui.restart.classList.toggle('glass-btn-primary', first === 'restart');
        ui.entry.hidden = !entry;
        ui.overlay.hidden = false; ui.overlay.scrollTop = 0;
        ui[first].focus({preventScroll: true});
        window.ArcadeLuna?.visit(ui.overlay, 'amazement', lunaPlace(title));
    }

    const howTo = () => matchMedia('(pointer: coarse)').matches ? padHidden ? 'Swipe anywhere to turn.' : 'Swipe anywhere or use the pad.' : 'Move with the arrow keys or W\u00a0A\u00a0S\u00a0D. Press P to carry on, Esc to close.';
    function pause() {
        const state = ui.dialog.dataset.state;
        if (state === 'scene') { screens.skipScene(); }
        if (!gameOpen || paused || ui.dialog.dataset.state !== 'playing') return;
        paused = true; loop.stop(); sound.rest();
        ui.dialog.dataset.state = 'paused'; ui.pause.textContent = 'Resume'; ui.restart.textContent = 'Restart';
        const how = howTo();
        ui.resume.textContent = 'Resume';
        const someone = finale?.caller();
        if (someone) ui.call.textContent = game.finale.calls ? game.finale.calls === 5 ? 'Call everybody' : 'Call someone else' : 'Call someone';
        const text = someone ? game.finale.calls ? 'The line is still open.' : 'There is a phone here. There was never a phone here.' : finale?.waiting() ? 'They are on their way.' : run.practice ? `Practice: this does not count for the high scores. ${how}` : how;
        showOverlay('Paused', codeLine() ? `${codeLine()}. ${text}` : text, ['resume', ...(someone ? ['call'] : []), 'restart', 'map', 'scoresButton', ...(someone ? [] : ['keep']), ...(matchMedia('(pointer: coarse)').matches ? ['padSwitch'] : [])], 'resume');
        if (someone) ui.call.focus({preventScroll: true});
    }
    /* Only against the last boss, and only when it cannot be done alone. */
    function callSomeone() {
        const answer = finale?.call();
        if (!answer) return;
        sound.wake(); sound.play('ring');
        ui.resume.textContent = 'Hang up';
        say(`You call ${answer.name}. ${answer.line}`);
        showOverlay(answer.name, answer.line, ['resume'], 'resume');
    }

    function resume() {
        if (!paused) return;
        paused = false; ui.overlay.hidden = true; ui.pause.textContent = 'Pause'; ui.dialog.dataset.state = 'playing';
        sound.wake(); (finale?.naming ? ui.stage.querySelector('[data-erase]') : ui.stage).focus({preventScroll: true}); loop.start();
    }

    /* The initials go on the board however the player leaves the end screen. False: these letters are refused. */
    function saveEntry(anyway = false) {
        if (!entry) return true;
        if (entry.save()) return true;
        if (anyway) entry = null;
        else entry.focus();
        return anyway;
    }

    /* Someone who leaves level 256 halfway keeps the score they had when they beat the game. */
    function settle() { const waiting = owed; owed = null; waiting?.save(); }

    function finish(title = 'Game over') {
        owed = null;
        loop.stop(); finale?.stop(); sound.ambient?.(title === 'The end' ? 'theme' : null);
        const {score} = game, where = stage ? stage.id : String(game.level);
        let text, record = false;
        if (run.practice) {
            record = progress.practise(run.index, score);
            text = `${record ? 'New practice best' : 'Score'}: ${score.toLocaleString('en-US')}. This was practice, so it does not count for the high scores.`;
        } else {
            record = score > 0 && score >= shownBest; best.set(score);
            text = `${record ? 'New best score' : 'Score'}: ${score.toLocaleString('en-US')}. You reached level ${where}.${codeLine() ? ` ${codeLine()}.` : ''}`;
            if (board?.qualifies(score)) {
                const details = {score, level: where, difficulty: window.MazeLevels.DIFFICULTIES.find(d => d.key === run.difficulty).name};
                text += ' You made the top ten.';
                entry = window.ArcadeScores.entry({value: board.initials(), onSave(initials) {
                    const place = board.add({initials, ...details}), asked = ui.entry.contains(document.activeElement);
                    entry = null; ui.entry.hidden = true; ui.entry.replaceChildren();
                    if (asked) openScreen('scores', {place});
                }});
                ui.entry.replaceChildren(entry.element);
            }
        }
        showHud();
        ui.dialog.dataset.state = 'over'; ui.pause.disabled = true; ui.restart.textContent = 'Play again';
        say(`${title}. ${text}`);
        ui.next.textContent = again ? 'One more?' : 'Next level';
        showOverlay(title, text, [...(again ? ['next'] : []), 'restart', 'map', 'scoresButton', 'keep'], 'restart');
    }

    /* A level is done: on to the next one, with a short scene when a new world begins. */
    function cleared() {
        loop.stop();
        const levels = window.MazeLevels, following = levels.after(stage), last = stage.id === '6-3', kill = stage === levels.KILL, home = stage.id === '9-3';
        award(game.boss ? 'boss' : 'first'); if (!run.practice) { progress.clear(run.index, !!game.boss, game.time); if (progress.bosses() === 6) award('bosses'); }
        if (!game.caught && !game.boss && !kill) award('calm');
        if (run.difficulty === 'eater') award('eater');
        if (kill) { award('byte'); finish('Level 256 cleared'); return; }
        if (run.practice) {
            const more = following && following !== levels.KILL && codes.isOpen(following.id), locked = following && following !== levels.KILL && !more;
            const record = progress.practise(run.index, game.score);
            ui.dialog.dataset.state = 'cleared'; ui.pause.disabled = true; ui.restart.textContent = 'Again';
            const text = `${record ? 'New practice best' : 'Score'}: ${game.score.toLocaleString('en-US')}. Practice does not count for the high scores.${locked ? ` Level ${following.id} needs a code.` : ''}`;
            say(`Level cleared. ${text}`);
            ui.next.textContent = 'Next level';
            showOverlay('Level clear', text, [...(more ? ['next'] : []), 'restart', 'map', 'keep'], more ? 'next' : 'restart');
            return;
        }
        if (last) award('end');
        if (home) award('home');
        const world = stage.world, carry = {score: game.score, lives: game.lives, nextLife: game.nextLife};
        run.index = following.index;
        if (following.world === world) { startStage(carry); return; }
        ui.dialog.dataset.state = 'scene'; ui.pause.disabled = true; ui.boss.hidden = true; ui.card.hidden = ui.cardCode.hidden = true;
        ui.stage.focus({preventScroll: true});
        finale?.stop(); sound.ambient?.('theme');
        // After the real end the score counts; level 256 is there for whoever wants one more.
        screens.scene(world, home ? () => { again = carry; finish('The end'); } : () => startStage(carry));
    }
    function advance() {
        if (again) { const carry = again; owed = entry; entry = null; again = null; startStage(carry); return; } // the initials wait for the last score
        begin({practice: true, index: window.MazeLevels.after(stage).index, difficulty: run.difficulty});
    }

    function award(key) {
        const prize = progress?.earn(key);
        if (!prize) return;
        sound.play('award'); screens.toast(prize);
    }

    function showHud() {
        const now = `${game.score}|${game.lives}|${game.finale?.lives}|${game.finale?.phase}|${game.level}|${game.state === 'ready'}|${game.boss?.hp}`;
        if (now === hud) return; // touch the page only when something changed
        hud = now;
        ui.score.textContent = game.score.toLocaleString('en-US');
        ui.best.textContent = Math.max(shownBest, game.score).toLocaleString('en-US');
        // The last level's number does not fit in one byte.
        ui.level.textContent = !stage ? game.level : stage.level === 256 ? game.state === 'ready' ? '255' : '00' : stage.id;
        const odd = finale?.lives() ?? null, lives = odd ?? game.lives; // the last boss does not respect the counter
        ui.lives.textContent = lives; ui.pips.dataset.count = odd !== null && odd < 1 ? String(odd).replace('-', '\u2212') : '';
        while (ui.pips.children.length > Math.max(0, Math.min(5, lives))) ui.pips.lastChild.remove();
        while (ui.pips.children.length < Math.min(5, lives)) ui.pips.append(document.createElement('i'));
        ui.ready.hidden = game.state !== 'ready';
        ui.card.hidden = !stage || game.state !== 'ready' || game.deaths > 0;
        if (game.boss) {
            ui.bossBar.setAttribute('aria-label', `Health: ${game.boss.hp} of ${game.boss.max}`);
            ui.bossBar.replaceChildren(...Array.from({length: game.boss.max}, (_, i) => { const part = document.createElement('i'); part.className = i < game.boss.hp ? 'is-full' : ''; return part; }));
        }
        ui.dialog.dataset.score = game.score;
    }

    const NEWS = {
        belts: 'The belts change direction.', shield: 'The shield is gone.', dazzle: 'It cannot see. Bite it now.', dazed: 'It is dazed. Eat a bright pellet and bite it now.',
        bowled: 'Like a cork.', knock: 'Somebody knocks.', 'forgot-self': 'Let it go.', swallowed: 'It swallowed you. You are still here.', doubt: 'It doubts that you are there. Part of it goes out.', blocked: 'They stand in the way.',
        short: 'No dots left, and still not enough. The counter wants its number.', refill: 'More dots.'
    };
    const ITEMS = {shield: 'Shield: one free mistake.', magnet: 'Magnet: dots come to you.', freeze: 'Freeze: nobody moves but you.', double: 'Double points.'};
    function hear(event) {
        if (event.type === 'death') { if (!run.practice) best.set(game.score); say(`Caught. ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`); }
        if (event.type === 'level') say(`Level ${game.level}.`);
        if (event.type === 'boss-hit') say(`Hit. ${game.boss.name} has ${game.boss.hp} of ${game.boss.max} left.`);
        if (event.type === 'item') { say(ITEMS[event.name]); screens?.note(ITEMS[event.name]); }
        if (event.type === 'nudge') { const tip = 'Eat a bright pellet. While the boss is blue, bite it.'; say(tip); screens?.note(tip); }
        if (event.type === 'short') screens?.note('Not enough dots. Try the number.');
        if (NEWS[event.type]) say(NEWS[event.type]);
        if (event.type === 'fruit' && ++run.fruit === 5) award('fruit');
        if (event.type === 'ghost' && game.combo === 4) award('four');
        if (event.type === 'chain' && event.n >= 60) award('chain');
        if (event.type === 'bowled') award('cork');
        if (event.type === 'forgot-self' && event.points) award('past');
        if (event.type === 'helped' && event.n === 5) award('help');
        if (event.type === 'death' && game.met) { game.met = false; screens?.note('That was you, a moment ago.'); }
        if (game.finale) finale.hear(event);
    }

    function tick(steps, blend, time) {
        for (let i = 0; i < steps; i++) { view.remember(game); game.step(); }
        const events = game.events.splice(0);
        for (const event of events) { sound.play(event.type, event.points, event.kind || event.name); view.show(event, game, time); hear(event); }
        if (game.finale) finale.frame(steps);
        showHud();
        view.draw(game, time, blend);
        if (game.state === 'over') finish();
        else if (game.state === 'won') cleared();
    }

    /* The level map, the high scores and the awards fill the whole panel. */
    function openScreen(name, details) {
        settle(); loop.stop(); paused = false; entry = null; again = null; finale?.stop(); sound.ambient?.('theme');
        ui.overlay.hidden = true; ui.dialog.dataset.state = 'screen';
        ui.screens.hidden = false;
        screens.open(name, details);
    }
    function hideScreens() { ui.screens.hidden = true; ui.screens.replaceChildren(); entry = null; ui.entry.replaceChildren(); }

    async function openGame(first = 'play', options) {
        if (gameOpen) return;
        if (!ui) build();
        gameOpen = true; updateDemo(); sound.wake();
        // Keep the page still behind the game, without a jump where the scrollbar was.
        const bar = innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-gap', `${bar}px`);
        document.documentElement.classList.add('maze-open');
        clearInterval(padTimer); padTimer = setInterval(readPad, 50);
        ui.dialog.showModal(); sizeStage();
        if (!skin) {
            ui.dialog.dataset.state = 'loading'; ui.overlay.hidden = true; ui.ready.hidden = false; ui.ready.textContent = 'Loading'; ui.pause.disabled = true;
            ui.stage.focus({preventScroll: true});
            await loadExtras();
            if (!gameOpen) return;
        }
        if (skin && !screens) {
            board = window.ArcadeScores.create({game: 'maze', legacyKey: 'mazeHighScore'});
            progress = window.MazeProgress.create();
            codes = window.ArcadeCodes.create({game: 'maze', levels: window.MazeLevels.STAGES.map(s => s.id)});
            screens = window.createMazeScreens({kit, skin, ui, board, progress, codes, sound, still: stillMotion, say, wear, fitGame, close: () => ui.dialog.close(), play: begin, setState: state => { ui.dialog.dataset.state = state; }});
        }
        if (first === 'levels' && screens) openScreen('map', options); else begin();
    }

    function onClosed() {
        loop.stop(); finale?.stop(); sound.ambient?.(null); sound.leave?.(); sound.rest(); clearInterval(padTimer); screens?.stop();
        if (game && run && !run.practice) best.set(game.score);
        settle(); gameOpen = false; paused = false; game = null; maze = null; entry = null; again = null;
        document.documentElement.classList.remove('maze-open');
        wear(null);
        updateDemo();
        opener.focus({preventScroll: true});
    }

    let opener = playButton;
    const levelsButton = document.getElementById('maze-levels');
    playButton.addEventListener('click', () => { opener = playButton; openGame(); });
    levelsButton?.addEventListener('click', () => { opener = levelsButton; openGame('levels'); });
    window.MazeGame = {
        start() { opener = playButton; openGame(); }, levels(options) { opener = options ? playButton : levelsButton || playButton; openGame('levels', options); },
        stop() { if (gameOpen) ui.dialog.close(); }, close() { this.stop(); },
        attract(on = true) { demoWanted = !!on; updateDemo(); },
        get open() { return gameOpen; }
    };
})();
