/*
 * The two themes of Retro Mode made from this site's own games: Kaleidovoid and aMAZEment.
 * Nothing of them is loaded before one is chosen. Each theme is one file that says what to build:
 *   GameThemes.add(name, {start(), stop()})      start builds its parts of the page, stop takes them away again
 * Everything both need is here: cutting sprites, one clock for all drawings, the sound and its switch, and the door to the real game.
 */
(() => {
    'use strict';
    const VERSION = '1', body = document.body;
    /* The games' files, as they are on the homepage. The stand-ins take the place of parts of Kaleidovoid that this page neither needs nor tells about. */
    const PACKS = {
        kaleidovoid: {
            styles: ['css/theme-games.css', 'css/theme-kaleidovoid.css'], files: ['shooter-enemies', 'shooter-art', 'shooter-letters', 'shooter-worlds', 'shooter-second', 'shooter-bosses', 'arcade-lettering', 'arcade-synth', 'shooter-pews', 'shooter-attack-sounds', 'theme-kaleidovoid'],
            before() {
                window.ShooterDreamEnemies = {CAST: [], FPS: {}, PALETTES: {}, SPRITES: {}}; window.ShooterDreamSkies = () => []; window.ShooterDreamBosses = {bosses: () => ({})};
                window.ShooterLast = {boss: () => ({}), wear() {}}; window.ShooterX2 = {ID: '', WORLD: {}, BOSSES: {}};
            }
        },
        amazement: {styles: ['css/theme-games.css', 'css/theme-amazement.css'], files: ['maze-cast', 'maze-neighbours', 'maze-art', 'maze-street', 'theme-amazement'], before() {}}
    };
    const themes = {}, loads = {}, still = matchMedia('(prefers-reduced-motion: reduce)');

    const fetchOne = file => new Promise((done, fail) => { const s = document.createElement('script'); s.src = `js/${file}.js?v=${VERSION}`; s.async = false; s.onload = done; s.onerror = () => { s.remove(); fail(new Error(file)); }; document.head.append(s); });
    const sheets = {}, fetchStyle = href => sheets[href] ||= new Promise((done, fail) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `${href}?v=${VERSION}`; l.onload = done; l.onerror = () => { l.remove(); delete sheets[href]; fail(new Error(href)); }; document.head.append(l); });
    const load = name => loads[name] ||= (PACKS[name].before(), Promise.all([...PACKS[name].styles.map(fetchStyle), ...PACKS[name].files.map(fetchOne)]).catch(error => { delete loads[name]; throw error; }));

    /* ---------- Pictures ---------- */
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    /* Rows of letters and what each letter means become a picture. */
    function cut(rows, colours, flip = false) {
        const w = rows[0].length, c = canvas(w, rows.length), ctx = c.getContext('2d');
        rows.forEach((row, y) => { for (let x = 0; x < w; x++) { const ink = colours[row[x]]; if (ink) { ctx.fillStyle = ink; ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1); } } });
        return c;
    }
    const el = (tag, attrs = {}, ...kids) => {
        const e = document.createElement(tag);
        for (const [key, value] of Object.entries(attrs)) { if (key.startsWith('on')) e.addEventListener(key.slice(2), value); else if (value === true) e.setAttribute(key, ''); else if (value !== false && value != null) e.setAttribute(key, value); }
        e.append(...kids.filter(kid => kid != null)); return e;
    };

    /* ---------- One clock ---------- */
    /* Only what is on the screen is drawn. With reduced motion nothing moves by itself: a drawing runs for a moment after somebody touched it, then rests. */
    let items = [], frame = 0, last = 0;
    const eye = new IntersectionObserver(seen => { for (const s of seen) { const item = items.find(i => i.el === s.target); if (item) { item.seen = s.isIntersecting; if (item.seen) item.wake(.1); } } }, {rootMargin: '40px'});
    function run(now) {
        frame = requestAnimationFrame(run); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return;
        for (const item of items) {
            if (!item.seen) continue; item.owed += dt; if (item.owed < item.pace) continue;
            const step = Math.min(.1, item.owed); item.owed = 0;
            if (still.matches) { if (item.awake <= 0) continue; item.awake -= step; }
            item.time += step; item.draw(step, item.time);
        }
    }
    function watch(element, draw, fps = 60) {
        const item = {el: element, draw, pace: fps >= 60 ? 0 : 1 / fps - .004, owed: 1, time: 0, awake: .1, seen: false, wake(seconds = 1.4) { this.awake = Math.max(this.awake, seconds); }};
        items.push(item); eye.observe(element); if (!frame) { last = performance.now(); frame = requestAnimationFrame(run); }
        return item;
    }
    function rest() { cancelAnimationFrame(frame); frame = 0; eye.disconnect(); items = []; }

    /* ---------- Sound: silent until something is touched, and off for good with one switch ---------- */
    const keep = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch { /* storage is blocked */ } return null; };
    let context = null, out = null, on = keep('gameThemeSound') !== 'off'; const made = new Map(), lately = new Map();
    function ready() {
        if (!on) return false;
        if (!context) { const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return false; context = new Audio(); out = context.createGain(); out.gain.value = .5; out.connect(context.destination); }
        if (context.state === 'suspended') context.resume().catch(() => {});
        return true;
    }
    const tooSoon = (key, gap) => { const now = performance.now(); if (now - (lately.get(key) || -1e9) < gap * 1000) return true; lately.set(key, now); return false; };
    const sound = {
        get on() { return on; },
        set on(yes) { on = yes; keep('gameThemeSound', yes ? 'on' : 'off'); if (!yes) context?.suspend().catch(() => {}); document.querySelectorAll('[data-game-sound]').forEach(show); },
        /* A recipe for js/arcade-synth.js, made once and kept. */
        recipe(key, layers, {gap = .05, delay = 0, volume = 1} = {}) {
            if (!on || tooSoon(key, gap) || !ready()) return;
            let buffer = made.get(key);
            if (!buffer) { const data = window.ArcadeSynth.render(layers(), {rate: context.sampleRate, seed: key.length}); buffer = context.createBuffer(1, data.length, context.sampleRate); buffer.copyToChannel(data, 0); made.set(key, buffer); }
            const source = context.createBufferSource(), level = context.createGain(); level.gain.value = volume; source.buffer = buffer; source.connect(level).connect(out); source.start(context.currentTime + delay);
        },
        /* One note, as in js/pacman.js. */
        note(from, to, length, type = 'triangle', gain = 1, delay = 0) {
            if (!ready()) return; const start = context.currentTime + delay, tone = context.createOscillator(), level = context.createGain();
            tone.type = type; tone.frequency.setValueAtTime(from, start); tone.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + length);
            level.gain.setValueAtTime(.0001, start); level.gain.linearRampToValueAtTime(gain * .3, start + .008); level.gain.exponentialRampToValueAtTime(.0001, start + length);
            tone.connect(level).connect(out); tone.start(start); tone.stop(start + length + .02);
        },
        tooSoon
    };
    function show(button) { button.setAttribute('aria-pressed', String(on)); button.textContent = on ? 'Sound on' : 'Sound off'; }
    const soundSwitch = className => { const b = el('button', {type: 'button', class: className, 'data-game-sound': true, onclick: () => { sound.on = !sound.on; }}); show(b); return b; };

    /* Scrolls to a part of the page and hands it the focus, so that Tab goes on from there. */
    function go(target) {
        const place = typeof target === 'string' ? document.getElementById(target) : target; if (!place) return;
        if (!place.hasAttribute('tabindex')) place.setAttribute('tabindex', '-1');
        place.scrollIntoView({behavior: still.matches ? 'auto' : 'smooth', block: 'start'}); place.focus({preventScroll: true});
    }

    /* ---------- Which theme is on ---------- */
    let now = null, wanted = null, note = null;
    const say = text => { note?.remove(); note = null; if (text) { note = el('p', {class: 'game-theme-note', role: 'status', style: 'position:relative;z-index:5;max-width:520px;margin:24px auto;padding:14px 18px;text-align:center;background:#1a1030;color:#fff;font:16px/1.5 system-ui,sans-serif'}, text); document.querySelector('.nineties-header').before(note); } };
    async function sync() {
        const name = Object.keys(PACKS).find(key => body.classList.contains(`${key}-theme`)) || null;
        if (name === wanted) return; wanted = name;
        if (now) { themes[now].stop(); rest(); now = null; } say('');
        if (!name) return;
        const slow = setTimeout(() => { if (wanted === name && !now) say('Opening…'); }, 500);
        try { await load(name); } catch { if (wanted === name) { say('This theme could not be loaded. Everything else on the page still works; choose it again to retry.'); body.classList.add('game-theme-failed'); wanted = null; } return; } finally { clearTimeout(slow); }
        if (wanted !== name) return;
        say(''); body.classList.remove('game-theme-failed'); now = name; themes[name].start(); body.dataset.gameTheme = name;
    }
    window.GameThemes = {add(name, theme) { themes[name] = theme; }, canvas, cut, el, watch, wake(element, seconds) { items.find(i => i.el === element)?.wake(seconds); }, sound, soundSwitch, go, keep, get calm() { return still.matches; }, get now() { return now; }};
    new MutationObserver(sync).observe(body, {attributes: true, attributeFilter: ['class']}); sync();
})();
