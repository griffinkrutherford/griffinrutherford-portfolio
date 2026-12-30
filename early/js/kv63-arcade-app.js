/*
 * One arcade game as an app of its own: /kaleidovoid/ and /amazement/. The page opens straight into the game, which is the site's own (js/arcade.js).
 *
 * This file comes before the game's files. It
 *   opens the game behind the seizure warning, and stands behind it with a plain page when the game is closed
 *   lets a worker (tools/arcade-app/worker.js, only for this folder) keep everything for playing without a connection
 *   offers to install, but only where the browser does; on an iPhone it shows how
 *   keeps the screen awake and the way it is held while somebody plays
 *
 * window.ArcadeApp = {game, installed, offer: the words on the button in the game's menu or '', page(): opens the page about installing}
 */
(function () {
    'use strict';
    const root = document.documentElement, game = root.dataset.app, name = document.title, find = s => document.querySelector(s);
    const installed = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(mode => matchMedia(`(display-mode: ${mode})`).matches);
    const apple = !installed && 'standalone' in navigator && navigator.maxTouchPoints > 0; // only Safari and its relatives on an iPhone or iPad
    let prompt = null, kept = '', done = 0, began = false; // kept: '', saving, ready, full, waiting, none

    const App = window.ArcadeApp = {
        game, installed,
        get offer() { return installed ? kept === 'ready' ? 'Offline: ready' : 'Offline play' : prompt || apple ? 'Install' : ''; },
        page: openPage
    };
    addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event; show(); });
    addEventListener('appinstalled', () => { prompt = null; show(); fill(); });

    /* ---------- The colors a level lends its page (js/home-glass.js does this on the site) ---------- */

    const linear = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, encoded = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
    const light = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], css = c => c.map(encoded).join(', ');
    const dimmed = (c, most) => c.map(v => v * Math.min(1, most / Math.max(light(c), 1e-6))), lifted = (c, least) => { const now = light(c), k = now >= least ? 0 : (least - now) / (1 - now); return c.map(v => v + (1 - v) * k); };
    addEventListener('portfolio:theme', ({detail}) => {
        for (const which of ['primary', 'secondary']) {
            const c = [1, 3, 5].map(i => linear(parseInt(detail[which].slice(i, i + 2), 16)));
            root.style.setProperty(`--ink-${which}`, `rgb(${css(lifted(c, 0.42))})`); root.style.setProperty(`--tint-${which}`, css(dimmed(c, 0.11)));
            if (which === 'primary') { root.style.setProperty('--glass-base', css(dimmed(c, 0.007))); root.style.setProperty('--card-base', css(dimmed(c, 0.016))); }
        }
    });

    /* One dot of the letters and drawings on this page: at least 1.6 CSS pixels, and a whole number of the screen's own. The icon, too, is shown dot for dot. */
    function measure() {
        const ratio = devicePixelRatio || 1, icon = find('.app-icon'), large = 512 / ratio <= 260; root.style.setProperty('--app-dot', `${Math.ceil(1.6 * ratio - .01) / ratio}px`);
        if (icon) { icon.src = `icons/icon-${large ? 512 : 192}.png`; icon.width = icon.height = 512; icon.style.width = icon.style.height = `${(large ? 512 : 192) / ratio}px`; }
    }
    addEventListener('resize', measure);

    /* ---------- Into the game ---------- */

    const front = () => find('[data-app-act="play"]');
    function play() {
        began = true; const go = () => find('#play-game').click(); // it asks for the warning itself, which has been seen by then
        window.ArcadeWarning.before(game, go, () => front().focus({preventScroll: true}));
        (game === 'maze' ? window.MazeGame?.ready() : window.Arcade.ready())?.catch?.(() => {}); // its files come while somebody reads the warning
    }
    /* The game's dialog is made when it first opens. While it plays, the screen stays awake and is not turned over by a tilt. */
    let lock = null, asked = 0, dialog = null;
    async function awake() {
        const on = dialog?.open && dialog.dataset.state === 'playing' && !document.hidden, mine = ++asked;
        if (!on) { lock?.release().catch(() => {}); lock = null; if (installed) try { screen.orientation.unlock(); } catch (error) { /* it was free */ } return; }
        if (installed) screen.orientation?.lock?.(screen.orientation.type.split('-')[0]).catch(() => {});
        if (lock && !lock.released) return;
        try { const got = await navigator.wakeLock.request('screen'); if (mine === asked) lock = got; else got.release().catch(() => {}); } catch (error) { /* the battery is low, or the browser has none */ }
    }
    document.addEventListener('visibilitychange', awake);
    new MutationObserver(() => {
        const now = find('.kv-dialog, .maze-dialog'); if (!now || now === dialog) return;
        dialog = now; new MutationObserver(awake).observe(dialog, {attributes: true, attributeFilter: ['open', 'data-state']});
        dialog.addEventListener('close', () => { awake(); show(); front().focus({preventScroll: true}); }); awake();
    }).observe(document.body, {childList: true});

    /* ---------- The page about installing ---------- */

    let sheet = null, giveBack = null;
    /* Three small drawings, a dot of theirs is four of the page's. */
    function sketch(canvas, step) {
        const c = canvas.getContext('2d'), box = (colour, ...all) => { c.fillStyle = colour; for (const [x, y, w, h] of all) c.fillRect(x, y, w, h); }, INK = '#07040f', LIT = '#ffd23f', PALE = '#fff6dc', BLUE = '#5ab8ff', DIM = '#4a3b63';
        canvas.width = 26; canvas.height = 18; box(DIM, [0, 0, 26, 18]); box('#1b1230', [1, 1, 24, 16]);
        if (step === 0) box(BLUE, [8, 7, 3, 1], [15, 7, 3, 1], [8, 7, 1, 8], [17, 7, 1, 8], [8, 14, 10, 1]), box(LIT, [12, 3, 2, 8], [11, 4, 4, 1], [10, 5, 1, 1], [15, 5, 1, 1], [10, 5, 6, 1]);
        if (step === 1) box(DIM, [3, 3, 20, 2], [3, 13, 20, 2]), box(PALE, [2, 6, 22, 6]), box(INK, [4, 8, 8, 2], [16, 7, 6, 1], [16, 10, 6, 1], [16, 7, 1, 4], [21, 7, 1, 4]), box('#c0267a', [18, 9, 2, 1]);
        if (step === 2) { box(DIM, [3, 3, 4, 4], [9, 3, 4, 4], [15, 3, 4, 4], [3, 10, 4, 4]); box(LIT, [8, 8, 9, 9]); const icon = find('.app-icon'); c.imageSmoothingEnabled = false; if (icon.complete && icon.naturalWidth) c.drawImage(icon, 9, 9, 7, 7); }
    }
    function openPage() {
        if (!sheet) {
            sheet = document.createElement('dialog'); sheet.className = 'arcade-warning app-page'; sheet.setAttribute('aria-labelledby', 'app-page-title');
            sheet.innerHTML = `<div class="arcade-warning-page"><h2 id="app-page-title" tabindex="-1"></h2><ol class="app-steps" hidden>
                <li><canvas aria-hidden="true"></canvas><span>Tap <b>Share</b>. It may be behind the button with three dots.</span></li>
                <li><canvas aria-hidden="true"></canvas><span>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</span></li>
                <li><canvas aria-hidden="true"></canvas><span>Open it from there once while you are online. It then saves itself for offline play.</span></li></ol>
                <p data-app-text></p><p data-app-state role="status"></p>
                <div class="arcade-warning-choices"><button type="button" data-app-act="install">Install</button><button type="button" data-app-act="back">Back</button></div></div>`;
            document.body.append(sheet);
            sheet.addEventListener('click', event => { const act = event.target.closest('[data-app-act]')?.dataset.appAct; if (act === 'back') closePage(); if (act === 'install') install(); });
            sheet.addEventListener('cancel', event => { event.preventDefault(); closePage(); });
            sheet.addEventListener('keydown', event => { event.stopPropagation(); if (/^Arrow/.test(event.key)) { event.preventDefault(); const all = [...sheet.querySelectorAll('button:not([hidden])')]; all[(all.indexOf(document.activeElement) + 1) % all.length].focus(); } });
        }
        if (sheet.open) return;
        show(); sheet.showModal(); sheet.querySelector('h2').focus({preventScroll: true}); giveBack = window.Arcade?.full?.hold(closePage);
        sheet.querySelectorAll('canvas').forEach(sketch);
    }
    function closePage() { if (!sheet?.open) return; sheet.close(); giveBack?.(); giveBack = null; }
    async function install() { const ask = prompt; if (!ask) return; prompt = null; try { await ask.prompt(); await ask.userChoice; } catch (error) { /* the browser changed its mind */ } show(); closePage(); }
    const words = () => ({ready: 'Ready to play offline.', reopen: 'Saved. Reopen the game to play offline.', saving: `Saving for offline play: ${done} percent.`, full: 'There is no room on this device to save the game. It still plays online.', none: 'It could not be saved for offline play. It still plays online.', waiting: 'Saving for offline play goes on when you are online.'}[kept] || '');
    function show() {
        const button = find('.app-buttons [data-app-act="page"]'), state = find('.app-state'); if (!button) return;
        button.hidden = !App.offer || installed; button.textContent = 'Install'; if (state.textContent !== words()) state.textContent = words();
        if (!sheet) return;
        const part = s => sheet.querySelector(s); part('h2').textContent = installed ? 'Offline play' : `Install ${name}`; part('.app-steps').hidden = !apple; part('[data-app-act="install"]').hidden = !prompt;
        part('[data-app-text]').textContent = installed ? 'New versions load by themselves and begin the next time you open the game.' : apple ? 'Your scores here stay in this browser. The codes work in both.' : 'It opens from your home screen and plays without a connection. Your scores stay.';
        part('[data-app-state]').textContent = words();
    }

    /* ---------- Without a connection ---------- */

    const workers = navigator.serviceWorker, spare = !installed && navigator.connection?.saveData; let shelf = null, filling = 0, tries = 0;
    /* A new version waits until nothing of the old one is open. If this is the only page of it, it may begin right now, before anything has. */
    async function newest() {
        let before = 0; try { before = Number(sessionStorage.getItem('arcadeAppTaken')); sessionStorage.setItem('arcadeAppTaken', ''); } catch (error) { return; } // without a memory it could go round for ever
        if (!workers?.controller || before) return;
        const waiting = (await workers.getRegistration().catch(() => null))?.waiting; if (!waiting) return;
        await new Promise(go => {
            const late = setTimeout(go, 4000);
            workers.addEventListener('controllerchange', () => { if (began) return; clearTimeout(late); try { sessionStorage.setItem('arcadeAppTaken', '1'); } catch (error) { go(); return; } location.reload(); }, {once: true});
            waiting.addEventListener('statechange', () => { if (waiting.state === 'redundant') { clearTimeout(late); go(); } });
            const {port1, port2} = new MessageChannel(); port1.onmessage = ({data}) => { if (!data) { clearTimeout(late); go(); } }; waiting.postMessage({type: 'begin'}, [port2]); // false: another page is open
        });
    }
    async function keep() {
        if (!workers || spare) return;
        try { shelf = await workers.register('sw.js', {scope: './', updateViaCache: 'none'}); } catch (error) { return; } // it plays online then
        if (installed) navigator.storage?.persist?.().catch(() => {});
        let looked = Date.now(); document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - looked > 36e5) { looked = Date.now(); shelf.update().catch(() => {}); } });
        const first = shelf.installing; if (shelf.active) fill(); else first?.addEventListener('statechange', () => { if (first.state === 'activated') fill(); if (first.state === 'redundant' && !shelf.active) { kept = 'none'; show(); } });
    }
    /* The worker saves for a while and answers; it is asked again until all is there. */
    function fill() {
        const worker = shelf?.active; if (!worker || filling) return;
        const {port1, port2} = new MessageChannel(), again = wait => { clearTimeout(filling); filling = setTimeout(() => { filling = 0; fill(); }, wait); };
        again(90000); // it was put to sleep and will never answer
        port1.onmessage = ({data: {state, share}}) => {
            if (state === 'ready' && !workers.controller) state = 'reopen';
            done = Math.floor(share * 100); kept = {more: 'saving', lost: 'waiting'}[state] || state; show();
            if (state === 'saving') again(90000); else if (state === 'more') { tries = 0; again(50); } else if (state === 'lost' && tries < 6) again(5000 * 2 ** tries++); else { clearTimeout(filling); filling = 0; }
        };
        worker.postMessage({type: 'fill', page: document.documentElement.dataset.release, take: !workers.controller}, [port2]);
    }
    workers?.addEventListener('controllerchange', () => {
        if (kept === 'reopen' && workers.controller && workers.controller === shelf?.active) { kept = 'ready'; show(); }
    });
    addEventListener('online', () => { tries = 0; if (kept !== 'ready') { clearTimeout(filling); filling = 0; fill(); } });

    addEventListener('DOMContentLoaded', async () => {
        measure(); const sign = find('.app-sign'); if (window.Arcade?.letter) window.Arcade.letter(sign.querySelector('strong'), game, 2);
        document.addEventListener('click', event => { const act = event.target.closest('.app-front [data-app-act]')?.dataset.appAct; if (act === 'play') play(); if (act === 'page') openPage(); });
        await newest(); show(); play();
        if (document.readyState === 'complete') setTimeout(keep, 1500); else addEventListener('load', () => setTimeout(keep, 1500), {once: true});
    });
})();
