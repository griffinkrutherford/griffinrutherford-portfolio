/*
 * The maze game's other screens: the start street, difficulty, the level map, high scores, awards, and the short scenes between worlds.
 * They are written here as plain page; js/maze-menu.js draws them and js/arcade-menu.js lays the buttons over the drawing.
 * js/pacman.js opens them inside its dialog and passes the keys on.
 */
window.createMazeScreens = function (game) {
    'use strict';
    const {kit, skin, ui, board: table, rushBoard, rushTimes, progress, codes, sound, volumeMoved, still, say, wear, close, play, end, setState, now, demo, loadView} = game;
    const {PLACES, STAGES, KILL, ALL, DIFFICULTIES, rank, titleOf, hintOf} = window.MazeLevels, {art} = kit, {RIGHT, LEFT} = window.PacmanCore;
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

    const Rush = window.ArcadeRush, fights = () => Rush.fights(STAGES, isOpen);
    const isOpen = stage => stage === KILL ? secret || progress.killOpen() : codes.isOpen(stage.id);
    const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

    const placeOf = stage => PLACES.find(p => p.stages.includes(stage)) || PLACES[0];
    /* The maze on the map in the corner of the near view, three pixels to a tile. */
    function plan(stage, maze) {
        const colours = skin.palette(stage), canvas = el('canvas', 'maze-plan'), S = 3;
        canvas.width = maze.W * S; canvas.height = maze.H * S; canvas.setAttribute('aria-hidden', 'true');
        const c = canvas.getContext('2d'), solid = (x, y) => maze.rows[y]?.[x] === '#';
        c.fillStyle = '#1d1526'; c.fillRect(0, 0, canvas.width, canvas.height);
        for (let y = 0; y < maze.H; y++) for (let x = 0; x < maze.W; x++) {
            const t = maze.id(x, y);
            if (solid(x, y)) {
                c.fillStyle = colours.body; c.fillRect(x * S, y * S, S, S);
                c.fillStyle = colours.light; if (!solid(x, y - 1)) c.fillRect(x * S, y * S, S, 1);
                c.fillStyle = '#0d0815'; if (!solid(x, y + 1)) c.fillRect(x * S, y * S + 2, S, 1);
            } else if (maze.ice[t]) { c.fillStyle = '#23476e'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.belt[t]) { c.fillStyle = '#4a4433'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.gate[t]) { c.fillStyle = stage.rule === 'soft' ? colours.dark : maze.gate[t] === 1 ? '#f0b84a' : '#7fd8ff'; c.fillRect(x * S, y * S, S, S); }
            else if (maze.portal[t] >= 0) { c.fillStyle = maze.rows[y][x] === 'A' ? '#ffb01f' : '#3ce6d0'; c.fillRect(x * S, y * S, S, S); }
            if (maze.pellets[t] === 2) { c.fillStyle = '#ffd35a'; c.fillRect(x * S, y * S + 1, S, 1); c.fillRect(x * S + 1, y * S, 1, S); }
        }
        if (stage.layout !== 'hollow') { // the house, with its light on
            const x = (maze.home % maze.W) * S + 1, y = ((maze.home / maze.W) | 0) * S;
            c.fillStyle = '#f3e2c8'; c.fillRect(x - 6, y, 13, 6); c.fillStyle = '#d9694f'; c.fillRect(x - 5, y - 3, 11, 1); c.fillRect(x - 6, y - 2, 13, 1); c.fillRect(x - 7, y - 1, 15, 2); c.fillStyle = '#ffc94d'; c.fillRect(x - 1, y + 2, 3, 4);
        }
        if (stage === KILL) c.drawImage(skin.noise(maze, 1), 0, 0, canvas.width, canvas.height);
        return canvas;
    }
    function stageButton(stage) {
        const node = el('button', 'maze-level'), done = progress.isCleared(stage.index), time = progress.time(stage.index);
        node.type = 'button'; node.dataset.act = 'stop'; node.dataset.level = node.dataset.value = stage.id;
        if (!isOpen(stage)) {
            node.disabled = true; node.classList.add('is-locked'); node.append(el('b', '', stage.no), el('span', 'maze-level-state', 'Locked'));
            node.setAttribute('aria-label', `${stage.no}, locked. It needs a code.`); return node;
        }
        node.classList.add(done ? 'is-cleared' : 'is-open');
        node.append(el('b', '', stage.no), el('span', 'maze-level-state', done ? time ? clock(time) : 'Done' : stage.boss ? 'Boss' : 'Open'));
        node.setAttribute('aria-label', `${stage.no}, ${titleOf(stage, progress.hasMet(stage.index))}${stage.boss ? ', boss' : ''}${done ? `, cleared${time ? ` in ${clock(time)}` : ''}` : ''}`);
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
        const met = progress.hasMet(stage.index); detail.name.textContent = `${stage.no} ${titleOf(stage, met)}`; detail.hint.textContent = hintOf(stage, met);
        detail.best.textContent = time ? `Best time: ${clock(time)}` : 'Not cleared yet';
        if (stage.pack && !loadView(stage.pack).ready) loadView(stage.pack).then(() => { if (picked === stage && shown === 'map') { pick(stage); menu.refresh(); } }, () => {}); // its people come with its pictures
        detail.cast.replaceChildren(...people(stage).map(kind => el('li', '', `${kind.nick}. ${kind.note || ''}`)));
        detail.hang.hidden = stage === KILL; detail.hang.setAttribute('aria-pressed', String(home.id === stage.id));
    }
    /* How far somebody has come in a long level that is not cleared yet; the last boss's second half stays open for good. */
    const halfway = stage => { const last = (stage.parts?.length || 1) - 1; return stage.finale && progress.turned ? {part: last, turned: true} : {part: Math.min(last, progress.part(stage.index)), turned: false}; };
    const go = () => { if (!picked || !isOpen(picked)) return; const on = halfway(picked); if (on.part || on.turned) open('half'); else play({index: picked.index, difficulty: progress.difficulty}); };
    const start = act => { const node = button({play: 'Play', modes: 'Difficulty', map: 'Levels', scores: 'High scores', more: 'More', title: 'Back', awards: 'Awards', rush: 'Boss rush', rushStart: 'Start', goHalf: 'Second half', fromStart: 'From the start', rushScores: 'High scores', street: '', hang: 'Home street', from: 'Start', continue: 'Continue', end: 'Back', clear: 'Clear scores', yes: 'Yes, clear', no: 'No', pad: '', sound: '', volume: 'Sound', warning: 'Seizure warning', app: window.ArcadeApp?.offer}[act]); node.dataset.act = act; return node; };

    /* ---------- The start street, and what stands on it ---------- */

    const byId = id => STAGES.find(stage => stage.id === id), furthest = () => STAGES.filter(s => isOpen(s) && rank(s.index) <= rank(progress.far)).at(-1) || STAGES[0];
    const home = window.ArcadeMenu.createHome({key: 'mazeHome', open: () => STAGES.filter(isOpen).map(s => s.id), reached: () => furthest()?.id});
    const homeName = () => placeOf(byId(home.id)).name;

    function title({focus} = {}) {
        const games = el('div', 'arcade-bar maze-games'), first = start('play'), street = start('street');
        street.textContent = `Home street: ${homeName()}`; street.hidden = PLACES.filter(p => p.stages.some(isOpen)).length < 2;
        ui.screens.append(el('h3', '', 'aMAZEment'), games, first, ...['modes', 'map', 'scores', 'more'].map(start), street);
        if (window.Arcade) window.Arcade.selector(games, 'maze'); else games.remove();
        (focus && games.querySelector(`[data-step="${focus === 'previous' ? -1 : 1}"]`) || first).focus({preventScroll: true});
    }
    /* One row of the four difficulties, on the screen of its own, on the level map and before the boss rush: every one shows and changes the same choice. */
    function row() {
        const group = el('div', 'maze-modes'); group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'Difficulty');
        for (const mode of DIFFICULTIES) {
            const node = button(mode.name); node.dataset.act = 'mode'; node.dataset.mode = node.dataset.value = mode.key;
            node.setAttribute('aria-pressed', String(mode.key === progress.difficulty)); node.setAttribute('aria-keyshortcuts', String(group.children.length + 1)); node.append(el('span', 'visually-hidden', `. ${mode.note}`)); group.append(node);
        }
        return group;
    }
    function modes() {
        const group = row();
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
        PLACES.forEach(({name, stages}) => { if (stages.some(isOpen)) grid.append(world(name, stages)); });
        // Nothing says how many worlds there are, only that there is something.
        if (!isOpen(STAGES.at(-1))) { const locked = el('section', 'maze-world is-locked'); locked.append(el('p', '', 'It needs a code.')); grid.append(locked); }
        if (isOpen(KILL)) grid.append(world(KILL.name, [KILL]));
        const box = el('div', 'maze-detail');
        detail = {name: el('p', 'maze-detail-name'), hint: el('p'), best: el('p', 'maze-detail-best'), cast: el('ul', 'maze-cast'), hang: start('hang')};
        const rush = start('rush'); if (!fights().length) rush.setAttribute('aria-disabled', 'true');
        box.append(detail.name, detail.hint, detail.best, detail.cast, start('from'), rush, detail.hang, el('p', '', 'A run may start on any open level. Its score starts at zero.'));
        ui.screens.append(el('h3', '', 'Levels'), start('title'), row(), grid, box, window.ArcadeCodes.form(unlock).element);
        pick(picked && isOpen(picked) ? picked : furthest());
        ui.screens.querySelector(`[data-level="${picked.id}"]`).focus({preventScroll: true});
        window.ArcadeLuna?.visit(ui.screens, 'amazement', 'map');
    }

    /* A long level can be begun where it was left, or in its second half. */
    function half() {
        const on = halfway(picked), first = start('goHalf'), leave = start('map'); leave.textContent = 'Back'; if (!on.turned) first.textContent = `From street ${on.part + 1}`;
        ui.screens.append(el('h3', '', picked.no), leave, el('p', 'maze-half', `${titleOf(picked, progress.hasMet(picked.index))}. ${on.turned ? 'You have seen its second half.' : `You have been as far as street ${on.part + 1} of ${picked.parts.length}.`}`), first, start('fromStart'));
        first.focus({preventScroll: true});
    }

    /* The boss rush: how many bosses are open, on which difficulty, and the best time with exactly these. */
    const record = () => { const best = rushTimes.best(progress.difficulty, fights()); return best ? `Best time ${Rush.clock(best)}` : 'No time yet'; };
    function rush() {
        const first = start('rushStart'), leave = start('map'); leave.textContent = 'Back';
        ui.screens.append(el('h3', '', 'Boss rush'), leave, el('p', 'maze-rush-count', `${Rush.count(fights())}, one after another. Your lives and finds stay with you.`), el('p', 'maze-rush-record', record()), row(), first, start('rushScores'));
        first.focus({preventScroll: true});
    }

    /* A button of these screens was pressed. */
    function act(name, value) {
        if (name === 'play') play({difficulty: progress.difficulty});
        else if (name === 'title') { if (['awards', 'volume'].includes(shown)) open('more', shown); else open('title'); }
        else if (['modes', 'more', 'awards', 'volume'].includes(name)) open(name);
        else if (name === 'warning') window.ArcadeWarning.read('maze');
        else if (name === 'app') window.ArcadeApp.page();
        else if (name === 'mode') {
            progress.difficulty = value; const mode = DIFFICULTIES.find(d => d.key === value);
            if (shown === 'modes') open('title');
            else { // the same place, the same choice, only the mark moves
                for (const node of ui.screens.querySelectorAll('[data-act="mode"]')) node.setAttribute('aria-pressed', String(node.dataset.value === value));
                const time = ui.screens.querySelector('.maze-rush-record'); if (time) time.textContent = record();
                menu.refresh();
            }
            say(`${mode.name}. ${mode.note}`);
        }
        else if (name === 'rush') { if (fights().length) open('rush'); else { say(Rush.LOCKED); note(Rush.LOCKED); } }
        else if (name === 'rushStart') play({difficulty: progress.difficulty, rush: {list: fights(), at: 0, time: 0}});
        else if (name === 'rushScores') open('scores', {rush: true});
        else if (name === 'street') { home.turn(id => byId(id).place); ui.screens.querySelector('[data-act="street"]').textContent = `Home street: ${homeName()}`; theme(); menu.refresh(); say(homeName()); }
        else if (name === 'hang') { home.set(picked.id); detail.hang.setAttribute('aria-pressed', 'true'); menu.refresh(); say(`The start screen is now on ${placeOf(picked).name}.`); }
        else if (name === 'from') go();
        else if (name === 'goHalf') play({index: picked.index, difficulty: progress.difficulty, ...halfway(picked)});
        else if (name === 'fromStart') play({index: picked.index, difficulty: progress.difficulty});
        else if (name === 'end') end();
        else if (name === 'stop') { const stage = ALL.find(s => s.id === value), before = aimed || picked; aimed = null; if (stage === before) go(); else { pick(stage); menu.refresh(); ui.screens.querySelector(`[data-level="${stage.id}"]`).focus({preventScroll: true}); } }
        else if (name === 'clear') scores({ask: true, rush: ofRush});
        else if (name === 'yes') { board().clear(); say('High scores cleared.'); scores({rush: ofRush}); }
        else if (name === 'no') scores({rush: ofRush});
    }
    const theme = () => sound.ambient?.(home.picked ? byId(home.id).art : 'theme');

    /* ---------- How they look ---------- */

    const coarse = matchMedia('(pointer: coarse)'), looks = new Map();
    const streetOf = stage => { if (!looks.has(stage)) looks.set(stage, window.MazeMenu.streetOf(stage, skin.palette(stage))); return looks.get(stage); };
    /* What the drawings ask about. */
    function info() {
        const state = now(), open = PLACES.filter(p => p.stages.some(isOpen)); if (isOpen(KILL)) open.push({name: KILL.name, stages: [KILL]});
        return {
            ...state, muted: () => sound.muted, streetOf, home: byId(home.id), difficulty: progress.difficulty, difficulties: DIFFICULTIES.map(({key, name, note}) => ({id: key, name, note})), more: !isOpen(STAGES.at(-1)), rows: board().list(), table: ofRush ? 'Boss rush' : '', fights: shown === 'rush' ? fights().map(id => byId(id)) : [], place, touch: coarse.matches, demo,
            worlds: open.map(({name, stages}) => ({name, roof: stages[0].theme.primary, stops: stages.map(s => ({id: s.id, no: s.no, name: titleOf(s, progress.hasMet(s.index)), boss: !!s.boss, open: isOpen(s), cleared: progress.isCleared(s.index), cast: people(s).filter(kind => !kind.boss).map(kind => kind.look), facts: [progress.time(s.index) && `Time ${clock(progress.time(s.index))}`].filter(Boolean)}))})),
            get chosen() { return picked?.id; }, choose(id) { pick(ALL.find(s => s.id === id)); }
        };
    }
    const drawn = (screen, change) => window.ArcadeMenu.create({screen, motion: window.ArcadeWarning.motion('maze'), look: window.MazeMenu.create({figures: kit.figures}), info, frame: () => window.MazeMenu.frame(ui.stage), cue: () => sound.play('menu'), change});
    const menu = drawn(ui.screens, (by, name) => { if (name === 'title') window.Arcade?.change('maze', window.Arcade.neighbour('maze', by), by); }), pane = drawn(ui.overlay);

    window.MazeMenu.plate(ui.card, ui.canvas);

    function unlock(text) {
        if (text.trim() === '256') { picked = KILL; if (isOpen(KILL)) open('map'); else [...'256'].forEach(type); return ''; }
        const id = codes.enter(text);
        if (!id) return text.trim() ? window.ArcadeCodes.owner(text) === 'shooter' ? 'That is a code for Kaleidovoid.' : 'That code opens nothing.' : 'Type a code first.';
        const stage = STAGES.find(s => s.id === id);
        if (!stage) return 'That code is right, but its level did not load. Close the game and open it again.';
        picked = stage;
        sound.play('award'); open('map'); say(`Every level up to ${stage.no} is open.`); note(`Every level up to ${stage.no} is open.`, 'Code accepted');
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

    let place = 0, ofRush = false; // whose scores are on the table
    const board = () => ofRush ? rushBoard : table;
    function scores({place: at = 0, ask = false, rush = false} = {}) {
        ofRush = rush; place = at; ui.screens.replaceChildren();
        const {lost} = now(), again = start(lost ? 'continue' : rush ? 'rushStart' : 'play'), empty = !board().list().length, tools = ask ? [el('p', 'maze-ask', 'Clear all high scores on this device?'), start('yes'), start('no')] : [again, start('clear')];
        if (!ask) tools[1].hidden = empty;
        ui.screens.append(el('h3', '', rush ? 'Boss rush scores' : 'High scores'), start(lost ? 'end' : rush ? 'rush' : 'title'), window.ArcadeScores.table(board().list(), {place}), ...tools);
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
        ({title, modes, more, map, half, rush, scores, awards, volume})[name](details);
        align(); menu.show(name);
    }

    const active = () => menu.m.name ? menu : pane.m.name ? pane : null;
    const letters = window.ArcadeCodes.listener(), hears = event => shown === 'map' && !!menu.m.name && letters(event, ui.screens.querySelector('.arcade-code input'));
    /* True when a screen used the key. */
    function key(event) {
        if (active()?.key(event)) return true;
        digit(event.key);
        return false;
    }
    /* A number counts for the map, also when it chose the difficulty on the way. */
    function digit(n) { if (shown === 'map' && menu.m.name && /^\d$/.test(n)) type(n); }

    /* Back to the screen before; false on the start street, where there is nothing to go back to. */
    const back = () => { if (shown === 'title') return false; if (shown === 'rush' || shown === 'half') { open('map'); return true; } act(shown === 'scores' && now().lost ? 'end' : shown === 'scores' && ofRush ? 'rush' : 'title'); return true; };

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
        {title: 'The deposit', text: 'He will not be giving it back.', draw(d, t) {
            // The purse pays a coin over the counter and waits for it to come back. The Landlord shuts up shop and leaves with it.
            const mid = Math.round(d.w / 2), come = Math.min(1, t / 0.28), gone = Math.max(0, t - 0.68) / 0.32, hope = t > 0.42 && t < 0.66 ? -Math.round(Math.abs(Math.sin(t * 50)) * 4) : 0;
            d.boss(0, mid + 22 + gone * (d.w / 2 + 30), gone > 0 ? -Math.round(Math.abs(Math.sin(t * 60)) * 2) : 0);
            const paid = Math.min(1, Math.max(0, t - 0.3) / 0.1); if (paid > 0 && paid < 1) d.put(kit.figures.token[0], mid - 22 + paid * 40, d.y - 6 - Math.sin(paid * Math.PI) * 18);
            if (come < 1) d.pac(-14 + come * (mid - 12), RIGHT); else if (gone > 0.3 && gone < 0.6) d.pac(mid - 26 + (gone - 0.3) * 60, RIGHT); else d.put(kit.figures.clasp.idle[0], mid - 26 + (gone >= 0.6 ? 18 : 0), d.y + hope);
        }},
        {title: 'Traction', text: 'Some of us bought skates.', draw(d, t) {
            d.c.fillStyle = '#a8dcf0'; d.c.fillRect(0, d.y + 9, d.w, 1); d.c.fillStyle = '#1d3c60'; d.c.fillRect(0, d.y + 10, d.w, 6);
            for (let i = 0; i < 4; i++) { const x = d.w + 30 - t * (d.w + 150) + i * 17; d.ghost(i, x, Math.round(Math.sin(t * 30 + i * 2) * 2), LEFT); }
            d.pac(-30 + Math.max(0, t - 0.3) / 0.7 * (d.w + 70), Math.floor(t * 40) % 8 < 4 || t < 0.3 ? RIGHT : LEFT, -Math.round(Math.abs(Math.sin(t * 12)) * 8));
        }},
        {title: 'Who turned that on?', text: 'It was going to be a surprise party.', draw(d, t) {
            const lit = t > 0.55;
            d.mark('the lamp', skin.fruit.bulb, d.w / 2, d.y - 18);
            if (lit) { d.c.fillStyle = '#2a1c10'; d.c.fillRect(0, 0, d.w, d.h); d.prop('the lamp', skin.fruit.bulb, d.w / 2, d.y - 18); }
            for (let i = 0; i < 5; i++) { const x = d.w * (i + 0.7) / 5.4, hop = lit ? -Math.round(Math.abs(Math.sin(t * 40 + i)) * 5) : 0; if (Math.abs(i - 2) < 0.5) { if (lit) d.pac(x, RIGHT, hop); } else if (lit) d.ghost(i > 2 ? i - 1 : i, x, hop, x < d.w / 2 ? RIGHT : LEFT); else if ((t * 7 + i * 0.7) % 2 > 0.15) { d.c.fillStyle = ['#ffb04a', '#e0c2ff', '#fff3a6', '#d2fff2', '#fffbe0'][i]; for (const dx of [-3, 2]) d.c.fillRect(Math.round(x) + dx + (Math.floor(t * 7 + i * 0.7) + i) % 2, d.y - 2, 2, 2); }; } // eyes in the dark, blinking and looking about
        }},
        {title: 'Clocking out', text: 'Twelve hours on the belt. Moved: zero tiles.', draw(d, t) {
            d.c.fillStyle = '#2b2836'; d.c.fillRect(0, d.y + 8, d.w, 8); d.c.fillStyle = '#c79a12';
            const shift = Math.floor(t * (t < 0.6 ? 260 : -380)) % 12; for (let x = -12; x < d.w + 12; x += 12) d.c.fillRect(x - shift, d.y + 11, 5, 2);
            if (t < 0.6) { d.pac(d.w / 2, RIGHT); d.ghost(1, d.w / 2 - 34, 0, RIGHT); d.boss(3, d.w + 20 - t / 0.6 * 60, -3); } else { const k = (t - 0.6) / 0.4; d.pac(d.w / 2 + k * d.w * 0.8, RIGHT); d.ghost(1, d.w / 2 - 34 + k * d.w * 0.8, 0, RIGHT); d.boss(3, d.w - 40 + k * 160, -3); }
        }},
        {title: 'One small hop', text: 'The coins float up here. So does everybody else.', draw(d, t) {
            for (let i = 0; i < 40; i++) { d.c.fillStyle = i % 3 ? '#5b5a86' : '#c9c8ff'; d.c.fillRect((i * 67) % d.w, (i * 41) % (d.y - 6), 1, 1); }
            d.c.fillStyle = '#4b4a78'; for (let x = 0; x < d.w; x++) d.c.fillRect(x, d.y + 9 + Math.round(Math.sin(x / 13) * 1.5), 1, 12);
            d.prop('the moon', skin.bosses[5].normal, d.w - (d.w < 240 ? 24 : 34), d.y - 16);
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
        {title: 'Back to sleep', text: 'Quiet. It has only just dropped off.', draw(d, t) {
            const x = -30 + t * (d.w + 100), step = i => -Math.round(Math.abs(Math.sin(t * 34 + i)) * 4);
            d.c.fillStyle = '#4c2238'; for (let i = 0; i < d.w; i++) { const breath = Math.round(Math.sin(i / 21) * 2 + Math.sin(t * 9 + i / 60) * 2.5); d.c.fillRect(i, d.y + 12 + breath, 1, d.h); d.c.fillRect(i, 0, 1, 8 - breath); }
            for (let i = 0; i < 4; i++) d.ghost(i, x - 26 + i * 17, step(i), RIGHT); // carried to bed
            d.put(skin.dream.eyes[3], x, d.y - 22 + step(1)); d.pac(x + 52, RIGHT, step(2));
            for (let k = 0; k < 3; k++) { const age = (t * 5 + k / 3) % 1; d.c.fillStyle = '#b7a7d6'; const zx = Math.round(x - 16 - age * 14), zy = Math.round(d.y - 40 - age * 22); d.c.fillRect(zx, zy, 4, 1); d.c.fillRect(zx + 2, zy + 1, 1, 1); d.c.fillRect(zx + 1, zy + 2, 1, 1); d.c.fillRect(zx, zy + 3, 4, 1); }
        }},
        {title: 'You leave the house', text: 'You wave from the window. You do not wave back.', draw(d, t) {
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

    /* Between Bank Two and what comes after it: the numbers on the street signs run out. */
    SCENES.m6a = {title: 'Carried forward', text: 'He got to 255. The next sign is blank.', still: 0.7, draw(d, t) {
        const {c} = d, posts = ['253', '254', '255', ''], DIGITS = window.PacmanArt.DIGITS, put = (x, y, w, h, ink) => { c.fillStyle = ink; c.fillRect(Math.round(x), Math.round(y), w, h); }, gone = Math.max(0, t - .72) / .28;
        for (let x = 0; x < d.w; x += 10) put(x, d.y + 9, 9, 1, '#4a6cf0'); for (let j = 1; j < 5; j++) for (let x = (j % 2) * 5; x < d.w; x += 10) put(x, d.y + 9 + j * 6, 1, 1, '#2c3694');
        const far = Math.min(1, t / .72), step = Math.max(58, d.w * .3), left = d.w * .62 - far * step * 3 + step * (1 - far) * .2;
        posts.forEach((text, n) => { const x = left + n * step; put(x - 1, d.y - 20, 4, 29, '#170c20'); put(x, d.y - 20, 2, 28, '#a8b4d0'); put(x - 17, d.y - 36, 36, 18, '#170c20'); put(x - 16, d.y - 35, 34, 16, n === 3 ? '#3a3a58' : '#5636a0'); put(x - 16, d.y - 35, 34, 1, '#ccb4ec'); [...text].forEach((one, k) => DIGITS[one].forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') put(x - 10 + k * 8 + i * 2, d.y - 32 + j * 2, 2, 2, '#ffd23f'); }))); });
        const art = window.MazeBankArt; if (art) { // he walks up to the blank one, looks, and points at it all the same
            const walking = t < .66, picture = kit.shape(`bookkeeper ${walking ? Math.floor(t * 40) % 4 : 'done'}`, 48, 41, p => { const {w, h, data} = art.render('bookkeeper', walking ? {p: Math.floor(t * 40) % 4 / 4} : {mood: 'act'}); p.putImageData(new ImageData(data, w, h), 0, 0); });
            d.put(picture, left + step * 3 + 34 - Math.min(1, t / .66) * 4, d.y - 11);
        }
        if (gone > 0) d.pac(d.w * .3 + gone * (d.w * .7 + 20), RIGHT); else d.pac(d.w * .3, RIGHT);
    }};
    const told = index => !!SCENES[index];
    function scene(index, done) {
        stop();
        const show = SCENES[index], canvas = ui.canvas, c = canvas.getContext('2d'), length = still.matches ? 3.5 : show.length || 7; let begun = performance.now(), last = begun;
        ui.cardName.textContent = show.title; ui.cardHint.textContent = show.text; ui.card.hidden = false; ui.card.classList.add('is-scene');
        say(`${show.title}. ${show.text} Press any key to go on.`);
        sound.play('start');
        finishScene = () => { stop(); done(); };
        const w = canvas.width, h = canvas.height, y = Math.round(h * (canvas.clientWidth < 440 ? 0.86 : 0.62)); // on a phone held upright the words run further down
        const put = (image, x, at) => c.drawImage(image, Math.round(x - image.width / 2), Math.round(at - image.height / 2));
        /* What a scene is about: the words never stand on it (tests/no-overlap.browser.cjs is told where it is). */
        const prop = (name, image, x, at) => { put(image, x, at); mark(name, image, x, at); };
        const mark = (name, image, x, at) => window.__uiSeen?.art(c, name, Math.round(x - image.width / 2), Math.round(at - image.height / 2), image.width, image.height);
        const d = {c, w, h, y, put, prop, mark, time: 0,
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
        open, key, hears, digit, back, act, scene, told, skipScene, stop, toast, note, theme, plan,
        /* Pause and the end of a run are written by js/pacman.js; a name without a drawing keeps the page's look. */
        cover(name) { menu.hide(); return pane.show(name); },
        hide() { menu.hide(); pane.hide(); },
        fit() { active()?.fit(); }, refresh() { active()?.refresh(); },
        get drawn() { return !!active(); }
    };
};
