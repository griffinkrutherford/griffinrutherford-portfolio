/*
 * The two (or more) arcade machines on the homepage card. js/arcade.js decides which game is up; this file shows it.
 *
 * Every machine is a folder of pictures rendered by tools/arcade-cabinets: images/arcade/<game id>/
 *   cabinet.json   where everything is, in metres on the plane of the glass, from its middle, y down
 *   rest.avif      the machine facing the visitor; its glass is see-through, so the game's own canvas lies behind it
 *   machine.bin, turn-NN.avif   its shape and its looks from all sides, for js/arcade-machine.js, loaded when the card is on screen
 *   part-NAME.avif the parts one can touch, each pose beside the next: stick, buttons, the glass ball, the lamp behind the name
 *   still.webp     what the screen shows before the game runs, mini.webp the machine for the start screens
 * At rest the glass is an exact rectangle, so the game keeps whole pixels. While a machine turns, and for the
 * one behind, js/arcade-machine.js draws everything, screen included. If anything is missing, create() calls `fail` and the plain card returns;
 * without WebGL 2 the machines change places with a fade.
 */
window.ArcadeCabinets = (function () {
    'use strict';
    const VERSION = '2', TURN_TIME = 1150, PARKED = {x: .66, deep: .8, yaw: -24}, DIM = .42, GRIP = .34; // GRIP: how far from its axis one takes hold of a machine
    const LABELS = {stick: 'Joystick', fire: 'Fire button', color: 'Color button', left: 'Left button', right: 'Right button', coin: 'Coin slot: insert a coin and play', sign: 'Lamp behind the name', side: 'Side of the machine: knock'};
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const mixed = (a, b, t) => a + (b - a) * t, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const eased = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
    const picture = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = () => fail(new Error(`No picture ${src}`)); image.decoding = 'async'; image.src = src; });

    /*
     * The way from the front to the place in the back, past the left or the right of the other machine:
     * [moment, sideways, depth, angle]. Coming to the front is the same way backwards.
     */
    const WAYS = {
        left: [[0, 0, 0, 0], [.45, -.6, .5, 52], [.75, -.1, 1.25, 20], [1, PARKED.x, PARKED.deep, PARKED.yaw]],
        right: [[0, 0, 0, 0], [.5, .68, .28, -56], [1, PARKED.x, PARKED.deep, PARKED.yaw]]
    };
    function along(way, t) {
        const points = WAYS[way]; let i = 0;
        while (i < points.length - 2 && t > points[i + 1][0]) i++;
        // A smooth curve through the points (Catmull-Rom with the real distances between the moments).
        const at = n => points[clamp(n, 0, points.length - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], span = c[0] - b[0], u = clamp((t - b[0]) / span, 0, 1), u2 = u * u, u3 = u2 * u;
        return [1, 2, 3].map(n => {
            const m0 = i ? (c[n] - a[n]) / (c[0] - a[0]) * span : 0, m1 = i + 2 < points.length ? (d[n] - b[n]) / (d[0] - b[0]) * span : 0;
            return (2 * u3 - 3 * u2 + 1) * b[n] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[n] + (u3 - u2) * m1;
        });
    }

    /* Small noises for small touches, made here; they keep to the games' own sound switch and to how loud their effects are. */
    const noise = (() => {
        let audio = null;
        const quiet = () => { try { return localStorage.getItem('mazeMuted') === 'true'; } catch (error) { return false; } };
        return (from, to, length, volume = .05, shape = 'triangle', wait = 0) => {
            volume *= window.ArcadeVolume?.gain('effects') ?? 1; if (quiet() || !volume) return;
            try {
                audio = audio || new AudioContext(); audio.resume();
                const tone = audio.createOscillator(), level = audio.createGain(), at = audio.currentTime + wait;
                tone.type = shape; tone.frequency.setValueAtTime(from, at); tone.frequency.exponentialRampToValueAtTime(to, at + length);
                level.gain.setValueAtTime(0, at); level.gain.linearRampToValueAtTime(volume, at + .004); level.gain.exponentialRampToValueAtTime(.0001, at + length);
                tone.connect(level).connect(audio.destination); tone.start(at); tone.stop(at + length + .02);
            } catch (error) { /* no sound here */ }
        };
    })();

    /*
     * card      the element with the arrows, the stage and the buttons
     * before    the stage goes in front of this element
     * games     [{id, screen: [w, h]}] in the order of the arrows
     * hostFor   gives the element the game draws in; it lives behind the glass from now on
     * onPick(id, by), onPlay(), say(text)   what the visitor did
     */
    function create({card, before, games, folder, hostFor, onPick, onPlay, say, fail}) {
        const stage = document.createElement('div'); stage.className = 'arcade-stage';
        stage.innerHTML = '<div class="arcade-room" aria-hidden="true"></div><canvas class="arcade-turn" aria-hidden="true"></canvas><button type="button" class="glass-btn arcade-turner" aria-label="Turn the machine" title="Turn the machine"><svg viewBox="0 0 13 12" width="26" height="24" aria-hidden="true" shape-rendering="crispEdges"><path d="M4 0h5v1h-5zM12 0h1v1h-1zM2 1h2v1h-2zM9 1h2v1h-2zM12 1h1v1h-1zM1 2h1v1h-1zM11 2h2v1h-2zM1 3h1v1h-1zM9 3h4v1h-4zM0 4h1v1h-1zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM12 7h1v1h-1zM1 8h1v1h-1zM11 8h1v1h-1zM1 9h1v1h-1zM11 9h1v1h-1zM2 10h2v1h-2zM9 10h2v1h-2zM4 11h5v1h-5z" fill="currentColor"/></svg></button>';
        before.before(stage); card.classList.add('has-cabinets');
        const room = stage.firstChild, canvas = stage.children[1], turner = stage.children[2], machines = new Map();
        let current = null, parked = null, view = null, turning = 0, finish = null, sheets = null, near = false, dead = false, ratio = 1, painter;

        for (const game of games) {
            const layer = document.createElement('div'), plate = document.createElement('div'), front = new Image(), light = document.createElement('i'), touch = document.createElement('div'), copy = document.createElement('canvas');
            layer.className = 'arcade-machine'; layer.dataset.machine = game.id; plate.className = 'arcade-plate'; front.className = 'arcade-front'; light.className = 'arcade-light'; touch.className = 'arcade-touch';
            touch.setAttribute('role', 'group'); touch.setAttribute('aria-label', 'Parts of the machine');
            front.alt = ''; front.draggable = false; for (const el of [front, light]) el.setAttribute('aria-hidden', 'true');
            copy.className = 'arcade-copy'; copy.hidden = true; copy.setAttribute('aria-hidden', 'true'); plate.append(copy);
            layer.append(plate, front, light, touch); canvas.before(layer);
            machines.set(game.id, {game, layer, plate, copy, front, light, touch, sheet: null, solid: null, files: new Map(), parts: {}});
        }
        const liveOf = machine => machine.plate.querySelector('canvas:not(.arcade-copy)');
        const adopt = machine => { const host = hostFor(machine.game.id); if (host && host.parentElement !== machine.plate) machine.plate.append(host); };

        /* ---------- How much of the machine fits ---------- */

        /* The whole machine shows, from the roof to the feet. A large window takes the whole number of the display's pixels per game pixel
           nearest to SIZE pixels per metre. In the hand the machine and its buttons share one screen: a whole number there too, but where that
           would leave much of the height empty, a size in between (see copies). The game itself, once it is played, always has whole pixels. */
        const TALL = 2.2, BODY = [.96, 2.08], SIZE = 520, METRE = 500; // METRE: game pixels in a metre, the same for every machine; BODY: metres, wide enough and high enough for any of them
        const inHand = matchMedia('(max-width: 900px), (pointer: coarse)'), under = matchMedia('(max-width: 699px)');
        const ruler = document.createElement('i'); ruler.className = 'arcade-ruler'; stage.append(ruler); // as high as the window with all its bars showing
        const TOP = 8, air = size => Math.max(12, size * .04); // pixels over the roof, and beside or below the machine
        const most = () => {
            const step = METRE / (devicePixelRatio || 1); if (!inHand.matches) return Math.max(1, Math.floor(SIZE / step));
            const high = (ruler.offsetHeight || document.documentElement.clientHeight) - (under.matches ? 152 : 22) - TOP; // what the card needs besides the machine
            const fits = Math.min((high - air(high)) / BODY[1], (stage.clientWidth * .96 - 8) / BODY[0] || Infinity) / step, whole = Math.floor(fits + .03);
            return whole >= fits * .8 ? whole : Math.max(.5, fits);
        };
        const tall = k => { const body = BODY[1] * k * METRE / (devicePixelRatio || 1) + TOP; return body + air(body); };
        const setHeight = () => { stage.style.setProperty('--tall', `${Math.round(inHand.matches ? tall(most()) : TALL * most() * METRE / (devicePixelRatio || 1))}px`); };
        addEventListener('resize', setHeight); // before the page is laid out again, so that the observer below finds the height settled
        setHeight();

        /* The window onto the plane of the glass for one machine: pixels per metre and the metres at the left and top edge. */
        function windowFor(machine) {
            const {sheet, game} = machine, W = stage.clientWidth, H = stage.clientHeight, step = 1 / ratio, metre = game.screen[0] / sheet.screen[0], k = most(), size = k * step * metre;
            const snap = v => Math.round(v * size * ratio) / ratio / size, on = (at, half) => snap(at + half) - half; // the game's pixels start on the display's pixels
            // The buttons of the card may lie over the left of the picture (--aside). The other machine takes the room that is left at the right.
            const aside = parseFloat(getComputedStyle(stage).getPropertyValue('--aside')) || 0, room = (W - aside) / size, spare = clamp((room - (inHand.matches ? 1.7 : 1.3)) / 2, .02, inHand.matches ? 1 : .16);
            if (inHand.matches) { const [side, , , foot] = sheet.outline, space = Math.max(spare, air(W - aside) / size); return {k, unit: size, left: on(side - aside / size - space, sheet.screen[0] / 2), top: on(foot + air(H) / size - H / size, sheet.screen[1] / 2), height: sheet.height}; }
            return {k, unit: size, left: on(sheet.edge - aside / size - spare, sheet.screen[0] / 2), top: on(Math.min(sheet.crown - .04, sheet.outline[3] + .05 - H / size), sheet.screen[1] / 2), height: sheet.height};
        }
        function fitHosts() {
            for (const machine of machines.values()) {
                if (!machine.sheet) continue;
                machine.window = windowFor(machine); adopt(machine);
                const [w, h] = machine.game.screen, whole = Math.ceil(machine.window.k - .001), size = whole / ratio, {unit} = machine.window; // laid out at the next whole size, then made smaller
                stage.classList.toggle('is-small', unit < 220); // its buttons are too close together for a finger
                machine.plate.style.width = `${w * size}px`; machine.plate.style.height = `${h * size}px`;
                machine.shrink = machine.window.k / whole; machine.plate.style.setProperty('--shrink', machine.shrink); machine.plate.classList.toggle('is-between', machine.shrink < 1);
                machine.copy.hidden = true; machine.copy.width = w * whole; machine.copy.height = h * whole;
                // Half a pixel to spare, so that rounding never costs the game a whole size.
                machine.plate.style.setProperty('--wide', `${w * size + .5}px`); machine.layer.style.setProperty('--metre', `${unit}px`);
                machine.sheet.rest.box.forEach((v, i) => { machine.front.style[['left', 'top', 'width', 'height'][i]] = `${v * unit}px`; });
            }
            copies();
            const sharp = Math.min(ratio, 2);
            canvas.width = Math.round(stage.clientWidth * sharp); canvas.height = Math.round(stage.clientHeight * sharp);
        }

        /* At a size in between, the glass shows a copy of the game: enlarged by a whole number first and then smoothly made a little smaller,
           so that every line keeps the same weight. */
        let copying = 0;
        function copies() {
            cancelAnimationFrame(copying);
            if (!near || !current?.sheet || current.shrink >= 1) return;
            copying = requestAnimationFrame(copies);
            const {copy} = current, source = liveOf(current); if (turning || !source?.width || source.dataset.running === undefined) return;
            const g = copy.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(source, 0, 0, copy.width, copy.height); copy.hidden = false;
        }

        /* ---------- Putting machines in the room ---------- */

        const ROOM = [-1.5, -.95, 3.4, 2.7], ROOM_DOTS = 520; // where the picture of the room lies, and its pixels per metre
        room.style.width = `${ROOM[2] * ROOM_DOTS}px`; room.style.height = `${ROOM[3] * ROOM_DOTS}px`;
        /* Hands the machine's screen to the renderer: every frame while the game runs, once when it rests. */
        function screenOf(machine) {
            const live = liveOf(machine), source = live?.width && live.dataset.running !== undefined ? live : machine.still;
            if (!source || source === machine.shown && live?.dataset.running !== 'true') return;
            machine.shown = source; painter.show(machine.solid, source);
        }
        const front = {x: 0, deep: 0, yaw: 0, dark: 0}, back = {...PARKED, dark: 1};

        /* poses: [[machine, {x, deep, yaw, dark}]]. Sideways and depth in metres, angle in degrees, dark 0 to 1; seen: the window. */
        function look(seen, poses, facing = null) {
            view = seen;
            const {unit, left, top} = seen, [x, y] = ROOM;
            const grow = Math.max(1, stage.clientWidth / unit / 3.1), at = (from, still) => still + (from - still) * grow; // a small machine in a wide window needs more wall
            room.style.transform = `translate(${((at(x, .2) - left) * unit).toFixed(2)}px, ${((at(y, 1.2) - top) * unit).toFixed(2)}px) scale(${(unit * grow / ROOM_DOTS).toFixed(5)})`;
            const list = [];
            for (const machine of machines.values()) {
                const pose = poses.find(([m]) => m === machine)?.[1], {layer, plate, sheet, solid} = machine, still = machine === facing;
                layer.classList.toggle('is-front', still); layer.classList.toggle('is-gone', !pose || !still && !solid);
                if (!pose || !sheet) continue;
                if (still) {
                    layer.style.zIndex = 120; layer.style.transform = `translate(${-left * unit}px, ${-top * unit}px)`;
                    const [w, h] = sheet.screen; plate.style.transform = `translate(${-w / 2 * unit}px, ${-h / 2 * unit}px)${machine.shrink < 1 ? ` scale(${machine.shrink})` : ''}`; plate.style.visibility = '';
                    continue;
                }
                if (!solid) continue;
                const camera = painter.lens({...sheet, height: seen.height}, sheet.camera), move = [pose.x, pose.deep, 0], [cx, , away] = sheet.camera, bearing = Math.atan2(cx, away) - Math.atan2(cx - pose.x, away + pose.deep);
                list.push({machine: solid, yaw: pose.yaw, seenAt: pose.yaw + bearing * 180 / Math.PI, move, dark: pose.dark * DIM, camera, deep: pose.deep});
                layer.style.zIndex = 60; plate.style.visibility = 'hidden'; screenOf(machine);
            }
            if (painter) painter.draw(list.sort((a, b) => b.deep - a.deep), [left, top, stage.clientWidth / unit, stage.clientHeight / unit]);
        }
        const follower = machine => { const list = [...machines.values()].filter(m => m.solid); return list.length > 1 ? list[(list.indexOf(machine) + 1) % list.length] : null; };
        function rest() {
            if (!current?.sheet) return;
            window.Arcade?.pixels?.snap(stage); // the glass counts from here
            parked = follower(current); spin.yaw = spin.speed = 0; spin.mode = '';
            look(current.window, [[current, front], ...(parked ? [[parked, back]] : [])], current);
            stage.classList.remove('is-turned'); copies(); if (stage.dataset.turns) fill();
        }

        /* ---------- Changing places ---------- */

        /* Brings another machine to the front. by: 1 from the right, -1 from the left, 0 at once. */
        function show(id, by) {
            finish?.();
            const next = machines.get(id), old = current;
            for (const machine of machines.values()) machine.shown = null;
            current = next;
            if (!sheets) return Promise.resolve();
            if (!next.sheet || !old || old === next || !by) { rest(); return Promise.resolve(); }
            return new Promise(done => {
                const smooth = !still.matches && near && old.solid && next.solid && stage.dataset.turns === 'ready';
                next.front.decode?.().catch(() => {}); // ready for the moment it takes over
                stage.dataset.turning = smooth ? 'turn' : 'fade'; cancelAnimationFrame(spin.frame); clearTimeout(spin.wait);
                let timer = 0;
                finish = () => { cancelAnimationFrame(turning); clearTimeout(timer); turning = 0; finish = null; delete stage.dataset.turning; rest(); done(); };
                if (!smooth) { timer = setTimeout(() => { rest(); stage.dataset.turning = 'back'; timer = setTimeout(() => finish?.(), 200); }, 180); return; }
                const from = view, to = next.window, H = stage.clientHeight, W = stage.clientWidth, bent = ((spin.yaw % 360) + 540) % 360 - 180;
                // Half way the camera steps back, so both machines and their reflections pass in full.
                const far = {unit: Math.max(H / 2.25, Math.min(from.unit, to.unit) * .46)}; far.left = .12 - W / far.unit / 2; far.top = .16 - H / far.unit / 2;
                const [away, home] = by > 0 ? ['left', 'right'] : ['right', 'left'];
                let began = 0;
                const frame = now => {
                    began = began || now;
                    const t = clamp((now - began) / TURN_TIME, 0, 1), e = eased(t);
                    if (t >= 1) { finish(); return; }
                    turning = requestAnimationFrame(frame);
                    const back = Math.sin(Math.PI * e) ** 1.5, blend = key => mixed(mixed(from[key], to[key], e), far[key], back);
                    const seen = {unit: Math.exp(mixed(mixed(Math.log(from.unit), Math.log(to.unit), e), Math.log(far.unit), back)), height: mixed(from.height, to.height, e)};
                    // Keep the point the camera looks at steady while the scale changes.
                    const middle = (v, axis) => axis ? v.top + H / v.unit / 2 : v.left + W / v.unit / 2, aim = axis => mixed(mixed(middle(from, axis), middle(to, axis), e), middle(far, axis), back);
                    seen.left = aim(0) - W / seen.unit / 2; seen.top = aim(1) - H / seen.unit / 2;
                    const pose = (way, s, more = 0) => { const [x, deep, yaw] = along(way, s); return {x, deep: Math.max(0, deep), yaw: yaw + more, dark: clamp(deep / PARKED.deep, 0, 1)}; };
                    look(seen, [[old, pose(away, e, bent * (1 - e))], [next, pose(home, 1 - e)]]);
                };
                turning = requestAnimationFrame(frame);
            });
        }

        /* ---------- Turning a machine by hand ---------- */

        const spin = {yaw: 0, speed: 0, goal: 0, mode: '', frame: 0, wait: 0, last: 0};
        let wished = 0; // a turn asked for before every side was there
        const canSpin = () => full(current) && painter && !turning && !finish;
        function turned() {
            stage.classList.add('is-turned');
            // On a phone, where the machine stands closer than it fits, one steps back to see it turn.
            const near = current.window, W = stage.clientWidth, H = stage.clientHeight; let seen = near;
            if (W < 560) {
                const t = clamp(Math.abs(((spin.yaw % 360) + 540) % 360 - 180) / 50, 0, 1), e = t * t * (3 - 2 * t), unit = Math.exp(mixed(Math.log(near.unit), Math.log(Math.min(near.unit, H / 2.32)), e)), {crown} = current.sheet;
                const x = mixed(near.left + W / near.unit / 2, .02, e), y = mixed(near.top + H / near.unit / 2, crown + 1.07, e);
                seen = {...near, unit, left: x - W / unit / 2, top: y - H / unit / 2};
            }
            look(seen, [[current, {...front, yaw: spin.yaw}], ...(parked ? [[parked, back]] : [])]);
        }
        function run(mode) { spin.mode = mode; clearTimeout(spin.wait); cancelAnimationFrame(spin.frame); spin.last = 0; spin.frame = requestAnimationFrame(roll); }
        function roll(now) {
            if (!canSpin()) return;
            const t = Math.min(.05, spin.last ? (now - spin.last) / 1000 : .016); spin.last = now;
            if (spin.mode === 'coast') { spin.yaw += spin.speed * t; spin.speed *= Math.exp(-2.4 * t); if (Math.abs(spin.speed) < 10) { turned(); goHome(900); return; } }
            else { // a soft spring without any swing past the goal
                const w = spin.mode === 'home' ? 4.2 : 9, d = spin.yaw - spin.goal, k = (spin.speed + w * d) * t, fall = Math.exp(-w * t);
                spin.yaw = spin.goal + (d + k) * fall; spin.speed = (spin.speed - w * k) * fall;
                if (Math.abs(spin.yaw - spin.goal) < .08 && Math.abs(spin.speed) < 1) { spin.yaw = spin.goal; if (spin.mode === 'home') { rest(); return; } turned(); goHome(6000); return; }
            }
            turned(); spin.frame = requestAnimationFrame(roll);
        }
        /* It always comes back to face the visitor, after a moment to look. */
        function goHome(after) {
            clearTimeout(spin.wait);
            spin.wait = setTimeout(() => { if (!canSpin()) return; spin.goal = Math.round(spin.yaw / 360) * 360; spin.speed = 0; if (still.matches) rest(); else run('home'); }, after);
        }
        const SIDES = ['Front', 'Right-hand side', 'Back', 'Left-hand side'];
        function stepTurn(by) {
            if (!canSpin()) { wished = by; return; }
            spin.goal = (spin.mode === 'step' || spin.mode === 'held' ? spin.goal : Math.round(spin.yaw / 15) * 15) + by;
            const side = ((Math.round(-spin.goal / 90) % 4) + 4) % 4; say(`${SIDES[side]} of the machine`);
            if (still.matches) { spin.yaw = spin.goal; spin.mode = 'held'; turned(); goHome(6000); } else run('step');
        }
        turner.addEventListener('click', () => stepTurn(-90));
        turner.addEventListener('keydown', event => { const by = {ArrowLeft: -15, ArrowRight: 15}[event.key]; if (by) { event.preventDefault(); event.stopPropagation(); stepTurn(by); } });

        let hold = null;
        const spot = event => { const b = stage.getBoundingClientRect(); return [(event.clientX - b.left) / view.unit + view.left, (event.clientY - b.top) / view.unit + view.top]; };
        const overMachine = ([x, y]) => { const {edge, crown} = current.sheet; return x > edge - .03 && x < -edge + .06 && y > crown - .03; };
        const overParked = ([x, y]) => parked && x > .42 && x < 1.3 && y > -.6;
        stage.addEventListener('pointerdown', event => {
            if (event.button || !view || !current?.sheet || event.target.closest('.arcade-turner')) return;
            const at = spot(event); hold = {id: event.pointerId, x: event.clientX, y: event.clientY, yaw: spin.yaw, machine: overMachine(at), parked: !overMachine(at) && overParked(at), on: false, trail: [[event.timeStamp, event.clientX]]};
            if (spin.mode === 'coast' || spin.mode === 'home') { cancelAnimationFrame(spin.frame); clearTimeout(spin.wait); spin.mode = 'held'; }
        });
        stage.addEventListener('pointermove', event => {
            if (!hold || event.pointerId !== hold.id) return;
            const dx = event.clientX - hold.x, dy = event.clientY - hold.y;
            if (!hold.on && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
                hold.on = true; stage.setPointerCapture?.(event.pointerId); stage.classList.add('is-held');
                if (hold.machine && canSpin()) { spin.mode = 'held'; clearTimeout(spin.wait); cancelAnimationFrame(spin.frame); }
            }
            if (!hold.on || !hold.machine) return;
            if (!canSpin()) { hold.x = event.clientX; hold.yaw = spin.yaw; return; } // it follows from where the hand is once it can
            hold.trail.push([event.timeStamp, event.clientX]); if (hold.trail.length > 6) hold.trail.shift();
            spin.yaw = hold.yaw + dx / current.window.unit / GRIP * 180 / Math.PI;
            if (!hold.asked) { hold.asked = true; requestAnimationFrame(() => { if (hold) hold.asked = false; if (canSpin() && spin.mode === 'held') turned(); }); }
        });
        const letGo = event => {
            if (!hold || event.pointerId !== hold.id) return;
            const was = hold; hold = null; stage.classList.remove('is-held');
            if (was.on) {
                const stop = click => { click.preventDefault(); click.stopPropagation(); }; // a drag is never a click
                stage.addEventListener('click', stop, {capture: true, once: true}); setTimeout(() => stage.removeEventListener('click', stop, true), 60);
            }
            if (was.machine) {
                if (!was.on) { if (spin.yaw) goHome(900); return; }
                const [t0, x0] = was.trail[0], [t1, x1] = was.trail.at(-1), fresh = event.timeStamp - t1 < 60 && t1 > t0;
                spin.speed = fresh ? clamp((x1 - x0) / (t1 - t0) * 1000 / current.window.unit / GRIP * 180 / Math.PI, -900, 900) : 0;
                if (still.matches) { goHome(1500); return; } run('coast');
            } else if (was.on && event.type === 'pointerup') { const dx = event.clientX - was.x; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); }
            else if (was.parked && event.type === 'pointerup') onPick(parked.game.id, 1);
        };
        const step = by => { const at = games.findIndex(g => g.id === current.game.id); onPick(games[(at + by + games.length) % games.length].id, by); };
        for (const type of ['pointerup', 'pointercancel']) stage.addEventListener(type, letGo);
        stage.addEventListener('dragstart', event => event.preventDefault());

        /* ---------- Parts to touch ---------- */

        const WAY = {'1,0': 'r', '-1,0': 'l', '0,-1': 'u', '0,1': 'd', '1,-1': 'ru', '-1,-1': 'lu', '1,1': 'rd', '-1,1': 'ld'};
        const facing = (dx, dy) => { const a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); return WAY[[Math.round(Math.cos(a * Math.PI / 4)), Math.round(Math.sin(a * Math.PI / 4))].map(v => v || 0).join()]; };
        /* Shows one pose of a part, or none: then the picture underneath is right. */
        function pose(machine, name, way) {
            const part = machine.parts[name]; if (!part || part.way === way) return;
            part.way = way; const n = part.ways.indexOf(way); part.el.style.visibility = n < 0 ? 'hidden' : '';
            if (n >= 0) part.el.style.backgroundPosition = part.ways.length > 1 ? `${n / (part.ways.length - 1) * 100}% 0` : '0 0';
        }
        function build(machine) {
            const {sheet, touch, layer} = machine, m = v => `calc(var(--metre) * ${v})`;
            for (const [name, {box, ways}] of Object.entries(sheet.parts || {})) {
                const el = document.createElement('i'); el.className = 'arcade-part'; el.setAttribute('aria-hidden', 'true');
                Object.assign(el.style, {left: m(box[0]), top: m(box[1]), width: m(box[2]), height: m(box[3]), backgroundImage: `url("${at(machine.game.id, `part-${name}.avif`)}")`, backgroundSize: `${ways.length * 100}% 100%`, visibility: 'hidden'});
                touch.before(el); machine.parts[name] = {el, ways, way: ''};
            }
            Object.keys(LABELS).filter(name => sheet.spots[name]).forEach((name, i) => {
                const button = document.createElement('button'), [x, y] = sheet.spots[name]; button.type = 'button'; button.dataset.part = name; button.tabIndex = i ? -1 : 0; button.setAttribute('aria-label', LABELS[name]);
                button.style.left = m(x); button.style.top = m(y); touch.append(button);
            });
            touch.addEventListener('keydown', event => {
                const by = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key]; if (!by) return;
                event.preventDefault(); event.stopPropagation();
                const all = [...touch.children], next = all[(all.indexOf(document.activeElement) + by + all.length) % all.length]; for (const b of all) b.tabIndex = b === next ? 0 : -1; next.focus();
            });
            touch.addEventListener('click', event => { const name = event.target.closest('button')?.dataset.part; if (name) use(machine, name); });
            layer.addEventListener('pointerdown', event => { const name = event.target.closest?.('.arcade-touch button')?.dataset.part; if (machine.parts[name]?.ways.includes('down')) pose(machine, name, 'down'); });
            addEventListener('pointerup', () => { for (const [name, part] of Object.entries(machine.parts)) if (part.way === 'down') pose(machine, name, ''); });
        }
        function use(machine, name) {
            const part = machine.parts[name];
            if (part?.ways.includes('down')) { pose(machine, name, 'down'); noise(900, 260, .05, .06, 'square'); setTimeout(() => pose(machine, name, ''), 130); }
            if (name === 'stick') { noise(300, 120, .05, .07); ['l', 'r', ''].forEach((way, i) => setTimeout(() => pose(machine, 'stick', way), i * 110)); }
            if (name === 'sign') { const lamp = machine.parts.lamp; if (lamp) { pose(machine, 'lamp', lamp.way ? '' : 'off'); noise(lamp.way ? 500 : 800, lamp.way ? 90 : 400, .04, .07, 'square'); say(lamp.way ? 'The lamp is off' : 'The lamp is on'); } }
            if (name === 'side') { noise(110, 45, .16, .3, 'sine'); machine.layer.classList.remove('is-knocked'); void machine.layer.offsetWidth; machine.layer.classList.add('is-knocked'); }
            if (name === 'coin') {
                if (stage.querySelector('.arcade-coin')) return;
                const coin = document.createElement('i'), [x, y] = machine.sheet.spots.coin; coin.className = 'arcade-coin'; coin.style.left = `calc(var(--metre) * ${x})`; coin.style.top = `calc(var(--metre) * ${y})`; machine.layer.append(coin);
                noise(1500, 1480, .07, .05, 'square', still.matches ? 0 : .42); noise(2000, 1990, .22, .05, 'square', still.matches ? .07 : .49);
                setTimeout(() => { coin.remove(); if (machine === current && !turning) onPlay(); }, still.matches ? 250 : 760);
            }
        }
        /* The glass ball turns after the pointer, slowly; the stick leans when a hand comes near. */
        let glance = 0;
        card.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || glance || !view || !near) return;
            const {clientX, clientY} = event;
            glance = setTimeout(() => {
                glance = 0; if (!current?.sheet || turning || hold?.on) return;
                const [x, y] = spot({clientX, clientY}), toward = (name, close, far) => { const s = current.sheet.spots[name]; if (!s) return ''; const dx = x - s[0], dy = y - s[1], d = Math.hypot(dx, dy); return d > close && d < far ? facing(dx, dy) : ''; };
                pose(current, 'eye', toward('eye', .16, 9)); pose(current, 'stick', toward('stick', .045, .3));
            }, 140);
        });
        card.addEventListener('pointerleave', () => { if (current) for (const name of ['eye', 'stick']) pose(current, name, ''); });

        /* ---------- Loading ---------- */

        const at = (id, file) => `${folder}${id}/${file}?v=${VERSION}`;
        const got = async (url, kind) => { const response = await fetch(url); if (!response.ok) throw new Error(`Missing: ${url}`); return response[kind](); };
        function give(error) { if (dead) return; dead = true; finish?.(); clearInterval(shining); cancelAnimationFrame(spin.frame); clearTimeout(spin.wait); for (const watcher of watchers) watcher.disconnect(); unwatch(); stage.replaceWith(...[...machines.keys()].map(hostFor).filter(Boolean)); card.classList.remove('has-cabinets'); fail(error); console.warn('The arcade machines could not be shown.', error); }
        async function loadSheets() {
            const first = current;
            await Promise.all([...machines.values()].map(async machine => {
                const {id} = machine.game, sheet = await got(at(id, 'cabinet.json'), 'json');
                machine.plate.style.backgroundImage = `url("${at(id, 'still.webp')}")`; picture(at(id, 'still.webp')).then(image => { machine.still = image; if (parked === machine && !finish) rest(); }).catch(() => {});
                if (machine === first) { machine.front.src = (await picture(at(id, 'rest.avif'))).src; await machine.front.decode?.().catch(() => {}); }
                machine.sheet = sheet;
            }));
            if (dead) return;
            ratio = devicePixelRatio || 1; sheets = true; fitHosts(); rest(); stage.classList.add('is-ready');
            picture(`${folder}room.webp?v=${VERSION}`).then(image => { room.style.backgroundImage = `url("${image.src}")`; }).catch(() => {}); // a plain dark room will do
            await Promise.all([...machines.values()].filter(m => m !== first).map(async machine => { machine.front.src = (await picture(at(machine.game.id, 'rest.avif'))).src; }));
            if (near) loadTurns();
        }
        /* Pictures are kept as they came. The machine in front has every side on the graphics chip before it can be turned, so that nothing
           arrives late and jumps; the one behind keeps only the sides it shows there and on its way to the front. */
        const NEARBY = 4, beside = (machine, i) => Math.min(i, machine.solid.views.length - i) <= NEARBY;
        const full = machine => !!machine?.solid && machine.solid.views.every(view => view.picture);
        async function unpack(machine, index) {
            const {solid, files} = machine, side = solid.views[index]; if (side.picture || side.busy || !files.has(index)) return;
            side.busy = true;
            try { const image = await createImageBitmap(files.get(index)); if (!dead && painter) painter.add(solid, index, image); image.close(); } finally { side.busy = false; }
        }
        let filling = null;
        async function fill() { // one side per frame, and none while something moves
            const machine = current; if (!machine?.solid || filling === machine || !painter || full(machine) && stage.dataset.full === machine.game.id) return;
            const off = i => Math.min(i, machine.solid.views.length - i);
            filling = machine;
            try {
                for (const other of machines.values()) if (other !== machine && other.solid) painter.drop(other.solid, i => beside(other, i));
                for (const i of machine.solid.views.map((view, i) => i).sort((a, b) => off(a) - off(b))) {
                    while (finish && !dead) await new Promise(requestAnimationFrame);
                    if (dead || !painter || current !== machine) return;
                    if (machine.solid.views[i].picture) continue;
                    await unpack(machine, i); await new Promise(requestAnimationFrame);
                }
            } finally { if (filling === machine) filling = null; }
            if (!full(machine) || current !== machine) return;
            stage.classList.add('has-turner'); stage.dataset.full = machine.game.id; const by = wished; wished = 0; if (by) stepTurn(by);
        }
        let turnsAsked = false;
        async function loadTurns() {
            if (turnsAsked || !sheets || navigator.connection?.saveData) return;
            turnsAsked = true;
            try {
                painter = window.ArcadeMachine?.create(canvas); if (!painter) return;
                canvas.addEventListener('webglcontextlost', () => { painter = null; for (const m of machines.values()) m.solid = null; if (!dead) { finish?.(); rest(); } });
                for (const machine of machines.values()) build(machine);
                await Promise.all([...machines.values()].map(async machine => {
                    const {id} = machine.game, [data, face] = await Promise.all([got(at(id, 'machine.bin'), 'arrayBuffer'), got(at(id, 'rest.avif'), 'blob')]);
                    machine.files.set(0, face); const solid = painter.machine(machine.sheet, data); solid.owner = machine;
                    const image = await createImageBitmap(face); painter.add(solid, 0, image); image.close(); machine.solid = solid;
                }));
                if (dead || !painter) return;
                if (!finish) rest();
                // Then all the other sides, the ones near the front first, four at a time, so that they never hold up the game.
                const jobs = [...machines.values()].flatMap(machine => machine.sheet.turn.map((s, i) => [machine, i, s])).filter(([, i]) => i).sort((a, b) => Math.min(a[2].yaw, 360 - a[2].yaw) - Math.min(b[2].yaw, 360 - b[2].yaw));
                const work = async () => { for (let job; (job = jobs.shift());) { const [machine, i, {file}] = job; machine.files.set(i, await got(at(machine.game.id, file), 'blob')); if (beside(machine, i)) await unpack(machine, i); } };
                await Promise.all([work(), work(), work(), work()]); while (!dead && painter && !full(current)) { await fill(); await new Promise(requestAnimationFrame); } // again when another game came to the front meanwhile
                stage.dataset.turns = 'ready';
            } catch (error) { console.warn('The arcade machines cannot turn.', error); } // they still change places with a plain fade
        }

        let asked = false;
        const watchers = [
            // The machine itself comes well before the card does, its other sides once it is on screen.
            new IntersectionObserver(entries => { if (!asked && entries.at(-1).isIntersecting) { asked = true; loadSheets().catch(give); } }, {rootMargin: '1400px 0px'}),
            new IntersectionObserver(entries => { near = entries.at(-1).isIntersecting; copies(); if (near) loadTurns(); else { finish?.(); if (spin.mode) { cancelAnimationFrame(spin.frame); clearTimeout(spin.wait); rest(); } } })
        ];
        for (const watcher of watchers) watcher.observe(stage);
        const unwatch = window.Arcade.watchSize(() => { setHeight(); if (!sheets || !stage.clientWidth) return; finish?.(); cancelAnimationFrame(spin.frame); clearTimeout(spin.wait); ratio = devicePixelRatio || 1; fitHosts(); rest(); }, stage);

        /* Once a second the buttons and the deck take on the colour of what the game shows. */
        const sip = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); sip.canvas.width = sip.canvas.height = 4;
        const shining = setInterval(() => {
            const source = near && !turning && !document.hidden && current?.sheet && liveOf(current);
            if (!source?.width) return;
            sip.drawImage(source, 0, 0, 4, 4);
            const d = sip.getImageData(0, 0, 4, 4).data, sum = [0, 0, 0];
            for (let i = 0; i < d.length; i++) if (i % 4 < 3) sum[i % 4] += d[i];
            const high = Math.max(...sum, 1), low = Math.min(...sum); // the hue at full strength: the skies themselves are dark
            current.light.style.color = `rgb(${sum.map(v => Math.round(60 + 195 * (v - low * .8) / (high - low * .8 || 1))).join()})`;
        }, 1000);

        return {
            show,
            adopt(id) { adopt(machines.get(id)); }
        };
    }
    return {create, mini: (folder, id) => `${folder}${id}/mini.webp?v=${VERSION}`};
})();
