/*
 * How loud the music and the effects are: one setting for both games. Voices count as effects. The Sound button and M stay above
 * both of them and know nothing of this.
 *
 *   ArcadeVolume.gain('music')      what to multiply with: 1 is as loud as it was made, 0 is off
 *   ArcadeVolume.set('effects', 7)  one of ten steps; 0 switches it off
 *   ArcadeVolume.turn('music')      off, or on again where it last stood
 *   ArcadeVolume.watch(kind => {})  called after every change; answers with a function that ends it
 *   ArcadeVolume.panel(changed)     the switch and the slider of each, as real controls. js/arcade-menu.js lays them over the
 *                                   drawing of js/maze-menu.js or js/shooter-menu.js
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeVolume = make().create(() => root.localStorage, root);
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const STEPS = 10, KEY = 'arcadeVolume', KINDS = {music: 'Music', effects: 'Effects'}, STOOD = 900; // ms a value has to stand to be the one that comes back
    /* What sounds half as loud has a tenth of the power, so every step takes away as much of what is heard as the one before. */
    const loudness = step => (Math.max(0, Math.min(STEPS, step)) / STEPS) ** (5 / 3);

    function create(storage, page = null, now = () => performance.now()) {
        const watchers = new Set(), state = {};
        /* at: where the slider stands. last: where it stood before it was pulled down to nothing. */
        const step = (value, least, otherwise) => Number.isInteger(value) && value >= least && value <= STEPS ? value : otherwise;
        function read() {
            let saved = null; try { saved = JSON.parse(storage().getItem(KEY)); } catch (error) { /* storage is blocked, or somebody wrote in it */ }
            for (const kind in KINDS) {
                const own = saved?.[kind] || {}, at = step(own.at, 0, STEPS);
                state[kind] = {at, on: own.on !== false && at > 0, last: step(own.last, 1, at || STEPS), since: -Infinity};
            }
        }
        function save(kind) {
            try { storage().setItem(KEY, JSON.stringify(Object.fromEntries(Object.entries(state).map(([name, {at, on, last}]) => [name, {at, on, last}])))); } catch (error) { /* this visit keeps it */ }
            for (const tell of [...watchers]) tell(kind);
        }
        const volume = {
            STEPS, KINDS,
            at: kind => state[kind].at,
            on: kind => state[kind].on,
            gain: kind => state[kind].on ? loudness(state[kind].at) : 0,
            text: kind => state[kind].on ? `${state[kind].at} of ${STEPS}` : 'Off',
            set(kind, value) {
                const own = state[kind], at = Math.max(0, Math.min(STEPS, Math.round(value))), on = at > 0; if (at === own.at && on === own.on) return false;
                if (own.at && now() - own.since > STOOD) own.last = own.at; // on the way down to nothing it passes all the others
                if (at !== own.at) own.since = now();
                own.at = at; own.on = on; save(kind); return true;
            },
            turn(kind, on = !state[kind].on) {
                const own = state[kind]; if (on === own.on) return;
                if (on && !own.at) { own.at = own.last; own.since = now(); }
                own.on = on; save(kind);
            },
            watch(tell) { watchers.add(tell); return () => watchers.delete(tell); },
            panel
        };
        read(); page?.addEventListener?.('storage', event => { if (event.key === KEY || event.key === null) { read(); for (const kind in KINDS) for (const tell of [...watchers]) tell(kind); } });

        function panel(changed = () => {}) {
            const box = document.createElement('div'), shown = []; box.className = 'arcade-volume';
            for (const [kind, name] of Object.entries(KINDS)) {
                const make = (role, label) => { const el = document.createElement('button'); el.type = 'button'; el.dataset.act = role; el.dataset.value = kind; el.setAttribute('role', role); el.setAttribute('aria-label', label); box.append(el); return el; };
                const slider = make('slider', `${name} volume`), toggle = make('switch', name); slider.setAttribute('aria-valuemin', 0); slider.setAttribute('aria-valuemax', STEPS); slider.style.touchAction = 'none';
                const show = () => { slider.setAttribute('aria-valuenow', volume.at(kind)); slider.setAttribute('aria-valuetext', volume.text(kind)); toggle.setAttribute('aria-checked', String(volume.on(kind))); toggle.textContent = name; };
                const set = value => { if (volume.set(kind, value)) changed(kind); }, turn = () => { volume.turn(kind); changed(kind); };
                /* The room beside the groove is the drawing's: data-room is its share of the width, on each side. */
                const follow = event => { const {left, width} = slider.getBoundingClientRect(), room = Number(slider.dataset.room) || 0; set(((event.clientX - left) / width - room) / (1 - room * 2) * STEPS); };
                let finger = null; const let_go = () => { finger = null; };
                slider.addEventListener('pointerdown', event => {
                    if (event.button) return;
                    finger = event.pointerId; slider.focus({preventScroll: true}); try { slider.setPointerCapture(finger); } catch (error) { /* the finger is already gone */ } follow(event); event.preventDefault();
                });
                slider.addEventListener('pointermove', event => { if (event.pointerId === finger) follow(event); });
                for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) slider.addEventListener(type, let_go);
                slider.addEventListener('click', event => { if (!event.detail) turn(); }); // Enter, Space or a gamepad; a finger has already moved it
                toggle.addEventListener('click', () => { toggle.focus({preventScroll: true}); turn(); });
                for (const el of [slider, toggle]) el.addEventListener('keydown', event => {
                    if (event.ctrlKey || event.metaKey || event.altKey) return;
                    const by = {arrowleft: -1, a: -1, arrowright: 1, d: 1, pagedown: -2, pageup: 2}[event.key.toLowerCase()], to = by ? volume.at(kind) + by : {Home: 0, End: STEPS}[event.key];
                    if (to === undefined) return;
                    event.preventDefault(); event.stopPropagation(); set(to);
                });
                show(); shown.push(show);
            }
            const end = volume.watch(() => { if (!box.isConnected) end(); else shown.forEach(show => show()); });
            return box;
        }
        return volume;
    }

    /* At once, and then at most every `gap` ms: the last call is never lost, so that the end of a pull is heard. */
    function paced(run, gap = 260, now = () => performance.now()) {
        let last = -Infinity, waiting = 0;
        return () => { const wait = last + gap - now(); if (wait <= 0) { last = now(); run(); } else if (!waiting) waiting = setTimeout(() => { waiting = 0; last = now(); run(); }, wait); };
    }
    const made = (...with_) => Object.assign(create(...with_), {paced, loudness});
    return {create: made, loudness, paced, STEPS, KEY};
});
