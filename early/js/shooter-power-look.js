/*
 * How power-ups and their mixtures look: the shots, the petals, the echoes and what circles the ship. The rules are in
 * shooter-powers.js, and each entry there names a shape from SHAPES and its inks: light, middle, dark.
 * On two-color stages a shot wears its own color instead, whatever it is made of. Shapes are cut once per color.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterPowerLook = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, round, hypot, floor, PI} = Math, TAU = PI * 2, DARK = '#07040f';
    const SHAPES = {
        wisp: '.222.|21112|21112|21112|.222.', firefly: '..2..|.212.|21112|.212.|..2..', comet: '.111.|11111|11111|21112|.222.', bud: '...1...|..111..|.12121.|1212121|.32223.|..323..|...3...',
        drop: '...1...|...1...|..111..|..112..|.11222.|1112223|1122233|.22333.', pane: '...1...|..111..|.11122.|1112223|.22233.|..233..|...3...', gem: '...1...|..121..|.12221.|1223221|.12221.|..121..|...1...', glow: '..111..|.11111.|1111111|2222222|.33333.',
        ray: '111|111|222|222|222|222|222|222', needle: '.1.|.1.|111|.1.|.2.|.2.|.2.|.2.', moon: '.111.|11...|11...|21...|.222.', crest: '...111...|.1111111.|112222211|22.....22',
        ice: '.......111.......|.....1111122.....|...11111222222...|..1111112222222..|..1112222222332..|.111222211222333.|.112222111122333.|11222221111223333|11222222112223333|.122222222233333.|.122223322233333.|..2222333233333..|..2223333333333..|...22333333333...|.....3333333.....|.......333.......',
        petal: '.112|1122|1223|.23.', leaf: '...11|.1122|11222|12223|.233.', seed: '1..1|.22.|.22.|1..1', frost: '..1..1..|.1.11.1.|1.2112.1|.112211.|.112211.|1.2112.1|.1.11.1.|..1..1..', bee: '11...11|.11.11.|..121..|..222..|..333..|..222..|...3...', moth: '11...11|1211121|.22322.|.12321.|11...11', chip: '.1.|122|.3.'
    };
    /* With ships at its side there are so many shots that full ones lit up large parts of the picture (WCAG 2.3.1). So the fleet's are cut
       narrow: the same inks at full strength on fewer pixels, and never round like an enemy shot. */
    const SLIM = {
        wisp: '11|22|.2', firefly: '.1.|212|.2.', comet: '11|11|22', bud: '1.1|.2.|.3.', drop: '1.|11|12|23', pane: '11|12|23', gem: '.1.|121|.3.', glow: '111|222',
        ray: '11|11|22|22', needle: '1|1|1|2|2', moon: '11|1.|22', crest: '..111111..|11......22', petal: '1.|12|.3', leaf: '.1|12|2.', seed: '1.|.2', frost: '1.1|.2.|1.1', moth: '1.1|.2.', chip: '12|23'
    };
    const ROUND = new Set(['comet', 'wisp', 'bud', 'glow', 'firefly']); // drawn without white: a round thing with a white core is an enemy shot
    const PLAIN_EDGE = new Set(['frost', 'seed', 'petal', 'leaf']); // too small for a dark line
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), shade = (hex, k) => `rgb(${rgb(hex).map(v => round(v * k)).join()})`;

    function create(makeCanvas) {
        const cut = new Map();
        function shape(name, inks, slim) {
            const own = slim && SLIM[name], key = `${name}|${inks}|${!!own}`; let made = cut.get(key);
            if (made) return made;
            const rows = (own || SHAPES[name]).split('|'), w = Math.max(...rows.map(r => r.length)), ink = (x, y) => rows[y]?.[x] > '0' ? inks[ROUND.has(name) ? Math.max(1, rows[y][x] - 1) : rows[y][x] - 1] : '';
            made = makeCanvas(w + 2, rows.length + 2); const ctx = made.getContext('2d');
            for (let y = -1; y <= rows.length; y++) for (let x = -1; x <= w; x++) {
                const colour = ink(x, y) || (!PLAIN_EDGE.has(name) && (ink(x - 1, y) || ink(x + 1, y) || ink(x, y - 1) || ink(x, y + 1)) ? DARK : '');
                if (colour) { ctx.fillStyle = colour; ctx.fillRect(x + 1, y + 1, 1, 1); }
            }
            cut.set(key, made);
            return made;
        }
        /* The inks for this shot: its own, or those of its color. */
        const sets = new Map();
        function inksOf(s, hues) {
            if (s.hue >= 0) { let set = sets.get(hues[s.hue]); if (!set) sets.set(hues[s.hue], set = ['#ffffff', hues[s.hue], shade(hues[s.hue], .5)]); return set; }
            if (s.p.look !== 'ray') return s.p.inks;
            const key = `ray${s.ink % 5}`; let set = sets.get(key); if (!set) sets.set(key, set = ['#ffffff', s.p.inks[1 + s.ink % 5], s.p.inks[1 + s.ink % 5]]);
            return set;
        }
        /* The same inks at dusk: too dark to count as a flash on a dark ground, whatever passes. For what a shot falls into at a boss. */
        const light = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, DUSK = .085, dusks = new Map();
        function dusk(inks) {
            const key = String(inks); let set = dusks.get(key);
            if (!set) dusks.set(key, set = inks.map(hex => { const [a, b, c] = rgb(hex).map(light), l = .2126 * a + .7152 * b + .0722 * c; return l > DUSK ? shade(hex, (DUSK / l) ** (1 / 2.3)) : hex; }));
            return set;
        }
        const stamp = (ctx, picture, x, y) => ctx.drawImage(picture, round(x - picture.width / 2), round(y - picture.height / 2));
        const crumb = s => s.loose && !s.p.name; // what a shot falls into has no name of its own
        const under = (s, {boss}) => crumb(s) || boss.on && hypot(s.x - boss.x, s.y - boss.y) < 60;
        /* The tails go under every head. */
        function tail(ctx, s, hues, dim, slim) {
            const long = slim ? Math.ceil(s.p.tail / 2) : s.p.tail; if (!long) return;
            const thin = s.p.look === 'needle', inks = dim || thin ? dusk(inksOf(s, hues)) : inksOf(s, hues), v = hypot(s.vx, s.vy) || 1, ux = s.vx / v, uy = s.vy / v; // needles sew back and forth: a dozen bright threads flicker
            for (let k = 2; k < long; k++) {
                const part = k / long, wide = slim || thin || part > .66 ? 1 : part > .33 ? 2 : 3, sway = thin ? 1.6 * sin(k * .45 + s.life * 20) * part : 0;
                if (!thin && part > .5 && k & 1) continue;
                ctx.fillStyle = part < .35 ? inks[1] : inks[2]; ctx.fillRect(round(s.x - ux * k * 1.4 - uy * sway - wide / 2), round(s.y - uy * k * 1.4 + ux * sway), wide, 2);
            }
        }
        function head(ctx, s, hues, dim, slim) {
            /* Three fans at once are 27 shots a volley, six volleys a second. The side ships' ones count for less at a boss, and look it. */
            stamp(ctx, shape(s.weight < 1 && s.p.shots.length > 1 ? 'chip' : s.p.look, dim ? dusk(inksOf(s, hues)) : inksOf(s, hues), slim), s.x, s.y);
        }
        function ringOfDots(ctx, x, y, rx, ry, n, turn, colour) { ctx.fillStyle = colour; for (let k = 0; k < n; k++) { const a = k / n * TAU + turn; ctx.fillRect(round(x + cos(a) * rx), round(y + sin(a) * ry), 1, 1); } }

        return {
            shape,
            shots(ctx, g, hues) {
                const slim = g.ship.ships > 1;
                for (const s of g.shots) if (s.on && s.p.look && !under(s, g)) tail(ctx, s, hues, g.boss.on && s.weight < 1, slim);
                for (const s of g.shots) if (s.on && s.p.look && !under(s, g)) head(ctx, s, hues, g.boss.on && s.weight < 1, slim);
            },
            /* Under the boss: rows of shots in front of a bright one flicker, sixty petals at once even more. */
            crumbs(ctx, g, hues) {
                const slim = g.ship.ships > 1; ctx.globalAlpha = g.stage.kind === 'bonus' ? .5 : 1; // a whole wave falls at once there
                for (const s of g.shots) if (s.on && s.p.look && under(s, g)) { const dim = g.boss.on && (crumb(s) || s.weight < 1); tail(ctx, s, hues, dim, slim); head(ctx, s, hues, dim, slim); }
                ctx.globalAlpha = 1;
            },
            /* What is beside the ship. `ghost` is the echo's picture. */
            around(ctx, g, time, calm, ghost, place) {
                const {ship, power, echoes, guards} = g, p = power.spec, t = calm ? 0 : time;
                if (ship.dead > 0 || !power.a) return;
                if (p.aura) for (let k = 0; k < 3; k++) ringOfDots(ctx, ship.x, ship.y, 46 - k * 13, 46 - k * 13, 44 - k * 12, t * (k & 1 ? -.3 : .3), p.inks[k]);
                if (p.near && !p.charge) ringOfDots(ctx, ship.x, ship.y, 19, 19, 16, t * .6, p.inks[1]);
                if (p.charge) for (let k = 0; k < p.charge; k++) { const a = k / p.charge * TAU - PI / 2, x = round(ship.x + cos(a) * 20), y = round(ship.y + sin(a) * 20), lit = k < power.charge || ship.halo; ctx.fillStyle = DARK; ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = lit ? p.inks[1] : p.inks[2]; ctx.fillRect(x - 1, y - 1, 3, 3); }
                if (p.echo) for (const e of echoes) if (e.on) { place(ghost, e.x, e.y, g.rules.wrap); if (p.echo.kind !== 'trail') ringOfDots(ctx, e.x, e.y, 10, 10, 8, t * 2, p.inks[1]); }
                if (p.ring && p.ring.kind !== 'echo') for (let i = 0; i < p.ring.n; i++) {
                    const o = guards[i]; if (o.rest > 0) { ctx.fillStyle = p.inks[2]; ctx.fillRect(round(o.x), round(o.y), 1, 1); continue; }
                    if (p.ring.kind === 'comet') for (let k = 7; k > 0; k--) { const a = Math.atan2((o.y - ship.y) / .8, o.x - ship.x) - k * .13, r = 27 + (ship.ships - 1) * 7; ctx.fillStyle = k > 4 ? p.inks[2] : p.inks[1]; ctx.fillRect(round(ship.x + cos(a) * r) - 1, round(ship.y + sin(a) * 27 * .8) - 1, k > 4 ? 2 : 3, k > 4 ? 2 : 3); }
                    stamp(ctx, shape(p.ring.kind === 'pane' ? 'pane' : 'firefly', p.inks), o.x, o.y);
                }
                if (p.turn) ringOfDots(ctx, ship.x, ship.y, 15 + (calm ? 0 : floor(time * 6) % 3), 15, 12, t, p.inks[1]);
            }
        };
    }
    return {create, SHAPES, SLIM};
});
