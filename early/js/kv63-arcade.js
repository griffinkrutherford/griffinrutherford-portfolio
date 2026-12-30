/*
 * The arcade on the homepage: which game stands in the card and in the start screens, and the arrows to change it.
 *
 * To add a game: append an entry to GAMES. `files` are loaded only when somebody picks the game, and then
 * window[global] must offer
 *   open({focus})      shows the game's own dialog on its start screen
 *   close()            closes it without a question
 *   attract(host)      builds a self-playing demo inside `host`; returns {start(), stop()}
 * A game that is part of the page already (the maze) says so with `builtIn`.
 *
 * Its machine is a folder of pictures, images/arcade/<id>/, made with tools/arcade-cabinets and shown by
 * js/arcade-cabinets.js; `screen` is the size of its picture in game pixels. Without the folder the plain card shows.
 *
 * Start screens show the same arrows with Arcade.selector(host, id).
 * Arcade.theme.set(primary, secondary) lends the page a game's colours, Arcade.theme.restore() gives the visitor's back.
 * The visitor's saved colours are never written.
 *
 * `view` tells js/arcade-view.js how to put its dialog behind the glass of the machine.
 *
 * Arcade.pixels keeps every pixel whole, whatever the screen's ratio of device pixels is:
 *   --ui-pixel (on the page, a CSS length) is one pixel of the panels: letters are 8 of them high, titles 16 or 24, borders 1, 2 or 3.
 *   pixels.ui             the same number
 *   pixels.scale(room)    CSS size of one game pixel, for room CSS pixels per game pixel: the largest whole number of device pixels that fits
 *   pixels.snap(element)  moves an element by less than a device pixel, so that its corner sits on one. Call it when the layout rests.
 *   pixels.onChange(run)  hears when the window moves to a screen with another ratio, or the page is zoomed
 */
