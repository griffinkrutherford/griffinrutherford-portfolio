/*
 * The maze game's other screens: the start street, difficulty, the level map, high scores, awards, and the short scenes between worlds.
 * They are written here as plain page; js/maze-menu.js draws them and js/arcade-menu.js lays the buttons over the drawing.
 * js/pacman.js opens them inside its dialog and passes the keys on.
 */
window.createMazeScreens = function (game) {
    'use strict';
    const {kit, skin, ui, board, progress, codes, sound, volumeMoved, still, say, wear, close, play, end, setState, now, demo} = game;
    const {WORLDS, STAGES, KILL, ALL, DIFFICULTIES} = window.MazeLevels, {art} = kit, {RIGHT, LEFT} = window.PacmanCore;
    const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
    const button = (text, action, className = '') => { const node = el('button', `glass-btn ${className}`, text); node.type = 'button'; node.addEventListener('click', action); return node; };
    const picture = (source, scale = 1) => { const c = el('canvas', 'maze-picture'); c.width = source.width; c.height = source.height; c.style.width = `calc(var(--u) * ${source.width * scale})`; c.style.height = `calc(var(--u) * ${source.height * scale})`; c.getContext('2d').drawImage(source, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; };
    const points = n => n.toLocaleString('en-US');

    let shown = '', secret = false, picked = null, typed = '';

    const head = (title, ...tools) => {
        const bar = el('div', 'maze-screen-head'), name = el('h3', '', title), box = el('div', 'maze-tools');
        box.append(...tools); bar.append(name, box); return bar;
    };

    /* ---------- The level map ---------- */

    const isOpen = stage => stage === KILL ? secret || progress.killOpen() : codes.isOpen(stage.id);
    const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

    function stageButton(stage) {
        const node = el('button', 'maze-level'), done = progress.isCleared(stage.index), time = progress.time(stage.index);
        node.type = 'button'; node.dataset.act = 'stop'; node.dataset.level = node.dataset.value = stage.id;
        if (!isOpen(stage)) {
            node.disabled = true; node.classList.add('is-locked'); node.append(el('b', '', stage.id), el('span', 'maze-level-state', 'Locked'));
            node.setAttribute('aria-label', `${stage.id}, locked. It needs a code.`); return node;
        }
        node.classList.add(done ? 'is-cleared' : 'is-open');
        node.append(el('b', '', stage.id), el('span', 'maze-level-state', done ? time ? clock(time) : 'Done' : stage.boss ? 'Boss' : 'Open'));
        node.setAttribute('aria-label', `${stage.id}, ${stage.name}${stage.boss ? ', boss' : ''}${done ? `, cleared${time ? ` in ${clock(time)}` : ''}` : ''}`);
        node.addEventListener('focus', () => pick(stage));
        return node;
    }

    /* Every small picture starts on a whole device pixel, like the game. The panel grows as it opens, so once more when it stands still. */
    function align() { const snap = window.Arcade?.pixels?.snap; if (snap && !ui.screens.hidden) for (const small of ui.screens.querySelectorAll('canvas')) snap(small); }
    ui.screens.parentElement.addEventListener('animationend', align); addEventListener('resize', align); window.Arcade?.pixels?.onChange(align);

    let detail = null, aimed = null; // aimed: the level that was chosen when a finger came down. The first tap on another one only chooses it
    ui.screens.addEventListener('pointerdown', () => { aimed = picked; }, true); ui.screens.addEventListener('keydown', () => { aimed = null; }, true);
    const people = stage => stage.cast.filter(kind => !kind.partner);
    function pick(stage) {
        picked = stage;
        ui.screens.querySelectorAll('.maze-level').forEach(node => node.classList.toggle('is-picked', node.dataset.level === stage.id));
        const time = progress.time(stage.index);
        detail.name.textContent = `${stage.id} ${stage.name}`; detail.hint.textContent = stage.hint;
        detail.best.textContent = time ? `Best time: ${clock(time)}` : 'Not cleared yet';
        detail.cast.replaceChildren(...people(stage).map(kind => el('li', '', `${kind.nick}. ${kind.note || ''}`)));
        detail.hang.hidden = stage === KILL; detail.hang.setAttribute('aria-pressed', String(home.id === stage.id));
    }
    const go = () => { if (picked && isOpen(picked)) play({index: picked.index, difficulty: progress.difficulty}); };
    const start = act => { const node = button({play: 'Play', modes: 'Difficulty', map: 'Levels', scores: 'High scores', more: 'More', title: 'Back', awards: 'Awards', street: '', hang: 'Home street', from: 'Start', continue: 'Continue', end: 'Back', clear: 'Clear scores', yes: 'Yes, clear', no: 'No', pad: '', sound: '', volume: 'Sound', warning: 'Seizure warning', app: window.ArcadeApp?.offer}[act]); node.dataset.act = act; return node; };

    /* ---------- The start street, and what stands on it ---------- */

    const byId = id => STAGES.find(stage => stage.id === id), furthest = () => STAGES.filter(s => isOpen(s) && s.index <= progress.open).at(-1);
    const home = window.ArcadeMenu.createHome({key: 'mazeHome', open: () => STAGES.filter(isOpen).map(s => s.id), reached: () => furthest()?.id});
    const homeName = () => WORLDS[byId(home.id).world].name;

    function title({focus} = {}) {
        const games = el('div', 'arcade-bar maze-games'), first = start('play'), street = start('street');
        street.textContent = `Home street: ${homeName()}`; street.hidden = new Set(STAGES.filter(isOpen).map(s => s.world)).size < 2;
        ui.screens.append(el('h3', '', 'aMAZEment'), games, first, ...['modes', 'map', 'scores', 'more'].map(start), street);
        if (window.Arcade) window.Arcade.selector(games, 'maze'); else games.remove();
        (focus && games.querySelector(`[data-step="${focus === 'previous' ? -1 : 1}"]`) || first).focus({preventScroll: true});
    }
    function modes() {
        const group = el('div', 'maze-modes'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Difficulty');
        for (const mode of DIFFICULTIES) {
            const node = button(mode.name); node.dataset.act = 'mode'; node.dataset.mode = node.dataset.value = mode.key;
            node.setAttribute('aria-pressed', String(mode.key === progress.difficulty)); node.append(el('span', 'visually-hidden', `. ${mode.note}`)); group.append(node);
        }
        ui.screens.append(el('h3', '', 'Difficulty'), group, start('title'));
        group.querySelector('[aria-pressed="true"]').focus({preventScroll: true});
    }
    function more(from) {
        const all = progress.list(), prizes = start('awards'), pad = start('pad'), hush = start('sound'); hush.textContent = sound.muted ? 'Unmute' : 'Mute';
        prizes.append(` ${all.filter(p => p.done).length}/${all.length}`); pad.textContent = ui.padSwitch.textContent; pad.hidden = !coarse.matches;
        ui.screens.append(el('h3', '', 'More'), prizes, pad, hush, ...(window.ArcadeVolume ? [start('volume')] : []), start('warning'), ...(window.ArcadeApp?.offer ? [start('app')] : []), start('title')); (from && ui.screens.querySelector(`[data-act="${from}"]`) || prizes).focus({preventScroll: true});
    }

    function map() {
        const world = (name, stages) => { const box = el('section', 'maze-world'), row = el('div', 'maze-levels'); row.append(...stages.map(stageButton)); box.append(el('h4', '', name), row); return box; };
        const grid = el('div', 'maze-worlds');
        WORLDS.forEach((w, i) => { const stages = STAGES.slice(i * 3, i * 3 + 3); if (stages.some(isOpen)) grid.append(world(w.name, stages)); });
        // Nothing says how many worlds there are, only that there is something.
        if (!isOpen(STAGES.at(-1))) { const locked = el('section', 'maze-world is-locked'); locked.append(el('p', '', 'It needs a code.')); grid.append(locked); }
        if (isOpen(KILL)) grid.append(world(KILL.name, [KILL]));
        const box = el('div', 'maze-detail');
        detail = {name: el('p', 'maze-detail-name'), hint: el('p'), best: el('p', 'maze-detail-best'), cast: el('ul', 'maze-cast'), hang: start('hang')};
        box.append(detail.name, detail.hint, detail.best, detail.cast, start('from'), detail.hang, el('p', '', 'A run may start on any open level. Its score starts at zero.'));
        ui.screens.append(el('h3', '', 'Levels'), start('title'), grid, box, window.ArcadeCodes.form(unlock).element);
        pick(picked && isOpen(picked) ? picked : furthest());
        ui.screens.querySelector(`[data-level="${picked.id}"]`).focus({preventScroll: true});
        window.ArcadeLuna?.visit(ui.screens, 'amazement', 'map');
    }

    /* A button of these screens was pressed. */
    function act(name, value) {
        if (name === 'play') play({difficulty: progress.difficulty});
        else if (name === 'title') { if (['awards', 'volume'].includes(shown)) open('more', shown); else open('title'); }
        else if (['modes', 'more', 'awards', 'volume'].includes(name)) open(name);
        else if (name === 'warning') window.ArcadeWarning.read('maze');
        else if (name === 'app') window.ArcadeApp.page();
        else if (name === 'mode') { progress.difficulty = value; const mode = DIFFICULTIES.find(d => d.key === value); open('title'); say(`${mode.name}. ${mode.note}`); }
        else if (name === 'street') { home.turn(id => byId(id).world); ui.screens.querySelector('[data-act="street"]').textContent = `Home street: ${homeName()}`; theme(); menu.refresh(); say(homeName()); }
        else if (name === 'hang') { home.set(picked.id); detail.hang.setAttribute('aria-pressed', 'true'); menu.refresh(); say(`The start screen is now on ${WORLDS[picked.world].name}.`); }
        else if (name === 'from') go();
        else if (name === 'end') end();
        else if (name === 'stop') { const stage = ALL.find(s => s.id === value), before = aimed || picked; aimed = null; if (stage === before) go(); else { pick(stage); menu.refresh(); ui.screens.querySelector(`[data-level="${stage.id}"]`).focus({preventScroll: true}); } }
        else if (name === 'clear') scores({ask: true});
        else if (name === 'yes') { board.clear(); say('High scores cleared.'); scores(); }
        else if (name === 'no') scores();
    }
    const theme = () => sound.ambient?.(home.picked ? byId(home.id).art : 'theme');

    /* ---------- How they look ---------- */

    const coarse = matchMedia('(pointer: coarse)'), looks = new Map();
    const streetOf = stage => { if (!looks.has(stage)) looks.set(stage, window.MazeMenu.streetOf(stage, skin.palette(stage))); return looks.get(stage); };
    /* What the drawings ask about. */
    function info() {
        const state = now(), open = WORLDS.map((w, i) => ({name: w.name, stages: STAGES.slice(i * 3, i * 3 + 3)})).filter(w => w.stages.some(isOpen)); if (isOpen(KILL)) open.push({name: KILL.name, stages: [KILL]});
        return {
            ...state, muted: () => sound.muted, streetOf, home: byId(home.id), difficulty: progress.difficulty, difficulties: DIFFICULTIES.map(({key, name, note}) => ({id: key, name, note})), more: !isOpen(STAGES.at(-1)), rows: board.list(), place, touch: coarse.matches, demo,
            worlds: open.map(({name, stages}) => ({name, roof: stages[0].theme.primary, stops: stages.map(s => ({id: s.id, name: s.name, boss: !!s.boss, open: isOpen(s), cleared: progress.isCleared(s.index), cast: people(s).filter(kind => !kind.boss).map(kind => kind.look), facts: [progress.time(s.index) && `Time ${clock(progress.time(s.index))}`].filter(Boolean)}))})),
            get chosen() { return picked?.id; }, choose(id) { pick(ALL.find(s => s.id === id)); }
        };
    }
    const drawn = (screen, change) => window.ArcadeMenu.create({screen, motion: window.ArcadeWarning.motion('maze'), look: window.MazeMenu.create({figures: kit.figures}), info, frame: () => window.MazeMenu.frame(ui.stage), cue: () => sound.play('menu'), change});
    const menu = drawn(ui.screens, (by, name) => { if (name === 'title') window.Arcade?.change('maze', window.Arcade.neighbour('maze', by), by); }), pane = drawn(ui.overlay);

    window.MazeMenu.plate(ui.card, ui.canvas);

    function unlock(text) {
        if (text.trim() === '256') { picked = KILL; if (isOpen(KILL)) open('map'); else [...'256'].forEach(type); return ''; }
        const id = codes.enter(text);
        if (!id) return text.trim() ? 'That code opens nothing.' : 'Type a code first.';
        picked = STAGES.find(s => s.id === id);
        sound.play('award'); open('map'); say(`Every level up to ${id} is open.`); note(`Every level up to ${id} is open.`, 'Code accepted');
        return '';
    }

    /* 2, 5, 6, typed on the map or into the code field. */
    function type(digit) {
        typed = (typed + digit).slice(-3);
        if (typed !== '256' || isOpen(KILL)) return;
        secret = true; picked = KILL; typed = '';
        sound.play('overflow'); open('map'); say('Level 256 is open.'); note('256 KB ought to be enough.');
    }

    /* ---------- Scores and awards ---------- */

    let place = 0;
    function scores({place: at = 0, ask = false} = {}) {
        place = at; ui.screens.replaceChildren();
        const {lost} = now(), again = start(lost ? 'continue' : 'play'), empty = !board.list().length, tools = ask ? [el('p', 'maze-ask', 'Clear all high scores on this device?'), start('yes'), start('no')] : [again, start('clear')];
        if (!ask) tools[1].hidden = empty;
        ui.screens.append(el('h3', '', 'High scores'), start(lost ? 'end' : 'title'), window.ArcadeScores.table(board.list(), {place}), ...tools);
        tools.at(ask ? -1 : 0).focus({preventScroll: true});
        if (menu.m.name === 'scores') menu.show('scores');
        if (place) say(`Saved. You are number ${place}.`);
    }

    function volume() {
        ui.screens.append(el('h3', '', 'Sound'), start('title'), window.ArcadeVolume.panel(volumeMoved)); ui.screens.querySelector('[role="slider"]').focus({preventScroll: true});
    }

    function awards() {
        const all = progress.list(), list = el('ul', 'maze-awards'), back = start('title');
        for (const prize of all) {
            const item = el('li', prize.done ? 'is-done' : ''), words = el('div');
            const name = el('button', 'maze-award'); Object.assign(name, {type: 'button'}); Object.assign(name.dataset, {act: 'award', value: prize.key}); name.append(el('b', '', prize.name)); name.addEventListener('click', () => name.focus({preventScroll: true}));
            words.append(name, el('p', '', prize.note));
            item.append(picture(prize.done ? art.award : kit.sprite(kit.pixels.FRUIT.star, new Proxy({}, {get: () => '#3a3350'}))), words, el('span', 'visually-hidden', prize.done ? 'Earned' : 'Not yet earned'));
            list.append(item);
        }
        ui.screens.append(head(`Awards ${all.filter(p => p.done).length} of ${all.length}`, back), list);
        back.focus({preventScroll: true});
    }

    function open(name, details) {
        stop(); shown = name; place = 0; setState('screen'); wear(null); pane.hide(); menu.hide();
        ui.screens.hidden = false; ui.screens.replaceChildren(); ui.screens.dataset.screen = name; ui.screens.scrollTop = 0;
        ({title, modes, more, map, scores, awards, volume})[name](details);
        align(); menu.show(name);
    }

    const active = () => menu.m.name ? menu : pane.m.name ? pane : null;
    /* True when a screen used the key. */
    function key(event) {
        if (active()?.key(event)) return true;
        if (shown === 'map' && menu.m.name && /^\d$/.test(event.key)) type(event.key);
        return false;
    }

    /* Back to the screen before; false on the start street, where there is nothing to go back to. */
    const back = () => { if (shown === 'title') return false; act(shown === 'scores' && now().lost ? 'end' : 'title'); return true; };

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
    function toast(prize) { note(prize.note, `Award: ${prize.name}`, picture(art.award)); say(`Award: ${prize.name}. ${prize.note}`); }

    /* ---------- Scenes between the worlds ---------- */

    let frame = 0, finishScene = null;
    const SCENES = [
        {title: 'Act 1. The deposit', text: 'He will not be giving it back.', draw(d, t) {
            // The purse pays a coin over the counter and waits for it to come back. The Landlord shuts up shop and leaves with it.
            const mid = Math.round(d.w / 2), come = Math.min(1, t / 0.28), gone = Math.max(0, t - 0.68) / 0.32, hope = t > 0.42 && t < 0.66 ? -Math.round(Math.abs(Math.sin(t * 50)) * 4) : 0;
            d.boss(0, mid + 22 + gone * (d.w / 2 + 30), gone > 0 ? -Math.round(Math.abs(Math.sin(t * 60)) * 2) : 0);
            const paid = Math.min(1, Math.max(0, t - 0.3) / 0.1); if (paid > 0 && paid < 1) d.put(kit.figures.token[0], mid - 22 + paid * 40, d.y - 6 - Math.sin(paid * Math.PI) * 18);
            if (come < 1) d.pac(-14 + come * (mid - 12), RIGHT); else if (gone > 0.3 && gone < 0.6) d.pac(mid - 26 + (gone - 0.3) * 60, RIGHT); else d.put(kit.figures.clasp.idle[0], mid - 26 + (gone >= 0.6 ? 18 : 0), d.y + hope);
        }},
        {title: 'Act 2. Traction', text: 'Some of us bought skates.', draw(d, t) {
            d.c.fillStyle = '#a8dcf0'; d.c.fillRect(0, d.y + 9, d.w, 1); d.c.fillStyle = '#1d3c60'; d.c.fillRect(0, d.y + 10, d.w, 6);
            for (let i = 0; i < 4; i++) { const x = d.w + 30 - t * (d.w + 150) + i * 17; d.ghost(i, x, Math.round(Math.sin(t * 30 + i * 2) * 2), LEFT); }
            d.pac(-30 + Math.max(0, t - 0.3) / 0.7 * (d.w + 70), Math.floor(t * 40) % 8 < 4 || t < 0.3 ? RIGHT : LEFT, -Math.round(Math.abs(Math.sin(t * 12)) * 8));
        }},
        {title: 'Act 3. Who turned that on?', text: 'It was going to be a surprise party.', draw(d, t) {
            const lit = t > 0.55;
            if (lit) { d.c.fillStyle = '#2a1c10'; d.c.fillRect(0, 0, d.w, d.h); d.put(skin.fruit.bulb, d.w / 2, 24); }
            for (let i = 0; i < 5; i++) { const x = d.w * (i + 0.7) / 5.4, hop = lit ? -Math.round(Math.abs(Math.sin(t * 40 + i)) * 5) : 0; if (Math.abs(i - 2) < 0.5) { if (lit) d.pac(x, RIGHT, hop); } else if (lit) d.ghost(i > 2 ? i - 1 : i, x, hop, x < d.w / 2 ? RIGHT : LEFT); else if ((t * 7 + i * 0.7) % 2 > 0.15) { d.c.fillStyle = ['#ffb04a', '#e0c2ff', '#fff3a6', '#d2fff2', '#fffbe0'][i]; for (const dx of [-3, 2]) d.c.fillRect(Math.round(x) + dx + (Math.floor(t * 7 + i * 0.7) + i) % 2, d.y - 2, 2, 2); }; } // eyes in the dark, blinking and looking about
        }},
        {title: 'Act 4. Clocking out', text: 'Twelve hours on the belt. Moved: zero tiles.', draw(d, t) {
            d.c.fillStyle = '#2b2836'; d.c.fillRect(0, d.y + 8, d.w, 8); d.c.fillStyle = '#c79a12';
            const shift = Math.floor(t * (t < 0.6 ? 260 : -380)) % 12; for (let x = -12; x < d.w + 12; x += 12) d.c.fillRect(x - shift, d.y + 11, 5, 2);
            if (t < 0.6) { d.pac(d.w / 2, RIGHT); d.ghost(1, d.w / 2 - 34, 0, RIGHT); d.boss(3, d.w + 20 - t / 0.6 * 60, -3); } else { const k = (t - 0.6) / 0.4; d.pac(d.w / 2 + k * d.w * 0.8, RIGHT); d.ghost(1, d.w / 2 - 34 + k * d.w * 0.8, 0, RIGHT); d.boss(3, d.w - 40 + k * 160, -3); }
        }},
        {title: 'Act 5. One small hop', text: 'The coins float up here. So does everybody else.', draw(d, t) {
            for (let i = 0; i < 40; i++) { d.c.fillStyle = i % 3 ? '#5b5a86' : '#c9c8ff'; d.c.fillRect((i * 67) % d.w, (i * 41) % (d.y - 6), 1, 1); }
            d.c.fillStyle = '#4b4a78'; for (let x = 0; x < d.w; x++) d.c.fillRect(x, d.y + 9 + Math.round(Math.sin(x / 13) * 1.5), 1, 12);
            d.put(skin.bosses[5].normal, d.w - 34, 30);
            const hop = k => -Math.round(Math.abs(Math.sin(k)) * 28);
            d.pac(-10 + t * (d.w + 60), RIGHT, hop(t * 13)); d.put(kit.figures.of('shaker').walk[RIGHT][Math.floor(d.time * 7) % 2], -44 + t * (d.w + 60), d.y + hop(t * 13 - 0.7)); d.put(kit.figures.of('shaker').walk[RIGHT][Math.floor(d.time * 7) % 2], -62 + t * (d.w + 60), d.y + hop(t * 13 - 1.2));
        }},
        {title: 'The end', text: 'Everybody goes home at closing time. The counter keeps counting.', length: 12, still: 0.8, draw(d, t) {
            // They walk home. Then nobody moves, everybody looks at you, and the picture turns out to be the inside of an eyelid.
            const walked = Math.min(t, 0.42) / 0.42, walk = d.w + 60 - walked * (d.w / 2 + 130), stopped = t >= 0.42, bob = i => stopped ? 0 : -Math.round(Math.abs(Math.sin(t * 60 + i % 2 * 1.57)) * 3);
            for (let i = 0; i < 7; i++) d.boss(i, walk + 70 + i * 28, bob(i));
            for (let i = 0; i < 4; i++) d.ghost(i, walk - 12 + i * 17, 0, stopped && t > 0.5 ? 2 : LEFT);
            d.pac(walk - 36, LEFT);
            if (t > 0.56) d.words('The e d', 'Everybody goes home at'); if (t > 0.76) d.words('The e', 'no. not yet. come in.');
            if (t > 0.5 && !still.matches) skin.dream.warp(d.c, y => Math.sin(y / 17 + t * 30) * (t - 0.5) * 26);
            const shut = Math.max(0, Math.min(1, (t - 0.56) / 0.2)) - Math.max(0, Math.min(1, (t - 0.82) / 0.08)) * 0.3;
            if (shut > 0) lids(d, shut, t > 0.82);
        }},
        {title: 'Act 7. Back to sleep', text: 'Quiet. It has only just dropped off.', draw(d, t) {
            const x = -30 + t * (d.w + 100), step = i => -Math.round(Math.abs(Math.sin(t * 34 + i)) * 4);
            d.c.fillStyle = '#4c2238'; for (let i = 0; i < d.w; i++) { const breath = Math.round(Math.sin(i / 21) * 2 + Math.sin(t * 9 + i / 60) * 2.5); d.c.fillRect(i, d.y + 12 + breath, 1, d.h); d.c.fillRect(i, 0, 1, 8 - breath); }
            for (let i = 0; i < 4; i++) d.ghost(i, x - 26 + i * 17, step(i), RIGHT); // carried to bed
            d.put(skin.dream.eyes[3], x, d.y - 22 + step(1)); d.pac(x + 52, RIGHT, step(2));
            for (let k = 0; k < 3; k++) { const age = (t * 5 + k / 3) % 1; d.c.fillStyle = '#b7a7d6'; const zx = Math.round(x - 16 - age * 14), zy = Math.round(d.y - 40 - age * 22); d.c.fillRect(zx, zy, 4, 1); d.c.fillRect(zx + 2, zy + 1, 1, 1); d.c.fillRect(zx + 1, zy + 2, 1, 1); d.c.fillRect(zx, zy + 3, 4, 1); }
        }},
        {title: 'Act 8. You leave the house', text: 'You wave from the window. You do not wave back.', draw(d, t) {
            const c = d.c, left = Math.round(d.w * 0.12), top = d.y - 60, wide = Math.min(110, Math.round(d.w * 0.5));
            c.fillStyle = '#0b1226'; c.fillRect(0, 0, d.w, d.h); c.save(); c.translate(0, 24); /* the house stands below its title */ c.fillStyle = '#6b7fb5'; for (let i = 0; i < 30; i++) c.fillRect(i * 73 % d.w, i * 37 % (d.y - 20), 1, 1);
            c.fillStyle = '#1a2c22'; c.fillRect(0, d.y + 8, d.w, d.h);
            c.fillStyle = '#31422a'; c.fillRect(left, top + 18, wide, d.y + 8 - top - 18); c.fillStyle = '#5b3424'; for (let k = 0; k < 18; k++) { const in_ = Math.round(k * wide / 40); c.fillRect(left - 6 + in_, top + 18 - k, wide + 12 - 2 * in_, 1); }
            const door = left + wide - 26, window = left + 14;
            c.fillStyle = '#ffe9a8'; c.fillRect(door, d.y - 16, 16, 24); c.fillRect(window, d.y - 42, 40, 34); // there is nobody else in there
            const wave = Math.floor(t * 40) % 2;
            c.save(); c.beginPath(); c.rect(window, d.y - 42, 40, 34); c.clip(); d.put(skin.bosses[8].normal, window + 20, d.y - 18); c.fillStyle = '#6c6236'; c.fillRect(window + 33 + wave * 3, d.y - 36, 4, 12); c.restore();
            c.fillStyle = '#5b3424'; c.fillRect(window + 19, d.y - 42, 2, 34); c.fillRect(window, d.y - 27, 40, 2);
            const far = Math.max(0, t - 0.12) / 0.88; d.pac(door + 8 + far * (d.w - door + 20), RIGHT); c.restore();
        }},
        {title: 'Morning', text: 'Coin Street. One coin left.', length: 15, still: 0.8, draw: morning}
    ];

    /* An eye closing over the whole picture: how much of it is lid, and whether it now looks back. */
    function lids(d, shut, awake) {
        const {c, w, h} = d, mid = h / 2;
        for (let x = 0; x < w; x++) {
            const bow = 1 - ((x - w / 2) / (w * 0.62)) ** 2, gap = Math.max(0, bow * mid * 1.5 * (1 - shut)), top = Math.round(mid - gap), foot = Math.round(mid + gap);
            c.fillStyle = '#8a4660'; c.fillRect(x, 0, 1, top); c.fillRect(x, foot, 1, h - foot);
            c.fillStyle = '#a9617a'; for (let y = x * x * 5 % 17; y < h; y += 17) if (y < top - 3 || y > foot + 3) c.fillRect(x, y, 1, 1);
            if (awake) { // somebody is on the other side of the lid
                c.fillStyle = '#f3e9f4'; c.fillRect(x, top, 1, foot - top); c.fillStyle = '#c9b4d0'; c.fillRect(x, top, 1, 7);
                if (Math.abs(x - w / 2) > 46) { c.fillStyle = '#c58aa8'; for (const k of [-0.5, -0.1, 0.35]) { const v = mid + k * gap + Math.sin(x / 7 + k * 9) * 3; if (v > top && v < foot) c.fillRect(x, Math.round(v), 1, 1); } }
            }
            c.fillStyle = '#2c1024'; c.fillRect(x, top - 2, 1, 3); c.fillRect(x, foot, 1, 2);
            if (x % 9 < 2) c.fillRect(x, top, 1, 6);
        }
        if (awake) { eye = eye || skin.dream.disc(41, (x, y) => { const r = Math.hypot(x, y); return r > 20 ? null : x < -3 && y < -3 && r > 5 && r < 11 ? '#ffffff' : r < 10 ? '#0d0a22' : r > 17 ? '#0f5a66' : '#3cc7bd'; }); d.put(eye, w / 2, mid); }
    }
    let eye = null, dawn = null;
    /* Everyone it ever pocketed, sitting around the last coin. Nobody takes it. */
    function morning(d, t) {
        const {c, w, h, y, put} = d, light = Math.min(1, t * 1.8);
        if (!dawn || dawn.width !== w || dawn.height !== h) {
            dawn = document.createElement('canvas'); dawn.width = w; dawn.height = h;
            const p = dawn.getContext('2d'), sky = ['#23204e', '#3f2f66', '#6d4677', '#a96179', '#dd8a72', '#f6bd7d'], ground = y - 26;
            for (let j = 0; j < ground; j++) for (let i = 0; i < w; i++) { const v = j / ground * 5.4, k = Math.floor(v), next = (v - k) * 4 > [0.5, 2.5, 3.5, 1.5][(i & 1) + (j & 1) * 2]; p.fillStyle = sky[Math.min(5, k + (next ? 1 : 0))]; p.fillRect(i, j, 1, 1); }
            for (let k = 0, x = -6; x < w; k++) { const wide = 18 + k * 13 % 17, tall = 16 + k * 23 % 26; p.fillStyle = '#2a2350'; p.fillRect(x, ground - tall, wide, tall); p.fillStyle = '#3d3168'; p.fillRect(x, ground - tall, wide, 1); for (let a = 3; a < wide - 3; a += 5) for (let b = 4; b < tall - 4; b += 6) { p.fillStyle = (k * 7 + a * 3 + b) % 5 ? '#1d183d' : '#ffd98a'; p.fillRect(x + a, ground - tall + b, 2, 3); } x += wide + 2; }
            p.fillStyle = '#4a3a63'; p.fillRect(0, ground, w, h); p.fillStyle = '#57456f'; for (let j = ground; j < h; j += 9) for (let i = (j - ground) / 9 % 2 * 9; i < w; i += 18) p.fillRect(i, j, 17, 8); p.fillStyle = '#f0b98a'; p.fillRect(0, ground, w, 1);
        }
        c.drawImage(dawn, 0, 0); c.fillStyle = kit.veil('#0c0922', 0.6 * (1 - light)); c.fillRect(0, 0, w, h);
        const mid = w / 2, floor = y + 20, wide = Math.min(w * 0.43, 104), breath = i => still.matches ? 0 : Math.round(Math.sin(t * 24 + i) * 0.9);
        const shade = (x, at, r) => { c.fillStyle = '#382a55'; c.fillRect(Math.round(x - r), Math.round(at), r * 2, 3); };
        // Nobody hides anybody: one bowed row where there is room, else five behind and two on each side.
        const seats = w > h ? Array.from({length: 9}, (_, i) => [(i - 4) * 29.5, floor - 34 + ((i - 4) / 4) ** 2 * 20]) : [[-70, floor - 8], [-64, floor - 38], [-41, floor - 8], [-32, floor - 38], [0, floor - 38], [32, floor - 38], [41, floor - 8], [64, floor - 38], [70, floor - 8]];
        seats.forEach(([dx, at], i) => { shade(mid + dx, at + 12, 9); d.put(skin.bosses[i].normal, mid + dx, at + breath(i)); });
        for (let i = 0; i < 4; i++) { const a = [2.86, 2.36, 0.78, 0.28][i], x = mid + Math.cos(a) * wide * 0.78, at = floor + (w > h ? 6 : 14) + Math.sin(a) * 22; shade(x, at + 5, 6); d.ghost(i, x, at - y + breath(i + 9), x < mid ? RIGHT : LEFT); }
        const arrive = Math.min(1, t / 0.3), x = -14 + (mid + 14) * arrive, seat = floor + 32;
        shade(x, seat + 5, 6); d.put(arrive < 1 ? art.pac[RIGHT][Math.floor(d.time * 10) % 4] : kit.figures.clasp.idle[0], x, seat);
        const dot = floor + 7;
        put(kit.shape('last coin', 8, 8, p => { for (const [colour, a, b, u, v] of [['#8b83a8', 1, 1, 6, 7], ['#8b83a8', 0, 2, 8, 5], ['#d9cfe6', 1, 0, 6, 7], ['#d9cfe6', 0, 1, 8, 5], ['#fff3d8', 2, 1, 4, 5], ['#fff3d8', 1, 2, 6, 3]]) { p.fillStyle = colour; p.fillRect(a, b, u, v); } }), mid, dot);
        if (t > 0.42) d.words('Morning', 'Nobody takes it.');
        if (t > 0.74) { d.words('Morning', 'It is only a coin.'); if (t < 0.8 || t > 0.84) { c.fillStyle = '#2a1038'; c.fillRect(Math.round(mid) - 1, dot - 1 + (t > 0.84 ? 1 : 0), 2, 2); } } // it looks round, blinks, and looks at whoever just sat down
    }

    function scene(index, done) {
        stop();
        const show = SCENES[index], canvas = ui.canvas, c = canvas.getContext('2d'), length = still.matches ? 3.5 : show.length || 7; let begun = performance.now(), last = begun;
        ui.cardName.textContent = show.title; ui.cardHint.textContent = show.text; ui.card.hidden = false; ui.card.classList.add('is-scene');
        say(`${show.title}. ${show.text} Press any key to go on.`);
        sound.play('start');
        finishScene = () => { stop(); done(); };
        const w = canvas.width, h = canvas.height, y = Math.round(h * 0.62);
        const put = (image, x, at) => c.drawImage(image, Math.round(x - image.width / 2), Math.round(at - image.height / 2));
        const d = {c, w, h, y, put, time: 0,
            words(title, text) { if (ui.cardHint.textContent === text) return; ui.cardName.textContent = title; ui.cardHint.textContent = text; say(text); },
            pac: (x, dir, dy = 0) => put(art.pac[dir][Math.floor(d.time * 14) % 4], x, y + dy),
            ghost: (look, x, dy, dir) => put(kit.figures.of(look).walk[dir][Math.floor(d.time * 7) % 2], x, y + dy),
            boss: (look, x, dy = 0, blue = false) => put(blue ? skin.bosses[look].foil[0] : skin.bosses[look].normal, x, y - 4 + dy)};
        const paint = now => {
            if (window.ArcadeWarning.leaving) begun += Math.max(0, now - last); last = now; // somebody is asked whether to exit
            d.time = Math.max(0, (now - begun) / 1000); // the first frame can carry a time from before the scene began
            c.fillStyle = '#07040f'; c.fillRect(0, 0, w, h);
            show.draw(d, still.matches ? show.still || 0.62 : Math.min(1, d.time / length));
            if (d.time >= length) finishScene(); else frame = requestAnimationFrame(paint);
        };
        frame = requestAnimationFrame(paint);
    }
    const skipScene = () => finishScene?.();
    function stop() {
        cancelAnimationFrame(frame); frame = 0; finishScene = null;
        ui.card.classList.remove('is-scene'); ui.dialog.querySelector('.maze-toast')?.remove();
    }

    return {
        open, key, back, act, scene, skipScene, stop, toast, note, theme,
        /* Pause and the end of a run are written by js/pacman.js; a name without a drawing keeps the page's look. */
        cover(name) { menu.hide(); return pane.show(name); },
        hide() { menu.hide(); pane.hide(); },
        fit() { active()?.fit(); }, refresh() { active()?.refresh(); },
        get drawn() { return !!active(); }
    };
};
