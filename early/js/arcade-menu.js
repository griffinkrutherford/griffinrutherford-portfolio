/*
 * Arcade menus: a screen of a game drawn in its own big pixels, with one cursor for keys, gamepad, mouse and finger.
 *
 * The game still writes every screen as plain page: headings, text, real buttons. This file lays those buttons, unseen, over the drawing, so
 * screen readers, Tab, tests and fingers meet real controls. What a screen looks like is the business of one file per game (js/shooter-menu.js).
 *
 *   const menu = ArcadeMenu.create({screen, frame, look, info, cue, change, motion}); // motion: {matches}, whether everything has to keep still
 *     screen      the element the game writes its screens into
 *     frame()     {el, pixel, x, y, W, H}: the picture's corner inside el in CSS pixels, the size of one game pixel, and the picture in game pixels.
 *                 The drawing covers all of el; (0, 0) is the picture's own corner, and nothing that matters may lie outside it
 *     look        {name: {place(m), draw(pen, m), enter?(m), follow?(m), aim?(m), step?(m, from, way)}, pass(pen, before, share)}; a screen without a drawing
 *                 keeps its page look, and pass() is the change from one screen to the next. look.face names the letters, one of ArcadeMenu.FACES
 *     info()      what the drawings need to know about the game
 *     cue(name)   plays a sound: 'move'
 *     change(by)  the cursor flew off the left (-1) or right (1) edge
 *   menu.show(name)   after the screen was written       menu.hide()   the game goes on
 *   menu.fit()        after the window changed           menu.key(event)   true when the menu used the key
 *
 *   ArcadeMenu.createHome({key, open, reached})   which level hangs on the first screen: {id, picked, set(id), turn(worldOf)}
 *
 *   m = {name, W, H, out, tap, t, still, items, at, cursor, info, quiet}
 *     items       [{el, act, value, text, box: [x, y, w, h]}], the buttons and fields in page order; place() returns one box for each
 *     out         {left, top, right, bottom}, game pixels around the picture    tap    44 CSS pixels in game pixels (32 on a picture under 200 high): no box is smaller
 *                 place() may set item.far on a box that turns the picture to another part: pointing at it does nothing, a press turns there
 *                 step() may name the index an arrow leads to, where the way is not simply the next box; -1 or nothing leaves it to that
 *     words(selector)   what the page says there
 *     at          the index the cursor is on, or -1        cursor   {x, y}, on its way there
 *     t           seconds on this screen                   quiet    seconds since the player did anything
 *     attract     set by a drawing while the machine plays by itself; the first press ends it
 *     still       reduced motion: one picture for each state
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeMenu = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* ---------- Pixels and letters ---------- */

    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dither = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
    const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const FACES = {maze: 'Arcade Signpost', shooter: 'Arcade Facet'}; // each game's own letters, drawn in tools/arcade-fonts
    const SMALL = {'Arcade Facet': 'Arcade Facet Text'}; // longer texts, notes and codes; its letters have natural widths
    const own = [...Object.values(FACES), ...Object.values(SMALL)], bare = name => name.replace(/["']/g, ''); // some browsers keep the quotes
    if (typeof document === 'object' && document.fonts) {
        const ask = () => { for (const face of own) document.fonts.load(`8px '${face}'`).catch(() => {}); }, src = document.currentScript?.src || '';
        // A page kept from before these letters existed does not name their sheet: then it is fetched here.
        if (document.querySelector('link[href*="arcade-fonts.css"]') || !src) ask();
        else { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = src.replace(/js\/arcade-menu\.js/, 'css/arcade-fonts.css'); link.onload = ask; document.head.append(link); }
    }
    /* check() alone says yes to a name nobody has heard of. */
    const known = new Set(), ready = face => { if (!known.has(face)) for (const {family} of document.fonts) known.add(bare(family)); return known.has(face) && document.fonts.check(`8px '${face}'`); };
    const glyphs = new Map();
    /* The font's own pixels, on or off, and two rows below the line: the browser would smooth their edges. */
    function glyph(letter, face) {
        const key = `${face} ${letter}`, found = glyphs.get(key), FACE = `8px '${face}'`;
        if (found) return found;
        const c = canvas(8, 10), ctx = c.getContext('2d', {willReadFrequently: true}), runs = [];
        ctx.font = FACE; ctx.fillStyle = '#fff'; ctx.fillText(letter, 0, 8);
        const {data} = ctx.getImageData(0, 0, 8, 10), on = (x, y) => x < 8 && data[(y * 8 + x) * 4 + 3] > 110;
        for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) if (on(x, y)) { let w = 1; while (on(x + w, y)) w++; runs.push([x, y, w]); x += w; }
        if (ready(face)) glyphs.set(key, runs);
        return runs;
    }

    /* How far it is to the next letter: 8 pixels, or less in a face of natural widths. Until the font is there it is 8. */
    const steps = new Map(), plain = new Set(Object.values(FACES)), ruler = () => rule || (rule = canvas(1, 1).getContext('2d')); let rule = null;
    function step(letter, face) {
        if (plain.has(face)) return 8;
        const key = `${face} ${letter}`, FACE = `8px '${face}'`; if (steps.has(key)) return steps.get(key);
        if (!ready(face)) return 8;
        ruler().font = FACE; const wide = Math.max(1, Math.min(8, Math.round(ruler().measureText(letter).width))); steps.set(key, wide); return wide;
    }
    const small = face => SMALL[face] || face, span = (text, face = FACES.maze) => [...String(text)].reduce((sum, letter) => sum + step(letter, face), 0);

    /* Whole words in rows of at most `wide` pixels. */
    function fold(text, wide, face = FACES.maze) {
        const rows = [''];
        for (const word of String(text).trim().split(/\s+/)) { const next = `${rows.at(-1)} ${word}`.trim(); if (span(next, face) > wide && rows.at(-1)) rows.push(word); else rows[rows.length - 1] = next; }
        return rows;
    }

    /* For the layout test (tests/no-overlap.browser.cjs): words painted on a canvas are not on the page, so the page's own test can ask to be told where
       they are. Nobody else sets this, and then nothing happens. */
    const seen = () => typeof window === 'object' ? window.__uiSeen : null;

    /* Draws only whole pixels. */
    function createPen(ctx, face = FACES.maze) {
        const veils = new Map();
        return {
            ctx,
            box(x, y, w, h, colour) { ctx.fillStyle = colour; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
            put(picture, x, y) { ctx.drawImage(picture, Math.round(x), Math.round(y)); seen()?.put(ctx, picture, Math.round(x), Math.round(y)); },
            center(picture, x, y) { this.put(picture, x - picture.width / 2, y - picture.height / 2); },
            /* Capitals, 8 pixels each, or with `mixed` as they are written, for longer texts; `body` sets them in the game's small letters, as `mixed` does; `edge` draws a dark line around them so that they stay readable over any picture. */
            text(text, x, y, colour, {align = 'left', size = 1, edge = '', mixed = false, body = mixed} = {}) {
                const letters = [...(mixed ? String(text) : String(text).toUpperCase())], own = body ? small(face) : face, at = []; let end = 0; for (const l of letters) { at.push(end); end += step(l, own); } const wide = end * size - size;
                x = Math.round(align === 'center' ? x - wide / 2 : align === 'right' ? x - wide : x); y = Math.round(y);
                const run = (dx, dy, ink) => { ctx.fillStyle = ink; letters.forEach((l, i) => { for (const [gx, gy, w] of glyph(l, own)) ctx.fillRect(x + dx + (at[i] + gx) * size, y + dy + gy * size, w * size, size); }); };
                if (edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]) run(dx * size, dy * size, edge);
                run(0, 0, colour);
                seen()?.text(ctx, letters.join(''), x, y, wide, 8 * size);
                return wide;
            },
            /* Calls each(x, y) for every pixel of one letter. */
            dots(letter, each) { for (const [x, y, w] of glyph(letter.toUpperCase(), face)) for (let i = 0; i < w; i++) each(x + i, y); },
            /* Whole words in lines of at most `wide` pixels; returns the height used. */
            lines(text, x, y, wide, colour, more = {}) {
                const gap = more.gap || 12; let used = 0;
                for (const row of fold(text, wide, more.body || more.mixed ? small(face) : face)) { this.text(row, x, y + used, colour, more); used += gap; }
                return used;
            },
            /* Darkens by leaving out pixels: 0 nothing, 1 everything. */
            veil(x, y, w, h, colour, amount) {
                const key = `${colour}${Math.round(amount * 16)}`;
                let tile = veils.get(key);
                if (!tile) {
                    const c = canvas(4, 4), t = c.getContext('2d'); t.fillStyle = colour;
                    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (dither(i, j) < amount) t.fillRect(i, j, 1, 1);
                    veils.set(key, tile = ctx.createPattern(c, 'repeat'));
                }
                ctx.fillStyle = tile; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
            },
            line(x0, y0, x1, y1, colour, on = 1, off = 0) {
                const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); ctx.fillStyle = colour;
                for (let i = 0; i <= n; i++) if (i % (on + off) < on) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
            },
            disc(cx, cy, r, colour) {
                ctx.fillStyle = colour; cx = Math.round(cx); cy = Math.round(cy);
                for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r + r - y * y)); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
            },
            arrow(x, y, way, colour, n = 5) {
                ctx.fillStyle = colour; x = Math.round(x); y = Math.round(y);
                for (let i = 0; i < n; i++) if (way === 'up' || way === 'down') ctx.fillRect(x - i, y + (way === 'up' ? i : -i), i * 2 + 1, 1); else ctx.fillRect(x + (way === 'left' ? i : -i), y - i, 1, i * 2 + 1);
            }
        };
    }

    /* The next box in one direction: straight ahead counts more than close by. */
    function nearest(boxes, from, way) {
        const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2], [x, y] = mid(boxes[from]);
        let best = -1, near = Infinity;
        boxes.forEach((box, i) => {
            if (i === from || !box) return;
            const [bx, by] = mid(box), dx = bx - x, dy = by - y, side = way === 'left' || way === 'right';
            const ahead = way === 'left' ? -dx : way === 'right' ? dx : way === 'up' ? -dy : dy, off = Math.abs(side ? dy : dx);
            if (ahead < 4 || off > ahead * 3) return;
            if (ahead + off * 2 < near) { near = ahead + off * 2; best = i; }
        });
        return best;
    }

    /* Screens with a row of difficulties over a row of buttons: sideways stays in the row, down from a difficulty leads to Start and up from there back to the chosen one. */
    function rows(m, from, way, first) {
        const item = m.items[from], {act, box} = item, index = test => m.items.findIndex(test); if (!box || act === 'stop' || item.el.tagName === 'INPUT') return -1;
        if (way === 'left' || way === 'right') {
            let best = -1, near = Infinity; m.items.forEach(({box: b, act: other}, i) => { if (!b || i === from || other === 'stop' || Math.abs(b[1] + b[3] / 2 - box[1] - box[3] / 2) > 5) return; const ahead = (b[0] + b[2] / 2 - box[0] - box[2] / 2) * (way === 'left' ? -1 : 1); if (ahead > 0 && ahead < near) { near = ahead; best = i; } });
            return best < 0 && act === 'mode' && m.items.some(i => i !== item && i.act === 'mode' && i.box?.[1] === box[1]) ? from : best;
        }
        const flat = m.items.filter(i => i.act === 'mode' && i.box).every((i, k, all) => i.box[1] === all[0].box[1]); if (!flat) return -1;
        if (act === 'mode' && way === 'down') return index(i => i.act === first && i.box);
        if (way === 'up' && box[1] > (m.items.find(i => i.act === 'mode')?.box?.[1] ?? Infinity) && [first, 'rush', 'hang', 'scores', 'rushScores'].includes(act)) return index(i => i.act === 'mode' && i.el.getAttribute('aria-pressed') === 'true');
        return -1;
    }

    /* Up and down between the sliders of the Sound panel and the way back; left and right belong to the slider itself. */
    function among(m, from, way) {
        const stops = m.items.map((item, i) => item.box && item.act !== 'switch' ? i : -1).filter(i => i >= 0).sort((a, b) => m.items[a].box[1] - m.items[b].box[1]);
        const at = stops.findIndex(i => i === from || m.items[from].act === 'switch' && m.items[i].value === m.items[from].value); return stops[Math.max(0, Math.min(stops.length - 1, at + (way === 'up' ? -1 : 1)))];
    }

    const WAYS = {arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down'};

    function create({screen, frame: placeOf, look, info, cue = () => {}, change = () => {}, motion = matchMedia('(prefers-reduced-motion: reduce)')}) {
        const picture = canvas(1, 1), ctx = picture.getContext('2d', {alpha: false}), pen = createPen(ctx, look.face), before = canvas(1, 1);
        // The drawing stands in a shadow root of its own: whoever looks for the game's canvas finds only the game.
        const sheet = document.createElement('div'); sheet.className = 'arcade-menu'; sheet.setAttribute('aria-hidden', 'true');
        sheet.style.overflow = 'hidden'; picture.style.cssText = 'position: absolute; image-rendering: pixelated;'; sheet.attachShadow({mode: 'closed'}).append(picture);
        const m = {name: '', W: 0, H: 0, line: null, out: {left: 0, top: 0, right: 0, bottom: 0}, tap: 22, t: 0, still: false, items: [], at: -1, cursor: {x: 0, y: 0}, info: null, quiet: 0};
        let frame = 0, last = 0, began = 0, size = null, pads = [];
        const drawn = () => look[m.name];
        m.words = selector => screen.querySelector(selector)?.textContent.trim() || '';

        // The choice of view is not offered where the machine has no room (css/arcade-view.css).
        const offered = el => !el.matches('[data-view-choice], [data-act="view"]') || getComputedStyle(el.closest('.arcade-view') || el).display !== 'none';
        const controls = () => [...screen.querySelectorAll('button, input')].filter(el => !el.closest('[hidden], .luna-card') && offered(el));
        /* A locked button hears no press, but what lies round it does: `body` is what is laid where the drawing has it. */
        function collect() {
            m.items = controls()
                .map(el => ({el, body: el.disabled && el.parentElement.matches('[data-act]') ? el.parentElement : el, act: el.dataset.act || '', value: el.dataset.value || '', text: el.textContent.trim(), box: null}));
        }
        /* The real controls go where the drawing has them. Their parents may be moved or padded, so the way there is measured. */
        function lay() {
            for (const item of m.items) item.far = false;
            const boxes = drawn().place(m), {pixel} = size;
            // First all of them leave or join the page, then each is measured: one that goes moves those after it.
            m.items.forEach((item, i) => {
                const {style} = item.body, box = item.box = boxes[i] || null;
                item.body.classList.toggle('is-laid', !!box); if (!box) return;
                style.left = style.top = '0'; style.width = `${box[2] * pixel}px`; style.height = `${box[3] * pixel}px`;
            });
            const laid = m.items.filter(item => item.box).map(item => ({...item, at: item.body.getBoundingClientRect()}));
            const corner = picture.getBoundingClientRect(), home = {left: corner.left + m.out.left * pixel, top: corner.top + m.out.top * pixel};
            for (const {body: {style}, box, at} of laid) { style.left = `${home.left + box[0] * pixel - at.left}px`; style.top = `${home.top + box[1] * pixel - at.top}px`; }
        }
        /* The drawing goes and the screen stays: the controls stand in the page again, where the page has them. */
        function release() {
            for (const {body} of m.items) { body.classList.remove('is-laid'); for (const side of ['left', 'top', 'width', 'height']) body.style[side] = ''; }
            m.items = [];
        }
        function find() {
            const at = m.items.findIndex(item => item.el === document.activeElement);
            if (at === m.at) return;
            const moved = m.at >= 0 && at >= 0; m.at = at; m.quiet = 0;
            if (moved) cue('move');
            if (at >= 0 && drawn().follow?.(m)) lay(); // the drawing itself moved along, such as another sky on the chart
        }
        const aim = () => { const box = m.items[m.at]?.box; return drawn().aim?.(m) || (box ? {x: box[0] + box[2] / 2, y: box[1] + box[3] / 2} : null); };

        function paint(now) {
            // The time of a frame is when the frame began, which may be before the screen was opened in it: no picture has a time before its first.
            const step = Math.min(.05, (now - last) / 1000 || 0), goal = aim(); last = now;
            m.t = Math.max(0, now - began) / 1000; m.quiet += step; m.still = motion.matches;
            if (goal) { const k = m.still || m.t < .02 ? 1 : 1 - Math.exp(-step * 18); m.cursor.x += (goal.x - m.cursor.x) * k; m.cursor.y += (goal.y - m.cursor.y) * k; }
            seen()?.begin(picture); ctx.setTransform(1, 0, 0, 1, m.out.left, m.out.top); drawn().draw(pen, m);
            const gone = m.t / .3;
            if (gone < 1 && !m.still && before.width === picture.width && before.height === picture.height) { ctx.setTransform(1, 0, 0, 1, 0, 0); look.pass(pen, before, gone); }
        }
        function run(now) {
            if (!m.name) return;
            frame = requestAnimationFrame(run); readPads();
            if (m.name) paint(now);
        }
        function move(way) {
            const boxes = m.items.map(item => item.el.disabled ? null : item.box), from = m.at < 0 || !boxes[m.at] ? boxes.findIndex(Boolean) : m.at;
            if (from < 0) return;
            const own = drawn().step?.(m, from, way) ?? -1, to = own >= 0 ? own : nearest(boxes, from, way);
            if (to >= 0) m.items[to].el.focus({preventScroll: true}); else if (way === 'left' || way === 'right') change(way === 'left' ? -1 : 1, m.name);
        }
        /* A gamepad: the stick or the cross moves, the first button chooses, the second goes back. */
        function readPads() {
            const pad = navigator.getGamepads?.().find?.(Boolean);
            if (!pad) return;
            const on = i => !!pad.buttons[i]?.pressed, x = pad.axes[0] || 0, y = pad.axes[1] || 0;
            const now = [on(14) || x < -.5, on(15) || x > .5, on(12) || y < -.5, on(13) || y > .5, on(0) || on(9), on(1), on(4), on(5)], was = pads; pads = now;
            const hit = i => now[i] && was[i] === false; if (window.ArcadeWarning?.leaving) return;
            ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach((key, i) => { if (hit(i)) send(key); });
            if (hit(4)) { const el = document.activeElement; if (el?.matches('button')) el.click(); else send('Enter'); }
            if (hit(5)) send('Escape');
            if (hit(6)) modeKey(screen, '', -1); if (hit(7)) modeKey(screen, '', 1);
        }
        const send = key => (screen.contains(document.activeElement) ? document.activeElement : screen).dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true, cancelable: true}));

        // While the machine plays by itself, a press only brings the menu back, unless it is on Play.
        screen.addEventListener('click', event => { const {attract} = m; m.quiet = 0; m.attract = false; if (attract && event.isTrusted && event.detail && !event.target.closest('[data-act="play"], a')) { event.preventDefault(); event.stopPropagation(); } }, true);
        screen.addEventListener('focusin', () => { if (m.name) { screen.scrollTop = 0; find(); } }); // a page may roll to a control that is out of the picture: the picture stays
        screen.addEventListener('pointermove', event => {
            m.quiet = 0;
            const el = m.name && event.pointerType === 'mouse' && event.target.closest?.('button.is-laid');
            if (el && el !== document.activeElement && !el.disabled && document.activeElement?.tagName !== 'INPUT' && !m.items.find(item => item.el === el)?.far) el.focus({preventScroll: true});
        });

        const menu = {
            m,
            show(name) {
                cancelAnimationFrame(frame);
                if (m.name) { before.width = picture.width; before.height = picture.height; before.getContext('2d').drawImage(picture, 0, 0); } else before.width = 1;
                m.name = look[name] ? name : ''; screen.toggleAttribute('data-drawn', !!m.name);
                if (!m.name) { release(); sheet.remove(); return false; }
                screen.prepend(sheet); m.info = info(); m.at = -1; m.quiet = 0; m.t = 0; m.attract = false; m.still = motion.matches; began = last = performance.now(); pads = [];
                collect(); drawn().enter?.(m); menu.fit(); find();
                const goal = aim(); if (goal) Object.assign(m.cursor, goal);
                run(began);
                return true;
            },
            /* The screen changed a part of itself: another text on a button, another list. */
            refresh() { if (!m.name) return; m.info = info(); collect(); m.at = -1; menu.fit(); find(); },
            hide() { cancelAnimationFrame(frame); release(); m.name = ''; screen.removeAttribute('data-drawn'); sheet.remove(); },
            fit() {
                if (!m.name || m.items.length && !m.items[0].el.isConnected) return; // the page is already the next one's, and show() comes in a moment
                if (controls().length !== m.items.length) { collect(); m.at = -1; } // a phone was turned
                size = placeOf(); const {el, pixel, x, y} = size, area = el.getBoundingClientRect(), {out} = m, more = n => Math.max(0, Math.ceil(n - .01));
                m.W = size.W; m.H = size.H; m.head = size.head || [0, 0]; m.line = size.line ?? null; m.tap = Math.ceil((m.H * pixel < 200 ? 32 : 44) / pixel - .01); // on a phone the glass of a machine is a hand's breadth: there 32 is what fits
                m.finger = Math.ceil(44 / pixel - .01);
                Object.assign(out, {left: more(x / pixel), top: more(y / pixel), right: more((area.width - x) / pixel - m.W), bottom: more((area.height - y) / pixel - m.H)});
                const wide = out.left + m.W + out.right, tall = out.top + m.H + out.bottom;
                if (picture.width !== wide || picture.height !== tall) { picture.width = wide; picture.height = tall; }
                // The picture ends in whole game pixels, a little past the screen; the sheet cuts it there, so that nothing can be scrolled to.
                Object.assign(picture.style, {width: `${wide * pixel}px`, height: `${tall * pixel}px`, left: `${x - out.left * pixel}px`, top: `${y - out.top * pixel}px`});
                Object.assign(sheet.style, {width: `${area.width}px`, height: `${area.height}px`, left: '0', top: '0'});
                const at = sheet.getBoundingClientRect(); sheet.style.left = `${area.left - at.left}px`; sheet.style.top = `${area.top - at.top}px`;
                lay(); paint(performance.now());
            },
            key(event) {
                if (!m.name) return false;
                const key = event.key.toLowerCase(), typing = document.activeElement?.tagName === 'INPUT', way = typing && !key.startsWith('arrow') ? '' : WAYS[key];
                m.quiet = 0;
                if (way) { if (typing && (way === 'left' || way === 'right')) return false; event.preventDefault(); move(way); return true; }
                if (!typing && (key === 'z' || key === 'j') && document.activeElement?.matches('button')) { event.preventDefault(); if (!event.repeat) document.activeElement.click(); return true; }
                return false;
            }
        };
        return menu;
    }

    /* Difficulty from anywhere on a screen that shows it: the keys 1 to 4, or the next one up or down (the shoulders of a gamepad). The cursor stays where it is. */
    function modeKey(screen, key, by = 0) {
        const all = [...screen.querySelectorAll('[data-act="mode"]')]; if (!all.length || !by && (!/^[1-9]$/.test(key) || document.activeElement?.tagName === 'INPUT')) return false;
        const at = by ? all.findIndex(el => el.getAttribute('aria-pressed') === 'true') + by : key - 1; if (!all[at]) return false;
        all[at].click(); return true;
    }

    /* The level a player hangs on the first screen, in either game: any open one, remembered, and until somebody chooses the furthest one reached.
       open() lists the ids of the open levels in order; reached() is the furthest one the player has been in. */
    function createHome({key, open, reached, storage = () => window.localStorage}) {
        let chosen = null; try { chosen = storage().getItem(key); } catch (error) { /* storage is blocked */ }
        const home = {
            get id() { const ids = open(); return ids.includes(chosen) ? chosen : ids.includes(reached()) ? reached() : ids[0]; },
            get picked() { return open().includes(chosen); },
            set(id) { if (!open().includes(id)) return; chosen = id; try { storage().setItem(key, id); } catch (error) { /* this visit keeps it */ } },
            /* The first open level of the next world, round and round. worldOf(id) names a level's world. */
            turn(worldOf) { const ids = open(), worlds = [...new Set(ids.map(worldOf))], next = worlds[(worlds.indexOf(worldOf(home.id)) + 1) % worlds.length]; home.set(ids.find(id => worldOf(id) === next)); return home.id; }
        };
        return home;
    }

    /* Ten rows for a table of scores: the player's own and, below or between them, the house's. The house plays badly, and its names are never saved. */
    const ranks = (rows, house) => [...rows.map((r, i) => ({name: r.initials, score: r.score, level: r.level, ship: r.ship || '', place: i + 1})), ...house.map((name, i) => ({name, score: 1000 - i * 100, level: '', place: 0}))].sort((a, b) => b.score - a.score || (b.place ? 1 : 0) - (a.place ? 1 : 0)).slice(0, 10);

    /* The two ways to play, on a start screen: a small machine or a wide screen, and its name in two lines (js/arcade-view.js makes the buttons). */
    const SIGNS = {cabinet: ['.#####.', '#.....#', '#######', '#.....#', '#.....#', '#.....#', '#######', '##.#.##', '#######', '#.....#', '#.....#', '#######'], standard: ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '###########', '....###....', '..#######..']};
    const viewOf = item => item.el.dataset.viewChoice || '', viewWords = item => { const words = item.text.split(' '); return [words.slice(0, -1).join(' '), words.at(-1)]; };
    function drawView(pen, item, x, y, ink) {
        const rows = SIGNS[viewOf(item)], wide = rows[0].length; rows.forEach((row, j) => [...row].forEach((dot, i) => { if (dot === '#') pen.box(x + i, y + ((18 - rows.length) >> 1) + j, 1, 1, ink); }));
        viewWords(item).forEach((word, i) => pen.text(word, x + wide + 4, y + 1 + i * 9, ink, {body: true}));
    }

    return {FACES, small, span, create, createPen, createHome, modeKey, rows, viewOf, drawView, ranks, fold, nearest, among, canvas, dither, hash};
});
