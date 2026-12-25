/*
 * The seizure warning in front of both arcade games, and the calmer picture that can be chosen there.
 * A game opens only through before(): once per visit it shows the warning first, still and without a clock, and runs `go` in the same turn
 * as the press, so that sound and full screen are still allowed. Afterwards read() shows it again whenever somebody asks.
 * motion(game) stands in for the reduced-motion query of the device: it also matches while the calmer picture is on for that game.
 */
(function () {
    'use strict';
    const device = matchMedia('(prefers-reduced-motion: reduce)');
    const GAMES = {
        maze: {
            name: 'aMAZEment',
            has: 'This game has blinking lights, moving patterns and moving backgrounds, and in some levels the picture bends.',
            calm: 'It keeps the backgrounds still, stops the blinking walls and the bending, and leaves out the sparks and the CRT lines. Everybody in the maze still moves.'
        },
        shooter: {
            name: 'Kaleidovoid',
            has: 'This game has flashing lights, fast patterns and moving backgrounds.',
            calm: 'It slows the backgrounds to a drift, stops the shaking, and leaves out most sparks and the CRT lines. Ships, shots and bosses still move, and hits still blink.'
        }
    };
    const RISK = 'They may trigger seizures in people with photosensitive epilepsy, including people who have never had a seizure before.';
    const STOP = 'Do not play if flashing lights have ever given you a seizure. Stop playing at once and see a doctor if you feel dizzy, your vision changes, or your eyes or muscles twitch.';
    const LESS = 'Calmer picture lowers the risk but does not remove it.';

    const stores = {visit: () => window.sessionStorage, device: () => window.localStorage}, memory = {};
    const keep = (where, key, value) => { memory[key] = value; try { stores[where]().setItem(key, value); } catch (error) { /* storage is blocked: this page remembers */ } };
    const kept = (where, key) => { if (!(key in memory)) try { memory[key] = stores[where]().getItem(key); } catch (error) { memory[key] = null; } return memory[key]; }; // read once: the games ask in every frame

    /* ---------- The calmer picture ---------- */

    const heard = [], chosen = game => kept('device', `arcadeCalm.${game}`) === 'on';
    const mark = () => { document.documentElement.dataset.calm = Object.keys(GAMES).filter(chosen).join(' '); }; // for the style sheets
    function setCalm(game, on) { if (on === chosen(game)) return; keep('device', `arcadeCalm.${game}`, on ? 'on' : 'off'); mark(); for (const [id, run] of heard) if (id === game) run(); }
    const motion = game => ({get matches() { return device.matches || chosen(game); }, addEventListener(type, run) { device.addEventListener(type, run); heard.push([game, run]); }});
    /* A button that switches it, for the pause menus. What the device asks for cannot be switched off here. */
    function button(el, game, after = () => {}) {
        const show = () => { const on = motion(game).matches; el.textContent = `Calmer picture ${on ? 'on' : 'off'}`; el.setAttribute('aria-pressed', String(on)); el.disabled = device.matches; };
        show(); el.onclick = () => { setCalm(game, !chosen(game)); show(); after(); };
    }
    mark();

    /* ---------- The page with the warning ---------- */

    let page = null, answer = null, since = 0, release = null;
    function build() {
        page = document.createElement('dialog'); page.className = 'arcade-warning';
        page.setAttribute('aria-labelledby', 'arcade-warning-title'); page.setAttribute('aria-describedby', 'arcade-warning-text');
        page.innerHTML = `<div class="arcade-warning-page">
            <h2 id="arcade-warning-title" tabindex="-1">Seizure warning</h2>
            <div id="arcade-warning-text"><p data-part="has"></p><p>${STOP}</p><p><span data-part="calm"></span><span data-part="device"> Your device keeps it on.</span></p></div>
            <div class="arcade-warning-choices"><button type="button" data-warning="go">Continue</button><button type="button" data-warning="calm">Calmer picture</button></div>
        </div>`;
        document.body.append(page);
        const buttons = [...page.querySelectorAll('button')];
        page.addEventListener('click', event => {
            if (event.isTrusted && event.detail && performance.now() - since < 400) return; // the second half of a double tap on Play
            const choice = event.target.closest('[data-warning]')?.dataset.warning; if (choice) close(choice);
        });
        page.addEventListener('cancel', event => { event.preventDefault(); close(null); });
        page.addEventListener('close', () => { if (!page.open) close(null); }); // a browser may close it without asking: that is turning back, too
        page.addEventListener('keydown', event => {
            const by = {ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1}[event.key];
            // A key still held down from the Play button chooses nothing.
            if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
            else if (by) { event.preventDefault(); const at = buttons.indexOf(document.activeElement); (at < 0 ? page.querySelector('.is-suggested') || buttons[0] : buttons[(at + by + 2) % 2]).focus(); }
        });
    }
    function close(choice) { const done = answer; if (!done) return; answer = null; page.close(); release?.(); done(choice); }
    function show(game, done) {
        if (!page) build();
        const {has, calm} = GAMES[game], part = name => page.querySelector(`[data-part="${name}"]`), suggest = motion(game).matches;
        part('has').textContent = `${has} ${RISK}`; part('calm').textContent = `${LESS} ${calm}`; part('device').hidden = !device.matches; page.dataset.game = game;
        page.querySelector('[data-warning="calm"]').classList.toggle('is-suggested', suggest);
        answer = done; since = performance.now(); release = window.Arcade?.full?.hold(() => close(null)); page.showModal(); page.querySelector('h2').focus({preventScroll: true});
    }
    const choose = (game, choice) => { if (choice) setCalm(game, choice === 'calm'); };

    window.ArcadeWarning = {
        motion, button, chosen, // chosen(game): whether the player picked the calmer picture, whatever the device asks for
        /* Runs `go` after the warning, or at once when this visit has seen it; `stay` when somebody turns back instead. */
        before(game, go, stay = () => {}) {
            if (kept('visit', `arcadeWarned.${game}`) === 'yes') { go(); return; }
            show(game, choice => { if (!choice) { stay(); return; } choose(game, choice); keep('visit', `arcadeWarned.${game}`, 'yes'); go(); });
        },
        read(game, after = () => {}) { show(game, choice => { choose(game, choice); after(); }); }
    };
})();
