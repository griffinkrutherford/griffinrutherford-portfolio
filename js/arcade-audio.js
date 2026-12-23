/*
 * Keeps the sound of the homepage games alive. A browser can put an audio context to sleep, stop its clock or close it at
 * any time: a call, other headphones, a locked screen, another app. The game goes on, so it has to be woken or replaced.
 *
 *   const keeper = ArcadeAudio.keep({needed, muted, playing, build})
 *     needed()   true while there should be sound, false while it rests (Pause), null when the game is closed
 *     muted()    true: nothing is replaced, nobody would hear it
 *     playing()  true while music should be heard, so that a silent way out is noticed
 *     build(context, exit)   makes everything that sounds, and again after a replacement. All of it ends in `exit`
 *   keeper.wake()   from a click or key: makes the context the first time. keeper.rest() lets it sleep at once
 *   keeper.live     whether a sound asked for now is heard now. If not, it is dropped: saved up, all would go off at once
 *
 * What is wanted is asked again four times a second, after every tap or key, and when the page, the window or the
 * headphones change, so nothing depends on resume() and suspend() being answered, or answered in the right order.
 */
window.ArcadeAudio = (() => {
    'use strict';
    const LOOK = 250, STUCK = 1500, DEAD = 5000, SOON = 400; // ms between looks, until a standing clock is woken, until a silent one is replaced, for which a sound may wait for the context
    const Context = window.AudioContext || window.webkitAudioContext;

    function keep({needed, muted = () => false, playing = () => false, build}) {
        let context = null, ear = null, wanted = false, asked = null, askedAt = 0, timer = 0, wokeAt = -1e9;
        let clock = -1, movedAt = 0, heardAt = 0, sleepsFrom = 0, kicked = false, builtAt = -1e9, wait = 3000, tapped = 0;
        const samples = new Float32Array(256), time = () => performance.now();

        function make() {
            if (!Context) return false;
            let next; // a little more room than for an instrument: 10 ms instead of 5 in Chrome
            try { next = new Context({latencyHint: 'balanced'}); } catch (error) { try { next = new Context(); } catch (none) { return false; } }
            const old = context; context = next; ear = context.createAnalyser(); ear.fftSize = 256; ear.connect(context.destination);
            asked = null; clock = -1; kicked = false; sleepsFrom = 0; builtAt = movedAt = heardAt = wokeAt = time(); context.onstatechange = settle;
            if (old) { old.onstatechange = null; if (old.state !== 'closed') old.close().catch(() => {}); }
            build(context, ear); return true;
        }
        /* A replacement, not too often: if the device has no way out at all, trying again and again does not help. */
        function replace() {
            const t = time(); if (muted() || t - builtAt < wait) return;
            wait = t - builtAt > 60000 ? 3000 : Math.min(30000, wait * 2);
            if (make()) settle();
        }
        /* Brings the context to what is wanted. */
        function settle(now = false) {
            if (!context) return;
            if (context.state === 'closed') { if (wanted) replace(); return; }
            if ((context.state === 'running') === wanted) { asked = null; return; }
            const t = time(); if (now !== true && asked === wanted && t - askedAt < LOOK) return;
            asked = wanted; askedAt = t;
            const mine = context, again = () => { if (mine === context && (context.state === 'running') !== wanted) setTimeout(settle, LOOK + 10); };
            (wanted ? context.resume() : context.suspend()).then(again, again);
        }
        function look() {
            const need = needed(); if (need === null) { clearInterval(timer); timer = 0; }
            wanted = !!need && !document.hidden; settle();
            const t = time();
            if (!wanted || muted()) { movedAt = heardAt = t; sleepsFrom = 0; kicked = false; return; }
            if (context.state !== 'running') { sleepsFrom = sleepsFrom || t; movedAt = heardAt = t; return; }
            sleepsFrom = 0;
            if (context.currentTime !== clock) { clock = context.currentTime; movedAt = t; kicked = false; } else if (t - movedAt > STUCK * 2) { replace(); return; } else if (t - movedAt > STUCK && !kicked) { kicked = true; context.suspend().then(settle, settle); return; }
            // A filter that once got a number out of this world is silent for ever, and so is everything behind it.
            ear.getFloatTimeDomainData(samples); if (!playing() || samples.some(v => v !== 0 && v === v)) heardAt = t; else if (t - heardAt > DEAD) { heardAt = t; replace(); }
        }
        function start() { if (!timer) timer = setInterval(look, LOOK); }
        /* A tap may do what the page may not do by itself. If the last one did not help, only a new context will. */
        function tap() {
            if (!timer || !context) return;
            look(); const t = time(); if (!wanted || context.state === 'running') return;
            if (sleepsFrom && t - sleepsFrom > STUCK && tapped > sleepsFrom) replace(); else settle(true);
            tapped = t;
        }
        for (const type of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(type, tap, {capture: true, passive: true});
        const changed = () => { if (timer) look(); };
        document.addEventListener('visibilitychange', changed); for (const type of ['focus', 'pageshow']) window.addEventListener(type, changed);
        navigator.mediaDevices?.addEventListener?.('devicechange', changed);

        return {
            wake() {
                wanted = true; wokeAt = time();
                if (!context && !make()) return;
                start(); settle(true);
            },
            rest() { wanted = false; settle(true); },
            get live() { return !!context && (context.state === 'running' || wanted && time() - wokeAt < SOON); },
            get context() { return context; }
        };
    }
    return {keep};
})();
