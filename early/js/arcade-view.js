/*
 * Two ways to play every game: in its arcade machine ("cabinet", In the cabinet) or in the plain window ("standard", Full screen).
 *
 * The cabinet is one close picture of the machine, images/arcade/<id>/play.avif, rendered from straight in front of the
 * glass. The game's own stage is laid exactly behind the glass at a whole number of screen pixels, the score is
 * lit on the machine, Pause and Close are buttons on its panel, and the stick and the buttons of the machine follow the player's hands. The game itself does
 * not know: it keeps running, only the size of its stage changes. A game takes part with `view` in its entry in
 * js/arcade.js: the selectors of its dialog, panel, stage and side (score and buttons), `buttons` (which part goes
 * down for which key), `strip` or `display` (where the score is), `keys`: {act: [x, y, w, h]} (the buttons on the panel), `reach` (how far the
 * machine must show above and below the middle of the glass, and how little is enough above), `sign` and `whole` (widths), all in metres.
 * Nothing else on the page is needed: ArcadeView.create({games, folder}) with the pictures' folder is all, so an app can
 * use this file, css/arcade-view.css and images/arcade/ as they are.
 */
window.ArcadeView = (() => {
    'use strict';
    const VERSION = '4', KEY = window.ArcadeApp ? 'arcadeViewApp' : 'arcadeView'; // an installed game begins without the machine, whatever was chosen on the site
    const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ICON = '<svg viewBox="0 0 12 12" width="24" height="24" aria-hidden="true" shape-rendering="crispEdges"><path d="M2 0h8v2H2zM1 2h2v10H1zM9 2h2v10H9zM3 6h6v1H3zM3 9h6v3H3zM4 3h4v2H4z" fill="currentColor"/></svg>';
    const NAMES = {cabinet: 'In the cabinet', standard: 'Full screen'}, booths = new Map();
    let choice = null, folder = '', games = [];

    function chosen() {
        if (choice === null) { try { choice = localStorage.getItem(KEY); } catch (error) { /* storage is blocked */ } choice = choice || ''; }
        return choice === 'cabinet' ? 'cabinet' : 'standard'; // the plain window until the player asks for the machine
    }
    function choose(value) {
        choice = value; try { localStorage.setItem(KEY, value); } catch (error) { /* only for this visit then */ }
        for (const booth of booths.values()) booth.update();
        show();
    }
    function show() {
        const now = chosen();
        for (const button of document.querySelectorAll('[data-view-choice]')) button.setAttribute('aria-pressed', String(button.dataset.viewChoice === now));
        for (const button of document.querySelectorAll('[data-view-switch]')) { const label = other(); button.setAttribute('aria-label', label); button.title = label; }
        for (const button of document.querySelectorAll('[data-act="view"]')) button.textContent = label(button);
    }
    const now = () => chosen(), other = () => NAMES[chosen() === 'cabinet' ? 'standard' : 'cabinet'];
    /* A pause menu's own button: it says where it leads, and the run stays as it is. */
    const label = el => now() === 'cabinet' && [...booths.values()].some(booth => booth.waits && booth.dialog.contains(el)) ? 'From next level' : other();
    function button(el) { el.textContent = label(el); el.onclick = () => choose(chosen() === 'cabinet' ? 'standard' : 'cabinet'); }
    /* The two choices side by side, for start screens. */
    function control() {
        const group = document.createElement('div'); group.className = 'arcade-view'; group.setAttribute('role', 'group'); group.setAttribute('aria-label', 'View');
        for (const [value, name] of [['cabinet', NAMES.cabinet], ['standard', NAMES.standard]]) {
            const button = document.createElement('button'); button.type = 'button'; button.className = 'glass-btn'; button.dataset.viewChoice = value; button.textContent = name;
            button.setAttribute('aria-pressed', String(chosen() === value)); button.addEventListener('click', () => choose(value)); group.append(button);
        }
        return group;
    }

    /* A machine's list and its picture, asked for together: once per visit, by whoever needs them first. A download that fails is tried twice more, and only
       when that fails too is it given up; the next one who asks begins anew. Nobody waits for it: until it is here the game is played in the plain window. */
    const PAUSES = [1000, 4000], machines = new Map(), at = (id, file) => `${folder}${id}/${file}?v=${VERSION}`;
    const patient = (get, tries = 0) => get().catch(error => { if (tries >= PAUSES.length) throw error; return new Promise(done => setTimeout(done, PAUSES[tries])).then(() => patient(get, tries + 1)); });
    function machine(id) {
        if (machines.has(id)) return machines.get(id);
        const list = patient(async () => { const response = await fetch(at(id, 'cabinet.json')); if (!response.ok) throw new Error(`Missing: ${id}`); return response.json(); });
        const picture = patient(() => new Promise((done, fail) => { const image = new Image(); image.alt = ''; image.draggable = false; image.fetchPriority = 'low'; image.onload = () => done(image); image.onerror = () => fail(new Error(`Missing: ${id}`)); image.src = at(id, 'play.avif'); }))
            .then(image => image.decode().then(() => image)); // one that is here and cannot be opened will not open a second time either
        const both = Promise.all([list, picture]); machines.set(id, both); both.catch(() => machines.delete(id));
        return both;
    }

    function attach(game, dialog) {
        const quiet = () => calm.matches || !!window.ArcadeWarning?.motion(game.id).matches; // the calmer picture, chosen in front of the game
        const {view} = game, find = s => dialog.querySelector(s), panel = find(view.panel), stage = find(view.stage), side = find(view.side), canvas = stage.querySelector('canvas');
        const booth = document.createElement('div'), parts = {}, url = file => at(game.id, file);
        booth.className = 'arcade-booth'; booth.setAttribute('aria-hidden', 'true'); booth.innerHTML = '<img alt="" draggable="false"><i class="arcade-booth-light"></i>'; stage.after(booth);
        const dark = document.createElement('i'), actor = act => act === 'view' ? toggle : side.querySelector(`[data-act="${act}"]`); dark.className = 'arcade-dark'; stage.parentElement.prepend(dark); // behind everything, the streets next door too
        dialog.style.setProperty('--arcade-room', `url("${new URL(`${folder}room.webp?v=${VERSION}`, document.baseURI)}")`);
        const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'glass-btn'; toggle.dataset.viewSwitch = ''; toggle.innerHTML = `${ICON}<span class="arcade-word" aria-hidden="true">Full</span>`;
        toggle.addEventListener('click', () => { choose(chosen() === 'cabinet' ? 'standard' : 'cabinet'); if (dialog.dataset.state === 'playing') stage.focus({preventScroll: true}); });
        dialog.querySelector('[data-act="mute"]').after(toggle);
        let sheet = null, asked = false, lost = false, on = false, shining = 0;

        async function load() {
            asked = true;
            try {
                const [found, image] = await machine(game.id); booth.firstChild.replaceWith(image);
                for (const [name, {box, ways}] of Object.entries(found.close.parts)) {
                    if (name === 'lamp' || name === 'eye' && quiet()) continue;
                    const el = document.createElement('i'); el.className = 'arcade-part'; el.style.backgroundImage = `url("${url(`play-${name}.avif`)}")`; el.style.backgroundSize = `${ways.length * 100}% 100%`; el.style.visibility = 'hidden';
                    booth.append(el); parts[name] = {el, ways, box};
                }
                sheet = found; update();
            } catch (error) { fail(error); }
        }
        /* Whatever goes wrong with the machine, the game goes on in the plain window: the same run, the same score. */
        function fail(error) {
            if (lost) return; lost = true; console.warn('The cabinet view failed; the game goes on in the standard view.', error);
            dialog.dataset.noCabinet = ''; leave();
        }
        function leave() {
            const was = on || dialog.dataset.view; on = false; place = null; rest(); delete dialog.dataset.view; if (!was) return;
            dialog.removeAttribute('data-tall'); side.removeAttribute('style'); for (const act in view.keys) actor(act)?.removeAttribute('style'); refit();
        }

        /* The largest whole size at which the machine shows all it has to: sign, score, glass and the buttons on its panel. Nothing stands beside
           it. `strip` (game pixels) is the score line at the top of the glass, above the game's own picture; the glass is larger by that much.
           Distances are in metres from the middle of the glass. */
        /* On a phone the sign is a little smaller than the machine it stands on, so that its name has air on both sides. */
        const crown = unit => innerWidth < 700 && innerHeight > innerWidth ? Math.min(1, (innerWidth - 16) / (view.sign * unit)) : 1;
        function layout() {
            const [w, h] = game.screen, [wide, high] = sheet.screen, step = 1 / (devicePixelRatio || 1), W = innerWidth, H = innerHeight, strip = view.strip || 0, metre = (h + strip) / high;
            if (view.high && W > H && H <= view.high) return null; // an upright glass on a phone held sideways would be a stamp: there the game has the whole screen (css/arcade-view.css hides the choice)
            if (stretched()) { // the machine as wide as the phone, and its glass as tall as the sign and the panel leave it
                const snap = v => Math.round(v / step) * step, gw = snap(W * .93), unit = gw / wide, above = (view.reach[0] + view.crown) * crown(unit) - view.crown, rest = H - 6 - (above + view.grow[2] - high) * unit, gh = snap(Math.min(gw * 2, rest)), cy = snap((rest - gh) / 2 + 6 + above * unit), left = snap((W - gw) / 2);
                return {unit, size: Math.max(1, Math.floor(unit * high / h / step + .01)) * step, left, top: cy - high * unit / 2, gw, gh, cx: left + gw / 2, cy, extra: gh - high * unit};
            }
            const upright = H > W, across = upright ? W >= 700 ? view.whole : view.sign * .86 : 0, [top, foot, least] = view.reach; // a tablet shows the machine from side to side, a phone the name on the sign
            const fits = (k, above, wide) => k * step * metre * (above + foot) <= H && w * k * step <= W && k * step * metre * wide <= W;
            const most = above => { let k = 0; while (fits(k + 1, above, across)) k++; return W < 700 && w * k * step < W * .55 && fits(k + 1, above, 0) ? k + 1 : k; }; // rather a letter less on the sign than half a glass
            const all = most(top), near = most(least), k = all >= near * view.keep ? all : near; // a low window comes closer to the glass
            if (!k) return null;
            const size = k * step, unit = size * metre, gw = w * size, gh = h * size, snap = v => Math.round(v / step) * step, up = k === all ? top : least;
            const [,, , tall] = sheet.close.box, middle = (H + (-sheet.close.box[1] - (tall + sheet.close.box[1])) * unit) / 2; // the whole picture in the middle, as far as the parts that matter stay inside
            const cy = clamp(middle, up * unit, Math.max(up * unit, H - foot * unit)), left = snap((W - gw) / 2), under = Math.max(snap(cy + high * unit / 2 - gh), strip * size);
            if (view.menu && gw * devicePixelRatio < view.menu) return null; // not even one dot of the screen for each of the menu's: no room for the machine
            return {unit, size, left, top: under, gw, gh, cx: left + gw / 2, cy: under + gh - high * unit / 2};
        }
        const stretched = () => !!view.grow && innerWidth < 700 && innerHeight > innerWidth * 1.4; // a wide glass on an upright phone
        const tall = () => !stretched() && canvas.height > canvas.width && game.screen[0] > game.screen[1]; // a maze made for a phone held upright does not suit this glass
        let place = null;
        /* waiting: the dialog is closed; it is laid out for the next game already, because a maze is built for the stage it finds. */
        function update(waiting = false) { try { arrange(waiting); } catch (error) { fail(error); } }
        function arrange(waiting) {
            if (lost || !dialog.open && !waiting) return;
            const state = waiting ? '' : dialog.dataset.state, wanted = chosen() === 'cabinet';
            if (wanted && !asked) load(); // (a failed load ends in fail()) if (waiting && !sheet) return;
            const now = wanted && !!sheet && !view.plain?.includes(state) && !(tall() && ['playing', 'paused', 'scene'].includes(state));
            if (now) {
                dialog.dataset.view = 'cabinet'; dialog.removeAttribute('data-full'); // the machine takes the place of a phone's full screen
                place = layout(); if (!place && !on) { delete dialog.dataset.view; dialog.removeAttribute('data-tall'); refit(); } if (place) dialog.dataset.glass = place.gw < 420 ? 'tiny' : place.gw < 900 ? 'small' : 'large';
            }
            if (!now || !place) { if (on) leave(); return; }
            const {unit, size, left, top, gw, gh, cx, cy, extra = 0} = place, q = crown(unit), low = y => cy + y * unit + (y > 0 ? extra : 0), edge = cy + view.crown * unit, box = sheet.close.box, [wide, high] = sheet.screen, css = (el, x, y, w, h) => Object.assign(el.style, {left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`}), dots = v => Math.round(v * devicePixelRatio) / devicePixelRatio;
            for (const [name, v] of Object.entries({'glass-left': dots(left), 'glass-top': dots(top), 'glass-wide': gw, 'glass-high': gh, 'glass-pixel': size})) dialog.style.setProperty(`--${name}`, `${v}px`);
            dialog.toggleAttribute('data-tall', !!extra); css(dark, cx - wide * unit / 2, cy - high * unit / 2, wide * unit, high * unit + extra);
            // The score: at the top of the glass, or on a lit display of its own.
            const line = view.strip ? {x: cx - wide * unit / 2, y: top - view.strip * size, w: wide * unit, h: view.strip * size} : (([x, y, w, h]) => ({x: cx + x * unit, y: cy + y * unit, w: w * unit, h: h * unit}))(view.display);
            for (const [name, v] of Object.entries(line)) line[name] = dots(v); if (view.strip) { const end = Math.min(innerWidth, line.x + line.w); line.x = Math.max(0, line.x); line.w = end - line.x; } /* as wide as the window, no wider */ css(side, line.x, line.y, line.w, line.h);
            // The buttons on the panel. What a finger may touch is never smaller than 44 pixels, even where the button is.
            // Where the machine is small they would lie on each other: then they move apart, the right ones to the right as far as the window goes.
            const apart = {}, plates = [], sizes = [], keys = Object.entries(view.keys).filter(([act]) => actor(act)), most = keys.reduce((sum, [, [,, w]]) => sum + Math.max(44, w * unit), 0) > innerWidth - 12 ? Math.max(44, Math.floor((innerWidth - 12) / keys.length)) : Infinity, row = keys.map(([act, [x,, w]]) => { const tw = Math.min(most, Math.max(44, dots(w * unit))); return {act, tw, x: clamp(cx + (x + w / 2) * unit - tw / 2, 6, innerWidth - 6 - tw)}; }).sort((a, b) => a.x - b.x);
            for (let i = 1; i < row.length; i++) row[i].x = Math.max(row[i].x, row[i - 1].x + row[i - 1].tw);
            for (let i = row.length - 1, end = innerWidth - 6; i >= 0; i--) { row[i].x = Math.min(row[i].x, end - row[i].tw); end = row[i].x; apart[row[i].act] = row[i].x; }
            for (const [act, [x, y, w, h]] of Object.entries(view.keys)) {
                const el = actor(act), bw = Math.min(most, dots(w * unit)), bh = dots(h * unit), tw = Math.max(44, bw), th = Math.max(44, bh); if (!el) continue;
                css(el, dots(apart[act]) - line.x, dots(Math.min(low(y), innerHeight - th)) - line.y, tw, th);
                el.style.setProperty('--plate-w', `${bw}px`); el.style.setProperty('--plate-h', `${bh}px`); plates.push(el); sizes.push(8 * Math.max(1, Math.floor((bw - 10) / (act === 'pause' ? 48 : 40)))); // Pause also reads Resume
            }
            dialog.style.setProperty('--keys-low', `${dots(Math.max(...plates.map(el => line.y + parseFloat(el.style.top) + parseFloat(el.style.height))))}px`); // what else a finger needs stands below them (css/arcade-view.css)
            for (const el of plates) el.style.fontSize = `${Math.min(...sizes)}px`; // one letter size for the row
            // Text pages without a drawing may be larger than the glass: they hang in front of the machine.
            const u = window.Arcade?.pixels?.ui || 1.5, mw = Math.min(innerWidth - 16, Math.max(gw, 300 * u)), mh = Math.min(innerHeight - 16, Math.max(gh, 330 * u));
            for (const [name, v] of Object.entries({left: clamp(cx - mw / 2, 8, innerWidth - 8 - mw), top: clamp(top + gh / 2 - mh / 2, 8, innerHeight - 8 - mh), wide: mw, high: mh})) dialog.style.setProperty(`--menu-${name}`, `${dots(v)}px`);
            const image = booth.firstChild; css(image, cx + box[0] * unit, cy + box[1] * unit, box[2] * unit, box[3] * unit); grow(image, extra, unit, box); sign(image, q, edge, cx);
            for (const {el, box: b} of Object.values(parts)) if (b[1] + b[3] / 2 < view.crown) css(el, cx + b[0] * unit * q, edge + (b[1] - view.crown) * unit * q, b[2] * unit * q, b[3] * unit * q); else css(el, cx + b[0] * unit, low(b[1]), b[2] * unit, b[3] * unit);
            on = true; if (waiting) return;
            if (!shining) { shining = setInterval(shine, 1000); shine(); }
            if (!walked && state === 'playing') {
                walked = true; if (!quiet()) { panel.classList.remove('is-walking'); void panel.offsetWidth; panel.classList.add('is-walking'); }
            }
            refit();
        }
        let top = null;
        function sign(image, q, edge, cx) {
            const at = edge - parseFloat(image.style.top); if (q === 1) { if (top) top.hidden = true; return; }
            if (!top) { top = image.cloneNode(); image.after(top); }
            top.hidden = false; Object.assign(top.style, {left: image.style.left, top: image.style.top, width: image.style.width, height: image.style.height, clipPath: `inset(0 0 ${parseFloat(image.style.height) - at}px 0)`, transformOrigin: `${cx - parseFloat(image.style.left)}px ${at}px`, transform: `scale(${q})`});
            const foot = /inset\(0(?:px)? 0(?:px)? ([\d.]+)px/.exec(image.style.clipPath)?.[1] || 0; image.style.clipPath = `inset(${at}px 0 ${foot}px 0)`;
        }
        /* The taller machine: its picture is cut at the glass, the lower part moves down, and the frame of the glass is repeated in between. Drawn once. */
        let lower = null, between = null;
        function grow(image, extra, unit, box) {
            image.style.clipPath = ''; if (!extra) { if (lower) lower.hidden = between.hidden = true; return; }
            if (!lower) { lower = image.cloneNode(); between = document.createElement('canvas'); image.after(between, lower); }
            const [from, to] = view.grow, ratio = devicePixelRatio || 1, high = parseFloat(image.style.height), at = (to - box[1]) * unit, dots = v => Math.round(v * ratio) / ratio, top = dots(parseFloat(image.style.top) + at), tall = dots(extra);
            lower.hidden = between.hidden = false; Object.assign(lower.style, {left: image.style.left, width: image.style.width, height: image.style.height, top: `${top - at + tall}px`, clipPath: `inset(${at}px 0 0 0)`}); image.style.clipPath = `inset(0 0 ${high - at}px 0)`;
            Object.assign(between.style, {left: '0', width: `${innerWidth}px`, top: `${top}px`, height: `${tall}px`});
            const w = Math.round(innerWidth * ratio), h = Math.round(tall * ratio), key = `${w} ${h}`; if (between.dataset.key === key) return; between.dataset.key = key; between.width = w; between.height = h;
            const pen = between.getContext('2d'), scale = image.naturalWidth / parseFloat(image.style.width), tile = Math.round((to - from) * unit * ratio), sx = -parseFloat(image.style.left) * scale;
            for (let y = 0, n = 0; y < h; y += tile, n++) { pen.save(); pen.translate(0, n % 2 ? y : y + tile); pen.scale(1, n % 2 ? 1 : -1); pen.drawImage(image, sx, (from - box[1]) * unit * scale, innerWidth * scale, (to - from) * unit * scale, 0, 0, w, tile); pen.restore(); } // every other one mirrored, so that no seam shows
        }
        let fitting = false, walked = false;
        const rest = () => { clearInterval(shining); shining = 0; };
        function refit() { fitting = true; dispatchEvent(new Event('resize')); fitting = false; }

        /* The room takes the colour of what the game shows. */
        const sip = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); sip.canvas.width = sip.canvas.height = 4;
        function shine() {
            if (document.hidden || !canvas.width) return;
            try { colour(); } catch (error) { fail(error); }
        }
        function colour() {
            sip.clearRect(0, 0, 4, 4); sip.drawImage(canvas, 0, 0, 4, 4);
            const d = sip.getImageData(0, 0, 4, 4).data, sum = [0, 0, 0]; for (let i = 0; i < d.length; i++) if (i % 4 < 3) sum[i % 4] += d[i];
            const high = Math.max(...sum, 1), low = Math.min(...sum); booth.style.color = `rgb(${sum.map(v => Math.round(50 + 205 * (v - low * .8) / (high - low * .8 || 1))).join()})`;
        }

        /* What the game has to say runs on the lit line, a few words at a time, instead of over the game. */
        const hint = view.ticker && find(view.ticker), says = document.createElement('p'); let page = 0, turning = 0, told = '';
        if (hint) { says.className = 'arcade-says'; says.hidden = true; says.setAttribute('aria-hidden', 'true'); side.append(says); new MutationObserver(tell).observe(hint, {attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true, subtree: true}); }
        function tell() {
            const text = hint.hidden ? '' : hint.textContent.trim(); if (text === told) return; told = text; clearInterval(turning); page = 0; says.hidden = !text; side.toggleAttribute('data-says', !!text); if (!text) return;
            const lines = []; // one clause at a time, and a long one in parts of about the same length
            for (const clause of text.match(/[^.,!?]+[.,!?]*/g) || [text]) {
                const all = clause.trim(); let most = all.length <= 22 ? 22 : Math.min(22, Math.ceil(all.length / Math.ceil(all.length / 22)) + 2), line = '';
                for (const word of all.split(/\s+/)) if (line && (line + ' ' + word).length > most) { lines.push(line); line = word; } else line = (line + ' ' + word).trim();
                if (line) lines.push(line);
            }
            says.textContent = lines[0]; if (lines.length > 1) turning = setInterval(() => { if (dialog.dataset.state === 'playing') says.textContent = lines[page = (page + 1) % lines.length]; }, 1500);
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
        // A gamepad has no events: while the game is played, the machine looks at it now and then.
        let gripped = '';
        setInterval(() => {
            const pad = on && dialog.dataset.state === 'playing' && !document.hidden && navigator.getGamepads?.().find?.(Boolean); if (!pad) return;
            const at = i => !!pad.buttons[i]?.pressed, [x = 0, y = 0] = pad.axes, ways = [at(14) || x < -.4 ? 'l' : '', at(15) || x > .4 ? 'r' : '', at(12) || y < -.4 ? 'u' : '', at(13) || y > .4 ? 'd' : ''].join(''), now = `${ways} ${at(0)} ${at(1) || at(2)}`;
            if (now === gripped) return; gripped = now; held.clear(); for (const way of ways) held.add(way); stick();
            const names = Object.keys(view.buttons || {}); pose(names[0], at(0) ? 'down' : ''); if (names[1]) pose(names[1], at(1) || at(2) ? 'down' : '');
        }, 60);

        /* ---------- When to look again ---------- */

        new MutationObserver(() => {
            update();
        }).observe(dialog, {attributes: true, attributeFilter: ['data-state', 'open']});
        dialog.addEventListener('close', () => {
            letGo(); rest(); const was = on; walked = false; panel.classList.remove('is-walking'); update(true);
            const card = document.querySelector('.arcade-stage'); if (!was || !card || quiet()) return;
            card.classList.add('is-leaving'); setTimeout(() => card.classList.remove('is-leaving'), 420); // one step back from the machine
        });
        addEventListener('resize', () => { if (!fitting) update(); });
        show(); update();
        return {update, dialog, stretched, get waits() { return !!sheet && !on && dialog.open && tall(); }, get lost() { return lost; }, room: () => on && place ? [place.gw + .5, place.gh + .5] : null};
    }

    const BARE = {update() {}, room: () => null, stretched: () => false, waits: false, lost: true, dialog: {contains: () => false}};
    /* The games build their dialogs when they are first opened. */
    function create({games: list, folder: where}) {
        folder = where; games = list;
        const look = () => { for (const game of games) if (game.view && !booths.has(game.id)) { const dialog = document.querySelector(game.view.dialog); if (dialog) try { booths.set(game.id, attach(game, dialog)); } catch (error) { booths.set(game.id, BARE); dialog.dataset.noCabinet = ''; delete dialog.dataset.view; console.warn('The cabinet view could not start; the game is played in the standard view.', error); } } };
        if (!window.MutationObserver || !HTMLImageElement.prototype.decode || !window.CSS?.supports('width', 'calc(var(--a, 1px) * 2)')) return; // too old a browser: only the plain window
        new MutationObserver(look).observe(document.body, {childList: true}); look();
        // Who plays in the cabinet gets its picture while the card is on the screen or a game is opened, before the game's own files have built its dialog.
        const card = document.querySelector('.maze-card'), warm = () => { const id = window.Arcade?.current || games[0].id; if (chosen() === 'cabinet' && games.some(g => g.id === id && g.view)) machine(id).catch(() => { /* asked for again by the game */ }); };
        if (card) { card.addEventListener('click', event => { if (event.target.closest('button')) warm(); }, true); if (window.IntersectionObserver) new IntersectionObserver((seen, watcher) => { if (seen.some(entry => entry.isIntersecting)) { watcher.disconnect(); warm(); } }).observe(card); }
    }
    return {create, control, button, choose, get chosen() { return chosen(); }, /* The room for a game's picture in the cabinet, or null. */ room: id => booths.get(id)?.room() || null,
        /* The shape a new maze should have, or null when the window decides. */
        shape: id => { const game = games.find(g => g.id === id); return game?.view && chosen() === 'cabinet' && !booths.get(id)?.lost ? game.screen[0] > game.screen[1] && !(game.view.grow && innerWidth < 700 && innerHeight > innerWidth * 1.4) ? 'wide' : 'tall' : null; }};
})();
