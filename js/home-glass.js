/*
 * Liquid glass for the homepage. The optics come from vendor/liquid-glass, the look from css/home-glass.css.
 * This file adds
 *  - readable shades of the chosen theme colours,
 *  - the moving contour map behind the page (js/home-flow.js; a still drawing without WebGL),
 *  - real refraction for a limited number of surfaces on screen. Everything that lies on the page is bent by
 *    the library's WebGL shader, in every browser. Controls and panels that float over the page use its SVG
 *    engine in desktop Chromium and frosted glass elsewhere, because WebGL cannot see the page under them.
 *    (The SVG engine on the large cards made one scroll frame in five late.)
 *  - highlights that follow the pointer.
 */
(function () {
    'use strict';
    const root = document.documentElement;
    const defs = document.getElementById('home-glass-defs');
    const content = document.querySelector('.content-section');
    if (!defs || !content) return;

    const media = query => matchMedia(query);
    const reducedMotion = media('(prefers-reduced-motion: reduce)');
    const reducedGlass = media('(prefers-reduced-transparency: reduce)');
    const light = media('(max-width: 768px), (pointer: coarse)'); // phones and tablets: no live backdrop filters
    // Safari and Firefox accept an SVG backdrop filter but draw nothing, so ask for Chromium by name.
    const refracts = /Chrome\//.test(navigator.userAgent) && CSS.supports('backdrop-filter', 'url(#a)');

    /* ---------- Theme colours ---------- */

    const linear = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    const encoded = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
    const parse = hex => [1, 3, 5].map(i => linear(parseInt(hex.slice(i, i + 2), 16)));
    const luminance = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const css = c => c.map(encoded).join(', ');
    /* Same hue, never brighter than the limit: white text stays readable on it. */
    const dimmed = (c, limit) => { const k = Math.min(1, limit / Math.max(luminance(c), 1e-6)); return c.map(v => v * k); };
    /* Same hue, at least this bright: readable as text on the dark page. */
    const lifted = (c, floor) => {
        const now = luminance(c), k = now >= floor ? 0 : (floor - now) / (1 - now);
        return c.map(v => v + (1 - v) * k);
    };
    let zen = false;
    function applyTheme(primary, secondary, calm) {
        zen = Boolean(calm);
        root.classList.toggle('zen', zen);
        const p = parse(primary), s = parse(secondary), set = (name, value) => root.style.setProperty(name, value);
        set('--ink-primary', `rgb(${css(lifted(p, 0.42))})`);
        set('--ink-secondary', `rgb(${css(lifted(s, 0.42))})`);
        set('--tint-primary', css(dimmed(p, 0.11)));
        set('--tint-secondary', css(dimmed(s, 0.11)));
        set('--glow-primary', css(dimmed(p, 0.045)));
        set('--glow-secondary', css(dimmed(s, 0.034)));
        set('--glass-base', css(dimmed(p, 0.007)));
        set('--card-base', css(dimmed(p, 0.016)));
        glow = [dimmed(p, 0.045), dimmed(s, 0.034)];
        awake = performance.now() + 1500; // even behind a game the new colours flow in, then the map rests again
        if (flow) wake(); else redraw(120);
    }
    let awake = 0;
    let glow = [parse('#5713cf'), parse('#840a24')];
    window.addEventListener('portfolio:theme', event => applyTheme(event.detail.primary, event.detail.secondary, event.detail.zen));

    /* ---------- Contour map ---------- */

    let map = content.querySelector('.ambient canvas');
    const heightAt = (x, y) => {
        const u = x / 330, v = y / 330;
        return Math.sin(u * 1.3 + Math.sin(v * 1.1) * 1.4) + Math.cos(v * 1.7 - Math.cos(u * 0.8) * 1.6) + 0.45 * Math.sin(u * 2.9 + v * 2.3);
    };
    const LOWEST = -2.45, RISE = 0.35, STEPS = 15;
    /* Which glow colour fills each step of the map, and how strongly. No fill is brighter than the glow itself, so text stays readable. */
    const FILLS = [[0, 0], [0, 0.34], [0, 0.06], [1, 0.4], [0, 0.1], [0, 0.5], [0, 0], [0, 0.24]];

    /* The still map, for browsers without WebGL. */
    function drawMap() {
        const w = map.clientWidth, h = map.clientHeight, cell = 9;
        if (!w || !h) return;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        map.width = w * ratio; map.height = h * ratio;
        const ctx = map.getContext('2d');
        ctx.scale(ratio, ratio);
        const shade = (index, alpha) => `rgba(${css(glow[index])}, ${alpha})`;
        const fw = Math.ceil(w / 2), fh = Math.ceil(h / 2), fill = document.createElement('canvas');
        fill.width = fw; fill.height = fh;
        const fctx = fill.getContext('2d'), image = fctx.createImageData(fw, fh), inks = FILLS.map(([index, alpha]) => [...glow[index].map(encoded), alpha * 255]);
        for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
            image.data.set(inks[Math.max(0, Math.floor((heightAt(x * 2 + 1, y * 2 + 1) - LOWEST) / RISE)) % inks.length], (y * fw + x) * 4);
        }
        fctx.putImageData(image, 0, 0);
        ctx.drawImage(fill, 0, 0, fw * 2, fh * 2);

        const cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1, height = new Float32Array(cols * rows);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) height[y * cols + x] = heightAt(x * cell, y * cell);
        for (let step = 0; step < STEPS; step++) {
            const level = LOWEST + step * RISE;
            ctx.beginPath();
            for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
                const i = y * cols + x, a = height[i] - level, b = height[i + 1] - level, c = height[i + cols + 1] - level, d = height[i + cols] - level;
                const hits = [];
                if (a * b < 0) hits.push([x + a / (a - b), y]);
                if (b * c < 0) hits.push([x + 1, y + b / (b - c)]);
                if (c * d < 0) hits.push([x + d / (d - c), y + 1]);
                if (d * a < 0) hits.push([x, y + a / (a - d)]);
                for (let k = 0; k + 1 < hits.length; k += 2) { ctx.moveTo(hits[k][0] * cell, hits[k][1] * cell); ctx.lineTo(hits[k + 1][0] * cell, hits[k + 1][1] * cell); }
            }
            const strong = step % 4 === 1;
            ctx.strokeStyle = `rgba(255,255,255,${zen ? 0.05 : strong ? 0.34 : 0.15})`; ctx.lineWidth = strong ? 1.6 : 1;
            ctx.stroke();
        }
    }
    const whenIdle = window.requestIdleCallback ? work => requestIdleCallback(work, {timeout: 600}) : work => setTimeout(work, 60);
    let mapTimer = 0, mapWidth = 0;
    function redraw(wait) { clearTimeout(mapTimer); mapTimer = setTimeout(() => whenIdle(drawMap), wait); }
    const mapSize = new ResizeObserver(() => {
        if (flow) { state.width = map.clientWidth; state.height = map.clientHeight; if (direct) stock(); measure(); wake(); return; }
        // Phone toolbars change the height all the time; only a new width needs a new drawing.
        if (map.clientWidth === mapWidth) return;
        mapWidth = map.clientWidth;
        redraw(80);
    });

    /* ---------- Moving map ---------- */

    const base = (getComputedStyle(content).backgroundColor.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => v / 255);
    const inks = () => glow.map(c => c.map(v => encoded(v) / 255));
    const state = {time: 20, spread: light.matches ? 230 : 330, width: 0, height: 0, base, glowA: inks()[0], glowB: inks()[1], pointer: [0, 0, 0], ripple: [0, 0, 9], zen: 0};
    const scene = {code: HomeFlow.SCENE, name: 'flowScene', apply: (gl, uniform) => HomeFlow.apply(gl, uniform, state)};
    let flow = null, flowing = 0, flowLast = 0, aim = [0, 0, 0], ticks = [];
    // Sharpness steps down on a slow machine; past the last step the map stands still.
    const SHARP = light.matches ? [2, 1.25, 0.75] : [1.5, 1, 0.65];
    let sharp = 0;
    const FRAME = light.matches || !refracts ? 1000 / 30 : 1000 / 60;
    const resting = () => document.hidden || lensLost || content.classList.contains('is-offscreen') || root.matches('.glass-lite, .flow-still') || (root.matches('.maze-open') && performance.now() > awake);
    /* Draws the map and the glass over it in the same frame, from the same state. */
    function paint() {
        if (!state.width) return;
        flow.draw(state, Math.min(devicePixelRatio || 1, SHARP[sharp]));
        drawLenses();
    }
    function tick(now) {
        flowing = 0;
        if (!flow || resting()) { flowLast = 0; ticks = []; return; }
        flowing = requestAnimationFrame(tick);
        const gap = now - flowLast;
        if (flowLast && gap < FRAME - 3) return;
        const step = flowLast ? Math.min(gap, 100) / 1000 : 0;
        if (flowLast) ticks.push(gap);
        flowLast = now;
        const ease = 1 - Math.exp(-step * 5), wanted = inks();
        for (const [name, index] of [['glowA', 0], ['glowB', 1]]) state[name] = state[name].map((v, i) => v + (wanted[index][i] - v) * (reducedMotion.matches ? 1 : ease));
        state.zen += ((zen ? 1 : 0) - state.zen) * (reducedMotion.matches ? 1 : ease);
        if (reducedMotion.matches) {
            state.pointer[2] = 0; state.ripple[2] = 9;
            paint(); cancelAnimationFrame(flowing); flowing = 0; flowLast = 0;
            return;
        }
        state.time += step; state.ripple[2] = Math.min(9, state.ripple[2] + step);
        state.pointer = state.pointer.map((v, i) => v + (aim[i] - v) * ease);
        paint();
        if (ticks.length >= 60) {
            const middle = ticks.sort((a, b) => a - b)[30];
            ticks = [];
            if (middle > FRAME * 1.6 && sharp < SHARP.length - 1) sharp++;
            else if (middle > 70) root.classList.add('flow-still');
        }
    }
    function wake() { if (flow && !flowing) flowing = requestAnimationFrame(tick); }
    document.addEventListener('visibilitychange', wake);
    reducedMotion.addEventListener('change', wake);
    /* The map swells under the pointer and a press sends a ring through it. */
    const place = event => { const box = map.getBoundingClientRect(); return [event.clientX - box.left, event.clientY - box.top]; };
    document.addEventListener('pointermove', event => {
        if (!flow || event.pointerType === 'touch') return;
        const [x, y] = place(event);
        if (aim[2] === 0) state.pointer = [x, y, state.pointer[2]];
        aim = [x, y, 1];
    }, {passive: true});
    root.addEventListener('pointerleave', () => { aim = [aim[0], aim[1], 0]; });
    document.addEventListener('pointerdown', event => { if (flow) state.ripple = [...place(event), 0]; }, {passive: true});

    /* ---------- Refraction ---------- */

    const surfaces = new Map();
    let queued = false;

    /* Floating controls in Chromium: the library's SVG filters, shared by surfaces of equal size. */
    let filters = 0;
    const made = new Map(); // size -> promise of a filter id
    function refraction(width, height, radius, blur) {
        const key = [width, height, radius, blur].join();
        if (!made.has(key)) {
            const id = `home-glass-${++filters}`;
            made.set(key, LiquidGlass.createFilter(id, {width, height, radius, blur, specularOpacity: 0.8}).then(filter => {
                if (!filter) return '';
                defs.insertAdjacentHTML('beforeend', filter.markup);
                Object.assign(defs.lastElementChild, {urls: filter.urls});
                return id;
            }));
            if (made.size > 60) {
                // Resizing the window makes many sizes; forget those nothing uses any more.
                const used = new Set([...surfaces.values()].map(s => s.key));
                for (const [old, promise] of made) if (old !== key && !used.has(old)) {
                    made.delete(old);
                    promise.then(gone => { const node = gone && document.getElementById(gone); if (node) { node.urls.forEach(url => URL.revokeObjectURL(url)); node.remove(); } });
                }
            }
        }
        return made.get(key);
    }

    /* On the page: the library's shader draws the bent edge into a canvas inside each surface. One renderer draws them all
       in Chromium. Safari and Firefox are slow to copy from it, so there each surface borrows a renderer of its own. */
    const direct = !refracts, spare = [];
    let lensLost = false;
    const lose = () => {
        if (lensLost) return;
        lensLost = true; flow = null; root.classList.remove('glass-webgl');
        // A canvas that has had WebGL cannot be drawn on any other way.
        const fresh = document.createElement('canvas');
        mapSize.disconnect(); map.replaceWith(fresh); map = fresh; mapWidth = 0; mapSize.observe(map);
        queue();
    };
    const lens = !reducedGlass.matches && window.LiquidGlassWebGL ? LiquidGlassWebGL.create({onLost: lose, scene}) : null;
    let contentTop = 0, contentBottom = 0, viewHeight = 0, viewWidth = 0, drawing = 0;
    if (lens) { flow = HomeFlow.create(map, {onLost: lose}); if (flow) root.classList.add('glass-webgl'); else lose(); }
    /* Layout is read here only: after a resize or when the page changes height, never while scrolling. */
    function measure() {
        const box = content.getBoundingClientRect(), y = scrollY;
        contentTop = box.top + y; contentBottom = box.bottom + y; viewHeight = map.parentElement.clientHeight; viewWidth = root.clientWidth;
        for (const s of surfaces.values()) if (s.lens) {
            // The game's dialog stays still over a page that cannot scroll; offsets ignore its opening animation.
            if (s.kind === 'dialog') { s.x = s.element.offsetLeft; s.y = s.element.offsetTop + y; continue; }
            const b = s.element.getBoundingClientRect(); s.x = b.left; s.y = b.top + y;
        }
        redrawLenses();
    }
    function drawLenses() {
        drawing = 0;
        const y = scrollY, view = Math.max(contentTop - y, Math.min(0, contentBottom - y - viewHeight));
        const panes = [], ratio = Math.min(devicePixelRatio || 1, 2);
        for (const s of surfaces.values()) if (s.lens) {
            if (direct) {
                if (s.y - y > viewHeight * 1.2 || s.y - y + s.height < 0) continue;
                s.lens.background(null, state.width, state.height);
                s.lens.render([{left: 0, top: 0, x: s.x, y: s.y - y - view, width: s.width, height: s.height, radius: s.radius}], {width: s.width, height: s.height, ratio});
                continue;
            }
            panes.push({target: s.lens, left: s.x, top: s.y - y, x: s.x, y: s.y - y - view, width: s.width, height: s.height, radius: s.radius});
        }
        // viewHeight is 100vh: on phones the tallest the window gets, with its toolbars away.
        if (panes.length) lens.background(null, state.width, state.height);
        if (panes.length) lens.render(panes, {width: viewWidth, height: viewHeight, ratio});
    }
    function redrawLenses() { if (!drawing) drawing = requestAnimationFrame(drawLenses); }
    function setLens(s, on) {
        if (!on) {
            if (s.lens) {
                if (direct) spare.push(s.lens);
                s.lens.canvas.nextSibling.remove(); s.lens.canvas.remove(); s.lens = null; s.element.classList.remove('has-lens');
            }
            return false;
        }
        const size = `${s.width}x${s.height}`, old = s.lensSize;
        s.lensSize = size;
        if (s.lens) {
            if (!direct && size !== old) sizeLens(s);
            return size !== old;
        }
        s.lens = direct ? spare.pop() : document.createElement('canvas').getContext('2d');
        if (!s.lens) return false; // still being made, see stock()
        if (!direct) sizeLens(s);
        s.lens.canvas.className = 'glass-lens'; s.lens.canvas.setAttribute('aria-hidden', 'true');
        // The tint has to lie over the bent light, so it moves from the background to a layer of its own.
        const tint = document.createElement('span');
        tint.className = 'glass-tint'; tint.setAttribute('aria-hidden', 'true');
        s.element.prepend(s.lens.canvas, tint); s.element.classList.add('has-lens');
        return true;
    }
    /* Making a renderer takes a moment, so they are all made one by one while the browser is idle, never during a scroll. */
    let stocked = 0, stocking = false;
    function stock() {
        if (stocking || stocked >= Object.values(LENSES).reduce((a, b) => a + b)) return;
        stocking = true;
        whenIdle(() => {
            stocking = false;
            const made = LiquidGlassWebGL.create({onLost: lose, scene});
            if (!made) { lose(); return; }
            stocked++;
            made.background(null, state.width, state.height);
            made.render([{left: 0, top: 0, x: 0, y: 0, width: 40, height: 40, radius: 10}], {width: 40, height: 40});
            spare.push(made); queue();
            setTimeout(stock, 40);
        });
    }
    function sizeLens(s) {
        const ratio = Math.min(devicePixelRatio || 1, 2);
        s.lens.canvas.width = Math.round(s.width * ratio); s.lens.canvas.height = Math.round(s.height * ratio);
    }
    if (lens) {
        addEventListener('scroll', redrawLenses, {passive: true});
        new ResizeObserver(() => { if (!lensLost) requestAnimationFrame(measure); }).observe(content);
    }
    mapSize.observe(map);

    const CARDS = '.lune-section, .experience-item, .education-item, .skills-section, .calendar-section, .maze-card';
    const SMALL = '.social-links a, .glass-btn, .lune-learn-more, .scroll-arrow, .quick-links-button, .theme-picker-button';
    const PANELS = '.quick-links-nav, .theme-picker-panel';
    const FIXED = '.scroll-arrow, .quick-links-button, .theme-picker-button'; // these float over the page itself, which WebGL cannot see
    // Live backdrop filters at once.
    const BUDGET = {small: 3, panel: 1};
    // Panes the shader draws at once.
    const LENSES = light.matches ? {card: 3, small: direct ? 2 : 4, dialog: 1} : {card: 5, small: direct ? 4 : 8, dialog: 1};

    /* Refraction goes only to surfaces on screen, up to the budget. The others keep the painted glass, which looks alike. */
    function assign() {
        queued = false;
        const calm = reducedGlass.matches || root.classList.contains('glass-lite'), allowed = !light.matches && !calm;
        const left = {...BUDGET}, lenses = {...LENSES};
        let changed = false;
        // Give back what has left the screen first, so it can be used again below.
        if (lens) for (const s of surfaces.values()) if (s.lens && !s.seen) setLens(s, false);
        for (const s of surfaces.values()) {
            const seen = s.seen && s.width > 0 && (s.kind !== 'dialog' || s.radius > 2);
            const live = allowed && seen && (s.fixed || s.kind === 'panel') && left[s.kind]-- > 0;
            if (live !== s.live) { s.live = live; s.element.classList.toggle('glass-live', live); }
            if (live && refracts) {
                const blur = s.kind === 'panel' ? 3 : 1.5, key = [s.width, s.height, s.radius, blur].join();
                if (s.key !== key) {
                    s.key = key;
                    whenIdle(() => { if (s.key === key) refraction(s.width, s.height, s.radius, blur).then(id => { if (id && s.key === key) s.element.style.setProperty('--refraction', `url(#${id})`); }); });
                }
            }
            if (lens) changed = setLens(s, !lensLost && !calm && seen && !live && !s.fixed && s.kind in lenses && lenses[s.kind]-- > 0) || changed;
            const idle = light.matches && s.kind === 'card' && s.seen && !reducedMotion.matches && !reducedGlass.matches;
            if (idle) addSheen(s.element);
            s.element.classList.toggle('glass-idle', idle);
        }
        if (changed) measure();
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(assign); } };
    const sizes = new ResizeObserver(entries => {
        for (const {target, borderBoxSize} of entries) {
            const s = surfaces.get(target), box = borderBoxSize[0];
            s.width = Math.round(box.inlineSize); s.height = Math.round(box.blockSize);
            s.radius = s.kind === 'small' ? Math.min(s.width, s.height) / 2 : parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
        }
        queue();
    });
    const watch = new IntersectionObserver(entries => {
        for (const entry of entries) surfaces.get(entry.target).seen = entry.isIntersecting;
        queue();
    }, {rootMargin: '60px'});
    function add(element, kind) {
        surfaces.set(element, {element, kind, fixed: element.matches(FIXED), seen: false, live: false, key: '', lens: null, width: 0, height: 0});
        sizes.observe(element); watch.observe(element);
    }
    for (const [kind, selector] of [['card', CARDS], ['small', SMALL], ['panel', PANELS]]) document.querySelectorAll(selector).forEach(el => add(el, kind));
    /* For a game's big moment: the lines of the map gather round the middle of the window for a while, then let go. */
    function gaze(seconds) {
        if (!flow || reducedMotion.matches) return;
        const middle = place({clientX: innerWidth / 2, clientY: innerHeight / 2});
        state.pointer = [...middle, state.pointer[2]]; aim = [...middle, 3]; state.ripple = [...middle, 0];
        awake = performance.now() + seconds * 1000 + 1500; wake();
        setTimeout(() => { aim = [aim[0], aim[1], 0]; }, seconds * 1000);
    }
    window.HomeGlass = {add, gaze}; // the game's dialog is built later
    for (const query of [light, reducedGlass, reducedMotion]) query.addEventListener('change', queue);

    /* Everything that moves by itself rests while it is off screen. */
    const rest = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        wake();
    }, {rootMargin: '80px'});
    document.querySelectorAll('.content-section, .adventure-carousel-3d, .courses-container').forEach(el => rest.observe(el));
    // The game's dialog stops the map while it is open.
    new MutationObserver(wake).observe(root, {attributes: true, attributeFilter: ['class']});

    /* ---------- Pointer highlights ---------- */

    function addSheen(element) {
        let sheen = element.querySelector(':scope > .glass-sheen');
        if (!sheen) {
            sheen = document.createElement('span');
            sheen.className = 'glass-sheen'; sheen.setAttribute('aria-hidden', 'true');
            sheen.innerHTML = '<i></i><b><i></i></b>';
            element.prepend(sheen);
        }
        return sheen;
    }
    let active = null, spots = [], left = 0, top = 0, pointer = null, moving = 0;
    const move = () => {
        moving = 0;
        if (!active || !pointer) return;
        const at = `translate3d(${pointer.x - left}px, ${pointer.y - top}px, 0)`;
        for (const spot of spots) spot.style.transform = at;
    };
    const release = () => { if (active) active.classList.remove('glass-lit'); active = null; };
    document.addEventListener('pointerover', event => {
        if (event.pointerType === 'touch' || reducedMotion.matches || reducedGlass.matches) return;
        const target = event.target.closest?.(`${SMALL}, ${CARDS}`);
        if (target === active) return;
        release();
        if (!target) return;
        // The only layout read: once, as the pointer arrives.
        const box = target.getBoundingClientRect();
        left = box.left + scrollX; top = box.top + scrollY;
        if (target.matches(FIXED)) { left = box.left; top = box.top; target.dataset.fixed = ''; }
        active = target; spots = addSheen(target).querySelectorAll('i');
        target.classList.add('glass-lit');
    }, {passive: true});
    document.addEventListener('pointermove', event => {
        if (!active) return;
        const fixed = 'fixed' in active.dataset;
        pointer = {x: fixed ? event.clientX : event.pageX, y: fixed ? event.clientY : event.pageY};
        if (!moving) moving = requestAnimationFrame(move);
    }, {passive: true});
    document.addEventListener('pointerleave', release);

    /* ---------- Safety net ---------- */

    /* If scrolling is slow on this machine, drop the live filters for the visit. */
    let last = 0, gaps = [], sampling = 0, stopAt = 0;
    const sample = now => {
        if (last) gaps.push(now - last);
        last = now;
        if (gaps.length >= 50) {
            const middle = gaps.sort((a, b) => a - b)[25];
            if (middle > 26) { root.classList.add('glass-lite'); queue(); removeEventListener('scroll', onScroll); sampling = 0; return; }
            gaps = [];
        }
        sampling = now < stopAt ? requestAnimationFrame(sample) : 0;
        if (!sampling) last = 0;
    };
    const onScroll = () => {
        stopAt = performance.now() + 120;
        if (!sampling && !light.matches) sampling = requestAnimationFrame(sample);
    };
    addEventListener('scroll', onScroll, {passive: true});
})();
