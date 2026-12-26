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

    /* ---------- Before a game closes: are you sure? ---------- */

    let asked = null, stayed = null, leaving = false, letBack = null, frame = 0, asks = 0;
    function buildLeave() {
        asked = document.createElement('dialog'); asked.className = 'arcade-warning arcade-leave';
        asked.setAttribute('aria-labelledby', 'arcade-leave-title'); asked.setAttribute('aria-describedby', 'arcade-leave-text');
        asked.innerHTML = `<div class="arcade-warning-page"><h2 id="arcade-leave-title">Exit the game?</h2><p id="arcade-leave-text"></p>
            <div class="arcade-warning-choices"><button type="button" data-leave="stay">Keep playing</button><button type="button" data-leave="go">Exit</button></div></div>`;
        document.body.append(asked);
        const buttons = [...asked.querySelectorAll('button')], step = () => buttons[document.activeElement === buttons[0] ? 1 : 0].focus();
        asked.addEventListener('click', event => {
            if (event.isTrusted && event.detail && performance.now() - since < 400) return; // the second half of a double tap on Close
            const choice = event.target.closest('[data-leave]')?.dataset.leave; if (choice) answerLeave(choice === 'go'); else if (event.target === asked) answerLeave(false);
        });
        asked.addEventListener('cancel', event => { event.preventDefault(); answerLeave(false); });
        asked.addEventListener('close', () => { if (!asked.open) answerLeave(false); });
        asked.addEventListener('keydown', event => {
            event.stopPropagation();
            if (event.repeat && ['Enter', ' ', 'Escape'].includes(event.key)) event.preventDefault(); else if (/^Arrow/.test(event.key)) { event.preventDefault(); step(); }
        });
        asked.pad = () => { // the stick or the cross goes to the other button, the first button presses, the second stays
            let was = null; const mine = ++asks;
            const look = () => {
                if (!stayed || mine !== asks) return; frame = requestAnimationFrame(look);
                const pad = navigator.getGamepads?.().find?.(Boolean); if (!pad) return;
                const on = i => !!pad.buttons[i]?.pressed, [x = 0, y = 0] = pad.axes, now = [on(12) || on(13) || on(14) || on(15) || Math.abs(x) > .5 || Math.abs(y) > .5, on(0), on(1)], old = was; was = now; if (!old) return;
                if (now[0] && !old[0]) step(); if (now[1] && !old[1]) (buttons.find(b => b === document.activeElement) || buttons[0]).click(); else if (now[2] && !old[2]) answerLeave(false);
            };
            frame = requestAnimationFrame(look);
        };
    }
    function answerLeave(go) {
        const done = stayed; if (!done) return; stayed = null; cancelAnimationFrame(frame); asked.close(); letBack?.(); letBack = null;
        setTimeout(() => { if (!stayed) leaving = false; }, 120); // a gamepad button still held was meant for this question, not for the menu under it
        done(go);
    }

    window.ArcadeWarning = {
        get leaving() { return leaving; }, // while somebody is asked, the game and its menus take no gamepad
        get asking() { return !!stayed; },
        /* Asks before `game` closes. `playing`: a run is under way and would end. done(true) to exit, done(false) to stay. */
        leave(game, playing, done) {
            if (stayed) return; if (!asked) buildLeave();
            asked.querySelector('p').textContent = `Are you sure you want to exit ${GAMES[game].name}?${playing ? ' Your run will end.' : ''}`; asked.dataset.game = game;
            stayed = done; leaving = true; since = performance.now(); letBack = window.Arcade?.full?.hold(() => answerLeave(false)); asked.showModal(); asked.querySelector('button').focus({preventScroll: true}); asked.pad();
        },
        motion, button, chosen, // chosen(game): whether the player picked the calmer picture, whatever the device asks for
        /* Runs `go` after the warning, or at once when this visit has seen it; `stay` when somebody turns back instead. */
        before(game, go, stay = () => {}) {
            if (kept('visit', `arcadeWarned.${game}`) === 'yes') { go(); return; }
            show(game, choice => { if (!choice) { stay(); return; } choose(game, choice); keep('visit', `arcadeWarned.${game}`, 'yes'); go(); });
        },
        read(game, after = () => {}) { show(game, choice => { choose(game, choice); after(); }); }
    };
})();
