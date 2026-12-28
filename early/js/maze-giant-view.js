/*
 * Giant bosses, each in a maze that is built around it: a block of its plan is a hall (js/maze-places.js: hall), and there it stands, on a floor that
 * runs away into the distance. No street and no coin lies in the hall, so nothing is ever behind the giant. In the streets there is only what it sends out
 * (js/maze-boss-view.js); the rules know nothing of the giant itself: it shows what happens to its messenger.
 *   ready(key)   paints ahead, in a worker      back(c, game, time)   hall and giant      light(n, game, time)   what the dark leaves of them
 */
window.addMazeGiants = function (kit, skin, address) {
    'use strict';
    const {still} = kit, TILE = 10, BREATHS = 8, {round, floor, min, max, abs, sin, cos, sqrt, PI} = Math, INK = '#170c20';
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hash = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
    /* breath: seconds for one. veil: shade over it, so that so much detail on the move does not flicker. sway: how many pixels up and down. */
    const GIANTS = {mothership: {breath: 4.8, veil: .14, sway: 2, floor: loft}, desk: {breath: 6.4, veil: .1, sway: 0, stands: true, rim: ['#b8d2c8', '#74999a', '#33505a'], floor: lobby},
        everything: {art: 'house', breath: 5.6, veil: .12, sway: 0, stands: true, rim: ['#f2b63c', '#a5681f', '#612438'], floor: yard, hall: {wide: [7, 2, 13, 11], tall: [2, 2, 13, 11]}, form: game => game.finale.phase === 0 ? game.finale.form : 0}}; // js/maze-finale.js: while it wears bodies
    const sets = {}, waiting = new Map(); let worn = false, worker, asked = 0, halls = null;

    function hire() { // without a worker the page paints between two frames
        if (worker !== undefined) return worker;
        try { worker = new Worker(address); worker.onmessage = ({data: {id, board}}) => { waiting.get(id)?.(board); waiting.delete(id); }; worker.onerror = () => { worker = null; const left = [...waiting.values()]; waiting.clear(); left.forEach(done => done(null)); }; } catch (error) { worker = null; }
        return worker;
    }
    const board = job => new Promise(done => { if (hire()) { const id = ++asked; waiting.set(id, done); worker.postMessage({id, ...job}); } else setTimeout(() => done(null), 16); }).then(one => one || new Promise(done => setTimeout(() => done(window.MazeGiantArt.render(job.name, job.moment, {worn: job.worn, torn: job.torn})), 8)));
    function ready(key, form = 1) {
        const one = GIANTS[key]; if (!one) return null; const name = one.art || key, id = `${key}${worn ? 2 : 1}${form}`; if (sets[id]) return sets[id];
        const {w, h} = window.MazeGiantArt.ALL[name], set = sets[id] = {w, h, calm: [], act: [], hurt: [], foil: []}, jobs = [];
        const want = (kind, n, moment, torn = -1) => jobs.push({kind, n, name, moment: {...moment, form}, torn, worn});
        for (let n = 0; n < BREATHS; n++) want('calm', n, {p: n / BREATHS, mood: 'calm'}); want('hurt', 0, {mood: 'hurt'}); [0, .4, .75].forEach((torn, n) => want('foil', n, {mood: 'hurt'}, torn)); for (let n = 0; n < BREATHS; n++) want('act', n, {p: n / BREATHS, mood: 'act'});
        for (const {kind, n, ...job} of jobs) board(job).then(({w, h, data}) => { const c = canvasOf(w, h), x = c.getContext('2d'); x.putImageData(new ImageData(data, w, h), 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = kind === 'foil' ? min(.6, one.veil + .14) : one.veil; x.fillStyle = INK; x.fillRect(0, 0, w, h); set[kind][n] = c; });
        return set;
    }

    /* ---------- Halls ---------- */

    /* The far end of the wardrobe: boards that run away under her, and rails of coats on both sides, smaller the farther they hang. */
    function loft(c, w, h) {
        const put = (x, y, a, b, ink) => { c.fillStyle = ink; c.fillRect(round(x), round(y), round(a), round(b)); }, mid = w / 2, line = round(h * .46);
        put(0, 0, w, line, '#1a0f20'); for (let y = line - 34; y < line; y++) { const far = (line - y) / 34, wide = w * .5 * (1 - far * far); if (hash(y, 3) > far * .6) put(mid - wide / 2, y, wide, 1, y > line - 12 ? '#3b2331' : '#2a1828'); } // light from somewhere behind
        for (let y = line; y < h; y++) { const d = y - line + 2, z = 1300 / d, near = d / (h - line); for (let x = 0; x < w; x++) { const u = (x + .5 - mid) * z / 26 + 900, plank = floor(u / 11), seam = u - plank * 11 < max(.6, z / 26), tone = hash(plank, 1), joint = floor((z + hash(plank, 2) * 40) / 18) !== floor((1300 / (d + 1) + hash(plank, 2) * 40) / 18); put(x, y, 1, 1, seam || joint ? near > .5 ? '#402820' : '#2e1b24' : near > .62 ? tone > .5 ? '#6a4833' : '#5f402f' : near > .3 ? tone > .5 ? '#53372b' : '#4a3029' : tone > .5 ? '#3e272b' : '#36212a'); } }
        /* Coats: shoulders, a fold or two, a hem that is not straight. The nearest are half out of the picture. */
        const COATS = [['#33244f', '#4a3370', '#65498c'], ['#1f3f3c', '#2f5a52', '#467a6a'], ['#542434', '#7a3440', '#9a4a52'], ['#553c20', '#7a5a2c', '#9c7838'], ['#24395e', '#33507f', '#4a6c9c']];
        for (let k = 9; k >= 0; k--) for (const side of [-1, 1]) {
            const z = 1.12 + k * .42, x = mid + side * (mid + 3) / z, top = line - (line - 12) / z, foot = line + (h - line) * .34 / z, wide = 21 / z, [dark, body, lit] = COATS[(k * 2 + (side > 0 ? 1 : 0)) % 5], n = round(foot - top), dim = min(.72, k * .1);
            for (let j = 0; j < n; j++) { const q = j / n, a = wide / 2 * (q < .1 ? .3 + q * 6 : .92 + .16 * sin(q * 3)), y = round(top) + j; put(x - a - 1, y, a * 2 + 2, 1, INK); put(x - a, y, a * 2, 1, body); put(side > 0 ? x - a : x + a * .45, y, a * .55, 1, lit); put(side > 0 ? x + a * .4 : x - a, y, a * .6, 1, dark); if (q > .25 && z < 3) put(x + a * .1 * sin(q * 7), y, 1, 1, dark); }
            for (let i = -wide / 2; i < wide / 2; i += 3) if (hash(k, round(i) + side) > .45) put(x + i, round(top) + n, 2, 1, INK);
            c.globalAlpha = dim; put(x - wide / 2 - 2, top - 1, wide + 4, n + 3, '#1a0f20'); c.globalAlpha = 1; put(x, top - 3, 1, 3, '#a8824e');
        }
    }
    /* Her waiting room, with the lights on: it lies still, for she sits in it. */
    function lobby(c, w, h) { window.createMazeDepth(w, h, {...skin.lobby, horizon: .4, fog: '#1d1530', inks: ['#5b4c7e', '#42355f', '#6f5f94', '#a8566a', '#ab8656', '#5c9492', '#43707c', '#9a6692', '#6c4a74', '#cdb68c']})(c, 0); }
    /* A street of its own work, all the way to the horizon: cobbles, and on both sides houses that nobody has moved into yet. */
    function yard(c, w, h) {
        const put = (x, y, a, b, ink) => { c.fillStyle = ink; c.fillRect(round(x), round(y), round(a), round(b)); }, mid = w / 2, line = round(h * .5);
        for (let y = 0; y < line; y++) { const q = y / line; put(0, y, w, 1, q < .3 ? '#150c26' : q < .55 ? '#1e1234' : q < .75 ? '#2c1a42' : q < .9 ? '#40244e' : '#5a3256'); } for (let k = 0; k < 26; k++) put(hash(k, 2) * w, hash(k, 9) * line * .6, 1, 1, k % 4 ? '#6a5484' : '#c8b4d8');
        const SETTS = ['#382848', '#443054', '#52385e', '#624468']; for (let y = line; y < h; y++) { const d = y - line + 2, z = 1500 / d, near = d / (h - line); for (let x = 0; x < w; x++) { const v = z / 7, row = floor(v), u = (x + .5 - mid) * z / 90 / 7 + 400 + row % 2 * .5, stone = floor(u), seam = near > .16 && (u - stone < .14 || v - row < .16); put(x, y, 1, 1, seam ? '#241830' : SETTS[min(3, floor(hash(stone, row) * 2.4 + near * 1.4))]); } }
        const FRONTS = [['#5c2c44', '#7c3c50', '#30406a'], ['#2c4a5c', '#3c6470', '#6a3038'], ['#6c5444', '#8c7054', '#3c2c58'], ['#443464', '#5c4880', '#28505a']];
        for (let k = 7; k >= 0; k--) for (const side of [-1, 1]) {
            const z = 1.05 + k * .5, x = mid + side * (mid + 5) / z, wide = 34 / z, top = line - (30 + hash(k, side) * 14) / z, foot = line + (h - line) * .4 / z, [body, lit, roof] = FRONTS[(k + (side > 0 ? 2 : 0)) % 4], a = x - wide / 2, tall = foot - top;
            put(a - 1, top - 1, wide + 2, tall + 2, INK); put(a, top, wide, tall, body); put(side > 0 ? a : a + wide * .7, top, wide * .3, tall, lit); const peak = round(12 / z); for (let j = 0; j < peak; j++) { const e = (j + 1) / peak; put(x - wide * .56 * e - 1, top - peak + j, wide * 1.12 * e + 2, 1, INK); put(x - wide * .56 * e, top - peak + j, wide * 1.12 * e, 1, roof); }
            if (wide > 6) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) put(a + wide * (.2 + i * .4), top + tall * (.16 + j * .3), max(1, wide * .16), max(1, tall * .13), hash(k * 4 + j, i + side) > .72 ? '#d89a50' : '#1c1028'); put(x - wide * .1, foot - tall * .24, wide * .22, tall * .24, '#1c1028');
            c.globalAlpha = min(.6, k * .1); put(a - 2, top - peak - 1, wide + 4, tall + peak + 3, '#40244e'); c.globalAlpha = 1;
        }
    }
    /* An opening in the back of the wardrobe: dark all round, worn wood in front, where one could step in. */
    function hallOf(maze, spec, rect) {
        if (halls?.maze === maze && halls.spec === spec) return halls; const [x, y, w, h] = rect.map(v => v * TILE), picture = canvasOf(w, h), c = picture.getContext('2d'), inner = canvasOf(w - 4, h - 6); spec.floor?.(inner.getContext('2d'), w - 4, h - 6);
        const cut = [6, 4, 3, 2, 1, 1]; for (let j = 0; j < h; j++) { const e = cut[j] || cut[h - 1 - j] || 0; c.fillStyle = INK; c.fillRect(e, j, w - e * 2, 1); } c.save(); c.beginPath(); for (let j = 2; j < h - 4; j++) { const e = 2 + (cut[j - 2] || 0); c.rect(e, j, w - e * 2, 1); } c.clip(); c.drawImage(inner, 2, 2); c.restore();
        for (const [j, ink] of [4, 3, 2].map((j, k) => [j, (spec.rim || ['#a87a4a', '#7a5638', '#573c2d'])[k]])) { c.fillStyle = ink; c.fillRect(4, h - j, w - 8, 1); } c.fillStyle = INK; for (let k = 9; k < w - 9; k += 17 + round(hash(k, 5) * 9)) c.fillRect(k, h - 4, 1, 3);
        return halls = {maze, spec, picture, x, y, w, h, act: 0};
    }
    const place = game => { const spec = GIANTS[game.stage.boss?.key], hall = spec?.hall || game.stage.lair?.hall; if (spec?.form && !spec.form(game)) return null; return spec && hall ? hallOf(game.maze.board || game.maze, spec, hall[game.maze.W > game.maze.H ? 'wide' : 'tall']) : null; };

    /* ---------- The giant ---------- */

    function back(c, game, time) {
        const hall = place(game); if (!hall) return; c.drawImage(hall.picture, hall.x, hall.y);
        const key = game.stage.boss.key, spec = GIANTS[key], form = spec.form?.(game) || 1, set = ready(key, form), g = game.ghosts.find(g => g.boss), moving = !still.matches; if (form < 3 && spec.form && set.calm[0]) ready(key, form + 1); if (!set.calm[0]) return;
        if (game.hazards?.some(h => h.on && h.age < h.tell && h.age < .3)) hall.act = time + 1.6; // one sees whose idea it was
        const gone = game.state === 'clear' || game.boss.hp <= 0, dizzy = g.daze > 0 || g.stun > 0 && g.flee <= 0, n = moving ? floor(time / spec.breath % 1 * BREATHS) : 0;
        const picture = (g.scared ? set.foil[skin.foilStep(game.fright)] : dizzy || gone ? set.hurt[0] : hall.act > time && set.act[n]) || set.calm[n] || set.calm[0], up = moving && !gone ? round(sin(time * PI * 2 / spec.breath) * spec.sway) : 0;
        const x = hall.x + round((hall.w - set.w) / 2), y = (spec.stands ? hall.y + hall.h - 5 - set.h : hall.y + round((hall.h - set.h) / 2)) + up, mid = hall.x + hall.w / 2, base = hall.y + hall.h - 9;
        c.save(); c.beginPath(); c.rect(hall.x + 2, hall.y + 2, hall.w - 4, hall.h - 6); c.clip();
        c.fillStyle = 'rgba(14, 6, 22, .5)'; for (let j = -4; j <= 4; j++) { const wide = round((spec.stands ? 62 : 34 - up * 2) * sqrt(1 - (j / 4.6) ** 2)); c.fillRect(round(mid - wide), base + j - 2, wide * 2, 1); } // smaller the higher it hangs
        c.drawImage(picture, x, y); c.restore();
    }
    function light(n, game) { const hall = place(game); if (!hall) return; n.globalAlpha = .74; n.fillStyle = '#000'; n.fillRect(hall.x, hall.y, hall.w, hall.h); n.globalAlpha = 1; }

    return skin.giant = {ready, back, light, wear(on) { worn = on; halls = null; }, GIANTS};
};