(function () {
    'use strict';
    const pixels = (() => {
        const MIN = 1.3, heard = new Set(); // letters of 8 * 1.3 = 10.4 CSS pixels are the smallest that read well
        const ratio = () => window.devicePixelRatio || 1;
        const size = () => Math.ceil(MIN * ratio() - 0.01) / ratio();
        const apply = () => { const {style} = document.documentElement; style.setProperty('--ui-pixel', `${size()}px`); style.setProperty('--ui-half', `${Math.ceil(size() * ratio() / 2 - 0.01) / ratio()}px`); }; // the half one: for pictures in little room, in whole pixels of the screen too
        let query = null;
        const watch = () => {
            query = matchMedia(`(resolution: ${ratio()}dppx)`);
            query.addEventListener('change', () => { apply(); watch(); heard.forEach(run => run()); }, {once: true});
        };
        apply(); watch();
        return {
            get ui() { return size(); },
            scale: room => { const whole = Math.floor(room * ratio() + 0.001); return (whole < 1 ? room * ratio() : whole) / ratio(); },
            snap(element) {
                element.style.translate = 'none';
                const box = element.getBoundingClientRect(), off = v => (Math.round(v * ratio()) - v * ratio()) / ratio(), x = off(box.left), y = off(box.top);
                if (Math.abs(x) > 0.001 || Math.abs(y) > 0.001) element.style.translate = `${x}px ${y}px`;
            },
            onChange(run) { heard.add(run); return () => heard.delete(run); }
        };
    })();
    /* A game on a phone or a tablet has the whole screen while its dialog is open. The back gesture runs `back`: it pauses,
       or goes one screen back, as Escape does. Leaving full screen runs `pause`. */
    const full = (() => {
        const touch = matchMedia('(pointer: coarse)'), meta = document.querySelector('meta[name="viewport"]'), plain = meta?.content;
        let back = null, pause = null, going = false, wide = false, timer = 0;
        const mark = () => { if (!going && !history.state?.arcade) history.pushState({arcade: true}, ''); };
        const ask = () => { // only Android: iPhones have no full screen for a page, and iPads lay a button over it
            if (!back || document.fullscreenElement || window.ArcadeApp?.installed || !/Android/.test(navigator.userAgent)) return;
            document.documentElement.requestFullscreen?.({navigationUI: 'hide'}).then(() => screen.orientation?.lock?.(screen.orientation.type.split('-')[0])).catch(() => {});
        };
        window.addEventListener('popstate', () => {
            const ours = going; going = false;
            if (back && !ours) back();
            if (back) mark();
        });
        document.addEventListener('fullscreenchange', () => { const left = wide && !document.fullscreenElement; wide = !!document.fullscreenElement; if (left && back) pause?.(); });
        const drop = () => { timer = setTimeout(() => { if (history.state?.arcade) { going = true; history.back(); } }); }; // not when a game opens at once
        return {
            /* For a page in front of a game, or over one: back runs onBack until the returned function gives it back. */
            hold(onBack) {
                if (!touch.matches) return () => {};
                clearTimeout(timer); const under = back; back = onBack; mark();
                return () => { back = under; if (!under) drop(); };
            },
            take(onBack, onLeave) { if (!touch.matches) return; clearTimeout(timer); back = onBack; pause = onLeave; if (meta) meta.content = `${plain}, viewport-fit=cover`; mark(); ask(); },
            ask,
            leave() {
                if (!back) return;
                back = null; if (meta) meta.content = plain;
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                drop();
            }
        };
    })();
    /* watchSize(run, ...boxes)  calls run(size of the first box) in the next frame after a box has really changed. A game sets sizes in answer
       to a size: done inside the observer itself, that is an endless loop to Safari, so every box of both games is watched through this.
       Returns a function that stops it. */
    function watchSize(run, ...boxes) {
        const now = new Map(), told = new Map(); let frame = 0;
        const look = () => {
            frame = 0;
            if (boxes.every(box => told.get(box)?.width === now.get(box)?.width && told.get(box)?.height === now.get(box)?.height)) return;
            for (const box of boxes) told.set(box, now.get(box));
            run(now.get(boxes[0]));
        };
        const observer = new ResizeObserver(entries => {
            for (const {target, contentRect} of entries) now.set(target, contentRect);
            frame ||= requestAnimationFrame(look);
        });
        for (const box of boxes) observer.observe(box);
        return () => { observer.disconnect(); cancelAnimationFrame(frame); };
    }
    /* The tube glass over both games (css/arcade-tube.css): always on. Only the calmer picture and a device that asks for more contrast go without. */
    const glows = new WeakMap();
    const tube = {
        /* Lays the glass over a box whose game pixels are `scale` CSS pixels wide, all on whole device pixels. Pixels too small for lines
           or for three colors go without: they would only turn dark, or shimmer. */
        lay(box, scale) {
            const ratio = window.devicePixelRatio || 1, dots = Math.round(scale * ratio), whole = Math.abs(dots - scale * ratio) < 0.01, dark = whole && dots > 1 ? Math.max(1, Math.round(dots / 3)) : 0;
            const low = .2, high = .5 + (.5 - low) * dark / (dots - dark), gray = v => `rgb(${Array(3).fill(Math.round(v * 255)).join(', ')})`;
            for (const [name, value] of Object.entries({'lit-rows': `${(dots - dark) / ratio}px`, lit: gray(dark ? high : .5), dark: gray(dark ? low : .5), third: `${Math.max(1, Math.floor(dots / 3)) / ratio}px`, grille: whole && dots > 2 ? 1 : 0})) box.style.setProperty(`--${name}`, value);
        },
        /* Lets the bright parts of a game's canvas shine: a quarter of its size and multiplied by itself, so that only they are left, then laid over it
           large and soft. Called after every drawing; every second one is enough. The soft copy is no second picture of the game: it stands in a
           shadow root, where nothing that looks for the game's canvas can take it for the game. */
        glow(source) {
            let g = glows.get(source);
            if (!g) {
                const make = () => { const c = document.createElement('canvas'); return {c, ctx: c.getContext('2d')}; };
                g = {half: make(), soft: make(), turn: 0, css: null}; glows.set(source, g); g.el = document.createElement('span'); g.el.className = 'arcade-glow'; g.el.setAttribute('aria-hidden', 'true'); g.soft.c.style.cssText = 'display: block; width: 100%; height: 100%; image-rendering: auto;'; g.el.attachShadow({mode: 'closed'}).append(g.soft.c); source.after(g.el);
            }
            if (g.turn++ % 2) return;
            const {half, soft} = g, w = source.width >> 1, h = source.height >> 1;
            if (half.c.width !== w || half.c.height !== h) { half.c.width = w; half.c.height = h; soft.c.width = w >> 1; soft.c.height = h >> 1; }
            if (g.css !== source.style.cssText) { // right over the picture, however that is placed
                g.css = source.style.cssText; g.el.style.cssText = g.css;
                if (getComputedStyle(source).position !== 'absolute') { const row = getComputedStyle(source.parentElement).display.includes('flex'); g.el.style[row ? 'marginLeft' : 'marginTop'] = `-${row ? source.style.width : source.style.height}`; }
            }
            half.ctx.drawImage(source, 0, 0, w, h);
            soft.ctx.globalCompositeOperation = 'copy'; soft.ctx.drawImage(half.c, 0, 0, w >> 1, h >> 1);
            half.ctx.drawImage(soft.c, 0, 0, w, h); soft.ctx.globalCompositeOperation = 'multiply';
            for (let i = 0; i < 2; i++) soft.ctx.drawImage(half.c, 0, 0, w >> 1, h >> 1);
        }
    };
    try { localStorage.removeItem('arcadeTube'); } catch (error) { /* storage is blocked */ } // there was a switch once
    window.Arcade = {pixels, full, watchSize, tube}; // the rest is added below, on pages with the arcade card
    const VERSION = '63';
    const shooter = ['order', 'dream-rules', 'balance', 'layers', 'deep-rules', 'k1-stages', 'k2-stages', 'k5-stages', 'k5-tiles', 'k3', 'k1-attacks', 'boss-own', 'static', 'powers', 'attacks', 'squad', 'luna', 'hangar', 'x2', 'bonus', 'k1-rules', 'k2-rules', 'k5-rules', 'k4-rules', 'brush', 'long', 'w1-long', 'w4-long', 'w7-long', 'pixels', 'late-a', 'late-b', 'late-c', 'late-d', 'mini-places', 'mini-places-more', 'mini-places-late-a', 'mini-places-late-b', 'mini-places-late-c', 'mini-places-late-d', 'boss-floors', 'scene', 'hand-places', 'hand-places-more', 'hand-places-late', 'mode7', 'boss-places', 'boss-length', 'lone', 'charge', 'core', 'deep-stages', 'k4-stages', 'dream-stages', 'stages', 'deep-enemies', 'tv-enemies', 'dream-enemies', 'enemies', 'art', 'letters', 'bullets', 'bullet-families', 'boss-own-look', 'power-look', 'attacks-look', 'fleet-art', 'hybrid-art', 'hull-art', 'lone-look', 'charge-look', 'shard-look', 'lone-door', 'squad-look', 'luna-look', 'deep-skies', 'tv-skies', 'dream-skies', 'scenery', 'worlds', 'dream-bosses', 'deep-bosses', 'boss-attacks', 'last-look', 'voice', 'host', 'last', 'static-look', 'second-more', 'second', 'hand', 'boss-looks-2', 'boss-looks', 'mini-looks', 'main-looks', 'bosses', 'effects', 'credits', 'tunnels', 'walls', 'journeys', 'journey', 'pews', 'attack-sounds', 'ears', 'music', 'pilot', 'deep-look', 'packs', 'menu'].map(name => `js/shooter-${name}.js`);
    const GAMES = [ // the first one is up until a visitor has chosen another
        {id: 'shooter', name: 'Kaleidovoid', line: 'Strange skies, one small ship.', global: 'ShooterGame', screen: [180, 270],
            view: {dialog: '.kv-dialog', panel: '.kv-panel', stage: '.kv-stage', side: '.kv-side', follow: true, sign: .55, whole: .72, crown: -.278, ticker: '.kv-hint', high: 480, reach: [.385, .36, .28], keep: .66, strip: 20,
                keys: {pause: [-.267, .302, .1, .036], mute: [-.104, .302, .1, .036], view: [.014, .302, .09, .036], close: [.17, .302, .09, .036]}, buttons: {fire: [' ', 'z', 'j', 'touch'], color: ['shift', 'x', 'k']}},
            styles: ['css/arcade-scores.css', 'css/shooter.css', 'css/arcade-luna.css'], files: ['js/arcade-scores.js', 'js/arcade-codes.js', 'js/arcade-rush.js', 'js/arcade-luna.js', 'js/arcade-menu.js', 'js/arcade-sound-list.js', 'js/arcade-treatments.js', 'js/arcade-takes.js', 'js/kv63-arcade-samples.js', 'js/kv63-arcade-voices.js', 'js/arcade-synth.js', 'js/luna-sprites.js', ...shooter, 'js/shooter.js']},
        {id: 'maze', name: 'aMAZEment', line: 'One purse. Nosy neighbors.', builtIn: true, screen: [270, 160],
            view: {dialog: '.maze-dialog', panel: '.maze-panel', stage: '.maze-stage', side: '.maze-hud', sign: .66, whole: .8, crown: -.206, grow: [-.1, .02, .36], reach: [.336, .262, .21], keep: .7, menu: 288, display: [-.25, -.2055, .5, .04],
                keys: {pause: [-.158, .214, .1, .038], close: [.07, .214, .1, .038]}, buttons: {left: ['enter'], right: ['p', 'm']}}}
    ].filter(({id}) => (window.ArcadeApp?.game || id) === id); // an app of its own (js/arcade-app.js) has one game
    const FOLDER = 'images/arcade/';
    const card = document.querySelector('.maze-card'), playButton = document.getElementById('play-game');
    if (!card || !playButton) return;

    /* ---------- The visitor's colours ---------- */

    const theme = (() => {
        let own = null, lent = false, sending = false;
        const send = detail => { sending = true; window.dispatchEvent(new CustomEvent('portfolio:theme', {detail})); sending = false; };
        const saved = () => {
            const value = id => document.getElementById(id)?.value;
            return {primary: value('primary-color') || '#6C1AFF', secondary: value('secondary-color') || '#FF1A4D'};
        };
        // While a game lends its colours, changes from the page (rainbow mode never rests) wait until it closes.
        window.addEventListener('portfolio:theme', event => {
            if (sending) return;
            own = {...event.detail};
            if (lent) event.stopImmediatePropagation();
        }, true);
        return {
            set(primary, secondary) { if (!own) own = saved(); lent = true; send({primary, secondary}); },
            restore() { if (!lent) return; lent = false; send(own || saved()); }
        };
    })();

    /* ---------- Loading a game when it is picked ---------- */

    const base = document.currentScript.src.replace(/js\/kv63-arcade\.js.*$/, '');
    const once = new Map();
    const fetchFile = path => {
        if (!once.has(path)) once.set(path, new Promise((done, fail) => {
            const css = path.endsWith('.css'), known = document.querySelector(css ? `link[href*="${path}"]` : `script[src*="${path}"]`);
            if (known) {
                // The maze may be loading shared scripts concurrently.
                if (!known.dataset.arcadeLoading) { done(); return; }
                known.addEventListener('load', done, {once:true});
                known.addEventListener('error', error => { once.delete(path); fail(error); }, {once:true});
                return;
            }
            const el = document.createElement(css ? 'link' : 'script');
            if (css) { el.rel = 'stylesheet'; el.href = `${base}${path}?v=${VERSION}`; } else { el.src = `${base}${path}?v=${VERSION}`; el.async = false; }
            el.dataset.arcadeLoading = '1';
            el.onload = () => { delete el.dataset.arcadeLoading; done(); }; el.onerror = () => { once.delete(path); el.remove(); fail(new Error(`Could not load ${path}`)); };
            document.head.append(el);
        }));
        return once.get(path);
    };
    const load = game => game.builtIn ? Promise.resolve() : Promise.all([...game.styles, ...game.files].map(fetchFile)).then(() => window[game.global]);

    /* ---------- Which game is up ---------- */

    const remember = value => { try { if (value === undefined) return localStorage.getItem('arcadeGame'); localStorage.setItem('arcadeGame', value); } catch (error) { /* storage is blocked */ } return null; };
    const at = id => GAMES.findIndex(game => game.id === id);
    const step = (id, by) => GAMES[(at(id) + by + GAMES.length) % GAMES.length];
    const asked = /^#arcade-(\w+)$/.exec(location.hash)?.[1]; // the themes of Retro Mode send visitors straight to a game
    if (at(asked) >= 0) { remember(asked); addEventListener('load', () => playButton.scrollIntoView({block: 'center'})); }
    let current = GAMES[Math.max(0, at(remember()))], demos = {}, dialogOpen = false, inView = false, turning = false, cabinets = null;

    const mazeScreen = card.querySelector('.maze-screen'), actions = card.querySelector('.maze-actions');
    const bar = document.createElement('div'), note = document.createElement('p');
    bar.className = 'arcade-bar'; note.className = 'arcade-status visually-hidden'; note.setAttribute('role', 'status');
    mazeScreen.before(bar); card.append(note);

    const ARROW = '<svg viewBox="0 0 8 8" width="24" height="24" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 0h1v8h-1zM4 1h1v6h-1zM3 2h1v4h-1zM2 3h1v2h-1z" fill="currentColor"/></svg>';
    /* Both games have lettering of their own, drawn in maze-street.js and arcade-lettering.js. The name stays in the page as text. */
    const lettering = {}, LETTERERS = {
        maze: () => window.MazeStreet && {...window.MazeStreet.WORD, draw: window.MazeStreet.wordmark}, shooter: () => window.ArcadeLettering
    };
    function wordmark(id) {
        const own = lettering[id] || LETTERERS[id]?.(); if (!own || own.url) return own;
        const {W, H, draw} = own, c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = W; c.height = H; draw((px, py, w, h, colour) => { x.fillStyle = colour; x.fillRect(px, py, w, h); }, 0, 0);
        return (lettering[id] = {W, H, url: c.toDataURL()});
    }
    /* Shows a game's lettering over its name, each dot as large as `room` CSS pixels allow. */
    function letter(title, id, room = 1) {
        const sign = wordmark(id); title.classList.toggle('is-sign', !!sign); title.style.backgroundImage = sign ? `url(${sign.url})` : '';
        if (sign) for (const [key, value] of [['--dot', `${pixels.scale(Math.min(room, (document.documentElement.clientWidth - 24) / sign.W))}px`], ['--dots-wide', sign.W], ['--dots-high', sign.H]]) title.style.setProperty(key, value);
        return !!sign;
    }
    /* Arrows, the name between them and a dot per game. onPick(id) hears about every change. */
    function selector(host, id, onPick) {
        const inside = host !== bar; // a start screen: a small machine stands next to the name
        host.innerHTML = `
            <button type="button" class="glass-btn arcade-arrow" data-step="-1">${ARROW}</button>
            <div class="arcade-name">${inside ? '<img class="arcade-mini" alt="" height="88">' : ''}<strong></strong><span></span><i aria-hidden="true">${GAMES.map(() => '<b></b>').join('')}</i></div>
            <button type="button" class="glass-btn arcade-arrow is-next" data-step="1">${ARROW}</button>`;
        if (GAMES.length < 2) host.querySelectorAll('[data-step], i').forEach(el => el.remove()); // an app has nothing to choose
        host.setAttribute('role', 'group'); host.setAttribute('aria-label', 'Choose a game');
        const show = now => {
            const game = GAMES[at(now)];
            host.dataset.game = id = now;
            const mini = host.querySelector('.arcade-mini');
            if (mini) { mini.onerror = () => mini.remove(); mini.src = `${base}${FOLDER}${now}/mini.webp`; }
            const title = host.querySelector('strong'); title.textContent = game.name;
            letter(title, inside && now === 'shooter' ? '' : now); // Kaleidovoid's start screen has it large, below
            host.querySelector('span').textContent = game.line;
            host.querySelectorAll('b').forEach((dot, i) => dot.classList.toggle('is-on', GAMES[i] === game));
            host.querySelectorAll('[data-step]').forEach(button => button.setAttribute('aria-label', `${button.dataset.step < 0 ? 'Previous' : 'Next'} game: ${step(now, Number(button.dataset.step)).name}`));
        };
        host.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => onPick(step(id, Number(button.dataset.step)).id, Number(button.dataset.step))));
        if (inside && window.ArcadeView) host.append(window.ArcadeView.control());
        show(id);
        return {show};
    }

    async function pick(id, by = 1, quick = false) {
        const game = GAMES[at(id)];
        if (!game || game === current) return;
        demos[current.id]?.stop();
        current = game; remember(id); card.dataset.game = id;
        cardSelector.show(id);
        note.textContent = `${game.name}. ${game.line}`;
        playButton.setAttribute('aria-label', `Play ${game.name}`);
        await showCabinet(by, quick);
    }

    function hostFor(game) {
        if (game.builtIn) return mazeScreen;
        let host = card.querySelector(`[data-cabinet="${game.id}"]`);
        if (!host) { host = document.createElement('div'); host.className = 'arcade-screen'; host.dataset.cabinet = game.id; mazeScreen.after(host); }
        return host;
    }
    async function showCabinet(by, quick) {
        const game = current, host = hostFor(game);
        if (!game.builtIn) host.dataset.state = demos[game.id] ? 'ready' : 'loading';
        if (cabinets) {
            cabinets.adopt(game.id); turning = true; runDemos();
            await cabinets.show(game.id, quick ? 0 : by);
            if (game !== current) return; // somebody was faster
            turning = false; runDemos();
        } else { showPlain(host, by); runDemos(); }
        if (game.builtIn) return;
        try {
            const api = await load(game);
            if (!demos[game.id]) { demos[game.id] = api.attract(host); host.addEventListener('click', () => playButton.click()); }
            host.dataset.state = 'ready';
        } catch (error) { host.dataset.state = 'failed'; note.textContent = `${game.name} could not be loaded. Check the connection and try again.`; }
        runDemos();
    }
    /* Without the rendered machines the screens simply take turns. */
    function showPlain(host, by = 0) {
        for (const other of GAMES) if (other !== current && (other.builtIn || card.querySelector(`[data-cabinet="${other.id}"]`))) hostFor(other).hidden = true;
        host.hidden = false;
        host.classList.remove('from-left', 'from-right');
        if (by) { void host.offsetWidth; host.classList.add(by < 0 ? 'from-left' : 'from-right'); }
    }
    function runDemos() {
        window.MazeGame?.attract(!!current.builtIn && !turning);
        for (const game of GAMES) {
            const demo = demos[game.id];
            if (!demo) continue;
            if (game === current && inView && !turning && !dialogOpen && !document.hidden) demo.start(); else demo.stop();
        }
    }

    card.dataset.game = current.id;
    const cardSelector = selector(bar, current.id, pick);
    playButton.setAttribute('aria-label', `Play ${current.name}`);
    bar.addEventListener('keydown', event => {
        const by = {ArrowLeft: -1, ArrowRight: 1}[event.key];
        if (!by) return;
        event.preventDefault(); event.stopPropagation();
        bar.querySelector(`[data-step="${by}"]`).focus();
        pick(step(current.id, by).id, by);
    });
    swipe(card, by => pick(step(current.id, by).id, by));

    /* A quick sideways swipe; anything slower or steeper stays a scroll or a tap. */
    function swipe(el, onSwipe) {
        let from = null;
        el.addEventListener('pointerdown', event => { from = event.pointerType === 'mouse' || event.target.closest('.arcade-stage') ? null : {x: event.clientX, y: event.clientY, t: event.timeStamp}; });
        el.addEventListener('pointerup', event => {
            if (!from) return;
            const dx = event.clientX - from.x, dy = event.clientY - from.y, fast = event.timeStamp - from.t < 600;
            from = null;
            if (!fast || Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
            el.addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => el.removeEventListener('click', stop, true), 80);
            onSwipe(dx < 0 ? 1 : -1);
        });
        el.addEventListener('pointercancel', () => { from = null; });
        const stop = event => { event.preventDefault(); event.stopPropagation(); };
    }

    /* Play opens the game in the card. The maze listens to the button itself, so its own click passes through. */
    async function open(id, options) {
        const game = GAMES[at(id)];
        if (game.builtIn) { if (options && window.MazeGame) window.MazeGame.levels(options); else playButton.click(); return; } // from another start screen to this one
        try {
            const api = await load(game);
            dialogOpen = true; runDemos();
            api.open(options);
        } catch (error) { note.textContent = `${game.name} could not be loaded. Check the connection and try again.`; }
    }
    playButton.addEventListener('click', event => {
        if (current.builtIn) return;
        event.stopImmediatePropagation(); event.preventDefault();
        open(current.id);
    }, true);

    new IntersectionObserver(entries => {
        inView = entries[entries.length - 1].isIntersecting;
        // A remembered game loads only when the card comes near.
        if (inView && !current.builtIn && !demos[current.id]) showCabinet(0);
        runDemos();
    }, {rootMargin: '200px'}).observe(card);
    document.addEventListener('visibilitychange', runDemos);
    if (!current.builtIn) hostFor(current).dataset.state = 'loading';
    cabinets = window.ArcadeCabinets?.create({
        card, before: mazeScreen, games: GAMES, folder: base + FOLDER,
        hostFor: id => id === 'maze' ? mazeScreen : card.querySelector(`[data-cabinet="${id}"]`),
        onPick: (id, by = 1) => pick(id, by), onPlay: () => playButton.click(), say: text => { note.textContent = text; },
        fail() { cabinets = null; turning = false; for (const host of card.querySelectorAll('.maze-screen, .arcade-screen')) host.style.height = ''; showPlain(hostFor(current)); }
    }) || null;
    window.ArcadeView?.create({games: GAMES, folder: base + FOLDER});
    if (cabinets) cabinets.show(current.id, 0); else showPlain(hostFor(current));

    window.Arcade = {pixels, full, watchSize, tube,
        games: GAMES.map(({id, name, line}) => ({id, name, line})), theme, swipe,
        get current() { return current.id; },
        ready: () => load(current), // brings the files of the game that is up
        pick,
        letter,
        /* For start screens: arrows that close this game's dialog and open the next one's. */
        selector(host, id) {
            return selector(host, id, async (next, by) => { await this.change(id, next, by); });
        },
        async change(from, to, by) {
            const game = GAMES[at(from)];
            if (to === from) return;
            if (game.builtIn) window.MazeGame?.close?.(); else window[game.global].close();
            await pick(to, by, true);
            await open(to, {focus: by < 0 ? 'previous' : 'next'});
        },
        neighbour: (id, by) => step(id, by).id,
        /* Games call this when their dialog has closed. */
        closed() { dialogOpen = false; theme.restore(); runDemos(); playButton.focus({preventScroll: true}); }
    };
})();
