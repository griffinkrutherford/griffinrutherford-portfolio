/*
 * The maze game's other screens: the level map, high scores, awards, and the short scenes between worlds.
 * js/pacman.js opens them inside its dialog and passes the keys on.
 */
window.createMazeScreens = function (game) {
    'use strict';
    const {kit, skin, ui, board, progress, sound, still, say, wear, close, play, setState} = game;
    const {WORLDS, STAGES, KILL, ALL, DIFFICULTIES, maze: mazeOf} = window.MazeLevels, {art} = kit, {RIGHT, LEFT} = window.PacmanCore;
    const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
    const button = (text, action, className = '') => { const node = el('button', `glass-btn ${className}`, text); node.type = 'button'; node.addEventListener('click', action); return node; };
    const picture = (source, scale = 2) => { const c = el('canvas', 'maze-picture'); c.width = source.width; c.height = source.height; c.style.width = `${source.width * scale}px`; c.style.height = `${source.height * scale}px`; c.getContext('2d').drawImage(source, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
    const points = n => n.toLocaleString('en-US');

    let shown = '', secret = false, picked = null, typed = '';

    const head = (title, ...tools) => {
        const bar = el('div', 'maze-screen-head'), name = el('h3', '', title), box = el('div', 'maze-tools');
        box.append(...tools); bar.append(name, box); return bar;
    };

    /* ---------- The level map ---------- */

    const isOpen = stage => (stage === KILL && secret) || progress.isOpen(stage.index);
    const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

    /* A world's own maze, three pixels to a tile. */
    function plan(stage) {
        const maze = mazeOf(stage), colours = skin.palette(stage), canvas = el('canvas', 'maze-plan'), S = 3;
        canvas.width = maze.W * S; canvas.height = maze.H * S; canvas.setAttribute('aria-hidden', 'true');
        const c = canvas.getContext('2d'), solid = (x, y) => maze.rows[y]?.[x] === '#';
        c.fillStyle = '#07040f'; c.fillRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
            const t = maze.id(x, y);
            if (solid(x, y)) {
                c.fillStyle = colours.body; c.fillRect(x * S, y * S, S, S);
                c.fillStyle = colours.light; if (!solid(x, y - 1)) c.fillRect(x * S, y * S, S, 1);
            } else if (maze.ice[t]) { c.fillStyle = '#23476e'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.belt[t]) { c.fillStyle = '#4a4433'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.gate[t]) { c.fillStyle = stage.rule === 'soft' ? colours.dark : maze.gate[t] === 1 ? '#f0b84a' : '#7fd8ff'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.portal[t] >= 0) { c.fillStyle = maze.rows[y][x] === 'A' ? '#ffb01f' : '#3ce6d0'; c.fillRect(x * S, y * S, S, S); }
            if (maze.pellets[t]) { c.fillStyle = colours.dot; c.fillRect(x * S + 1, y * S + 1, maze.pellets[t], maze.pellets[t]); }
        }
        if (stage === KILL) c.drawImage(skin.noise(maze, 1), 0, 0, canvas.width, canvas.height);
        return canvas;
    }
    const plans = new Map(), planOf = stage => { if (!plans.has(stage)) plans.set(stage, plan(stage)); return plans.get(stage); };

    function stageButton(stage) {
        const node = el('button', 'maze-level'), done = progress.isCleared(stage.index), best = progress.best(stage.index), time = progress.time(stage.index);
        node.type = 'button'; node.dataset.level = stage.id;
        node.classList.add(done ? 'is-cleared' : 'is-open');
        node.append(el('b', '', stage.id), el('span', 'maze-level-state', done ? time ? clock(time) : 'Cleared' : stage.boss ? 'Boss' : 'Open'));
        node.setAttribute('aria-label', `${stage.id}, ${stage.name}${stage.boss ? ', boss' : ''}${done ? `, cleared${time ? ` in ${clock(time)}` : ''}` : ''}${best ? `, practice best ${points(best)}` : ''}`);
        node.addEventListener('focus', () => pick(stage));
        node.addEventListener('click', () => { pick(stage); if (matchMedia('(pointer: coarse)').matches) return; practise(); });
        return node;
    }

    let detail = null;
    function pick(stage) {
        picked = stage;
        ui.screens.querySelectorAll('.maze-level').forEach(node => node.classList.toggle('is-picked', node.dataset.level === stage.id));
        const best = progress.best(stage.index), time = progress.time(stage.index);
        detail.name.textContent = `${stage.id} ${stage.name}`; detail.hint.textContent = stage.hint;
        detail.best.textContent = `Practice best: ${best ? points(best) : 'none yet'}${time ? `. Best time in a game: ${clock(time)}` : ''}`;
        detail.cast.replaceChildren(...stage.cast.filter(kind => !kind.partner).map(kind => {
            const who = el('li'), face = picture(skin.face(kind), kind.boss ? 1.5 : 2);
            if (!kind.boss) face.getContext('2d').drawImage(art.eyes[RIGHT], 2, 4);
            who.append(face, el('span', '', kind.nick)); who.title = kind.note || ''; return who;
        }));
        detail.box.style.setProperty('--world', stage.theme.primary);
    }
    const practise = () => { if (picked && isOpen(picked)) play({practice: true, index: picked.index, difficulty: progress.difficulty}); };

    function map({focus} = {}) {
        const world = (name, number, stages) => {
            const box = el('section', 'maze-world'), title = el('h4'), badge = el('span', 'maze-badge', String(number)), row = el('div', 'maze-levels');
            badge.addEventListener('click', () => type(String(number))); // the hidden way in, for fingers
            title.append(badge, el('span', '', name)); row.append(...stages.map(stageButton));
            box.style.setProperty('--world', stages[0].theme.primary); box.style.setProperty('--world-2', stages[0].theme.secondary);
            box.append(planOf(stages[0]), title, row);
            return box;
        };
        const grid = el('div', 'maze-worlds');
        WORLDS.forEach((w, i) => { const box = world(w.name, i + 1, STAGES.slice(i * 3, i * 3 + 3)); box.classList.toggle('is-dream', i > 5); grid.append(box); });
        if (isOpen(KILL)) { const last = world(KILL.name, '256', [KILL]); last.classList.add('is-last'); grid.append(last); }

        const box = el('div', 'maze-detail'), about = el('div', 'maze-about'), modes = el('div', 'maze-modes'), act = el('div', 'maze-detail-actions'), start = el('div', 'maze-start'), base = el('div', 'maze-base');
        detail = {box, name: el('p', 'maze-detail-name'), hint: el('p'), best: el('p', 'maze-detail-best'), cast: el('ul', 'maze-cast'), practice: button('Practice level', practise)};
        about.append(detail.name, detail.hint, detail.best);
        modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', 'Difficulty');
        const note = el('p', 'maze-mode-note');
        for (const mode of DIFFICULTIES) {
            const node = button(mode.name, () => { progress.difficulty = mode.key; mark(); say(`${mode.name}. ${mode.note}`); }, 'maze-mode');
            node.dataset.mode = mode.key; modes.append(node);
        }
        const mark = () => { modes.querySelectorAll('button').forEach(node => node.setAttribute('aria-pressed', String(node.dataset.mode === progress.difficulty))); note.textContent = DIFFICULTIES.find(d => d.key === progress.difficulty).note; };
        mark();
        const fresh = button('New game', () => play({difficulty: progress.difficulty}), 'glass-btn-primary');
        fresh.setAttribute('aria-describedby', 'maze-count-note');
        act.append(fresh, note);
        const rule = el('p', 'maze-count-note', 'New game starts at 1-1 and counts for the high scores. Practice on any level does not count.');
        rule.id = 'maze-count-note';
        start.append(modes, act, rule);
        box.append(about, detail.cast, detail.practice);
        base.append(box, start);
        ui.screens.append(head('Levels', button('Scores', () => open('scores')), button('Awards', () => open('awards')), button('Close', close)), grid, base);
        // The arrows that lead to the other games.
        if (window.Arcade) { const games = el('div', 'arcade-bar maze-games'); ui.screens.firstChild.firstChild.after(games); window.Arcade.selector(games, 'maze'); }
        const first = picked && isOpen(picked) ? picked : ALL[progress.open === KILL.index ? KILL.index - 1 : progress.open];
        pick(first);
        const node = ui.screens.querySelector(`[data-level="${first.id}"]`);
        const arrow = focus && ui.screens.querySelector(`.maze-games [data-step="${focus === 'previous' ? -1 : 1}"]`);
        if (arrow) { arrow.focus({preventScroll: true}); return; }
        node.focus({preventScroll: true}); node.closest('.maze-world').scrollIntoView({block: 'nearest'});
    }

    /* 2, 5, 6: typed, or tapped on the world numbers. */
    function type(digit) {
        typed = (typed + digit).slice(-3);
        if (typed !== '256' || isOpen(KILL)) return;
        secret = true; picked = KILL; typed = '';
        sound.play('overflow'); open('map'); say('Level 256 is open for practice.'); note('256 KB ought to be enough.');
    }

    /* ---------- Scores and awards ---------- */

    function scores({place = 0} = {}) {
        const tools = el('div', 'maze-board-tools');
        const usual = () => { tools.replaceChildren(button('Clear scores', ask)); tools.firstChild.disabled = !board.list().length; };
        const ask = () => {
            const yes = button('Yes, clear', () => { board.clear(); usual(); fill(0); say('High scores cleared.'); back.focus(); }), no = button('No', () => { usual(); tools.firstChild.focus(); });
            tools.replaceChildren(el('p', '', 'Clear all high scores on this device?'), yes, no); no.focus();
        };
        const list = el('div'), fill = at => list.replaceChildren(window.ArcadeScores.table(board.list(), {place: at}));
        const back = button('Levels', () => open('map'));
        usual(); fill(place);
        const again = button('New game', () => play({difficulty: progress.difficulty}), 'glass-btn-primary');
        ui.screens.append(head('High scores', back, button('Close', close)), list, tools, again);
        again.classList.add('maze-again');
        again.focus({preventScroll: true});
        if (place) say(`Saved. You are number ${place}.`);
    }

    function awards() {
        const all = progress.list(), list = el('ul', 'maze-awards'), back = button('Levels', () => open('map'));
        for (const prize of all) {
            const item = el('li', prize.done ? 'is-done' : ''), words = el('div');
            words.append(el('b', '', prize.name), el('p', '', prize.note));
            item.append(picture(prize.done ? art.fruit.star : kit.sprite(kit.pixels.FRUIT.star, new Proxy({}, {get: () => '#3a3350'})), 2), words, el('span', 'visually-hidden', prize.done ? 'Earned' : 'Not yet earned'));
            list.append(item);
        }
        ui.screens.append(head(`Awards ${all.filter(p => p.done).length} of ${all.length}`, back, button('Close', close)), list);
        back.focus({preventScroll: true});
    }

    function open(name, details) {
        stop(); shown = name; setState('screen'); wear(null);
        ui.screens.hidden = false; ui.screens.replaceChildren(); ui.screens.dataset.screen = name; ui.screens.scrollTop = 0;
        ({map, scores, awards})[name](details);
    }

    function key(event) {
        const pressed = event.key.toLowerCase();
        if (shown === 'map' && /^\d$/.test(pressed)) { type(pressed); return; }
        const way = {arrowup: [0, -1], arrowdown: [0, 1], arrowleft: [-1, 0], arrowright: [1, 0]}[pressed];
        if (!way) return;
        event.preventDefault();
        // The nearest button in that direction.
        const now = document.activeElement.getBoundingClientRect(), from = {x: now.left + now.width / 2, y: now.top + now.height / 2};
        let best = null, least = Infinity;
        for (const node of ui.screens.querySelectorAll('button:not(:disabled)')) {
            const box = node.getBoundingClientRect(), dx = box.left + box.width / 2 - from.x, dy = box.top + box.height / 2 - from.y, along = dx * way[0] + dy * way[1], across = Math.abs(dx * way[1] + dy * way[0]);
            if (node === document.activeElement || along < 4) continue;
            const far = along + across * 2.5;
            if (far < least) { least = far; best = node; }
        }
        best?.focus();
    }

    /* Back to the map from the other screens; false when there is nothing to go back to. */
    const back = () => { if (shown === 'map') return false; open('map'); return true; };

    /* ---------- Small notes over the maze ---------- */

    let toastTimer = 0;
    function note(text, title = '', image = null) {
        ui.dialog.querySelector('.maze-toast')?.remove();
        const box = el('div', 'maze-toast'), words = el('div');
        if (title) words.append(el('b', '', title));
        words.append(el('span', '', text));
        if (image) box.append(image);
        box.append(words); ui.dialog.querySelector('.maze-panel').append(box);
        clearTimeout(toastTimer); toastTimer = setTimeout(() => box.remove(), 3200);
    }
    function toast(prize) { note(prize.note, `Award: ${prize.name}`, picture(art.fruit.star, 2)); say(`Award: ${prize.name}. ${prize.note}`); }

    /* ---------- Scenes between the worlds ---------- */

    let frame = 0, finishScene = null;
    const SCENES = [
        {title: 'Act 1. The deposit', text: 'He will not be giving it back.', draw(d, t) {
            // The Landlord chases the runner off; then the runner comes back with a bright pellet.
            if (t < 0.45) { const x = d.w + 20 - t / 0.45 * (d.w + 90); d.pac(x, LEFT); d.boss(0, x + 44); }
            else { const x = -60 + (t - 0.45) / 0.55 * (d.w + 130); d.boss(0, x + 40, 0, true); d.pac(x, RIGHT); }
        }},
        {title: 'Act 2. Traction', text: 'Some of us bought skates.', draw(d, t) {
            d.c.fillStyle = '#9fd8ff'; d.c.fillRect(0, d.y + 9, d.w, 1); d.c.fillStyle = '#1d3c60'; d.c.fillRect(0, d.y + 10, d.w, 6);
            for (let i = 0; i < 4; i++) { const x = d.w + 30 - t * (d.w + 150) + i * 17; d.ghost(i, x, Math.round(Math.sin(t * 30 + i * 2) * 2), LEFT); }
            d.pac(-30 + Math.max(0, t - 0.3) / 0.7 * (d.w + 70), Math.floor(t * 40) % 8 < 4 || t < 0.3 ? RIGHT : LEFT, -Math.round(Math.abs(Math.sin(t * 12)) * 8));
        }},
        {title: 'Act 3. Who turned that on?', text: 'It was going to be a surprise party.', draw(d, t) {
            const lit = t > 0.55;
            if (lit) { d.c.fillStyle = '#2a1c10'; d.c.fillRect(0, 0, d.w, d.h); d.put(skin.fruit.bulb, d.w / 2, 24); }
            for (let i = 0; i < 5; i++) { const x = d.w * (i + 0.7) / 5.4, hop = lit ? -Math.round(Math.abs(Math.sin(t * 40 + i)) * 5) : 0; if (Math.abs(i - 2) < 0.5) { if (lit) d.pac(x, RIGHT, hop); } else if (lit) d.ghost(i > 2 ? i - 1 : i, x, hop, x < d.w / 2 ? RIGHT : LEFT); else if ((t * 7 + i * 0.7) % 2 > 0.15) d.put(art.eyes[(Math.floor(t * 7 + i * 0.7) + i) % 2 ? RIGHT : LEFT], x, d.y); } // eyes in the dark, blinking and looking about
        }},
        {title: 'Act 4. Clocking out', text: 'Twelve hours on the belt. Moved: zero tiles.', draw(d, t) {
            d.c.fillStyle = '#2b2836'; d.c.fillRect(0, d.y + 8, d.w, 8); d.c.fillStyle = '#c79a12';
            const shift = Math.floor(t * (t < 0.6 ? 260 : -380)) % 12; for (let x = -12; x < d.w + 12; x += 12) d.c.fillRect(x - shift, d.y + 11, 5, 2);
            if (t < 0.6) { d.pac(d.w / 2, RIGHT); d.ghost(1, d.w / 2 - 34, 0, RIGHT); d.boss(3, d.w + 20 - t / 0.6 * 60, -3); } else { const k = (t - 0.6) / 0.4; d.pac(d.w / 2 + k * d.w * 0.8, RIGHT); d.ghost(1, d.w / 2 - 34 + k * d.w * 0.8, 0, RIGHT); d.boss(3, d.w - 40 + k * 160, -3); }
        }},
        {title: 'Act 5. One small hop', text: 'The dots float up here. So does everybody else.', draw(d, t) {
            for (let i = 0; i < 40; i++) { d.c.fillStyle = i % 3 ? '#5b5a86' : '#c9c8ff'; d.c.fillRect((i * 67) % d.w, (i * 41) % (d.y - 6), 1, 1); }
            d.c.fillStyle = '#4b4a78'; for (let x = 0; x < d.w; x++) d.c.fillRect(x, d.y + 9 + Math.round(Math.sin(x / 13) * 1.5), 1, 12);
            d.put(skin.bosses[5].normal, d.w - 34, 30);
            const hop = k => -Math.round(Math.abs(Math.sin(k)) * 34);
            d.pac(-10 + t * (d.w + 60), RIGHT, hop(t * 13)); d.put(skin.small[0], -44 + t * (d.w + 60), d.y + hop(t * 13 - 0.7)); d.put(skin.small[0], -62 + t * (d.w + 60), d.y + hop(t * 13 - 1.2));
        }},
        {title: 'The end', text: 'Everybody goes home at closing time. The counter keeps counting.', long: true, draw(d, t) {
            const walk = d.w + 60 - t * (d.w + 330);
            for (let i = 0; i < 7; i++) d.boss(i, walk + 70 + i * 28, i % 2 ? -Math.round(Math.abs(Math.sin(t * 60)) * 3) : -Math.round(Math.abs(Math.cos(t * 60)) * 3));
            for (let i = 0; i < 4; i++) d.ghost(i, walk - 12 + i * 17, 0, LEFT);
            d.pac(walk - 36, LEFT);
            if (t > 0.88) d.pac(-10 + (t - 0.88) / 0.12 * (d.w / 2 + 10), RIGHT); // somebody forgot the lights
        }}
    ];

    function scene(index, done) {
        stop();
        const show = SCENES[index], canvas = ui.canvas, c = canvas.getContext('2d'), length = still.matches ? 3.5 : show.long ? 11 : 7, begun = performance.now();
        ui.cardName.textContent = show.title; ui.cardHint.textContent = show.text; ui.card.hidden = false; ui.card.classList.add('is-scene');
        say(`${show.title}. ${show.text} Press any key to go on.`);
        sound.play('start');
        finishScene = () => { stop(); done(); };
        const w = canvas.width, h = canvas.height, y = Math.round(h * 0.62);
        const put = (image, x, at) => c.drawImage(image, Math.round(x - image.width / 2), Math.round(at - image.height / 2));
        const d = {c, w, h, y, put, time: 0,
            pac: (x, dir, dy = 0) => put(art.pac[dir][[0, 1, 2, 1][Math.floor(d.time * 14) % 4]], x, y + dy),
            ghost(look, x, dy, dir) { put(art.ghosts[look][Math.floor(d.time * 7) % 2], x, y + dy); put(art.eyes[dir], x, y + dy - 1); },
            boss: (look, x, dy = 0, blue = false) => put(skin.bosses[look][blue ? 'blue' : 'normal'], x, y - 4 + dy)};
        const paint = now => {
            d.time = Math.max(0, (now - begun) / 1000); // the first frame can carry a time from before the scene began
            c.fillStyle = '#07040f'; c.fillRect(0, 0, w, h);
            show.draw(d, still.matches ? 0.62 : Math.min(1, d.time / length));
            if (d.time >= length) finishScene(); else frame = requestAnimationFrame(paint);
        };
        frame = requestAnimationFrame(paint);
    }
    const skipScene = () => finishScene?.();
    function stop() {
        cancelAnimationFrame(frame); frame = 0; finishScene = null;
        ui.card.classList.remove('is-scene'); ui.dialog.querySelector('.maze-toast')?.remove();
    }

    return {open, key, back, scene, skipScene, stop, toast, note};
};
