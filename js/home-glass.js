/*
 * Liquid glass for the homepage. The look lives in css/home-glass.css; this file adds
 *  - readable shades of the chosen theme colours,
 *  - the contour lines behind the page (something for the glass to bend),
 *  - refraction at the edges in Chromium, for a limited number of surfaces on screen,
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
    const light = media('(max-width: 768px), (pointer: coarse)'); // phones and tablets: painted glass only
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
    function applyTheme(primary, secondary) {
        const p = parse(primary), s = parse(secondary), set = (name, value) => root.style.setProperty(name, value);
        set('--ink-primary', `rgb(${css(lifted(p, 0.42))})`);
        set('--ink-secondary', `rgb(${css(lifted(s, 0.42))})`);
        set('--tint-primary', css(dimmed(p, 0.11)));
        set('--tint-secondary', css(dimmed(s, 0.11)));
        set('--glow-primary', css(dimmed(p, 0.055)));
        set('--glow-secondary', css(dimmed(s, 0.036)));
        set('--glass-base', css(dimmed(p, 0.007)));
    }
    window.addEventListener('portfolio:theme', event => applyTheme(event.detail.primary, event.detail.secondary));

    /* ---------- Contour lines ---------- */

    const lines = content.querySelector('.ambient canvas');
    function drawContours() {
        const w = lines.clientWidth, h = lines.clientHeight, cell = 9;
        if (!w || !h) return;
        const ratio = Math.min(devicePixelRatio || 1, 2);
        lines.width = w * ratio; lines.height = h * ratio;
        const ctx = lines.getContext('2d'), cols = Math.ceil(w / cell) + 1, rows = Math.ceil(h / cell) + 1;
        ctx.scale(ratio, ratio);
        const height = new Float32Array(cols * rows);
        for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            const u = x * cell / 330, v = y * cell / 330;
            height[y * cols + x] = Math.sin(u * 1.3 + Math.sin(v * 1.1) * 1.4) + Math.cos(v * 1.7 - Math.cos(u * 0.8) * 1.6) + 0.45 * Math.sin(u * 2.9 + v * 2.3);
        }
        for (let step = 0; step < 13; step++) {
            const level = -2.1 + step * 0.35;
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
            ctx.strokeStyle = `rgba(255,255,255,${strong ? 0.17 : 0.09})`; ctx.lineWidth = strong ? 1.4 : 1;
            ctx.stroke();
        }
    }
    const whenIdle = window.requestIdleCallback ? work => requestIdleCallback(work, {timeout: 600}) : work => setTimeout(work, 60);
    let contourTimer = 0, contourWidth = 0;
    new ResizeObserver(() => {
        // Phone toolbars change the height all the time; only a new width needs new lines.
        if (lines.clientWidth === contourWidth) return;
        contourWidth = lines.clientWidth;
        clearTimeout(contourTimer);
        contourTimer = setTimeout(() => whenIdle(drawContours), 80);
    }).observe(lines);

    /* ---------- Refraction ---------- */

    /* How far a ray is bent at each point of a rounded glass edge (Snell's law on a squircle profile). */
    const profile = (() => {
        const samples = 128, out = new Float32Array(samples), shape = x => (1 - (1 - x) ** 4) ** 0.25, eta = 1 / 1.5;
        for (let i = 0; i < samples; i++) {
            const x = (i + 0.5) / samples, slope = (shape(Math.min(1, x + 0.001)) - shape(x)) / 0.001;
            const size = Math.hypot(slope, 1), nx = -slope / size, ny = -1 / size;
            const k = 1 - eta * eta * (1 - ny * ny), bend = eta * ny + Math.sqrt(Math.max(0, k));
            out[i] = -bend * nx / (eta - bend * ny) * (shape(x) + 1.2);
        }
        const most = Math.max(...out.map(Math.abs));
        return out.map(v => Math.abs(v) / most);
    })();

    /* Red and green hold the horizontal and vertical shift; 128 means none. Large maps are drawn small and stretched. */
    function shiftMap(width, height, radius, bezel) {
        const scale = Math.min(1, 380 / Math.max(width, height));
        const w = Math.max(8, Math.round(width * scale)), h = Math.max(8, Math.round(height * scale)), r = radius * scale, z = bezel * scale;
        const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d'), image = ctx.createImageData(w, h), data = image.data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4, px = x + 0.5, py = y + 0.5;
            let nx = 0, ny = 0, inside;
            const cx = px < r ? r : px > w - r ? w - r : px, cy = py < r ? r : py > h - r ? h - r : py;
            if (cx !== px && cy !== py) {
                const d = Math.hypot(px - cx, py - cy) || 1;
                nx = (px - cx) / d; ny = (py - cy) / d; inside = r - d;
            } else {
                const sides = [px, w - px, py, h - py], near = Math.min(...sides), side = sides.indexOf(near);
                inside = near; nx = side === 0 ? -1 : side === 1 ? 1 : 0; ny = side === 2 ? -1 : side === 3 ? 1 : 0;
            }
            const bend = inside >= z || inside < 0 ? 0 : profile[Math.min(127, (inside / z * 128) | 0)];
            data[i] = 128 - nx * bend * 127; data[i + 1] = 128 - ny * bend * 127; data[i + 2] = 128; data[i + 3] = 255;
        }
        ctx.putImageData(image, 0, 0);
        return canvas.toDataURL();
    }

    let filters = 0;
    const made = new Map(); // size -> filter id, shared by equal surfaces
    function refraction(width, height, radius, small) {
        const key = `${width}x${height}x${radius}${small}`;
        if (made.has(key)) return made.get(key);
        if (made.size > 60) { made.clear(); defs.replaceChildren(); surfaces.forEach(s => { s.key = ''; }); }
        const id = `home-glass-${++filters}`, bezel = Math.min(small ? 16 : 26, width / 2, height / 2), reach = small ? 34 : 54;
        const image = `<feImage href="${shiftMap(width, height, Math.min(radius, width / 2, height / 2), bezel)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="map"/>`;
        const bend = (scale, result) => `<feDisplacementMap in="soft" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G" result="${result}"/>`;
        const only = (channel, from, result) => `<feColorMatrix in="${from}" values="${[0, 1, 2].map(row => [0, 1, 2, 3, 4].map(col => row === channel && col === row ? 1 : 0).join(' ')).join(' ')} 0 0 0 1 0" result="${result}"/>`;
        // Small controls also split colours a little at the rim, like a real lens. It costs three passes, so cards do without.
        const body = small
            ? bend(reach, 'a') + bend(reach * 0.9, 'b') + bend(reach * 0.8, 'c') + only(0, 'a', 'r') + only(1, 'b', 'g') + only(2, 'c', 'bl') + '<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="bl" mode="screen" result="bent"/>'
            : bend(reach, 'bent');
        defs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="${small ? 1.2 : 0.9}" result="soft"/>${image}${body}<feColorMatrix in="bent" type="saturate" values="1.55"/></filter>`);
        made.set(key, id);
        return id;
    }

    const CARDS = '.lune-section, .experience-item, .education-item, .skills-section, .calendar-section, .maze-card';
    const SMALL = '.social-links a, .glass-btn, .lune-learn-more, .scroll-arrow, .quick-links-button, .theme-picker-button';
    const BUDGET = {card: 5, small: 9};
    const surfaces = new Map();
    let queued = false;
    const add = (element, small) => surfaces.set(element, {element, small, seen: false, live: false, key: '', width: 0, height: 0});
    document.querySelectorAll(CARDS).forEach(el => add(el, false));
    document.querySelectorAll(SMALL).forEach(el => add(el, true));

    /* Live filters go only to surfaces on screen, up to the budget. The others keep the painted glass, which looks alike. */
    function assign() {
        queued = false;
        const allowed = !light.matches && !reducedGlass.matches && !root.classList.contains('glass-lite');
        const left = {...BUDGET};
        for (const s of surfaces.values()) {
            const kind = s.small ? 'small' : 'card';
            const live = allowed && s.seen && s.width > 0 && left[kind]-- > 0;
            if (live !== s.live) { s.live = live; s.element.classList.toggle('glass-live', live); }
            if (live && refracts) {
                const key = `${s.width}x${s.height}`;
                if (s.key !== key) {
                    s.key = key;
                    whenIdle(() => { if (s.key === key) s.element.style.setProperty('--refraction', `url(#${refraction(s.width, s.height, s.radius, s.small)})`); });
                }
            }
            const idle = light.matches && !s.small && s.seen && !reducedMotion.matches && !reducedGlass.matches;
            if (idle) addSheen(s.element);
            s.element.classList.toggle('glass-idle', idle);
        }
    }
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(assign); } };
    const sizes = new ResizeObserver(entries => {
        for (const {target, borderBoxSize} of entries) {
            const s = surfaces.get(target), box = borderBoxSize[0];
            s.width = Math.round(box.inlineSize); s.height = Math.round(box.blockSize);
            s.radius = s.radius || parseFloat(getComputedStyle(target).borderTopLeftRadius) || 20;
            if (s.small) s.radius = Math.min(s.width, s.height) / 2;
        }
        queue();
    });
    const watch = new IntersectionObserver(entries => {
        for (const entry of entries) surfaces.get(entry.target).seen = entry.isIntersecting;
        queue();
    }, {rootMargin: '60px'});
    for (const element of surfaces.keys()) { sizes.observe(element); watch.observe(element); }
    for (const query of [light, reducedGlass, reducedMotion]) query.addEventListener('change', queue);

    /* Everything that moves by itself rests while it is off screen. */
    const resting = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
    }, {rootMargin: '80px'});
    document.querySelectorAll('.content-section, .adventure-carousel-3d, .courses-container').forEach(el => resting.observe(el));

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
        if (target.matches('.scroll-arrow, .quick-links-button, .theme-picker-button')) { left = box.left; top = box.top; target.dataset.fixed = ''; }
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
