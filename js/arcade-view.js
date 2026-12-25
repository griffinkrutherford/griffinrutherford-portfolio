/*
 * Two ways to play every game: in its arcade machine ("cabinet") or in the plain window ("standard").
 *
 * The cabinet is one close picture of the machine, images/arcade/<id>/play.avif, rendered from straight in front of the
 * glass. The game's own stage is laid exactly behind the glass at a whole number of screen pixels, the score and the
 * buttons stand beside it, and the stick and the buttons of the machine follow the player's hands. The game itself does
 * not know: it keeps running, only the size of its stage changes. A game takes part with `view` in its entry in
 * js/arcade.js: the selectors of its dialog, panel, stage and side (score and buttons), `buttons` (which part goes
 * down for which key) and `plain` (states whose menus are too big for the glass and use the plain window meanwhile).
 * Nothing else on the page is needed: ArcadeView.create({games, folder}) with the pictures' folder is all, so an app can
 * use this file, css/arcade-view.css and images/arcade/ as they are.
 */
window.ArcadeView = (() => {
    'use strict';
    const VERSION = '3', KEY = 'arcadeView', SIDE = 262; // SIDE: room for the score beside the glass
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ICON = '<svg viewBox="0 0 12 12" width="24" height="24" aria-hidden="true" shape-rendering="crispEdges"><path d="M2 0h8v2H2zM1 2h2v10H1zM9 2h2v10H9zM3 6h6v1H3zM3 9h6v3H3zM4 3h4v2H4z" fill="currentColor"/></svg>';
    const booths = new Map();
    let choice = null, folder = '', games = [];

    const roomy = () => innerWidth >= 1000 && innerHeight >= 640;
    function chosen() {
        if (choice === null) { try { choice = localStorage.getItem(KEY); } catch (error) { /* storage is blocked */ } choice = choice || ''; }
        return choice || (roomy() ? 'cabinet' : 'standard');
    }
    function choose(value) {
        choice = value; try { localStorage.setItem(KEY, value); } catch (error) { /* only for this visit then */ }
        for (const booth of booths.values()) booth.update();
        show();
    }
    function show() {
        const now = chosen();
        for (const button of document.querySelectorAll('[data-view-choice]')) button.setAttribute('aria-pressed', String(button.dataset.viewChoice === now));
        for (const button of document.querySelectorAll('[data-view-switch]')) { const label = now === 'cabinet' ? 'Change to standard view' : 'Change to cabinet view'; button.setAttribute('aria-label', label); button.title = label; }
    }
    /* The two choices side by side, for start and pause screens. */
    function control() {
        const group = document.createElement('div'); group.className = 'arcade-view'; group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'View');
        for (const [value, name] of [['cabinet', 'Cabinet'], ['standard', 'Standard']]) {
            const button = document.createElement('button'); button.type = 'button'; button.className = 'glass-btn'; button.dataset.viewChoice = value; button.textContent = name;
            button.setAttribute('aria-pressed', String(chosen() === value)); button.addEventListener('click', () => choose(value)); group.append(button);
        }
        return group;
    }

    function attach(game, dialog) {
        const quiet = () => calm.matches || !!window.ArcadeWarning?.motion(game.id).matches; // the calmer picture, chosen in front of the game
        const {view} = game, find = s => dialog.querySelector(s), panel = find(view.panel), stage = find(view.stage), side = find(view.side), canvas = stage.querySelector('canvas'), pad = view.pad && find(view.pad);
        const booth = document.createElement('div'), parts = {}, url = file => `${folder}${game.id}/${file}?v=${VERSION}`;
        booth.className = 'arcade-booth'; booth.setAttribute('aria-hidden', 'true'); booth.innerHTML = '<img alt="" draggable="false"><i class="arcade-booth-light"></i>'; stage.after(booth);
        dialog.style.setProperty('--arcade-room', `url("${new URL(`${folder}room.webp?v=${VERSION}`, document.baseURI)}")`);
        const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'glass-btn'; toggle.dataset.viewSwitch = ''; toggle.innerHTML = ICON;
        toggle.addEventListener('click', () => { choose(chosen() === 'cabinet' ? 'standard' : 'cabinet'); if (dialog.dataset.state === 'playing') stage.focus({preventScroll: true}); });
        dialog.querySelector('[data-act="mute"]').after(toggle);
        let sheet = null, asked = false, lost = false, on = false, shining = 0;

        async function load() {
            asked = true;
            try {
                const response = await fetch(url('cabinet.json')); if (!response.ok) throw new Error(`Missing: ${game.id}`);
                const found = await response.json(), image = booth.firstChild; image.src = url('play.avif'); await image.decode();
                for (const [name, {box, ways}] of Object.entries(found.close.parts)) {
                    if (name === 'lamp' || name === 'eye' && quiet()) continue;
                    const el = document.createElement('i'); el.className = 'arcade-part'; el.style.backgroundImage = `url("${url(`play-${name}.avif`)}")`; el.style.backgroundSize = `${ways.length * 100}% 100%`; el.style.visibility = 'hidden';
                    booth.append(el); parts[name] = {el, ways, box};
                }
                sheet = found; update();
            } catch (error) { lost = true; console.warn('The cabinet view could not be loaded; the game goes on in the standard view.', error); }
        }

        /* The largest whole size that leaves the machine in view, but never much smaller than the plain window would be. */
        function layout() {
            const [w, h] = game.screen, [wide, high] = sheet.screen, step = 1 / (devicePixelRatio || 1), metre = w / wide, W = innerWidth, H = innerHeight;
            // Beside the score the whole machine stands clear of it; only its right edge may leave the window.
            const low = H <= 560, thumbs = pad && low && pad.offsetWidth ? 214 : 0; // a phone on its side: score left, thumbs right
            const fits = (k, around, beside) => { const unit = k * step * metre; return beside ? w * k * step + SIDE + 24 + thumbs <= W && unit * (high + around) <= H : w * k * step <= W && unit * high + unit * around * .5 + above + below <= H; };
            const padHigh = pad ? Math.max(pad.offsetHeight, view.follow && touch.matches && !low ? 72 : 0) : 0, // the same place in menus, where the pad is folded away
                above = side.offsetHeight && !booth.dataset.side ? side.offsetHeight + 16 : 96, below = padHigh ? padHigh + 20 : 0;
            const most = (around, beside) => { let k = 0; while (fits(k + 1, around, beside)) k++; return k; };
            const plain = Math.floor(Math.min((H - (view.chrome || 60)) / h, (W - 60) / w) / step);
            let k = most(.24, true), beside = true;
            if (k < plain * .7) k = Math.max(k, Math.min(most(.08, true), Math.ceil(plain * .7)));
            const roomy = most(.42, false), over = roomy >= plain * .55 ? roomy : most(.08, false); // with the whole sign, if that costs little
            if (!k || k < plain * .66 && over > k || H > W && over > k * .8) { // a window held upright has its room above
                k = W < 700 ? over : Math.min(over, Math.max(1, plain)); beside = false; }
            // On a phone the whole name on the sign is worth a somewhat smaller glass.
            if (!beside && view.sign) { const whole = Math.floor(W / (view.sign * metre * step)); if (whole < k && w * whole * step >= W * .6) k = whole; }
            if (!k) return null;
            const size = k * step, unit = size * metre, gw = w * size, gh = h * size, snap = v => Math.round(v / step) * step;
            const left = snap(beside ? Math.max(Math.min(Math.max(W / 2, SIDE + sheet.close.reach * unit), W - thumbs - gw / 2 - 16) - gw / 2, SIDE + 12) : (W - gw) / 2), top = snap(beside ? (H - gh) * .47 : above + (H - above - below - gh) * (below ? .35 : .5));
            return {beside, unit, left, top, gw, gh};
        }
        const tall = () => canvas.height > canvas.width && game.screen[0] > game.screen[1]; // a maze made for a phone held upright does not suit this glass
        let place = null;
        /* waiting: the dialog is closed; it is laid out for the next game already, because a maze is built for the stage it finds. */
        function update(waiting = false) {
            if (!dialog.open && !waiting) return;
            const state = waiting ? '' : dialog.dataset.state, wanted = chosen() === 'cabinet';
            if (wanted && !asked) load(); if (waiting && !sheet) return;
            const now = wanted && !!sheet && !view.plain?.includes(state) && !(tall() && ['playing', 'paused', 'scene'].includes(state));
            if (now) {
                dialog.dataset.view = 'cabinet'; dialog.removeAttribute('data-full'); // the machine takes the place of a phone's full screen
                for (let i = 0; i < 2; i++) { place = layout(); if (!place) break; dialog.dataset.hud = place.beside ? 'beside' : 'above'; booth.dataset.side = place.beside ? '1' : ''; dialog.dataset.glass = place.gw < 420 ? 'tiny' : place.gw < 900 ? 'small' : 'large'; }
            }
            if (!now || !place) { if (on) { on = false; place = null; delete dialog.dataset.view; delete dialog.dataset.hud; rest(); refit(); } return; }
            const {unit, left, top, gw, gh} = place, box = sheet.close.box, css = (el, x, y, w, h) => Object.assign(el.style, {left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`}), cx = left + gw / 2, cy = top + gh / 2;
            for (const [name, v] of Object.entries({left, top, wide: gw, high: gh})) dialog.style.setProperty(`--glass-${name}`, `${v}px`);
            // A menu may be larger than the glass: it hangs in front of the machine, clear of the score.
            const u = window.Arcade?.pixels?.ui || 1.5, snap = v => Math.round(v * devicePixelRatio) / devicePixelRatio, from = place.beside ? SIDE : 8, over = place.beside ? 8 : side.offsetHeight + 8;
            const mw = Math.min(innerWidth - from - 8, Math.max(gw, 300 * u)), mh = Math.min(innerHeight - over - 8, innerWidth < 700 ? innerHeight : Math.max(gh, 330 * u));
            for (const [name, v] of Object.entries({left: clamp(cx - mw / 2, from, innerWidth - 8 - mw), top: clamp(cy - mh / 2, over, innerHeight - 8 - mh), wide: mw, high: mh})) dialog.style.setProperty(`--menu-${name}`, `${snap(v)}px`);
            lift(); css(booth.firstChild, cx + box[0] * unit, cy + box[1] * unit, box[2] * unit, box[3] * unit);
            for (const {el, box: b} of Object.values(parts)) css(el, cx + b[0] * unit, cy + b[1] * unit, b[2] * unit, b[3] * unit);
            on = true; if (waiting) return;
            if (!shining) { shining = setInterval(shine, 1000); shine(); }
            if (!walked && state === 'playing') {
                walked = true; if (!quiet()) { panel.classList.remove('is-walking'); void panel.offsetWidth; panel.classList.add('is-walking'); }
            }
            refit();
        }
        /* The score starts level with the glass, or higher when it is too tall for that. */
        function lift() { if (place?.beside) dialog.style.setProperty('--side-top', `${Math.round(Math.max(8, Math.min(place.top, innerHeight - 8 - side.offsetHeight)))}px`); }
        new ResizeObserver(() => { if (on) requestAnimationFrame(lift); }).observe(side);
        let fitting = false, walked = false;
        const rest = () => { clearInterval(shining); shining = 0; };
        function refit() { fitting = true; dispatchEvent(new Event('resize')); fitting = false; }

        /* The room takes the colour of what the game shows. */
        const sip = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); sip.canvas.width = sip.canvas.height = 4;
        function shine() {
            if (document.hidden || !canvas.width) return;
            sip.clearRect(0, 0, 4, 4); sip.drawImage(canvas, 0, 0, 4, 4);
            const d = sip.getImageData(0, 0, 4, 4).data, sum = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) sum[i % 4] += d[i];
            const high = Math.max(...sum, 1), low = Math.min(...sum); booth.style.color = `rgb(${sum.map(v => Math.round(50 + 205 * (v - low * .8) / (high - low * .8 || 1))).join()})`;
        }

        /* ---------- The player's hands ---------- */

        const held = new Set(), KEYS = {arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd'};
        const pose = (name, way) => { const part = parts[name]; if (!part || part.way === way) return; part.way = way; const n = part.ways.indexOf(way); part.el.style.visibility = n < 0 ? 'hidden' : ''; if (n >= 0) part.el.style.backgroundPosition = part.ways.length > 1 ? `${n / (part.ways.length - 1) * 100}% 0` : '0 0'; };
        const stick = () => { const x = (held.has('r') ? 'r' : '') || (held.has('l') ? 'l' : ''), y = (held.has('u') ? 'u' : '') || (held.has('d') ? 'd' : ''), way = held.has('r') && held.has('l') ? y : x + y; pose('stick', {ru: 'ru', lu: 'lu', rd: 'rd', ld: 'ld'}[way] || way); pose('eye', way.length === 2 ? way : way || ''); };
        const button = (key, down) => { for (const [part, keys] of Object.entries(view.buttons || {})) if (keys.includes(key)) pose(part, down ? 'down' : ''); };
        dialog.addEventListener('keydown', event => { if (!on) return; const key = event.key.toLowerCase(); if (KEYS[key]) { held.add(KEYS[key]); stick(); } button(key, true); }, true);
        dialog.addEventListener('keyup', event => { const key = event.key.toLowerCase(); if (KEYS[key]) { held.delete(KEYS[key]); stick(); } button(key, false); }, true);
        let finger = null, still = 0;
        const letGo = () => { finger = null; clearTimeout(still); held.clear(); stick(); button('touch', false); };
        dialog.addEventListener('pointerdown', event => {
            if (!on || dialog.dataset.state !== 'playing') return;
            const way = event.target.closest('[data-dir]')?.dataset.dir; if (way !== undefined) { held.clear(); held.add('uldr'[way]); stick(); return; }
            if (!event.target.closest('button')) { finger = [event.clientX, event.clientY]; button('touch', true); }
        }, true);
        dialog.addEventListener('pointermove', event => {
            if (!on || !finger) return; const dx = event.clientX - finger[0], dy = event.clientY - finger[1]; if (Math.hypot(dx, dy) < 7) return;
            finger = [event.clientX, event.clientY]; held.clear(); held.add(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'r' : 'l' : dy > 0 ? 'd' : 'u'); stick();
            clearTimeout(still); if (view.follow) still = setTimeout(() => { held.clear(); stick(); }, 160);
        }, true);
        for (const type of ['pointerup', 'pointercancel']) dialog.addEventListener(type, letGo, true);
        addEventListener('blur', letGo);

        /* ---------- When to look again ---------- */

        new MutationObserver(() => {
            const paused = dialog.dataset.state === 'paused' && view.pause && find(view.pause);
            if (paused && !paused.parentElement.querySelector('.arcade-view')) paused.after(control());
            update();
        }).observe(dialog, {attributes: true, attributeFilter: ['data-state', 'open']});
        dialog.addEventListener('close', () => {
            letGo(); rest(); const was = on; walked = false; panel.classList.remove('is-walking'); update(true);
            const card = document.querySelector('.arcade-stage'); if (!was || !card || quiet()) return;
            card.classList.add('is-leaving'); setTimeout(() => card.classList.remove('is-leaving'), 420); // one step back from the machine
        });
        addEventListener('resize', () => { if (!fitting) update(); });
        // Without the arrows the machine comes closer.
        let padTall = pad?.offsetHeight; if (pad) new ResizeObserver(() => { const now = pad.offsetHeight; if (now === padTall) return; padTall = now; requestAnimationFrame(() => { if (on) update(); }); }).observe(pad); // in the next frame: inside the observer it would be a loop to Safari
        show(); update();
        return {update, get lost() { return lost; }, room: () => on && place ? [place.gw + .5, place.gh + .5] : null};
    }

    /* The games build their dialogs when they are first opened. */
    function create({games: list, folder: where}) {
        folder = where; games = list;
        const look = () => { for (const game of games) if (game.view && !booths.has(game.id)) { const dialog = document.querySelector(game.view.dialog); if (dialog) booths.set(game.id, attach(game, dialog)); } };
        new MutationObserver(look).observe(document.body, {childList: true}); look();
    }
    return {create, control, choose, get chosen() { return chosen(); }, /* The room for a game's picture in the cabinet, or null. */ room: id => booths.get(id)?.room() || null,
        /* The shape a new maze should have, or null when the window decides. */
        shape: id => { const game = games.find(g => g.id === id); return game?.view && chosen() === 'cabinet' && !booths.get(id)?.lost ? game.screen[0] > game.screen[1] ? 'wide' : 'tall' : null; }};
})();
