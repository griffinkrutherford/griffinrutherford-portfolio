/*
 * The two (or more) arcade machines on the homepage card. js/arcade.js decides which game is up; this file shows it.
 *
 * Every machine is a folder of pictures rendered by tools/arcade-cabinets: images/arcade/<game id>/
 *   cabinet.json   where the glass is in every picture, in metres on the plane of the glass, from its middle, y down
 *   rest.avif      the machine facing the visitor; its glass is see-through, so the game's own canvas lies behind it
 *   turn-NN.avif   the machine turning, loaded when the card is on screen
 *   still.webp     what the screen shows before the game runs, mini.webp the machine for the start screens
 * At rest the glass is an exact rectangle, so the game keeps whole pixels. While the machine turns, the picture is
 * pinned to the four corners Blender reports. If anything is missing, create() calls `fail` and the plain card returns.
 */
window.ArcadeCabinets = (function () {
    'use strict';
    const VERSION = '1', TURN_TIME = 1150, PARKED = {x: .66, deep: .8, yaw: -24}, DIM = .55;
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const mixed = (a, b, t) => a + (b - a) * t, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const eased = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
    const picture = src => new Promise((done, fail) => { const image = new Image(); image.onload = () => done(image); image.onerror = () => fail(new Error(`No picture ${src}`)); image.decoding = 'async'; image.src = src; });

    /* The matrix that lays a w x h box over four corners (top left, then clockwise). */
    function pin(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
        const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
        const g = (dx3 * dy2 - dx2 * dy3) / d, k = (dx1 * dy3 - dx3 * dy1) / d;
        return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map(v => +v.toFixed(7)).join()})`;
    }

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

    /*
     * card      the element with the arrows, the stage and the buttons
     * before    the stage goes in front of this element
     * games     [{id, screen: [w, h], biggest(ratio)}] in the order of the arrows
     * hostFor   gives the element the game draws in; it lives behind the glass from now on
     */
    function create({card, before, games, folder, hostFor, onPick, fail}) {
        const stage = document.createElement('div'); stage.className = 'arcade-stage';
        stage.innerHTML = '<div class="arcade-room" aria-hidden="true"></div>';
        before.before(stage); card.classList.add('has-cabinets');
        const room = stage.firstChild, machines = new Map();
        let current = null, parked = null, view = null, turning = 0, finish = null, sheets = null, near = false, dead = false, ratio = 1;

        for (const game of games) {
            const layer = document.createElement('div'), plate = document.createElement('div'), canvas = document.createElement('canvas'), front = new Image(), light = document.createElement('i'), hit = document.createElement('div');
            layer.className = 'arcade-machine'; layer.dataset.machine = game.id; plate.className = 'arcade-plate'; canvas.className = 'arcade-turn'; front.className = 'arcade-front'; light.className = 'arcade-light'; hit.className = 'arcade-hit';
            front.alt = ''; for (const el of [canvas, front, light]) el.setAttribute('aria-hidden', 'true');
            layer.append(plate, canvas, front, light, hit); stage.append(layer);
            const machine = {game, layer, plate, canvas, ctx: canvas.getContext('2d'), front, light, sheet: null, frames: [], drawn: '', pose: null};
            hit.addEventListener('click', () => { if (machine === parked) onPick(game.id); });
            machines.set(game.id, machine);
        }
        const adopt = machine => { const host = hostFor(machine.game.id); if (host && host.parentElement !== machine.plate) machine.plate.append(host); };

        /* ---------- How much of the machine fits ---------- */

        /* The window onto the plane of the glass for one machine: pixels per metre and the metres at the left and top edge. */
        function windowFor(machine) {
            const {sheet, game} = machine, W = stage.clientWidth, H = stage.clientHeight, [w, h] = game.screen, step = 1 / ratio, metre = w / sheet.screen[0];
            const small = W < 560, unit = k => k * step * metre;
            // The largest whole-number size that still shows the marquee and the deck, but never a tiny game.
            let k = Math.max(1, Math.floor(game.biggest(ratio)));
            while (k > 1 && (unit(k) * (sheet.screen[0] + .07) > W || H / unit(k) < sheet.screen[1] + .03 || (H / unit(k) < .9 && (k - 1) * step >= 1.3))) k--;
            const size = unit(k), wide = W / size, tall = H / size, [bx, by, bw] = sheet.rest.box, crown = sheet.crown - .02, sign = sheet.spots.sign[1] - .012, deck = .56;
            const top = tall > deck - crown ? crown - (tall - deck + crown) * .3 : Math.max(clamp(deck - tall, crown, sign), sheet.screen[1] / 2 + .012 - tall); // rather less of the name than less of the game
            // Close up, the name reaches further to the left than the glass does.
            const spare = (wide - sheet.screen[0]) / 2 - .02, left = small || wide < .8 ? -wide / 2 - clamp(spare, 0, .05) : sheet.edge - .035 - Math.max(0, wide - .85) * .16;
            const snap = v => Math.round(v * size * ratio) / ratio / size; // the game's pixels start on the display's pixels
            return {k, unit: size, left: snap(left + sheet.screen[0] / 2) - sheet.screen[0] / 2, top: snap(top + sheet.screen[1] / 2) - sheet.screen[1] / 2, height: sheet.height};
        }
        function fitHosts() {
            for (const machine of machines.values()) {
                if (!machine.sheet) continue;
                machine.window = windowFor(machine); adopt(machine);
                const [w, h] = machine.game.screen, size = machine.window.k / ratio;
                machine.plate.style.width = `${w * size}px`; machine.plate.style.height = `${h * size}px`;
                // Half a pixel to spare, so that rounding never costs the game a whole size.
                machine.plate.style.setProperty('--wide', `${w * size + .5}px`); machine.box = [w * size, h * size];
            }
        }

        /* ---------- Putting machines in the room ---------- */

        /* Nearest rendered angles, blended: `lighter` on an empty canvas adds the two shares exactly. */
        function drawTurn(machine, yaw, dark) {
            const {sheet, frames, canvas, ctx} = machine, turn = sheet.turn, first = turn[0].yaw, gap = turn[1].yaw - first;
            const f = clamp((yaw - first) / gap, 0, turn.length - 1), i = Math.min(turn.length - 2, Math.floor(f)), share = f - i, key = `${f.toFixed(2)}|${dark.toFixed(2)}`;
            const corners = turn[i].corners.map((c, n) => [mixed(c[0], turn[i + 1].corners[n][0], share), mixed(c[1], turn[i + 1].corners[n][1], share)]);
            if (machine.drawn !== key) {
                const [x, y, w, h] = sheet.bounds, res = sheet.dots;
                if (canvas.width !== Math.ceil(w * res)) { canvas.width = Math.ceil(w * res); canvas.height = Math.ceil(h * res); }
                ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.globalCompositeOperation = 'lighter';
                let whole = true;
                for (const [n, alpha] of [[i, 1 - share], [i + 1, share]]) {
                    if (alpha < .004) continue;
                    if (!frames[n]) { whole = false; continue; }
                    const b = turn[n].box; ctx.globalAlpha = alpha; ctx.drawImage(frames[n], (b[0] - x) * res, (b[1] - y) * res, b[2] * res, b[3] * res);
                }
                ctx.globalAlpha = dark; ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = '#04020c'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.globalAlpha = 1;
                machine.drawn = whole ? key : '';
            }
            return corners;
        }
        /* pose: sideways and depth in metres, angle in degrees, dark 0 to 1. Everything else follows from the camera. */
        function place(machine, pose, seen) {
            const {sheet, layer, canvas, front, plate} = machine, [fx, fy] = sheet.foot, lift = sheet.height - seen.height, cos = Math.cos(sheet.lean), sin = Math.sin(sheet.lean);
            const deep = pose.deep * cos - lift * sin, up = pose.deep * sin + lift * cos, scale = sheet.away / (sheet.away + deep), own = machine.window.unit;
            const x = (fx + (pose.x - fx) * scale - seen.left) * seen.unit, y = (fy + (-up - fy) * scale - seen.top) * seen.unit, size = scale * seen.unit / own;
            layer.style.transform = `translate(${+x.toFixed(4)}px, ${+y.toFixed(4)}px)${Math.abs(size - 1) < 1e-6 ? '' : ` scale(${size.toFixed(5)})`}`;
            layer.style.zIndex = String(100 - Math.round(pose.deep * 40));
            const facing = !pose.yaw && !pose.deep && !turning, corners = facing ? null : drawTurn(machine, pose.yaw, pose.dark * DIM);
            layer.classList.toggle('is-front', facing);
            const set = (el, [left, top, w, h]) => { el.style.left = `${left * own}px`; el.style.top = `${top * own}px`; el.style.width = `${w * own}px`; el.style.height = `${h * own}px`; };
            if (machine.sized !== own) { machine.sized = own; set(canvas, sheet.bounds); set(front, sheet.rest.box); layer.style.setProperty('--metre', `${own}px`); }
            const [w, h] = machine.box;
            plate.style.transform = facing ? `translate(${-w / 2}px, ${-h / 2}px)` : pin(w, h, corners.map(([cx, cy]) => [cx * own, cy * own]));
            plate.style.setProperty('--dark', (pose.dark * DIM).toFixed(3));
            machine.pose = pose;
        }
        function look(seen) {
            view = seen;
            const [x, y, w, h] = ROOM;
            // The wall is far away, so it moves less than the machines do.
            room.style.transform = `translate(${((x - seen.left) * seen.unit).toFixed(2)}px, ${((y - seen.top) * seen.unit).toFixed(2)}px) scale(${(seen.unit / ROOM_DOTS).toFixed(5)})`;
        }
        const ROOM = [-1.5, -.95, 3.4, 2.7], ROOM_DOTS = 520; // where the picture of the room lies, and its pixels per metre
        room.style.width = `${ROOM[2] * ROOM_DOTS}px`; room.style.height = `${ROOM[3] * ROOM_DOTS}px`;

        const front = {x: 0, deep: 0, yaw: 0, dark: 0}, back = {...PARKED, dark: 1};
        const follower = machine => { const list = [...machines.values()].filter(m => m.sheet); return list.length > 1 ? list[(list.indexOf(machine) + 1) % list.length] : null; };
        function rest() {
            if (!current?.sheet) return;
            look(current.window);
            parked = follower(current);
            for (const machine of machines.values()) {
                const shown = machine === current || machine === parked;
                machine.layer.classList.toggle('is-gone', !shown); machine.layer.classList.toggle('is-parked', machine === parked);
                if (shown && machine.sheet) place(machine, machine === current ? front : back, current.window);
            }
        }

        /* ---------- Turning ---------- */

        const ready = machine => machine.sheet && machine.frames.filter(Boolean).length >= machine.sheet.turn.length;
        /* Brings another machine to the front. by: 1 from the right, -1 from the left, 0 at once. */
        function show(id, by) {
            finish?.();
            const next = machines.get(id), old = current;
            current = next;
            if (!sheets) return Promise.resolve();
            if (!old || old === next || !by) { rest(); return Promise.resolve(); }
            return new Promise(done => {
                const smooth = !still.matches && near && ready(old) && ready(next);
                stage.dataset.turning = smooth ? 'turn' : 'fade';
                let timer = 0;
                finish = () => { cancelAnimationFrame(turning); clearTimeout(timer); turning = 0; finish = null; delete stage.dataset.turning; rest(); done(); };
                if (!smooth) { timer = setTimeout(() => { rest(); stage.dataset.turning = 'back'; timer = setTimeout(() => finish?.(), 200); }, 180); return; }
                const from = view, to = next.window, H = stage.clientHeight, W = stage.clientWidth;
                // Half way the camera steps back, so both machines and their reflections pass in full.
                const far = {unit: Math.max(H / 2.25, Math.min(from.unit, to.unit) * .46)}; far.left = .12 - W / far.unit / 2; far.top = .16 - H / far.unit / 2;
                const [away, home] = by > 0 ? ['left', 'right'] : ['right', 'left'];
                for (const machine of machines.values()) { machine.layer.classList.toggle('is-gone', machine !== old && machine !== next); machine.layer.classList.remove('is-parked'); }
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
                    look(seen);
                    const pose = (way, s) => { const [x, deep, yaw] = along(way, s); return {x, deep: Math.max(0, deep), yaw, dark: clamp(deep / PARKED.deep, 0, 1)}; };
                    place(old, pose(away, e), seen); place(next, pose(home, 1 - e), seen);
                };
                turning = requestAnimationFrame(frame);
            });
        }

        /* ---------- Loading ---------- */

        const at = (id, file) => `${folder}${id}/${file}?v=${VERSION}`;
        function give(error) { if (dead) return; dead = true; finish?.(); clearInterval(shining); for (const watcher of watchers) watcher.disconnect(); stage.replaceWith(...[...machines.keys()].map(hostFor).filter(Boolean)); card.classList.remove('has-cabinets'); fail(error); console.warn('The arcade machines could not be shown.', error); }
        async function loadSheets() {
            const list = [...machines.values()];
            await Promise.all(list.map(async machine => {
                const {id} = machine.game, response = await fetch(at(id, 'cabinet.json'));
                if (!response.ok) throw new Error(`No cabinet for ${id}`);
                const sheet = await response.json(), boxes = sheet.turn.map(s => s.box), left = Math.min(...boxes.map(b => b[0])), top = Math.min(...boxes.map(b => b[1]));
                sheet.bounds = [left, top, Math.max(...boxes.map(b => b[0] + b[2])) - left, Math.max(...boxes.map(b => b[1] + b[3])) - top];
                const beside = nearest(sheet, PARKED.yaw), first = machine === current;
                machine.plate.style.backgroundImage = `url("${at(id, 'still.webp')}")`;
                const [rested, turned] = await Promise.all([picture(at(id, 'rest.avif')), first ? null : picture(at(id, sheet.turn[beside].file))]);
                await rested.decode?.().catch(() => {});
                machine.front.src = rested.src; if (turned) machine.frames[beside] = turned;
                machine.sheet = sheet;
            }));
            if (dead) return;
            ratio = devicePixelRatio || 1; sheets = true; fitHosts(); rest(); stage.classList.add('is-ready');
            picture(`${folder}room.webp?v=${VERSION}`).then(image => { room.style.backgroundImage = `url("${image.src}")`; }).catch(() => {}); // a plain dark room will do
            if (near) loadTurns();
        }
        const nearest = (sheet, yaw) => sheet.turn.reduce((best, s, i) => Math.abs(s.yaw - yaw) < Math.abs(sheet.turn[best].yaw - yaw) ? i : best, 0);
        let turnsAsked = false;
        /* The angles, four at a time, so that they never hold up the game. */
        async function loadTurns() {
            if (turnsAsked || !sheets || still.matches || navigator.connection?.saveData) return;
            turnsAsked = true;
            const jobs = [...machines.values()].flatMap(machine => machine.sheet.turn.map((s, i) => [machine, i, s.file]));
            const work = async () => { for (let job; (job = jobs.shift());) { const [machine, i, file] = job; if (!machine.frames[i]) { const image = await picture(at(machine.game.id, file)); machine.frames[i] = window.createImageBitmap ? await createImageBitmap(image) : image; } } };
            // Without them the machines change places with a plain fade.
            await Promise.all([work(), work(), work(), work()]).then(() => { stage.dataset.turns = 'ready'; if (!turning && !finish) for (const m of machines.values()) m.drawn = ''; }, () => {});
        }

        let asked = false;
        const watchers = [
            // The machines themselves come well before the card does, the angles once it is on screen.
            new IntersectionObserver(entries => { if (!asked && entries.at(-1).isIntersecting) { asked = true; loadSheets().catch(give); } }, {rootMargin: '1400px 0px'}),
            new IntersectionObserver(entries => { near = entries.at(-1).isIntersecting; if (near) loadTurns(); else finish?.(); }),
            new ResizeObserver(() => { if (!sheets || !stage.clientWidth) return; finish?.(); ratio = devicePixelRatio || 1; fitHosts(); rest(); })
        ];
        for (const watcher of watchers) watcher.observe(stage);

        /* Once a second the buttons and the deck take on the colour of what the game shows. */
        const sip = document.createElement('canvas').getContext('2d', {willReadFrequently: true}); sip.canvas.width = sip.canvas.height = 4;
        const shining = setInterval(() => {
            const source = near && !turning && !document.hidden && current?.sheet && current.plate.querySelector('canvas');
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
