/*
 * The bosses and small bosses of js/maze-boss-art*.js in the maze: a little larger than a block. The body is drawn over the walls and under everything
 * that counts (coins, tokens, dangers, neighbors, the runner), so nothing is ever hidden behind it. The rules know nothing of its size: it catches and
 * is bitten at the middle of its tile, as it always was, and its shadow lies there. Who has no drawing there is drawn as before.
 *   ready(key)  paints ahead, a little at a time      back(c, game, spot(i), time)  the bodies      ghost(place, g, ...)  what is said above a boss
 */
window.addMazeBosses = function (kit, skin) {
    'use strict';
    const {still} = kit, TILE = 10, STEPS = 8, {round, floor, min, max, abs, sin, cos} = Math, art = () => window.MazeBossArt, sets = {}, moods = new WeakMap(); let worn = false, seen = [];
    /* rim: how light its edge is, where the floor is light too. walk: seconds for a step to the left and one to the right. turns: looks where it goes (all are drawn looking left). form(g, game): another drawing of the same one, mood(g, game): how it is just now, of itself. */
    const LOOKS = {landlord: {walk: 1.5}, mothership: {walk: 3.4, turns: false}, cocoon: {walk: 2.6}, soap: {walk: 3}, soap1: {walk: 3}, soap2: {walk: 3},
        awake: {walk: 2.4, form: (g, {boss}) => ['awake', 'awake1', 'awake2'][max(0, min(2, floor(3 * (1 - boss.hp / boss.max))))]}, awake1: {walk: 2.8}, awake2: {walk: 3.2}, stayed: {walk: 3.4}, warden: {walk: 3}, pillow: {walk: 3, rim: .62},
        desk: {walk: 3}, bee: {walk: 3}, leftone: {walk: 4.6}, planner: {walk: 3.8}, bigload: {walk: 3}, feet: {walk: 3}, head: {walk: 4.6}, lunch: {walk: 3.8}, sun: {walk: 4.6}, moon: {walk: 4.6}, foreman: {walk: 3}, story: {walk: 3.8}, duck: {walk: 3}, clock: {walk: 2.6},
        surveyor: {walk: 3}, door1: {walk: 3.4}, door2: {walk: 3.4}, door3: {walk: 3.4}, founder: {mood: g => g.watching ? 'act' : ''}, mitten: {walk: 3, mood: g => g.tumble ? 'hurt' : ''}, avalanche: {walk: 3, rim: .38, mood: g => g.run && g.hold <= 0 ? 'act' : ''},
        flame: {walk: 2, form: g => g.pole >= 0 ? 'flameOther' : 'flame'}, flameOther: {walk: 2}, thistall: {form: (g, {boss}) => `thistall${max(0, min(4, boss.hp - 1))}`}};
    const USUAL = {walk: 1.7, turns: true}, looks = key => ({...USUAL, ...LOOKS[key]});
    /*
     * The same drawing under evening light, so that everyone is seen at a glance and nobody flickers. What counts as a flash is a change of a tenth of full
     * brightness: from the ink of its outlines to its brightest spot the body stays just inside that, in all its shades, and around it runs a rim of one
     * pixel in its own light color. Both are the same in every picture of it; only its steps change what is seen.
     */
    const BAND = [.002, .105], GOLD = [.13, .22], RIM = .28, line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, byte = v => round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)), bright = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
    const bring = (c, to) => { const l = bright(c) || 1e-4, out = c.map(v => v * to / l), most = max(...out); if (most <= 1) return out; const k = (1 - to) / (most - to); return out.map(v => min(1, to + (v - to) * k)); }; // the same color at another brightness, paler where it has to be
    function lit({w, h, data}, gold, {rim: light = RIM, band = BAND}) {
        const W = w + 2, H = h + 2, out = new Uint8ClampedArray(W * H * 4), [lo, hi] = gold ? GOLD : band, sum = [0, 0, 0];
        for (let i = 0; i < w * h; i++) {
            if (!data[i * 4 + 3]) continue; // richer in color for what it loses in brightness
            const c = [0, 1, 2].map(k => line(data[i * 4 + k])), l = bright(c), at = ((i / w | 0) + 1) * W + i % w + 1; if (l > .12) c.forEach((v, k) => { sum[k] += v; });
            bring(c.map(v => max(0, l + (v - l) * 1.1)), lo + (hi - lo) * min(1, l / .7) ** .5).forEach((v, k) => { out[at * 4 + k] = byte(v); }); out[at * 4 + 3] = data[i * 4 + 3];
        }
        const most = max(...sum) || 1, rim = bring(sum.map(v => .25 + .75 * v / most), light).map(byte), full = (x, y) => x > 0 && y > 0 && x <= w && y <= h && data[((y - 1) * w + x - 1) * 4 + 3] > 127;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) out.set([...rim, 255], (y * W + x) * 4);
        return {w: W, h: H, data: out};
    }
    /* The name of its drawing, or nothing. A boss is large only in its own place, not as a guest in others'. */
    function drawn(g, game, time = 0) {
        if (!g || !game.stage) return null; const {ALL} = art(), {key} = g.kind;
        if (g.kind.mini) return [skin.minis.pose(g, game, time).form, g.form, key].find(name => name && ALL[name]) || null;
        if (g.boss && game.finale) return game.finale.phase > 0 ? null : key === 'everything' ? `door${game.finale.form}` : ALL[key] ? key : null; // js/maze-finale.js: before it stops pretending
        if (!g.boss || !game.stage.lair) return null; const name = LOOKS[key]?.form?.(g, game) || key; return ALL[name] ? name : null;
    }
    const has = (g, game, time) => !!drawn(g, game, time);
    function ready(key) {
        const id = `${key}${worn ? 2 : 1}`; if (!art().ALL[key]) return null; if (sets[id]) return sets[id];
        const set = sets[id] = {calm: [], act: [], hurt: [], foil: [], ...art().ALL[key]}, jobs = []; set.w += 2; set.h += 2; set.foot = [set.foot[0] + 1, set.foot[1] + 1]; // the rim
        const paint = (kind, n, moment, torn) => () => { const {w, h, data} = lit(art().render(key, moment, {worn, torn}), kind === 'foil', looks(key)), c = set[kind][n] = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0); };
        paint('calm', 0, {p: 0})(); // the first one at once, so that there always is one
        for (let n = 1; n < STEPS; n++) jobs.push(paint('calm', n, {p: n / STEPS})); jobs.push(paint('hurt', 0, {mood: 'hurt'})); [0, .4, .75].forEach((torn, n) => jobs.push(paint('foil', n, {mood: 'hurt'}, torn))); for (let n = 0; n < STEPS; n++) jobs.push(paint('act', n, {p: n / STEPS, mood: 'act'}));
        (function next() { const job = jobs.shift(); if (job) { job(); setTimeout(next, 12); } })();
        return set;
    }
    function back(c, game, spot, time) {
        seen = []; if (game.state === 'clear' || game.state === 'dying' && game.timer < 1.2) return;
        game.ghosts.forEach((g, i) => { const name = g.state === 'gone' || g.state === 'eyes' ? null : drawn(g, game, time); if (name) body(c, game, g, name, spot(i), time); });
    }
    function body(c, game, g, name, at, time) {
        const mini = g.kind.mini, pose = mini ? skin.minis.pose(g, game, time) : {}, look = looks(name), set = ready(name), moving = !still.matches && !pose.sleeps, W = game.maze.W * TILE; at = pose.at || at;
        const now = moods.get(g) || {act: 0, left: true, turned: -9, x: at.x}; moods.set(g, now);
        if (abs(at.x - now.x) < 2 && abs(at.x - now.x) > .02) now.want = at.x < now.x; now.x = at.x;
        if ((now.want ?? now.left) !== now.left && (time - now.turned > 1 || time < now.turned)) { now.left = now.want; now.turned = time; } // it does not turn round more than once a second, or it would flicker
        const mood = LOOKS[g.kind.key]?.mood?.(g, game), dizzy = mood === 'hurt' || g.daze > 0 || (mini ? g.stun > .8 : g.stun > 0 && g.flee <= 0), waits = g.hold > 0 || name === 'cub' && !(g.p > 0);
        if (!mini && game.hazards?.some(h => h.on && h.age < h.tell && h.age < .3)) now.act = time + .9; // one sees whose idea it was
        if (mini && !dizzy && (g.hold > .1 || pose.say)) now.act = time + .5;
        const list = mood === 'act' || now.act > time ? set.act : set.calm, n = moving && !waits && !dizzy ? floor(time / look.walk % 1 * STEPS) : 0;
        const picture = (g.scared ? set.foil[skin.foilStep(game.fright)] : dizzy ? set.hurt[0] : list[n]) || set.calm[n] || set.calm[0], flip = look.turns && !now.left, foot = flip ? set.w - 1 - set.foot[0] : set.foot[0];
        const hx = round((at.x + .5) * TILE), hy = round((at.y + .5) * TILE), shake = moving && (g.hold > 0 && g.run || g.afraid) ? round(sin(time * 11)) : 0, row = game.maze.rows[max(0, min(game.maze.H - 1, round(at.y)))];
        let x = hx - foot + shake, y = max(1, hy - set.foot[1] - (pose.up || 0)); if (row[0] === '#') x = max(1, min(W - set.w - 1, x)); // whole in every street; in a tunnel it comes out on the other side
        const wide = min(24, set.w * .55 & ~1); c.fillStyle = 'rgba(14, 6, 22, .45)'; for (const [less, k] of [[8, 0], [0, 1], [0, 2], [8, 3]]) c.fillRect(hx - (wide - less) / 2, max(hy + 3, hy - set.foot[1] + set.h - 3) + k, wide - less, 1);
        const show = c => { const was = c.globalAlpha, lay = x => { if (!flip) { c.drawImage(picture, x, y); return; } c.save(); c.translate(x + set.w, y); c.scale(-1, 1); c.drawImage(picture, 0, 0); c.restore(); };
            c.globalAlpha *= g.flee > 0 && game.finale ? .5 : 1; /* hardly there while it gets away */ lay(x); if (x + set.w > W) lay(x - W); if (x < 0) lay(x + W); c.globalAlpha = was; }; show(c); seen.push(show);
    }
    /* How far above the middle of its tile it ends: there is room for a word. */
    const top = (g, game, at, time) => min((art().ALL[drawn(g, game, time)]?.foot[1] || 20) - 4, round((at.y + .5) * TILE) - 5);
    function ghost(place, g, game, at, time) {
        if (!g.boss || !has(g, game, time)) return false;
        const moving = !still.matches, high = min(20, round((at.y + .5) * TILE) - 4);
        if (g.daze > 0 || g.stun > 0 && g.flee <= 0) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), at, round(cos(a) * 15), -high + round(sin(a) * 2)); }
        if (g.run && g.hold > 0) { place(kit.bar('#ff4a2e', 2, 5), at, 0, -high - 4); place(kit.bar('#ff4a2e', 2, 2), at, 0, -high + 1); }
        return true;
    }
    /* The nine of the first worlds as they stand in the scenes between the worlds and beside the runner at the end: js/maze-boss-art-11.js. */
    const small = {};
    function portraits() {
        const set = small[worn] = small[worn] || Array.from({length: 9}, (_, n) => { const one = (moment, torn) => { const {w, h, data} = art().render(`small${n}`, moment, {worn, torn}), c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0); return c; }; return {normal: one({}), pale: one({mood: 'hurt'}), foil: [0, .4, .75].map(torn => one({mood: 'hurt'}, torn))}; });
        set.forEach((look, n) => { if (skin.bosses[n]) skin.bosses[n] = {...skin.bosses[n], ...look}; });
    }
    portraits();
    return skin.large = {
        ready, back, ghost, has, top,
        /* The dark takes its colors, but not its outline: a danger can always be seen. n: the layer of darkness, being cut into. */
        light(n) { if (seen.length) { n.globalAlpha = .55; for (const show of seen) show(n); n.globalAlpha = 1; } },
        wear(on) { worn = on; portraits(); }
    };
};
