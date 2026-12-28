/*
 * The homepage maze: a self-playing demo in #pacman-maze and a playable game in a dialog.
 * Rules and AI live in pacman-core.js, the sprites in pacman-art.js. Sounds are synthesised here;
 * js/maze-recordings.js plays recorded ones over them.
 * The nine worlds, their art and the level map (maze-*.js) are loaded when the card comes near the screen.
 *
 * window.MazeGame: start() opens a new game from level 1, levels() opens the level map, stop() and close() close the game,
 * attract(false) rests the self-playing demo and attract(true) lets it run again while it is on screen.
 */
(function () {
    'use strict';
    const core = window.PacmanCore, pixels = window.PacmanArt, warning = window.ArcadeWarning;
    const demoCanvas = document.getElementById('pacman-maze');
    if (!core || !pixels || !demoCanvas || !window.createMazeFigures || !warning) return;

    const {UP, LEFT, DOWN, RIGHT, STEP} = core;
    const base = location.pathname.includes('/legacy/') ? '../' : '';
    const here = document.currentScript ? new URL('.', document.currentScript.src).href : `${base}js/`;
    const stillMotion = warning.motion('maze'); // the device asks for it, or the calmer picture is on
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
    const figures = window.createMazeFigures({sprite}), street = window.MazeStreet;
    const art = {pac: figures.clasp.walk, award: sprite(pixels.FRUIT.star, pixels.PALETTE), fruit: {...figures.treats, berry: figures.treats.button, orange: figures.treats.ticket, pear: figures.treats.stamp, melon: figures.treats.marble, star: figures.treats.spoon, gem: figures.treats.key}}; // the rules' own names for what turns up
    const picture = board => { const canvas = document.createElement('canvas'); canvas.width = board.w; canvas.height = board.h; canvas.getContext('2d').putImageData(new ImageData(board.data, board.w, board.h), 0, 0); return canvas; };

    /* Little shapes and letters for the other worlds, made once. */
    const shapes = {}, veils = {};
    const shape = (key, w, h, paint) => shapes[key] || (shapes[key] = (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')); return c; })());
    const glow = window.ArcadeGlow.create((w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, 4); // the green light round power-ups
    const kit = {
        pixels, core, sprite, turned, art, figures, street, shape, still: stillMotion,
        dot: (colour, size) => shape(`dot${colour}${size}`, size, size, c => { c.fillStyle = colour; c.fillRect(0, 0, size, size); }),
        bar: (colour, w, h = 1) => shape(`bar${colour}${w}x${h}`, w, h, c => { c.fillStyle = colour; c.fillRect(0, 0, w, h); }),
        picture,
        /* A fade without half colours: amount (0 to 1) of the pixels, spread evenly. A fill style for any context. */
        veil(colour, amount) {
            const n = Math.max(0, Math.min(16, Math.round(amount * 16))), key = `veil${colour}${n}`;
            return veils[key] || (veils[key] = document.createElement('canvas').getContext('2d').createPattern(shape(key, 4, 4, c => { c.fillStyle = colour; [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].forEach((v, i) => { if (v < n) c.fillRect(i % 4, i >> 2, 1, 1); }); }), 'repeat'));
        },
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
            colours = {wall: '#' + wall.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), light: shade(wall, 1), body: shade(fill, 0.82), speck: shade(fill, 1.1), dark: shade(fill, 0.4), dot: shade(dot, 1), dotDark: shade(dot, 0.6)};
        }

        const drawWalls = lit => picture(street.paint(maze, street.MATERIALS[stage?.art] ? stage.art : 'street', {tint: stage ? stage.theme.primary : colours.wall, lit, near: travels, doors: !stage || !['portals', 'selves', 'hum'].includes(stage.rule)}));
        function paint() {
            readColours();
            deep = stage ? skin.dream.look(stage, maze, colours) : null; // worlds 7 to 9 paint themselves
            walls = deep?.ownWalls ? null : drawWalls(false);
            wallsLit = deep?.ownWalls ? null : drawWalls(true);
            ground = null;
            if (!deep) { // the floor, and what lies on it for good
                const board = street.createBoard(maze.W * TILE, maze.H * TILE);
                street.floor(board.put, board.w, board.h, street.FLOORS[stage?.art] ? stage.art : 'street'); ground = picture(board);
                if (stage) ground.getContext('2d').drawImage(skin.floor(maze, stage, colours), 0, 0);
            }
            noise = null; noiseAt = -1;
        }

        function fit(width, height, nextMaze, nextStage = null) {
            const same = maze === nextMaze && stage === nextStage && (walls || deep);
            maze = nextMaze || maze; stage = nextStage;
            const ratio = window.devicePixelRatio || 1, W = maze.W * TILE, H = (maze.deck || maze.H) * TILE;
            const room = Math.min(width / W, height / H) * ratio, scale = (room < 1 ? room : Math.floor(room + 0.001)) / ratio, box = canvas.parentElement;
            if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
            canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
            canvas.style.imageRendering = 'pixelated';
            box.style.setProperty('--pixel', scale + 'px'); window.Arcade?.tube.lay(box, scale);
            settle();
            if (!same) paint();
        }

        /* On a phone the town goes on to the edges of the screen, in the dark: the same streets again, past one more lane.
           A still picture, painted once for each level and size. */
        let townKey = '', travels = false, guard = null, watched = '', seen = NaN;
        function surround(town, width, height, left, top) {
            const pixel = parseFloat(canvas.style.width) / canvas.width, across = Math.ceil(left / pixel / TILE), down = Math.ceil(top / pixel / TILE), x = across * TILE, y = down * TILE;
            const tw = across + Math.ceil((width - left) / pixel / TILE), th = down + Math.ceil((height - top) / pixel / TILE), name = street.MATERIALS[stage?.art] ? stage.art : 'street', key = `${stage?.id}|${tw}|${th}|${x}|${y}|${maze.H}|${colours.wall}`;
            Object.assign(town.style, {left: `${left - x * pixel}px`, top: `${top - y * pixel}px`, width: `${tw * TILE * pixel}px`, height: `${th * TILE * pixel}px`});
            if (key === townKey) return;
            townKey = key;
            const board = street.createBoard(tw * TILE, th * TILE), again = (v, n) => ((v < 0 ? v + 1 : v - 1) % n + n) % n, off = (v, n) => v < 0 || v >= n;
            const solid = (tx, ty) => {
                const mx = tx - across, my = ty - down, outX = off(mx, maze.W), outY = off(my, maze.H);
                if (mx < -1 || my < -1 || mx > maze.W || my > maze.H) return maze.rows[outY ? again(my, maze.H) : my][outX ? again(mx, maze.W) : mx] === '#';
                return false;
            };
            street.floor(board.put, board.w, board.h, street.FLOORS[name] ? name : 'street');
            if (!deep?.ownWalls || deep.town) street.walls(board.put, solid, tw, th, name, {tint: stage ? stage.theme.primary : colours.wall, clear: down}); // the score and the lives stand up there
            town.width = board.w; town.height = board.h;
            const c = town.getContext('2d'); c.drawImage(picture(board), 0, 0);
            if (deep?.ownWalls && !deep.town) { c.globalAlpha = .16; c.fillStyle = stage.theme.primary; c.fillRect(0, 0, board.w, board.h); c.globalAlpha = 1; } // those worlds have no town: only their color
            c.fillStyle = `rgba(7, 4, 15, ${stage?.rule === 'dark' ? .88 : .64})`; c.fillRect(0, 0, board.w, board.h);
        }

        /* The maze's corner sits on a whole device pixel, and the lines of the screen on its rows. */
        function settle() {
            const box = canvas.parentElement;
            window.Arcade?.pixels?.snap(canvas);
            const at = canvas.getBoundingClientRect(), from = box.getBoundingClientRect(), ratio = window.devicePixelRatio || 1, pixel = parseFloat(box.style.getPropertyValue('--pixel')) || 1;
            for (const [name, far] of [['--line-top', at.top - from.top], ['--line-left', at.left - from.left]]) box.style.setProperty(name, Math.round(far * ratio) / ratio % pixel + 'px');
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

        let rested = 0;
        function drawPac(game, at, time) {
            const {clasp} = figures;
            if (game.state === 'over' || deep?.runner?.(ctx, place, game, at, time)) return;
            if (game.state === 'dying') {
                const gone = 1.3 - game.timer;
                if (gone < 0.9) place(gone < 0.25 ? clasp.scared[0] : clasp.lose[Math.min(2, Math.floor((gone - 0.25) / 0.2))], at);
                if (gone > 0.55) spill(at, gone - 0.55);
                return;
            }
            if (game.state === 'clear') { place(clasp.win[0], at, 0, stillMotion.matches ? 0 : -Math.round(Math.abs(Math.sin(time * 9)) * 3)); return; }
            if (game.pac.moving && game.state === 'play') { rested = time; place(clasp.walk[game.pac.d][stillMotion.matches ? 0 : Math.floor(time * 16) % 4], at); return; }
            if (time < rested || time - rested > 60) rested = time;
            place(time - rested > 0.6 ? clasp.idle[!stillMotion.matches && time % 2.6 < 0.14 ? 1 : 0] : clasp.walk[game.pac.d][0], at);
        }
        /* What it had on it rolls away. */
        function spill(at, age) {
            if (age > 0.75 || stillMotion.matches) return;
            for (let k = 0; k < 7; k++) place(figures.coins[k % 2], at, Math.round((k - 3) * age * 26), Math.round(-Math.abs(Math.sin(age * 9 + k)) * 9 * (1 - age) + 4));
        }

        function drawGhost(g, game, at, time) {
            if (g.state === 'gone' || g.away || g.inside > 0) return;
            if (g.state === 'eyes') { // only the foil is left, and the wind takes it home
                const k = stillMotion.matches ? 0 : time * 7 + g.i;
                place(figures.leaf[Math.floor(k) % 3], at, 0, Math.round(Math.sin(k) * 2) - 1);
                return;
            }
            if (!(deep && stage.art === 'hollow') && atHome(g, game, at, time)) return;
            const large = stage && g.boss && skin.large.has(g, game, time); // js/maze-boss-view.js has drawn it already
            if (!large && deep?.ghost?.(ctx, place, g, game, at, time) || stage && skin.ghost(place, g, game, at, time)) return;
            drawFigure(figures.of(g.kind.look), g, game, at, time);
        }
        /* Whoever is at home looks out of a window or stands in the doorway; nobody floats over the roof. */
        function atHome(g, game, at, time) {
            const x = Math.round(at.x), y = Math.round(at.y);
            if (g.state === 'gone' || !maze.house[maze.id(x, y)] || g.boss) return false;
            const middle = maze.home % maze.W, row = (maze.home / maze.W) | 0, side = g.state === 'house' ? x - middle : 0, px = middle * TILE + 5, py = row * TILE + 5;
            const who = !g.kind.mini && figures.of(g.kind.look), bob = g.state === 'house' && !stillMotion.matches ? Math.round(Math.sin(time * 3 + g.i * 2) * 0.7) : 0;
            const [left, top, w, h] = side ? [px + side * 15 - 5 - (side < 0 ? 1 : 0), py - 5, 11, 10] : [px - 7, py - 5, 15, 20];
            ctx.save(); ctx.beginPath(); ctx.rect(left, top, w, h); ctx.clip();
            if (!who) { if (!side) skin.minis.ghost(place, g, game, {x: middle, y: Math.max(row, at.y)}, time); ctx.restore(); return true; } // a mini boss fits the door, no window
            const picture = who.walk[DOWN][side || stillMotion.matches ? 0 : Math.floor(time * 5) % 2];
            if (side) ctx.drawImage(picture, left + ((w - picture.width) >> 1), top + 2 + bob);
            else place(picture, {x: middle, y: Math.max(row, at.y)}, 0, Math.max(0, Math.round(8 - (at.y - row) * 4)));
            ctx.restore();
            return true;
        }
        function drawFigure(who, g, game, at, time, dy = 0) {
            const step = stillMotion.matches ? 0 : Math.floor(time * (g.scared ? 11 : 7) + g.i * 0.5) % 2;
            place((g.scared ? who.foil(figures.torn(game.fright)) : who.walk)[g.d][step], at, 0, dy);
        }

        function drawPoints(points, x, y) {
            const digits = [...String(points)], left = Math.max(1, Math.min(maze.W * TILE - digits.length * 4, x - digits.length * 2));
            for (const [colour, ox, oy] of [['#07040f', 1, 1], ['#07040f', -1, 0], ['#07040f', 0, -1], ['#fff', 0, 0]]) {
                ctx.fillStyle = colour;
                digits.forEach((digit, i) => pixels.DIGITS[digit].forEach((row, j) => [...row].forEach((on, k) => { if (on === '#') ctx.fillRect(left + i * 4 + k + ox, y + j + oy, 1, 1); })));
            }
        }

        /* What helps lies in the green light (arcade-glow.js): the power-up of the moment, Luna's helmet, and the tokens. Coins and treats only pay. */
        function drawHelp(game, time) {
            const at = (picture, t, dy) => glow.around(ctx, picture, (t % maze.W + 0.5) * TILE, ((t / maze.W | 0) + 0.5) * TILE + dy, time, stillMotion.matches);
            for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) at(figures.token[0], t, 0);
            if (game.item && !game.fruit) at(skin.fruit[game.item.name], game.item.t, 0);
        }

        /* Hard edges in motion flicker (tests/maze-flash.browser.cjs, NEAR=1). So in the near view the ground and the walls of these worlds are
           drawn towards the colors around them. Belts, gates and warnings come after that, at full strength, and still lie under the walls. */
        const SOFT = {factory: .35, house: .35, '8-2': .5, '9-2': .5, '2-2': .35, 'm1b-1': .8, 'm1b-2': .8, 'm1b-3': .8, 'm2b-1': .35, 'm2b-2': .5, 'm3c-1': .35, 'm3c-3': .4, 'm5c-1': .45, 'm6a-3': .4}, haze = figures.canvasOf(1, 1), across = figures.canvasOf(1, 1), signals = figures.canvasOf(1, 1);
        function soften(game, time, strength) {
            const W = canvas.width, H = canvas.height, over = signals.getContext('2d');
            if (signals.width !== W || signals.height !== H) for (const c of [signals, across, haze]) { c.width = W; c.height = H; }
            // The mean of nine by nine pixels, on the maze's own grid: the picture is laid over itself, moved by whole pixels, first sideways, then down.
            for (const [from, to, dx, dy] of [[canvas, across, 1, 0], [across, haze, 0, 1]]) {
                const c = to.getContext('2d'); c.globalAlpha = 1; c.drawImage(from, 0, 0);
                for (let n = 1; n < 9; n++) { const by = n & 1 ? n + 1 >> 1 : -(n >> 1); c.globalAlpha = 1 / (n + 1); c.drawImage(from, dx * by, dy * by); }
            }
            ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = strength; ctx.drawImage(haze, 0, 0); ctx.restore();
            over.clearRect(0, 0, W, H); skin.under(over, game, time, colours);
            if (walls) { over.globalCompositeOperation = 'destination-out'; over.drawImage(walls, 0, 0); over.globalCompositeOperation = 'source-over'; }
            ctx.drawImage(signals, 0, 0);
        }

        function draw(game, time, blend = 1) {
            if (!maze) return; // Hidden behind the other game, it has no size yet.
            const W = maze.W * TILE, H = maze.H * TILE;
            ctx.setTransform(1, 0, 0, 1, 0, deep?.slide?.(game, time) || 0); // a look may show one part of a taller maze
            ctx.fillStyle = '#07040f'; ctx.fillRect(0, 0, W, H);
            if (deep) deep.back(ctx, game, time); else if (ground) ctx.drawImage(ground, 0, 0);
            const soft = travels && stage && (SOFT[stage.id] || SOFT[stage.art]) || 0; // always the same in one street: a picture that grows soft and sharp again would be a flicker of its own
            if (stage && !soft) skin.under(ctx, game, time, colours);
            if (walls) ctx.drawImage(game.state === 'clear' && Math.floor(game.timer * 4) % 2 && !stillMotion.matches ? wallsLit : walls, 0, 0);
            if (soft) soften(game, time, soft);
            if (stage) skin.rings(ctx, game, time);
            if (stage && stage.rule === 'glitch') {
                const now = stillMotion.matches ? 0 : Math.floor(time / 1.6); // the mess shifts slowly: no flashing
                if (now !== noiseAt) { noise = skin.noise(maze, now % 5); noiseAt = now; }
                ctx.drawImage(noise, 0, 0);
            }
            if (stage) skin.slam(ctx, maze, time);
            if (game.mini) skin.hush(ctx, game, time);
            if (stage && game.boss) skin.giant.back(ctx, game, time);
            if (stage && (game.boss || stage.host)) skin.large.back(ctx, game, i => between(game, game.ghosts[i], i + 1, blend), time);
            deep?.over?.(ctx, game, time);
            drawHelp(game, time);
            if (deep?.dots) deep.dots(ctx, game, time);
            else for (let t = 0; t < maze.N; t++) {
                const kind = game.pellets[t];
                if (!kind) continue;
                const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE;
                if (kind === 2) ctx.drawImage(figures.token[stillMotion.matches ? 0 : figures.glint(time, t)], x, y - 1);
                else figures.lay(ctx, t, x, y);
            }
            if (game.lure) skin.lure(ctx, game, time);
            const prize = game.fruit || game.item;
            if (prize && !(prize.left < 2 && Math.floor(prize.left * 4) % 2)) place(art.fruit[prize.name] || skin.fruit[prize.name], game.position({t: prize.t, d: 0, p: 0}), 0, Math.floor(time * 3) % 2 ? -1 : 0);
            const pac = between(game, game.pac, 0, blend);
            if (stage) skin.luna.draw(ctx, game, time, place);
            if (stage && stage.rule !== 'dark') skin.attacks(ctx, game, time);
            drawPac(game, pac, time);
            if (game.state !== 'clear' && !(game.state === 'dying' && game.timer < 1.2)) {
                game.ghosts.forEach((g, i) => { if (!(game.freeze > 0 && g.state === 'eyes' && g.t === popups[popups.length - 1]?.t)) drawGhost(g, game, between(game, g, i + 1, blend), time); });
            }
            if (stage) {
                skin.effects(ctx, game, pac, time);
                if (stage.rule === 'dark' && game.state !== 'clear') skin.darkness(ctx, game, pac, game.ghosts.filter(g => !g.scared && !g.kind.mini && g.state !== 'gone' && !g.asleep).map(g => () => place(kit.shape('lantern', 5, 7, c => { for (const [colour, x, y, w, h] of [['#6a5030', 1, 0, 3, 1], ['#ffb04a', 0, 1, 5, 5], ['#fff2bd', 1, 2, 3, 3], ['#6a5030', 1, 6, 3, 1]]) { c.fillStyle = colour; c.fillRect(x, y, w, h); } }), between(game, g, g.i + 1, blend), 0, 1)), time);
            }
            if (stage && stage.rule === 'dark') { skin.attacks(ctx, game, time); drawPac(game, pac, time); } // the dark hides no danger, and no danger hides the runner
            if (game.way >= 0) wayOut(game.way, time);
            deep?.front?.(ctx, game, pac, time, place, () => drawPac(game, pac, time));
            const passed = Math.min(0.05, Math.max(0, time - lastTime)); lastTime = time;
            sparks = sparks.filter(s => (s.life -= passed) > 0);
            for (const s of sparks) {
                s.x += s.vx * passed; s.y += s.vy * passed; s.vy += 60 * passed;
                ctx.fillStyle = s.colour; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.life > 0.2 ? s.size : 1, s.life > 0.2 ? s.size : 1);
            }
            popups = popups.filter(p => time - p.time < 0.9);
            if (turning) drawTurn(time, game);
            for (const p of popups) drawPoints(p.points, (p.t % maze.W + (game.maze.ox ? game.maze.ox[p.t] : 0)) * TILE + 5, Math.max(1, (((p.t / maze.W) | 0) + (game.maze.oy ? game.maze.oy[p.t] : 0)) * TILE - 6 - (p.rise || 0) - Math.floor((time - p.time) * 7)));
        }

        /* The home stands open: a light on the step, and an arrow that nods. */
        function wayOut(t, time) {
            const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE, nod = stillMotion.matches ? 0 : Math.floor(time * 3) % 2, up = maze.door < t;
            ctx.fillStyle = 'rgba(255, 214, 110, .5)'; ctx.fillRect(x - 4, y, 18, 8);
            for (const [colour, grow] of [['#24132e', 1], ['#ffd76a', 0]]) { ctx.fillStyle = colour; for (let k = 0; k < 5; k++) ctx.fillRect(x + 4 - k - grow, (up ? y + 9 + nod + k * 2 : y - 1 - nod - k * 2) - grow, 2 + k * 2 + grow * 2, 2 + grow * 2); }
        }
        /* The old street gives way to the new one. Both stand still and only an edge crosses them: a whole maze that slides flickers. Down through a home, across when walls move. */
        let turning = null;
        function turn(way) {
            popups = []; sparks = [];
            const old = document.createElement('canvas'); old.width = canvas.width; old.height = canvas.height; old.getContext('2d').drawImage(canvas, 0, 0);
            turning = {old, way, from: 0, now: document.createElement('canvas')};
        }
        function drawTurn(time, game) {
            if (!turning.from) turning.from = time;
            const own = deep?.enter, calm = stillMotion.matches, p = (time - turning.from) / (own ? stage.enters : 0.75), {old, way, now} = turning; if (p >= 1 || (own ? game.freeze <= 0 : calm)) { turning = null; return; }
            const {width: W, height: H} = canvas; ctx.setTransform(1, 0, 0, 1, 0, 0);
            if (own) { now.width = W; now.height = H; now.getContext('2d').drawImage(canvas, 0, 0); own(ctx, old, now, calm ? 0.5 : p); return; } // a boss's place is entered in its own way; with reduced motion one still picture of it
            const x = way === 'home' ? 0 : Math.round(p * W), y = way === 'home' ? Math.round(p * H) : 0;
            ctx.drawImage(old, x, y, W - x, H - y, x, y, W - x, H - y); ctx.fillStyle = '#24132e'; ctx.fillRect(x, y, x ? 2 : W, x ? H : 2);
        }

        /* Pixels that fly off when something is eaten or caught. */
        const BURSTS = {pellet: [2, 26, 1], power: [14, 60, 2], ghost: [16, 70, 2], fruit: [12, 55, 2], death: [18, 60, 2], item: [14, 55, 2], brick: [10, 45, 2], shield: [16, 70, 2], crash: [18, 80, 2], 'boss-hit': [22, 90, 2], 'boss-down': [40, 110, 2], split: [8, 50, 1], portal: [8, 40, 1], lamp: [12, 50, 1], press: [20, 90, 2], overflow: [40, 110, 2], bowled: [18, 90, 2], tooth: [5, 30, 1], 'forgot-self': [16, 60, 1], knock: [6, 40, 1], erase: [0, 0, 1], helped: [30, 110, 2]};
        function burst(event, game) {
            if (!maze || !(event.type in BURSTS) || stillMotion.matches || sparks.length > 90) return;
            const whose = event.i !== undefined && event.type !== 'death' ? event.type === 'ghost' ? {B: '#e0a02c', L: '#fffbe2'} : skin ? skin.colourOf(game.ghosts[event.i].kind) : figures.of(event.i).tone : null;
            const [count, speed, size] = BURSTS[event.type], at = game.position(event.t === undefined ? game.pac : {t: event.t, d: 0, p: 0});
            const colour = whose ? whose.B : event.type === 'death' ? '#ea5545' : event.type === 'pellet' ? '#e6d3c0' : event.type === 'power' ? '#f5bd3f' : colours.dot;
            const light = whose ? whose.L : '#fff';
            for (let i = 0; i < count; i++) {
                const angle = (i + Math.random()) / count * Math.PI * 2, v = speed * (0.4 + Math.random() * 0.6);
                sparks.push({x: (at.x + 0.5) * TILE, y: (at.y + 0.5) * TILE, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 15, life: 0.25 + Math.random() * (size > 1 ? 0.35 : 0.05), size, colour: i % 3 ? colour : light});
            }
        }

        return {
            fit, surround, settle, remember, turn, draw(...now) { draw(...now); window.Arcade?.tube.glow(canvas); },
            /* In the near view the streets pass by: some materials have a calmer look for that, and SOFT names the worlds that are softened. */
            /* The last net (arcade-calm.js): what is seen of the picture is watched, and when it flickers the camera of the near view takes its time. part: what the camera shows. */
            watch(time, part) {
                if (!window.ArcadeCalm || !canvas.width || !canvas.height) return; const {left, top, wide, high} = part || {left: 0, top: 0, wide: canvas.width, high: canvas.height}, key = `${wide} ${high} ${!!part}`;
                if (!(wide >= 5 && high >= 5)) return;
                if (key !== watched) { watched = key; const tall = part ? Math.max(12, Math.round(high * 14 / wide)) : 15; guard = window.ArcadeCalm.create(wide, high, {across: part ? 14 : 19, down: tall, fieldWide: part ? 12 : 4, fieldHigh: part ? 9 : 4, canvas: figures.canvasOf}); }
                guard?.watch(canvas, time - seen, left, top); seen = time;
            },
            get held() { return guard && !window.ArcadeCalm.off ? guard.level : 0; },
            travel(on) { if (travels !== on) { travels = on; if (maze) paint(); } },
            where: (game, blend) => between(game, game.pac, 0, blend),
            /* Shows what happened in the rules: rising points and flying pixels. */
            show(event, game, time) {
                if (event.points) popups.push({points: event.points, t: event.t, time, rise: event.type.startsWith('mini') ? 12 : 0});
                if (event.type === 'press') { skin.pressed.tiles = game.zone.slice(); skin.pressed.until = time + 0.35; }
                deep?.hear?.(event, game);
                skin?.luna.saw(event, maze);
                burst(event, game);
            },
            clear() { popups = []; sparks = []; },
            recolour() { if (maze && !stage) paint(); },
            hits(game, clientX, clientY) {
                const box = canvas.getBoundingClientRect(), at = game.position(game.pac), tile = box.width / maze.W; if (maze.deck) at.y %= maze.deck;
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

    let demo, demoMaze = core.mazes.wide, demoStage = null, demoVisible = false, demoWanted = true, gameOpen = false, asking = false, showing = false, overSince = 0, tour = 0;
    const demoView = createView(demoCanvas), pilots = new Map();
    const pilotFor = maze => { if (!pilots.has(maze)) pilots.set(maze, core.createPilot(maze)); return pilots.get(maze); };
    const streets = {wide: window.MazeLayouts.build(core, 'firstquarter', 'wide'), tall: window.MazeLayouts.build(core, 'firstquarter', 'tall')};
    /* Attract mode: the pilot starts in Coin Street and then tours the first three worlds. What comes later is a surprise. */
    function newDemo() {
        const seed = Date.now() & 0xffffff, levels = playable && window.MazeLevels, stages = levels ? levels.STAGES.filter(stage => !stage.boss && /^[123]-/.test(stage.id)) : [];
        demoStage = stages.length && tour ? stages[(tour * 5) % stages.length] : null; // five steps at a time: a new world each time
        tour++;
        if (demoStage) {
            const setup = levels.setup(demoStage, levels.DIFFICULTIES[1]);
            demoMaze = setup.maze; demo = core.createGame({...setup, lives: 1, seed, pilot: pilotFor(demoMaze)});
        } else { demoMaze = streets.wide; demo = core.createGame({maze: demoMaze, seed, pilot: pilotFor(demoMaze)}); }
        if (demoCaption) demoCaption.textContent = demoStage ? `Now showing ${demoStage.no} ${demoStage.name}` : 'Now showing Coin Street';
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
        const run = (gameOpen ? showing : demoVisible && demoWanted && !asking) && !document.hidden && !stillMotion.matches;
        if (run) demoLoop.start(); else demoLoop.stop();
        demoCanvas.dataset.running = String(run);
    }
    const demoBox = demoCanvas.parentElement;
    const watchSize = window.Arcade?.watchSize || ((run, ...boxes) => { const seen = new ResizeObserver(([{contentRect}]) => requestAnimationFrame(() => run(contentRect))); for (const box of boxes) seen.observe(box); }); // legacy/ has no js/arcade.js
    watchSize(({width, height}) => {
        if (!width) return; // hidden behind the other game: it keeps its size, or the page jumps when it comes back
        // The screen hugs the maze, because a whole-number size rarely fills the width.
        const card = demoBox.matches('.maze-screen');
        demoSize = [width, card ? Infinity : height];
        demoView.fit(...demoSize, demoMaze, demoStage);
        if (card) { demoBox.style.height = `${parseFloat(demoCanvas.style.height) + 12}px`; demoView.settle(); }
        if (!demoLoop.running) demoView.draw(demo, 0);
    }, demoBox);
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

    let extras = null, packs = null;
    const tag = file => 60; // raise it when a file changes
    const add = file => new Promise((done, fail) => {
        const css = file.endsWith('.css');
        if (document.querySelector(css ? `link[href*="${file}"]` : `script[src*="js/${file}"]`)) { done(); return; } // the shooter shares some
        const el = document.createElement(css ? 'link' : 'script');
        if (css) { el.rel = 'stylesheet'; el.href = new URL(`../css/${file}?v=${tag(file)}`, here).href; } else { el.async = false; el.src = `${here}${file}?v=${tag(file)}`; }
        el.onload = done; el.onerror = fail;
        document.head.append(el);
    });
    function loadExtras() {
        const all = files => Promise.all(files.map(add));
        return extras || (extras = add('maze-packs.js').then(() => all(['arcade-scores.css', 'maze-worlds.css', 'arcade-luna.css', 'arcade-scores.js', 'arcade-codes.js', 'arcade-rush.js', 'arcade-luna.js', 'maze-dream-layouts.js', 'maze-ghosts.js', 'maze-bosses.js', 'maze-voice.js', 'maze-attacks.js', 'maze-finale-attacks.js', 'maze-finale.js', 'maze-dreams.js', 'maze-luna.js', 'maze-planner.js', 'maze-minis.js', 'maze-minis-2.js', 'maze-place-plans.js', 'maze-places.js', 'maze-long.js', 'maze-lures.js', 'maze-levels.js', 'maze-progress.js',
            'maze-neighbours.js', 'maze-art.js', 'maze-dream-art.js', 'maze-skin.js', 'maze-dream-skin.js', 'maze-attacks-view.js', 'maze-finale-bodies.js', 'maze-finale-attacks-view.js', 'maze-finale-view.js', 'maze-minis-view.js', 'maze-minis-view-2.js', 'maze-places-view.js', 'maze-places-view-2.js', 'maze-places-view-3.js', 'maze-places-view-4.js', 'maze-places-view-5.js', 'maze-places-view-6.js', 'maze-places-view-7.js', 'maze-boss-clay.js', 'maze-boss-art.js', 'maze-boss-art-2.js', 'maze-boss-art-3.js', 'maze-boss-art-4.js', 'maze-boss-art-5.js', 'maze-boss-art-6.js', 'maze-boss-art-7.js', 'maze-boss-art-8.js', 'maze-boss-art-9.js', 'maze-boss-art-10.js', 'maze-boss-art-11.js', 'maze-giant-art.js', 'maze-giant-house.js', 'maze-giant-view.js', 'maze-m6-art.js', 'maze-boss-view.js', 'maze-depth.js', 'luna-sprites.js', 'maze-luna-look.js', 'maze-dream-sound.js', 'arcade-sound-list.js', 'arcade-treatments.js', 'arcade-takes.js', 'arcade-samples.js', 'arcade-voices.js', 'maze-recordings.js', 'arcade-menu.js', 'maze-menu.js', 'maze-camera.js', 'maze-screens.js']))
            .then(() => {
                const made = window.createMazeSkin(kit);
                made.dream = window.createMazeDreamSkin(kit, made); made.finale = window.createMazeFinaleView(kit, made); made.attacks = window.createMazeAttacksView(kit); window.addMazeFinaleAttacks(kit, made); made.dream.LOOKS.hollow = made.finale.look;
                window.addMazeDreamSound(sound); window.addMazeRecordings(sound); window.createMazeMinisView(kit, made, sound); window.addMazePlaces(kit, made); window.addMazeBosses(kit, made); window.addMazeGiants(kit, made, `${here}maze-giant-worker.js?v=${tag('maze-')}`); made.luna = window.createMazeLunaLook(kit, made); skin = made;
                return true;
            })
            .catch(() => false)); // without them Coin Street still plays
    }
    /* The rules of the packs, fetched when the game opens. One that cannot be had is left out, and asked for again next time. */
    const loadPacks = () => packs || (packs = Promise.all(window.MazePacks.NAMES.map(name => add(`maze-${name}-rules.js`).then(() => true, () => { document.querySelector(`script[src*="js/maze-${name}-rules.js"]`)?.remove(); return false; }))).then(got => { window.MazeLevels.join(); if (!got.every(Boolean)) packs = null; }));
    /* The pictures and sounds of a pack of worlds, fetched shortly before they are needed. */
    const views = {};
    const loadView = name => views[name] || (views[name] = new Promise((done, fail) => {
        const el = document.createElement('script'); el.src = `${here}maze-${name}-view.js?v=${tag('maze-')}`; el.onload = done; el.onerror = fail; document.head.append(el);
    }).then(() => { Object.assign(skin.dream.LOOKS, window.MazePackViews[name](kit, skin, sound).looks); views[name].ready = true; }).catch(error => { delete views[name]; throw error; })); // asked for again next time
    new IntersectionObserver((entries, watcher) => { if (entries.some(entry => entry.isIntersecting)) { watcher.disconnect(); loadExtras(); } }, {rootMargin: '900px'}).observe(demoCanvas);

    /* ---------- Sound ---------- */

    const setting = (key, value) => {
        try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (error) { /* storage is blocked */ }
        return null;
    };
    const sound = {
        context: null, out: null, low: null, LEVEL: 0.16, muted: setting('mazeMuted') === 'true', // out: effects, low: the tones under the last boss, which are music
        /* Called only from the Play button, so nothing can sound before a gesture. */
        wake() {
            this.keeper = this.keeper || window.ArcadeAudio?.keep({
                needed: () => gameOpen ? !paused || calling || tuning : null, muted: () => this.muted, playing: () => !!this.heard?.(),
                build: (context, exit) => { this.context = context; this.exit = exit; for (const [part, kind] of [['out', 'effects'], ['low', 'music']]) { this[part] = context.createGain(); this[part].gain.value = this.LEVEL * (window.ArcadeVolume?.gain(kind) ?? 1); this[part].connect(exit); } this.renewed?.(); }
            });
            this.keeper?.wake();
        },
        rest() { this.keeper?.rest(); },
        renewed: null, // set by the files that add music: a new context needs all of it again
        get live() { return !!this.keeper?.live && !this.muted; },
        note(from, to, length, type = 'triangle', gain = 1, delay = 0) {
            if (!this.live) return;
            const start = this.context.currentTime + delay, tone = this.context.createOscillator(), level = this.context.createGain();
            tone.type = type; tone.frequency.setValueAtTime(from, start); tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
            level.gain.setValueAtTime(0.0001, start); level.gain.linearRampToValueAtTime(gain, start + 0.008); level.gain.exponentialRampToValueAtTime(0.0001, start + length);
            tone.connect(level).connect(this.out); tone.start(start); tone.stop(start + length + 0.02);
        },
        /* Each world has its own waveform and clink of a coin, always the same one, never two in turn. */
        voices: {
            classic: {wave: 'triangle', coin: 330, power: [180, 620]},
            ice: {wave: 'sine', coin: 784, power: [500, 1500]},
            cellar: {wave: 'triangle', coin: 196, power: [110, 440]},
            factory: {wave: 'square', coin: 165, power: [90, 360], soft: 0.35},
            moon: {wave: 'sine', coin: 440, power: [220, 1760]},
            clock: {wave: 'triangle', coin: 523, power: [262, 784]},
            glitch: {wave: 'square', coin: 330, power: [620, 90], soft: 0.3}
        },
        voice: null,
        play(type, points = 0) {
            const run = (notes, gap, length, wave, gain) => notes.forEach((n, i) => this.note(n, n * 1.01, length, wave, gain, i * gap));
            const {wave, coin, power, soft = 1} = this.voice || this.voices.classic;
            if (type === 'pellet') { this.note(coin * 4, coin * 4.04, 0.045, 'triangle', 0.26 * soft); this.note(coin * 6.3, coin * 6.3, 0.07, 'sine', 0.13 * soft, 0.012); } // a coin on the others
            if (type === 'power') { this.note(1900, 1500, 0.03, 'square', 0.2); this.note(power[0], power[1], 0.32, wave, 0.55 * soft, 0.04); run([1319, 1661, 1976, 1760, 2093], 0.045, 0.05, 'triangle', 0.14); } // the lock clicks, the foil crackles
            if (type === 'ghost') { const f = 520 + Math.log2(points / 100) * 110; this.note(1500, 700, 0.035, 'square', 0.32); this.note(f, f * 1.01, 0.16, 'triangle', 0.7, 0.05); this.note(f * 1.5, f * 1.5, 0.22, 'triangle', 0.55, 0.13); } // snap, and the coins ring
            if (type === 'fruit') run([659, 784, 1047], 0.07, 0.14, 'triangle', 0.8);
            if (type === 'life') run([523, 659, 784, 1047, 1319], 0.08, 0.2, 'triangle', 0.8);
            if (type === 'death') { this.note(170, 60, 0.16, 'triangle', 1); [1976, 1568, 1760, 1319, 1480, 1175, 988].forEach((n, i) => this.note(n, n * 0.98, 0.09, 'triangle', 0.42 - i * 0.04, 0.12 + i * (0.07 + i * 0.012))); } // the purse falls over and the change rolls away
            if (type === 'clear') run([392, 494, 587, 784, 988], 0.1, 0.24, 'triangle', 0.8);
            if (type === 'start') this.note(power[0], power[1], 0.3, wave, 0.5 * soft); // one slide, not a tune
            if (type === 'chain') run([880, 1175], 0.05, 0.1, 'triangle', 0.5);
            if (type === 'luna-bark') run([880, 1320], 0.06, 0.07, 'triangle', 0.4);
            if (type === 'luna-bye') run([784, 988, 1175], 0.09, 0.12, 'triangle', 0.3);
            if (type === 'item') run([523, 784, 1047, 1568], 0.05, 0.12, 'square', 0.25);
            if (type === 'portal') this.note(300, 1200, 0.16, 'sine', 0.6);
            if (type === 'stir') this.note(520, 180, 0.5, 'sine', 0.6);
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
            if (type === 'boss-foil') run([220, 165], 0.09, 0.16, 'triangle', 0.6);
            /* Attacks: a sign first (tell-...), then the thing itself. The signs rise, so that the ear learns them too. */
            if (type === 'tell-roll') run([147, 165, 185], 0.12, 0.1, 'triangle', 0.6);
            if (type === 'tell-line') this.note(260, 620, 0.5, 'sine', 0.5);
            if (type === 'tell-wave') this.note(80, 170, 0.6, 'triangle', 0.8);
            if (type === 'tell-lob') this.note(420, 1100, 0.35, 'triangle', 0.4);
            if (type === 'tell-leap') this.note(700, 180, 0.7, 'sine', 0.5);
            if (type === 'line') this.note(700, 200, 0.22, 'sawtooth', 0.16);
            if (type === 'wave') this.note(110, 45, 0.4, 'triangle', 0.9);
            if (type === 'landed') this.note(180, 60, 0.18, 'square', 0.25);
            if (type === 'rolled') this.note(240, 110, 0.09, 'triangle', 0.6);
            if (type === 'sticky') this.note(190, 120, 0.2, 'sine', 0.6);
            if (type === 'lie') this.note(880, 830, 0.25, 'sine', 0.3);
            if (type === 'lied') run([330, 233], 0.12, 0.2, 'triangle', 0.6);
            if (type === 'form') run([196, 208, 185, 220], 0.14, 0.2, 'triangle', 0.7);
            if (type === 'turn') { this.note(52, 55, 2.4, 'triangle', 0.9); this.note(54, 55, 2.4, 'sine', 0.8, 0.05); } // held, and slowly in tune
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
    /* How loud the player wants the music and the effects (js/arcade-volume.js). A paused game sleeps; once one of the two is moved it is
       heard again, the music softly, until the panel is left. */
    let tuning = false; const WAITING = 0.7, volumes = window.ArcadeVolume;
    volumes?.watch(() => { if (gameOpen) sound.volume?.(tuning ? WAITING : 1); });
    const example = volumes?.paced(() => setTimeout(() => { if (gameOpen) sound.play('pellet'); }, 60));
    function volumeMoved(kind) {
        if (paused && !tuning && !sound.muted) { tuning = true; sound.wake(); sound.volume?.(WAITING); }
        if (kind === 'effects' && volumes.on(kind)) example();
    }
    function endTuning() {
        ui.volume.hidden = true; ui.volume.replaceChildren();
        if (tuning) { tuning = false; sound.volume?.(1); if (paused) sound.rest(); }
    }
    let ui = null, view, game, maze, loop, paused = false, calling = false, shownBest = 0, hud = '';
    /* The run: one try, from level 1 or from any other open level. */
    let again = null, owed = null, run = null, stage = null, board = null, table = null, rushBoard = null, rushTimes = null, progress = null, codes = null, screens = null, entry = null, waiting = 0, entered = -9999, finale = null, foe = '';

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
                        <div><dt>Level</dt><dd data-hud="level">1</dd><span class="maze-parts" data-hud="parts" aria-hidden="true"></span></div>
                        <div class="maze-lives"><dt>Lives</dt><dd><span class="visually-hidden" data-hud="lives">3</span><span data-hud="pips" aria-hidden="true"></span></dd></div>
                    </dl>
                    <div class="maze-tools">
                        <button type="button" class="glass-btn" data-act="pause">Pause</button>
                        <button type="button" class="glass-btn" data-act="mute" aria-pressed="false" aria-label="Sound on" title="Sound on (M)"><i class="arcade-sound" aria-hidden="true"></i></button>
                        <button type="button" class="glass-btn" data-act="close">Close</button>
                    </div>
                </div>
                <canvas class="maze-around" aria-hidden="true"></canvas>
                <div class="maze-stage" tabindex="0" role="application" aria-label="aMAZEment. Use the arrow keys or W, A, S and D to move, and P to pause.">
                    <canvas aria-hidden="true"></canvas><i class="maze-lines" aria-hidden="true"></i>
                    <div class="maze-boss" hidden><span data-hud="boss-name"></span><span class="maze-boss-bar" role="img" data-hud="boss"></span></div>
                    <div class="maze-title-card" hidden><p data-hud="card-name"></p><p data-hud="card-hint"></p><p data-hud="card-code" hidden></p></div>
                    <p class="maze-ready" hidden>Mind the step.</p>
                    <p class="maze-swipe" hidden>Swipe anywhere to turn</p>
                    <div class="maze-overlay maze-scroll" hidden>
                        <p class="maze-overlay-title"></p>
                        <p class="maze-overlay-voice" hidden></p>
                        <p class="maze-overlay-text"></p>
                        <div class="maze-entry" hidden></div>
                        <div class="maze-volume" hidden></div>
                        <button type="button" class="glass-btn" data-act="skip" hidden>Skip</button>
                        <div class="maze-overlay-actions">
                            <button type="button" class="glass-btn" data-act="sign" hidden>Add name</button>
                            <button type="button" class="glass-btn glass-btn-primary" data-act="resume">Resume</button>
                            <button type="button" class="glass-btn" data-act="volume">Sound</button>
                            <button type="button" class="glass-btn glass-btn-primary" data-act="continue" hidden>Continue</button>
                            <button type="button" class="glass-btn glass-btn-primary" data-act="next">Next level</button>
                            <button type="button" class="glass-btn glass-btn-primary maze-call" data-act="call" hidden>Call someone</button>
                            <button type="button" class="glass-btn" data-act="restart">Restart level</button>
                            <button type="button" class="glass-btn" data-act="new">New game</button>
                            <button type="button" class="glass-btn" data-act="map">Levels</button>
                            <button type="button" class="glass-btn" data-act="title">Main menu</button>
                            <button type="button" class="glass-btn" data-act="scores">Scores</button>
                            <button type="button" class="glass-btn" data-act="keep">Page colors</button>
                            <button type="button" class="glass-btn" data-act="pad">Hide pad</button>
                            <button type="button" class="glass-btn" data-act="view"></button>
                            <button type="button" class="glass-btn" data-act="sound"></button>
                            <button type="button" class="glass-btn" data-act="calm"></button>
                        </div>
                    </div>
                    <div class="maze-screens maze-scroll" hidden></div>
                </div>
                <canvas class="maze-signs" aria-hidden="true"></canvas>
                <button type="button" class="maze-map" aria-label="See the whole maze" hidden><canvas></canvas></button>
                <div class="maze-pad" role="group" aria-label="Direction pad">
                    <button type="button" class="glass-btn" data-dir="${UP}" aria-label="Up">${arrow(0)}</button>
                    <button type="button" class="glass-btn" data-dir="${LEFT}" aria-label="Left">${arrow(-90)}</button>
                    <button type="button" class="glass-btn" data-dir="${RIGHT}" aria-label="Right">${arrow(90)}</button>
                    <button type="button" class="glass-btn" data-dir="${DOWN}" aria-label="Down">${arrow(180)}</button>
                </div>
                <p class="visually-hidden" role="status" data-hud="status"></p>
            </div>`;
        document.body.append(dialog);
        dialog.style.setProperty('--life', `url(${figures.life.toDataURL()})`);
        window.HomeGlass?.add(dialog.querySelector('.maze-panel'), 'dialog');
        const find = s => dialog.querySelector(s), part = n => find(`[data-hud="${n}"]`), act = n => find(`[data-act="${n}"]`);
        ui = {
            dialog, stage: find('.maze-stage'), pad: find('.maze-pad'), canvas: find('.maze-stage canvas'), around: find('.maze-around'), lines: find('.maze-lines'), signs: find('.maze-signs'), corner: find('.maze-map'), ready: find('.maze-ready'), swipe: find('.maze-swipe'), overlay: find('.maze-overlay'), title: find('.maze-overlay-title'), text: find('.maze-overlay-text'),
            entry: find('.maze-entry'), volume: find('.maze-volume'), sounds: act('volume'), actions: find('.maze-overlay-actions'), screens: find('.maze-screens'), boss: find('.maze-boss'), card: find('.maze-title-card'),
            pause: act('pause'), mute: act('mute'), resume: act('resume'), continue: act('continue'), skip: act('skip'), next: act('next'), call: act('call'), restart: act('restart'), new: act('new'), sign: act('sign'), quit: act('title'), map: act('map'), scoresButton: act('scores'), keep: act('keep'), padSwitch: act('pad'), view: act('view'), hush: act('sound'), calm: act('calm'),
            score: part('score'), best: part('best'), bestName: part('best-name'), level: part('level'), parts: part('parts'), lives: part('lives'), pips: part('pips'), status: part('status'),
            bossName: part('boss-name'), bossBar: part('boss'), cardName: part('card-name'), cardHint: part('card-hint'), cardCode: part('card-code')
        };
        addEventListener('resize', () => { sizeStage(); screens?.fit(); });
        view = createView(ui.canvas);
        loop = createLoop(tick);
        watchSize(fitGame, ui.stage, ui.stage.parentElement, ui.stage.parentElement.querySelector('.maze-hud')); // the row above can push the maze down by a part of a pixel
        ui.stage.parentElement.addEventListener('animationend', event => { if (event.target === ui.stage.parentElement) fitGame(); });
        window.Arcade?.pixels?.onChange(() => { sizeStage(); fitGame(); });

        dialog.addEventListener('keydown', onKey);
        dialog.addEventListener('cancel', event => { event.preventDefault(); escape(); });
        dialog.addEventListener('close', onClosed);
        const actions = {
            pause: () => paused ? resume() : pause(),
            sound() { ui.mute.click(); }, // the same switch, on the glass of the machine
            mute() { sound.muted = !sound.muted; setting('mazeMuted', String(sound.muted)); showMute(); sound.mood?.(1); if (game && !paused && game.state !== 'over') ui.stage.focus(); }, // the start street has no game
            volume: openVolume, back: closeVolume,
            close: () => leave(), resume, next: () => advance(), call: () => callSomeone(),
            restart() { levelAgain(); }, new() { if (saveEntry()) begin({difficulty: run.difficulty, rush: run.rush && {list: run.rush.list, at: 0, time: 0}}); },
            // Continue plays at once: a score for the board goes there under the last initials, as on every way out of this screen.
            continue() { if (saveEntry()) levelAgain(); }, skip() { entry = null; ui.entry.replaceChildren(); showEnd(); },
            title() { if (saveEntry()) openScreen('title'); },
            sign, map() { if (saveEntry()) openScreen('map'); },
            scores() { const rush = !!run?.rush && ui.dialog.dataset.state !== 'screen'; if (saveEntry()) openScreen('scores', {rush}); },
            pad() { const was = howTo(); padHidden = !padHidden; setting('mazePad', padHidden ? 'hidden' : 'shown'); showPad(); showSwipe(); ui.text.textContent = ui.text.textContent.replace(was, howTo()); const copy = ui.screens.querySelector('[data-act="pad"]'); if (copy) copy.textContent = ui.padSwitch.textContent; screens?.refresh(); },
            keep() { keepLook(stage.theme); ui.keep.textContent = 'Colors kept'; ui.keep.disabled = true; ui.status.textContent = 'The page keeps these colors.'; (ui.resume.hidden ? ui.new : ui.resume).focus(); }
        };
        window.ArcadeView?.button(ui.view);
        dialog.addEventListener('click', event => { const name = event.target.closest('[data-act]')?.dataset.act; if (!name) return;
            if (ui.screens.contains(event.target) && !['pad', 'scores', 'map', 'continue', 'sound'].includes(name)) screens.act(name, event.target.closest('[data-act]').dataset.value); else actions[name]?.();
            event.stopPropagation();
        });
        dialog.querySelectorAll('[data-dir]').forEach(button => {
            const go = () => steer(Number(button.dataset.dir));
            button.addEventListener('pointerdown', event => { event.preventDefault(); button.setPointerCapture?.(event.pointerId); button.classList.add('is-down'); go(); });
            for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => button.classList.remove('is-down'));
            button.addEventListener('click', event => { if (event.detail === 0) go(); }); // keyboard and assistive technology
            button.addEventListener('contextmenu', event => event.preventDefault());
        });
        swipes(dialog); mapCorner(); showPad();
        warning.button(ui.calm, 'maze', () => fitGame());
        document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
        window.addEventListener('blur', () => { if (gameOpen) pause(); });
        window.addEventListener('pagehide', () => { if (gameOpen) pause(); });
    }

    /* Swipes, anywhere on the screen but on a button. Every REACH px set a turn, so one finger can take corner after corner;
       a quick flick needs only FLICK px. Less than that is a tap and turns nothing. */
    const REACH = 14, FLICK = 9, FLICK_MS = 250;
    let padHidden = setting('mazePad') !== 'shown', swiped = setting('mazeSwiped') === 'true';
    function swipes(dialog) {
        const steering = event => dialog.dataset.state === 'playing' && !event.target.closest('button:not(.maze-map)'); // a thumb rests where the map lies
        let from = null, pinch = null;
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
            if (from && !from.turned) { pinch = {id: event.pointerId, x: event.clientX, y: event.clientY, start: Math.hypot(event.clientX - from.x, event.clientY - from.y)}; return; }
            from = {x: event.clientX, y: event.clientY, id: event.pointerId, at: event.timeStamp, turned: false};
            if (!event.target.closest('.maze-map')) try { dialog.setPointerCapture(event.pointerId); } catch (error) { /* the finger is already gone */ }
        });
        dialog.addEventListener('pointermove', event => {
            const one = from?.id === event.pointerId ? from : pinch?.id === event.pointerId ? pinch : null;
            if (!one) return;
            if (!pinch) { turn(event, REACH); return; }
            one.x = event.clientX; one.y = event.clientY; // two fingers: apart comes closer, together shows it all
            const more = Math.hypot(pinch.x - from.x, pinch.y - from.y) - pinch.start;
            if (Math.abs(more) > 36) { showNear(more > 0); from = pinch = null; }
        });
        dialog.addEventListener('pointerup', event => {
            if (pinch) { from = pinch = null; return; }
            if (from?.id !== event.pointerId) return;
            if (!from.turned && event.timeStamp - from.at < FLICK_MS) turn(event, FLICK);
            from = null;
        });
        for (const type of ['pointercancel', 'lostpointercapture']) dialog.addEventListener(type, event => { if (pinch || from?.id === event.pointerId) from = pinch = null; });
        dialog.addEventListener('touchmove', event => { if (!event.target.closest('.maze-scroll')) event.preventDefault(); }, {passive: false});
        dialog.addEventListener('touchstart', event => { if (steering(event)) event.preventDefault(); }, {passive: false}); // or Safari takes it for its back gesture or a zoom
    }
    const showSwipe = () => { ui.swipe.hidden = swiped || !padHidden || !matchMedia('(pointer: coarse)').matches; }; // with the pad on, the arrows say it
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
        if (state === 'scene') { event.preventDefault(); if (!event.repeat) screens.skipScene(); return; }
        if (screens?.hears(event)) return;
        if (key === 'm' && !entry) { event.preventDefault(); if (!event.repeat) ui.mute.click(); return; }
        if (['map', 'rush'].includes(ui.screens.dataset.screen) && !ui.screens.hidden && !event.repeat && window.ArcadeMenu.modeKey(ui.screens, key)) { event.preventDefault(); screens.digit(key); return; }
        if (entry && key !== ' ' && key.length === 1) { // typing a name works from any button
            event.preventDefault(); sign();
            document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key: event.key, bubbles: true}));
            return;
        }
        if (screens?.drawn && screens.key(event) || state === 'screen') return;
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
    let padTimer = 0, padWas = '', padMenu = false;
    function readPad() {
        const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
        if (!pad) return;
        if (screens?.drawn) { padMenu = true; return; } // a drawn menu reads it itself
        const on = i => pad.buttons[i]?.pressed, [x = 0, y = 0] = pad.axes;
        const now = on(12) || y < -0.55 ? 'ArrowUp' : on(13) || y > 0.55 ? 'ArrowDown' : on(14) || x < -0.55 ? 'ArrowLeft' : on(15) || x > 0.55 ? 'ArrowRight' : on(0) ? 'a' : on(1) ? 'b' : on(9) ? 'start' : '';
        if (padMenu) { padMenu = false; padWas = now; return; } // what is still held was pressed for the menu
        if (now === padWas) return;
        padWas = now; if (window.ArcadeWarning.leaving) return;
        const active = ui.dialog.contains(document.activeElement) ? document.activeElement : ui.stage;
        if (now.startsWith('Arrow')) active.dispatchEvent(new KeyboardEvent('keydown', {key: now, bubbles: true}));
        if (now === 'a') { if (active.matches('button')) active.click(); else active.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})); }
        if (now === 'b') escape();
        if (now === 'start') active.dispatchEvent(new KeyboardEvent('keydown', {key: 'p', bubbles: true}));
    }

    /* Every way out asks first. A game that is being played is paused; a scene or a menu stands still until there is an answer. */
    function leave() {
        if (window.ArcadeWarning.asking) return;
        if (ui.dialog.dataset.state === 'playing') pause();
        const ran = loop.running; loop.stop();
        window.ArcadeWarning.leave('maze', !!game && game.state !== 'over', go => { if (go) { saveEntry(true); ui.dialog.close(); } else if (ran && gameOpen) loop.start(); });
    }
    /* Escape first pauses, so a slip never loses a game; from the pause or end screen it closes. */
    function escape() {
        const state = ui.dialog.dataset.state;
        if (state === 'screen') { if (!screens.back()) leave(); }
        else if (!ui.volume.hidden) closeVolume();
        else if (state === 'scene') screens.skipScene();
        else if (paused || !game || state === 'over' || state === 'loading') leave();
        else pause();
    }
    const steer = dir => { if (game && !paused && game.state !== 'over') game.turn(dir); };
    const showMute = () => { const label = sound.muted ? 'Sound off' : 'Sound on'; ui.mute.setAttribute('aria-label', label); ui.mute.title = `${label} (M)`; ui.mute.setAttribute('aria-pressed', String(sound.muted)); for (const b of ui.dialog.querySelectorAll('[data-act="sound"]')) b.textContent = sound.muted ? 'Unmute' : 'Mute'; };
    const say = text => { ui.status.textContent = text; };

    let full = false; // a phone or a tablet: the maze has the whole screen, under one line (unless it is played inside its machine)
    /* On large screens the panel hugs the maze at the largest whole-number size that fits, so no part of it stays empty. */
    function sizeStage() {
        if (!gameOpen) return;
        full = ui.dialog.hasAttribute('data-tall') || !ui.dialog.dataset.view && (matchMedia('(pointer: coarse), (max-width: 768px) and (orientation: portrait)').matches || ui.dialog.hasAttribute('data-menu')); ui.dialog.toggleAttribute('data-full', full);
        if (full) { ui.stage.parentElement.style.width = ui.stage.style.height = ''; return; }
        ui.stage.parentElement.style.removeProperty('--note-low'); // that was for the arrows of the whole screen
        ui.canvas.style.left = ui.canvas.style.top = '';
        const large = matchMedia('(min-width: 769px) and (min-height: 561px)').matches, {W, H} = core.mazes.wide, panel = ui.stage.parentElement;
        if (!large) { panel.style.width = ui.stage.style.height = ''; return; }
        panel.style.width = ''; // the row above the maze is measured at its full width, or a narrow panel would stay narrow
        const ratio = window.devicePixelRatio || 1, style = getComputedStyle(panel), pads = parseFloat(style.paddingLeft) * 2, chrome = parseFloat(style.paddingTop) * 2 + parseFloat(style.rowGap) + panel.querySelector('.maze-hud').offsetHeight + (ui.pad.offsetHeight ? ui.pad.offsetHeight + parseFloat(style.rowGap) : 0);
        const room = Math.min((innerWidth - 24 - pads) / (W * TILE), (innerHeight - 20 - chrome) / (H * TILE)) * ratio, scale = Math.max(1, Math.floor(room)) / ratio;
        // Never narrower than its own line of score and buttons: a long score pushes nothing off a small window.
        const line = panel.querySelector('.maze-hud'), need = [...line.children].reduce((sum, child) => sum + child.offsetWidth, 0) + (parseFloat(getComputedStyle(line).columnGap) || 0) + pads;
        panel.style.width = `${Math.min(innerWidth - 24, Math.max(W * TILE * scale + pads, need))}px`; ui.stage.style.height = `${H * TILE * scale}px`;
    }

    /* The largest maze that leaves the score line free: above it on an upright screen, beside it on a wide one. */
    function fillScreen(width, height) {
        const upright = height > width, room = ui.stage.getBoundingClientRect(), box = node => node.getBoundingClientRect(), pad = ui.pad.offsetWidth ? box(ui.pad) : null, row = ui.stage.parentElement.querySelector('.maze-hud'), stats = box(row.firstElementChild), end = box(row).right - 48; // where Pause is, 48 px square
        ui.stage.parentElement.style.setProperty('--hud-low', `${Math.round(row.getBoundingClientRect().bottom - room.top)}px`); // a plain box stays below the score and the buttons
        const above = upright && !ui.dialog.dataset.view ? row.offsetTop + 48 : 0, below = upright && pad ? room.bottom - pad.top : 0, left = upright ? 0 : stats.right - room.left + 6, right = upright ? 0 : room.right - (pad ? Math.min(pad.left, end) : end);
        const ratio = window.devicePixelRatio || 1, whole = v => Math.round(v * ratio) / ratio, follows = upright && !ui.dialog.dataset.view && !!camera && !drawsBack(), close = near && follows; // inside its machine the whole maze is shown
        ui.dialog.toggleAttribute('data-near', close); ui.corner.hidden = !follows;
        if (!ui.corner.hidden) camera.chart(maze, () => screens.plan(game?.stage || stage, maze));
        view.travel(close);
        ui.stage.style.setProperty('--ready-low', upright && pad ? `${Math.max(0, Math.round(room.bottom - pad.top)) + 8}px` : '3%'); // never behind the arrows
        if (close) { comeClose(width, height, above, below, ratio); return; }
        camera?.stop();
        view.fit(width - left - right, height - above - below, maze, game?.stage || stage);
        const w = parseFloat(ui.canvas.style.width), h = parseFloat(ui.canvas.style.height);
        const x = whole(Math.max(left, Math.min(width - right - w, (width - w) / 2))), free = height - above - below - h, y = whole(above + Math.max(free * (upright ? .4 : .5), upright && game?.boss ? Math.min(free, 46) : 0)); // room for a boss's name first
        ui.canvas.style.left = `${x}px`; ui.canvas.style.top = `${y}px`; ui.canvas.style.translate = '';
        for (const [name, v] of [['--maze-x', x + w / 2], ['--maze-y', y + h / 2], ['--maze-top', y], ['--line-low', above], ['--maze-w', w]]) ui.stage.style.setProperty(name, `${v}px`);
        ui.stage.parentElement.style.setProperty('--note-low', `${Math.round(ui.stage.parentElement.getBoundingClientRect().bottom - (upright && pad ? pad.top : room.bottom)) + 8}px`); // notes stay off the arrows
        // A boss's name hangs above the maze; where that leaves no room it stands below it.
        const over = y - 42 >= above, foe = over || height - below - y - h < 50 ? Math.max(above + 6, y - 38) : y + h + 5; ui.stage.style.setProperty('--foe-top', `${foe}px`);
        ui.stage.parentElement.style.setProperty('--foe-low', `${foe > y ? above + 6 : foe + 48}px`);
        view.surround(ui.around, width, height, x, y);
        const {style} = ui.around, px = side => parseFloat(style[side]); // inside its machine the town ends where the glass does
        style.clipPath = ui.dialog.dataset.view ? `inset(${-px('top')}px ${px('left') + px('width') - width}px ${px('top') + px('height') - height}px ${-px('left')}px)` : '';
    }
    /* On an upright screen the maze is larger than the screen, and the camera follows. A pinch or a tap on the map shows all of it.
       Without motion there is no camera. Some levels are always seen whole (their `view`): a boss, the rings and the gates reach from end to end. */
    let camera = null, near = setting('mazeView') !== 'whole';
    const drawsBack = () => { const now = game?.stage || stage; return !now || stillMotion.matches || ui.dialog.dataset.state === 'scene' || (now.view ? now.view === 'whole' : !!now.boss || now.rule === 'portals' || now.rule === 'gates'); };
    function comeClose(width, height, above, below, ratio) {
        const pixel = camera.scale(width, ratio) / ratio, w = maze.W * TILE * pixel, h = maze.H * TILE * pixel, foot = below || parseFloat(getComputedStyle(ui.corner).bottom) || 10, beside = Math.max(0, (width - w) / 2), over = Math.max(above, foot, height - h);
        view.fit(w + .01, h + .01, maze, game?.stage || stage);
        ui.canvas.style.left = ui.canvas.style.top = '0px'; ui.canvas.style.translate = '';
        view.surround(ui.around, w + beside * 2, h + over * 2, beside, over);
        // Back to the maze's corner, in whole device pixels again: a sum such as -109.99999 would be laid down a 64th of a pixel off.
        for (const [side, back] of [['left', beside], ['top', over]]) ui.around.style[side] = `${Math.round((parseFloat(ui.around.style[side]) - back) * ratio) / ratio}px`;
        for (const side of ['left', 'top', 'width', 'height']) ui.lines.style[side] = ui.around.style[side];
        for (const [name, v] of [['--maze-x', width / 2], ['--maze-y', height / 2], ['--maze-top', above], ['--line-low', above], ['--maze-w', width]]) ui.stage.style.setProperty(name, `${v}px`);
        camera.start({width, height, top: above, bottom: foot, w, h, pixel, ratio}, view.where(game, 1));
    }
    function showNear(on) {
        if (near === on || drawsBack() || ui.corner.hidden) return;
        near = on; setting('mazeView', on ? 'near' : 'whole'); ui.corner.setAttribute('aria-label', on ? 'See the whole maze' : 'Come closer'); fitGame();
    }
    /* A tap on the map changes the view; while it is held it only grows; a swipe that starts on it steers (swipes above). */
    function mapCorner() {
        let held = 0, down = false, done = false, x = 0, y = 0;
        const shrink = () => { clearTimeout(held); down = false; ui.corner.classList.remove('is-held'); };
        ui.corner.addEventListener('pointerdown', event => { down = true; done = false; x = event.clientX; y = event.clientY; held = setTimeout(() => { done = true; ui.corner.classList.add('is-held'); }, 220); try { ui.corner.setPointerCapture(event.pointerId); } catch (error) { /* the finger is already gone */ } });
        ui.corner.addEventListener('pointermove', event => { if (down && Math.max(Math.abs(event.clientX - x), Math.abs(event.clientY - y)) >= FLICK) { done = true; shrink(); } });
        for (const type of ['pointercancel', 'lostpointercapture']) ui.corner.addEventListener(type, () => { done = true; shrink(); });
        const change = () => { showNear(!near); ui.stage.focus({preventScroll: true}); };
        ui.corner.addEventListener('pointerup', () => { shrink(); if (!done) change(); done = true; });
        ui.corner.addEventListener('click', event => { if (event.detail === 0) change(); }); // keyboard and assistive technology
        ui.corner.addEventListener('contextmenu', event => event.preventDefault());
    }
    /* The panel, its numbers and its plates start on whole device pixels too. */
    function tidy() { const snap = window.Arcade?.pixels?.snap; if (snap) for (const node of [ui.stage.parentElement, ui.stage, ui.stage.parentElement.querySelector('.maze-stats'), ui.ready, ui.boss, ui.overlay, ui.corner]) snap(node); view.settle(); }
    function fitGame() {
        // clientWidth ignores the opening animation's scale.
        const {clientWidth: width, clientHeight: height} = ui.stage;
        if (screens?.drawn) { screens.fit(); return; }
        if (!width || !maze || ui.dialog.dataset.state === 'scene') return;
        if (full) fillScreen(width, height); else { view.travel(false); view.fit(width, height, maze, game?.stage || stage); }
        tidy();
        view.draw(game, performance.now() / 1000);
    }

    /* The lighter color of a world, for letters on black; cream where both are dark. */
    const light = colour => [1, 3, 5].reduce((sum, i, n) => sum + parseInt(colour.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][n], 0);
    const letters = ({primary, secondary}) => { const best = light(primary) > light(secondary) ? primary : secondary; return light(best) > 140 ? best : '#fff1cf'; };

    /* A drawn menu has the whole window; the game goes back to its own size. */
    const showMenu = name => { ui.dialog.toggleAttribute('data-menu', screens.cover(name)); sizeStage(); fitGame(); }, hideMenu = () => { screens?.hide(); ui.dialog.removeAttribute('data-menu'); sizeStage(); fitGame(); };

    /* Starts a new try, at level 1 or at the level with this index. */
    function begin({index = 0, difficulty, turned = false, part = 0, rush = null} = {}) {
        const levels = skin && window.MazeLevels;
        settle(); again = null; run = {index, first: index, boss: false, difficulty: difficulty || progress?.difficulty || 'normal', fruit: 0, deaths: 0, turned, part, rush};
        if (rush) { run.index = run.first = window.MazeLevels.find(rush.list[rush.at]).index; run.part = lastPart(); }
        startStage(levels ? {} : null);
        sound.play('start');
    }

    /* The boss rush: one big boss after another, each in the last street of its level. Score, lives and what the purse holds go along. A shield is
       waiting on the doorstep of each one, and every third win brings back a lost life. It changes nothing that levels have earned or seen. */
    const Rush = () => window.ArcadeRush, lastPart = () => Math.max(0, (window.MazeLevels.at(run.index).parts?.length || 1) - 1);
    function nextFight() {
        const {rush} = run, levels = window.MazeLevels, most = levels.DIFFICULTIES.find(d => d.key === run.difficulty).lives;
        if (++rush.at >= rush.list.length) { rush.won = true; finish('Boss rush won'); return; }
        run.index = levels.find(rush.list[rush.at]).index; run.part = lastPart(); run.turned = false;
        startStage({score: game.score, lives: rush.at % 3 === 0 && game.lives < most ? game.lives + 1 : game.lives, nextLife: game.nextLife}, {magnet: game.magnet, frozen: game.frozen, double: game.double});
    }

    /* carry holds what goes on from the level before: score, lives and the next extra life. */
    function startStage(carry, powers = null) {
        hideScreens(); hideMenu();
        const shape = window.ArcadeView?.shape('maze') || (ui.stage.clientHeight > ui.stage.clientWidth * 0.85 ? 'tall' : 'wide'), seed = Date.now() & 0xffffff, levels = window.MazeLevels;
        if (carry) {
            const mode = levels.DIFFICULTIES.find(d => d.key === run.difficulty);
            const wanted = levels.at(run.index), soon = run.rush ? levels.find(run.rush.list[run.rush.at + 1]) : levels.after(wanted);
            if (wanted.pack && !loadView(wanted.pack).ready) { // once per pack, and usually long before
                ui.dialog.dataset.state = 'loading'; loop.stop(); ui.overlay.hidden = true;
                loadView(wanted.pack).then(() => { if (gameOpen && run && levels.at(run.index) === wanted) startStage(carry, powers); }, () => ui.dialog.close()); return;
            }
            if (soon?.pack) loadView(soon.pack);
            stage = wanted;
            const setup = levels.setup(stage, mode, shape);
            game = core.createGame({...setup, seed, part: run.part, ...carry, linger: 1.2, turned: run.turned}); run.turned = false; run.part = 0; maze = game.board;
            game.timer = carry.score ? 2.6 : 1.7; if (run.rush) { game.timer = 3; for (const name in powers) game[name] = Math.max(game[name], powers[name]); if (!game.finale) game.shield = true; }
            wear(stage.theme); skin.wear(run.difficulty === levels.DIFFICULTIES.at(-1).key); if (stage.boss) { skin.large.ready(stage.boss.key); skin.giant.ready(stage.boss.key); } if (stage.host) skin.large.ready(stage.host); sound.art = stage.art; sound.voice = sound.voices[stage.art] || null;
            if (game.boss && !run.rush) progress.meet(run.index); const met = !!run.rush || progress.hasMet(run.index), title = levels.titleOf(stage, met), hint = levels.hintOf(stage, met);
            ui.cardName.textContent = `${stage.no} ${title}`; ui.cardHint.textContent = hint; ui.card.classList.remove('is-clear');
            if (run.index !== run.first && !run.rush) progress.reach(run.index); // a level opened with a code was not walked to
            ui.cardCode.textContent = codeLine(); ui.cardCode.hidden = !codeLine();
            say(`Level ${stage.no}, ${title}. ${hint} ${codeLine()}`);
        } else { stage = null; maze = streets[shape]; game = core.createGame({maze, seed}); sound.art = ''; sound.voice = null; }
        paused = calling = false; sound.wake(); waiting = 0; hud = ''; shownBest = run.rush ? rushBoard.best() : Math.max(best.get(), board?.best() || 0);
        ui.dialog.dataset.state = 'playing'; ui.dialog.dataset.level = stage ? stage.id : '';
        ui.overlay.hidden = true; ui.pause.disabled = false; ui.pause.textContent = 'Pause'; ui.keep.disabled = false; ui.keep.textContent = 'Page colors';
        foe = ''; ui.boss.hidden = !(game.boss || game.mini);
        ui.ready.textContent = 'Mind the step.';
        if (game.finale) (finale = finale || skin.finale.controls({ui, say, note: text => screens.note(text), sound})).start(game); else finale?.stop();
        sound.ambient?.(game.finale ? 'hollow' : stage ? (game.stage || stage).air || (game.stage || stage).art : null, {boss: !!(game.boss || game.mini) && !game.finale && !game.spent, last: !!game.finale || !!game.spent}); // the last one plays its own piece from the start; the street one starts in: a boss level's first has no boss yet
        view.clear(); fitGame(); view.remember(game); showHud(); showMute(); showSwipe();
        ui.stage.focus({preventScroll: true});
        loop.start(); tellAward();
    }

    /* A run earns the code of every later level it reaches. */
    const codeLine = () => { const code = stage && !run?.rush && codes.code(stage.id); return code ? `Code for ${stage.no}: ${code}` : ''; };

    const lunaPlace = title => ui.dialog.dataset.state !== 'over' ? '' : title === 'The end' ? 'ending' : title === 'Game over' && !run.boss ? 'lost' : 'boss'; // she has something to say when a boss fell in this run
    function showOverlay(title, text, buttons, first) {
        ui.title.textContent = title; ui.text.textContent = text;
        for (const name of ['resume', 'continue', 'next', 'call', 'restart', 'new', 'sign', 'quit', 'map', 'scoresButton', 'keep', 'padSwitch', 'view', 'hush', 'sounds', 'calm']) ui[name].hidden = !buttons.includes(name) || (name === 'sounds' && !(volumes && screens)) || (!skin && ['quit', 'map', 'scoresButton', 'keep'].includes(name)) || (name === 'sign' && !entry) || (name === 'keep' && !window.Arcade) || (name === 'view' && !window.ArcadeView);
        ui.new.classList.toggle('glass-btn-primary', first === 'new');
        endTuning(); ui.entry.hidden = ui.skip.hidden = true; ui.actions.hidden = false;
        ui.overlay.hidden = false; ui.overlay.scrollTop = 0;
        ui[first].focus({preventScroll: true});
        window.ArcadeLuna?.visit(ui.overlay, 'amazement', lunaPlace(title));
        // Where the last boss can be called about, and the calls themselves, the plain box stays: that is its trick.
        cover();
    }
    function cover() {
        if (screens) showMenu(game.finale && (!paused || calling || finale?.caller() || finale?.waiting()) ? '' : paused ? 'paused' : 'over');
    }
    /* Music and effects, on a page of their own inside the pause. */
    function openVolume() {
        const back = document.createElement('button'); Object.assign(back, {type: 'button', className: 'glass-btn', textContent: 'Back'}); back.dataset.act = 'back';
        ui.volume.replaceChildren(back, volumes.panel(volumeMoved)); ui.volume.hidden = false; ui.actions.hidden = true; ui.overlay.querySelector('.luna-card')?.remove();
        ui.volume.querySelector('[role="slider"]').focus({preventScroll: true}); showMenu('volume');
    }
    function closeVolume() { endTuning(); ui.actions.hidden = false; ui.sounds.focus({preventScroll: true}); cover(); }
    /* The three letters, on a page of their own. */
    function sign() {
        if (!entry) return;
        if (ui.entry.hidden) { ui.entry.hidden = ui.skip.hidden = false; ui.actions.hidden = true; ui.overlay.querySelector('.luna-card')?.remove(); if (screens?.drawn) screens.cover('initials'); }
        entry.focus();
    }

    const howTo = () => matchMedia('(pointer: coarse)').matches ? padHidden ? 'Swipe anywhere to turn.' : 'Swipe anywhere or use the pad.' : 'Move with the arrow keys or W\u00a0A\u00a0S\u00a0D. Press P to carry on, Esc to close.';
    function pause() {
        const state = ui.dialog.dataset.state;
        if (state === 'scene') { screens.skipScene(); }
        if (!gameOpen || paused || ui.dialog.dataset.state !== 'playing') return;
        paused = true; calling = false; loop.stop(); sound.hush?.(); sound.rest();
        ui.dialog.dataset.state = 'paused'; ui.pause.textContent = 'Resume';
        const how = howTo();
        ui.resume.textContent = 'Resume';
        const someone = finale?.caller();
        if (someone) ui.call.textContent = game.finale.calls ? game.finale.calls === 5 ? 'Call everybody' : 'Call someone else' : 'Call someone';
        const text = someone ? game.finale.calls ? 'The line is still open.' : 'There is a phone here. There was never a phone here.' : finale?.waiting() ? 'They are on their way.' : how;
        const kept = run.rush ? `Boss rush, ${Rush().clock(run.rush.time)}.` : full && !ui.dialog.dataset.view ? `Level ${ui.level.textContent}. ${ui.bestName.textContent} ${ui.best.textContent}.` : ''; // no room for them in the line while playing
        showOverlay('Paused', [!someone && codeLine() && `${codeLine()}.`, kept, text].filter(Boolean).join(' '), someone || finale?.waiting() ? ['resume', ...(someone ? ['call'] : []), 'restart', 'quit', 'map', ...(someone ? [] : ['hush']), 'sounds'] : ['resume', 'restart', 'quit', 'map', 'scoresButton', 'keep', ...(matchMedia('(pointer: coarse)').matches ? ['padSwitch'] : []), 'view', 'hush', 'sounds', 'calm'], 'resume'); // the plain box has room for few
        if (someone) ui.call.focus({preventScroll: true});
    }
    /* Only against the last boss, and only when it cannot be done alone. */
    function callSomeone() {
        const answer = finale?.call();
        if (!answer) return;
        calling = true; sound.wake(); sound.play('ring');
        ui.resume.textContent = 'Hang up';
        say(`You call ${answer.name}. ${answer.line}`);
        showOverlay(answer.name, answer.line, ['resume'], 'resume');
        sound.speak?.(answer.line, answer.who);
    }

    function resume() {
        if (!paused) return;
        endTuning(); sound.hush?.(); paused = calling = false; ui.overlay.hidden = true; ui.pause.textContent = 'Pause'; ui.dialog.dataset.state = 'playing'; hideMenu(); window.Arcade?.full?.ask();
        sound.wake(); (finale?.naming ? ui.stage.querySelector('[data-erase]') : ui.stage).focus({preventScroll: true}); loop.start();
    }

    /* The initials go on the board however the player leaves the end screen. False: these letters are refused. */
    function saveEntry(anyway = false) {
        if (!entry) return true;
        if (entry.save()) return true;
        if (anyway) entry = null;
        else sign();
        return anyway;
    }

    /* Someone who leaves level 256 halfway keeps the score they had when they beat the game. */
    function settle() { const waiting = owed; owed = null; waiting?.save(); }

    function finish(title = 'Game over') {
        owed = null;
        loop.stop(); finale?.stop(); sound.ambient?.(title === 'The end' ? 'theme' : null);
        const {score} = game, where = stage ? stage.no : String(game.level), {rush} = run, board = rush ? rushBoard : table;
        const record = score > 0 && score >= shownBest; if (!rush) best.set(score);
        if (rush) {
            const fresh = rush.won && rushTimes.add(run.difficulty, rush.list, rush.time), time = rushTimes.best(run.difficulty, rush.list);
            rush.record = rush.won ? fresh ? 'Best time' : `Best ${Rush().clock(time)}` : '';
        }
        let text = rush ? `Score: ${score.toLocaleString('en-US')}. ${rush.at === 1 ? '1 boss' : `${rush.at} bosses`} beaten in ${Rush().clock(rush.time)}.${rush.record ? ` ${rush.record}.` : ''}` : `${record ? 'New best score' : 'Score'}: ${score.toLocaleString('en-US')}. You reached level ${where}.${codeLine() ? ` ${codeLine()}.` : ''}`;
        if (board?.qualifies(score)) {
            const details = {score, level: where, difficulty: window.MazeLevels.DIFFICULTIES.find(d => d.key === run.difficulty).name};
            text += ' You made the top ten.';
            entry = window.ArcadeScores.entry({value: board.initials(), onSave(initials) {
                const place = board.add({initials, ...details}), asked = ui.entry.contains(document.activeElement);
                entry = null; ui.entry.hidden = ui.skip.hidden = true; ui.entry.replaceChildren();
                if (asked) openScreen('scores', {place, rush: !!rush});
            }});
            ui.entry.replaceChildren(entry.element);
        }
        showHud(); ended = {title, text, lost: title === 'Game over'};
        say(`${title}. ${text}`); showEnd(); tellAward();
    }
    /* The end screen, also on the way back from the high scores. A lost run may go on as often as the player likes. */
    let ended = null;
    const lost = () => !!ended?.lost && !!stage && ui.dialog.dataset.state !== 'playing' && game?.state === 'over';
    function showEnd() {
        ui.dialog.dataset.state = 'over'; ui.pause.disabled = true; // first: a run that still plays is not lost
        const {title, text} = ended, more = lost();
        if (again) ui.next.textContent = 'One more?';
        showOverlay(title, more ? `${text} Continue from ${game.part > 0 && !run.rush ? 'your last street in ' : ''}${stage.no}. Your score starts again at zero.` : text, [...(more ? ['continue'] : []), ...(again ? ['next'] : []), 'new', 'sign', 'quit', 'map', 'scoresButton', 'keep'], more ? 'continue' : 'new');
    }
    function backToEnd() { hideScreens(); wear(stage.theme); showEnd(); }
    /* The same level again, with all lives and no points. Whoever has lost goes on in the street they had reached; the last boss does not start pretending again. */
    function levelAgain() { if (paused || lost()) begin({rush: run.rush, index: run.index, difficulty: run.difficulty, ...(lost() && {part: game.part || 0, turned: !!game.spent})}); }

    /* A level is done: on to the next one, with a short scene when a new world begins. */
    function cleared() {
        loop.stop();
        if (run.rush) { run.boss = true; nextFight(); return; }
        const levels = window.MazeLevels, following = levels.after(stage), last = stage.id === '6-3', kill = stage === levels.KILL, home = stage.id === '9-3';
        progress.mark(run.index, 0); award(game.boss ? 'boss' : 'first'); progress.clear(run.index, !!game.boss, game.time); if (progress.bosses() === 6) award('bosses');
        if (game.boss) run.boss = true;
        if (!game.caught && !game.boss && !kill) award('calm');
        if (run.difficulty === 'eater') award('eater');
        if (kill) { award('byte'); finish('Level 256 cleared'); return; }
        if (last) award('end');
        if (home) award('home');
        const {place, world} = stage, carry = {score: game.score, lives: game.lives, nextLife: game.nextLife};
        run.index = following.index;
        const tale = stage.pack ? stage.key : world; if (following.place === place || !screens.told(tale)) { startStage(carry); return; } // most worlds of the packs follow one another without a scene
        if (full) { ui.dialog.dataset.state = 'scene'; fillScreen(ui.stage.clientWidth, ui.stage.clientHeight); } // a scene is seen whole
        ui.dialog.dataset.state = 'scene'; ui.pause.disabled = true; ui.boss.hidden = true; ui.card.hidden = ui.cardCode.hidden = true;
        ui.stage.focus({preventScroll: true});
        finale?.stop(); sound.ambient?.('theme');
        // After the real end the score counts; level 256 is there for whoever wants one more.
        screens.scene(tale, home ? () => { again = carry; finish('The end'); } : () => startStage(carry));
    }
    /* After the end: one more level, with everything the player has. The initials wait for the last score. */
    function advance() { if (!again) return; const carry = again; owed = entry; entry = null; again = null; startStage(carry); }

    /* An award counts at once and is told between levels: the latest first, one at a time, none in the first minute of play.
       The very first level is ticked on the list without a word. */
    const prizes = [];
    let played = 0;
    function award(key) {
        const prize = run?.rush ? null : progress?.earn(key);
        if (prize && key !== 'first') prizes.push(prize);
    }
    function tellAward() {
        if (played < 60 || !prizes.length) return;
        sound.play('award'); screens.toast(prizes.pop());
    }

    /* Over a maze that fills its stage the name of a boss lies on the top row: when its owner comes there, it goes to the bottom row. */
    let glance = 0;
    function yieldName() {
        if (!game.boss || ui.boss.hidden || glance-- > 0) return; glance = 9;
        const who = game.ghosts.find(g => g.kind?.boss && g.state !== 'gone'), low = 'low' in ui.boss.dataset; if (!who || full) { delete ui.boss.dataset.low; return; }
        const at = game.position(who), y = maze.deck ? at.y % maze.deck : at.y, near = (low ? 6 : 4) + .5; // it returns only when there is room again
        if (Math.abs(at.x - maze.W / 2) < maze.W * .3 + 2 && y < near) ui.boss.dataset.low = ''; else if (y > near || !low) delete ui.boss.dataset.low;
    }
    function showHud() {
        yieldName();
        const now = `${game.part}|${game.score}|${game.lives}|${game.finale?.lives}|${game.finale?.phase}|${game.level}|${game.state === 'ready'}|${game.state === 'clear'}|${game.boss?.hp}|${game.mini?.hp}|${game.boss?.name}`;
        if (now === hud) return; // touch the page only when something changed
        hud = now;
        ui.score.textContent = game.score.toLocaleString('en-US');
        ui.best.textContent = Math.max(shownBest, game.score).toLocaleString('en-US');
        // The last level's number does not fit in one byte.
        ui.level.textContent = !stage ? game.level : stage.level === 256 ? game.state === 'ready' ? '255' : '00' : stage.no;
        ui.parts.replaceChildren(...Array.from({length: game.parts > 1 ? game.parts : 0}, (_, i) => { const one = document.createElement('i'); one.className = i < game.part ? 'is-done' : i === game.part ? 'is-now' : ''; return one; }));
        const odd = finale?.lives() ?? null, lives = odd ?? game.lives; // the last boss does not respect the counter
        ui.lives.textContent = lives; ui.pips.dataset.count = odd !== null && odd < 1 ? String(odd).replace('-', '\u2212') : '';
        while (ui.pips.children.length > Math.max(0, Math.min(5, lives))) ui.pips.lastChild.remove();
        while (ui.pips.children.length < Math.min(5, lives)) ui.pips.append(document.createElement('i'));
        ui.ready.hidden = game.state !== 'ready';
        ui.card.hidden = !stage || !(game.state === 'ready' && game.deaths === 0 || game.state === 'clear');
        if (game.state === 'clear' && !ui.card.hidden) { ui.card.classList.add('is-clear'); ui.cardName.textContent = stage.boss ? 'Boss beaten' : 'Level clear'; ui.cardHint.textContent = window.MazeVoice.after(stage); ui.cardCode.hidden = true; }
        if (game.boss || game.mini) { // one line for everybody with a name
            const {titles, name = game.ghosts[0].name, hp, max} = game.boss || game.mini; ui.bossName.textContent = titles ? titles[Math.min(titles.length - 1, max - hp)] : name; ui.boss.dataset.form = game.finale?.form || '';
            ui.boss.style.setProperty('--foe', letters(stage.theme)); ui.bossBar.setAttribute('aria-label', `Health: ${hp} of ${max}`);
            const now = game.boss ? 'boss' : game.stage.host; if (foe !== now && ui.card.hidden) { /* the card says the name first */ foe = now; entered = performance.now(); ui.boss.classList.remove('is-new'); void ui.boss.offsetWidth; ui.boss.classList.add('is-new'); } // larger for a moment
            ui.bossBar.replaceChildren(...Array.from({length: max}, (_, i) => { const part = document.createElement('i'); part.className = i < hp ? 'is-full' : ''; return part; }));
        }
        ui.dialog.dataset.score = game.score;
    }

    const NEWS = {
        belts: 'The belts change direction.', shield: 'The shield is gone.', dazzle: 'It cannot see. Snap now.', dazed: 'It is dazed. Take a token and snap now.',
        bowled: 'Like a cork.', knock: 'Somebody knocks.', 'forgot-self': 'Let it go.', swallowed: 'It swallowed you. You are still here.', doubt: 'It doubts that you are there. Part of it goes out.', blocked: 'They stand in the way.',
        short: 'No coins left, and still not enough. The counter wants its number.', refill: 'More coins.',
        lied: 'That was a false token. Your feet are heavy for a moment.', turn: 'Snapping does not work any more.', struck: 'It hit you. It takes something back.', regained: 'It has won a piece back.', knocked: 'It knocks your friend aside for a moment.', fled: 'A letter jumps off its line. It cannot be erased until it is back.'
    };
    const ITEMS = {shield: 'Shield: one free mistake.', magnet: 'Magnet: coins come to you.', freeze: 'Freeze: nobody moves but you.', double: 'Double points.', luna: 'Good Girl: Luna from Lune Synth fetches coins for you.'};
    function hear(event) {
        if (event.type === 'death') { if (!run.rush) best.set(game.score); say(`Caught. ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`); }
        if (event.type === 'part') { // the street has changed under everybody's feet
            view.turn(event.way); maze = game.board; fitGame(); view.remember(game); if (!run.rush) { progress.mark(run.index, event.n); if (game.boss) progress.meet(run.index); }
            ui.boss.hidden = !(game.boss || game.mini); if (!game.finale) sound.ambient?.(stage.air || stage.art, {boss: !!game.boss || !!game.mini}); say(game.mini ? `${game.ghosts[0].name}.` : game.boss ? `${game.boss.name}. ${stage.hint}` : 'The street goes on.');
        }
        if (event.type === 'way-out') say('A home stands open. Go to its door.');
        if (event.type === 'mini-hit') say(`It worked. ${game.mini.hp} to go.`);
        if (event.type === 'mini-down') say('That was the last of it. The way is open.');
        if (event.type === 'level') say(`Level ${game.level}.`);
        if (event.type === 'boss-hit') say(game.finale && game.boss.hp === game.boss.max ? 'Hit. It gets up again as something else.' : `Hit. ${game.boss.name} has ${game.boss.hp} of ${game.boss.max} left.`);
        if (event.type === 'item') { say(ITEMS[event.name]); screens?.note(ITEMS[event.name]); }
        if (event.type === 'nudge') { const tip = 'Take a token. While the boss is wrapped in foil, snap.'; say(tip); screens?.note(tip); }
        if (event.type === 'short') screens?.note('Not enough coins. Try the number.');
        if (NEWS[event.type]) say(NEWS[event.type]);
        const told = event.say || event.note; if (told) { say(told); screens?.note(told); } // what a new world has to tell
        if (event.type === 'fruit' && ++run.fruit === 5) award('fruit');
        if (event.type === 'ghost' && game.combo === 4) award('four');
        if (event.type === 'chain' && event.n >= 60) award('chain');
        if (event.type === 'bowled') award('cork');
        if (event.type === 'forgot-self' && event.points) award('past');
        if (event.type === 'helped' && event.n === 5) award('help');
        if (event.type === 'turn') { if (!run.rush) progress.turn(); if (!game.turned) sound.ambient?.('hollow', {last: true}); }
        if (event.type === 'death' && game.met) { game.met = false; screens?.note('That was you, a moment ago.'); }
        if (game.finale) finale.hear(event);
    }

    function tick(steps, blend, time) {
        for (let i = 0; i < steps; i++) { view.remember(game); game.step(); }
        played += steps * STEP; if (run.rush) run.rush.time += steps * STEP;
        const events = game.events.splice(0);
        for (const event of events) { sound.play(event.type, event.points, event.kind || event.name); view.show(event, game, time); hear(event); }
        if (game.finale) finale.frame(steps);
        showHud();
        view.draw(game, time, blend);
        if (camera && !ui.corner.hidden) camera.frame(game, maze, view.where(game, blend), time, view.held);
        view.watch(time, camera?.on && !ui.corner.hidden && ui.dialog.hasAttribute('data-near') ? camera.part : null);
        if (game.state === 'over') finish();
        else if (game.state === 'won') cleared();
    }

    /* The level map, the high scores and the awards fill the whole panel. */
    function openScreen(name, details) {
        settle(); loop.stop(); endTuning(); paused = calling = false; sound.wake(); entry = null; again = null; if (name !== 'scores') ended = null; finale?.stop(); screens.theme();
        ui.overlay.hidden = true; ui.dialog.dataset.state = 'screen';
        screens.open(name, details);
        ui.dialog.toggleAttribute('data-menu', true); sizeStage(); screens.fit();
    }
    function hideScreens() { ui.screens.hidden = true; ui.screens.replaceChildren(); entry = null; ui.entry.replaceChildren(); }

    /* Every way into the game leads past the warning. */
    function openGame(first = 'title', options) {
        if (gameOpen && !ui.dialog.open) { ui.dialog.addEventListener('close', () => openGame(first, options), {once: true}); return; } // pressed while it is still closing
        if (gameOpen || asking) return;
        asking = true; updateDemo();
        warning.before('maze', () => { asking = false; enterGame(first, options); }, () => { asking = false; updateDemo(); opener.focus({preventScroll: true}); });
    }
    async function enterGame(first, options) {
        if (!ui) build();
        gameOpen = true; updateDemo(); sound.wake();
        // Keep the page still behind the game, without a jump where the scrollbar was.
        const bar = innerWidth - document.documentElement.clientWidth;
        document.documentElement.style.setProperty('--scrollbar-gap', `${bar}px`);
        document.documentElement.classList.add('maze-open');
        clearInterval(padTimer); padTimer = setInterval(readPad, 16);
        window.Arcade?.full?.take(escape, pause); ui.dialog.showModal(); sizeStage();
        if (!skin) {
            ui.dialog.dataset.state = 'loading'; ui.overlay.hidden = true; ui.ready.hidden = false; ui.ready.textContent = 'Loading'; ui.pause.disabled = true;
            ui.stage.focus({preventScroll: true});
            await loadExtras();
            if (!gameOpen) return;
        }
        if (skin && !packs) { ui.dialog.dataset.state = 'loading'; ui.overlay.hidden = true; }
        if (skin) { await loadPacks(); if (!gameOpen) return; }
        if (skin && !screens) {
            table = board = window.ArcadeScores.create({game: 'maze', legacyKey: 'mazeHighScore'});
            rushBoard = window.ArcadeScores.create({game: 'mazeRush'}); rushTimes = window.ArcadeRush.create({game: 'maze'});
            progress = window.MazeProgress.create(undefined, window.MazeLevels.rank, index => window.MazeLevels.isLong(window.MazeLevels.at(index)));
            codes = window.ArcadeCodes.create({game: 'maze', levels: window.MazeLevels.IDS});
            camera = window.createMazeCamera({ui, figures, colourOf: skin.colourOf, canvasOf: figures.canvasOf});
            screens = window.createMazeScreens({kit, skin, ui, board, rushBoard, rushTimes, progress, codes, sound, volumeMoved, still: stillMotion, say, wear, fitGame, close: () => leave(), play: begin, end: backToEnd, loadView,
                /* The run behind a menu, for its drawing. */
                now: () => ({rush: run?.rush ? {at: run.rush.at, clock: Rush().clock(run.rush.time), record: run.rush.record || ''} : null, stage, score: game?.score || 0, best: Math.max(shownBest || 0, board.best()), lost: lost(), won: ui.title.textContent !== 'Game over', code: codeLine().split(': ')[1] || '', frame: ui.dialog.dataset.state === 'screen' ? demoCanvas : ui.canvas}),
                /* The start street lets the machine play by itself: where the purse is, in pixels of the picture, or null. */
                demo(on) { if (on !== showing) { showing = on; updateDemo(); } return demo.position(demo.pac).x; }, setState: state => { ui.dialog.dataset.state = state; }});
        }
        if (first !== 'play' && screens) openScreen(first === 'levels' ? 'map' : 'title', options); else begin();
    }

    function onClosed() {
        loop.stop(); finale?.stop(); sound.ambient?.(null); sound.leave?.(); sound.rest(); clearInterval(padTimer); screens?.stop(); screens?.hide(); showing = false; ui.dialog.removeAttribute('data-menu');
        if (game && run && !run.rush) best.set(game.score);
        settle(); endTuning(); gameOpen = false; paused = calling = false; game = null; maze = null; entry = null; again = null;
        document.documentElement.classList.remove('maze-open'); window.Arcade?.full?.leave();
        wear(null);
        updateDemo();
        opener.focus({preventScroll: true});
    }

    let opener = playButton;
    const levelsButton = document.getElementById('maze-levels');
    playButton.addEventListener('click', () => { opener = playButton; openGame(); });
    levelsButton?.addEventListener('click', () => { opener = levelsButton; openGame('levels'); });
    window.MazeGame = {
        start() { opener = playButton; openGame('play'); }, levels(options) { opener = options ? playButton : levelsButton || playButton; openGame(options ? 'title' : 'levels', options); },
        stop() { if (gameOpen) ui.dialog.close(); }, close() { this.stop(); },
        /* One level by its id: the way in to worlds that are not on the map yet. */
        async practise(id, options) { await loadExtras(); await loadPacks(); if (!gameOpen) { openGame('levels'); while (!gameOpen || ui.dialog.dataset.state !== 'screen') await new Promise(done => setTimeout(done, 30)); } /* somebody presses Continue on the warning first */ begin({index: window.MazeLevels.find(id).index, ...options}); },
        attract(on = true) { demoWanted = !!on; updateDemo(); },
        ready: loadExtras, get open() { return gameOpen; }, get game() { return game; }
    };
})();
