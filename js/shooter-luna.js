/*
 * Luna's Fetch: Luna from Lune Synth flies beside the ship for a while, in a rocket of her own. Pure logic, played by shooter-core.js;
 * shooter-luna-look.js draws her. Her helmet falls about once a world, never in the first stage, and always in the two last fights.
 *   fetch   she flies to the nearest falling item or loose fighter and carries it to the ship
 *   catch   enemy shots that reach her helmet stay in it; every fifth sends up a moonbeam
 *   carry   every third time the ship fires she fires the same, so she has a third of its strength, whatever it holds
 * Nothing can hurt her. All she sends out is `loose`: a boss that must not be shot does not notice it.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-powers.js')); else root.ShooterLuna = make(root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Powers) {
    'use strict';

    const {min, max, sin, hypot, PI} = Math, UP = -PI / 2, W = 180;
    const SECONDS = 14, WAVE = 1.6, SPEED = 165, FULL = 5, CHANCE = 1 / 7, REST = .1, SEES = 78;
    const BEAM = Powers.spec({pass: 99, big: 11, erase: true, force: 5, life: 3});
    /* What the two last bosses say about her, once. */
    const NOTICED = {final: 'THE SKY TILTS ITS HEAD', last: 'IT ALWAYS WANTED A DOG'};

    function create(g, {seed, first, powers, emit, gain, touches}) {
        const {ship, boss} = g, luna = g.luna = {on: false, left: 0, bye: 0, x: 90, y: 200, side: 1, lean: 0, caught: 0, clink: 0, happy: 0};
        let state = (seed ^ 0x10a5) >>> 0, world = null, given = true, item = null, stray = null, volleys = 0, rest = 0, notice = 0, told = '', falls = 0;
        const chance = () => { state = (state + 0x6D2B79F5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // her own dice: the game's stay as they fall

        function begin(stage) {
            if (g.world !== world) { world = g.world; given = false; }
            if (stage.id === first) given = true; else if (stage.final) given = false;
            item = stray = null; told = ''; falls = 0;
        }
        /* Is the next item her helmet? */
        function due() {
            if (given || luna.on || chance() > (g.stage.final ? falls++ ? .5 : 1 : CHANCE)) return false;
            given = !g.stage.final; // in a last fight she comes again until somebody catches her
            return true;
        }
        function join() {
            Object.assign(luna, {on: true, left: SECONDS, bye: 0, x: ship.x, y: ship.y - 14, side: ship.x > W / 2 ? -1 : 1, caught: 0, clink: 0, happy: .8});
            given = true; item = stray = null; volleys = 0; notice = 2.4;
            emit('luna', ship.x, ship.y, gain(500));
        }

        function go(x, y, dt) {
            const dx = x - luna.x, dy = y - luna.y, d = hypot(dx, dy), most = SPEED * dt;
            luna.lean = d > 6 ? Math.sign(dx) * min(1, Math.abs(dx) / 20) : 0;
            if (d <= most) { luna.x = x; luna.y = y; return true; }
            luna.x += dx / d * most; luna.y += dy / d * most;
            return d < 5;
        }
        function nearest(list, wanted) {
            let best = null, least = 1e9;
            for (const thing of list) if (thing.on && wanted(thing)) { const d = hypot(thing.x - luna.x, thing.y - luna.y); if (d < least) { least = d; best = thing; } }
            return best;
        }
        const falling = i => i.y > 8 && !touches(i.x, i.y, 20, 20), adrift = s => s.loose && s.t < 5, coming = b => b.t >= 0 && b.y < ship.y - 14 && hypot(b.x - ship.x, b.y - ship.y) < SEES;

        function fetch(dt) {
            if (item && !item.on) { item = null; luna.happy = .7; }
            if (stray && (!stray.on || !stray.loose)) { stray = null; luna.happy = .7; }
            if (item || stray) {
                go(ship.x, ship.y - 4, dt);
                if (item) { item.x = luna.x; item.y = luna.y - 6; item.high = false; }
                if (stray) { stray.x = luna.x; stray.y = luna.y - 6; stray.vx = stray.vy = 0; stray.t = min(stray.t, 4); }
                return;
            }
            const loose = nearest(g.strays, adrift), thing = loose || nearest(g.items, falling);
            if (thing) {
                if (go(thing.x, thing.y + 6, dt)) { if (loose) stray = loose; else item = thing; emit('lunaFetch', thing.x, thing.y); }
                return;
            }
            const b = nearest(g.bullets, coming);
            if (b && !g.reversed) go(b.x + b.vx * .12, b.y + b.vy * .12, dt);
            else go(max(14, min(W - 14, ship.x + luna.side * (24 + (ship.ships - 1) * 7))), ship.y - 12 + 2 * sin(g.time * 3), dt);
            if (ship.x > W - 44) luna.side = -1; else if (ship.x < 44) luna.side = 1;
        }
        function guard(dt) {
            if (rest > 0) rest -= dt;
            for (const b of g.bullets) {
                if (rest > 0) return;
                if (!b.on || b.t < 0 || Math.abs(b.x - luna.x) > 8 || Math.abs(b.y - luna.y) > 9) continue;
                b.on = false; rest = REST; luna.caught++; luna.clink = .25; emit('lunaCatch', b.x, b.y, luna.caught);
                if (luna.caught < FULL) continue;
                luna.caught = 0; luna.happy = .7;
                powers.piece(luna.x, luna.y - 12, UP, 210, BEAM, -1); emit('moonbeam', luna.x, luna.y - 12);
            }
        }
        /* Two seconds after she came: the last bosses look at her. */
        function seen(dt) {
            const line = NOTICED[g.stage.boss];
            if (!line || told || !boss.on || boss.entering > 0 || boss.dying > 0 || (notice -= dt) > 0) return;
            told = line; emit('lunaSeen', boss.x, boss.y, 0, boss.last ? '' : line); // the last one says it itself
            if (boss.last) { boss.last.word = line; boss.last.wordT = -1.2; }
        }

        function tick(dt) {
            if (!luna.on || g.out) return; // over the page there is no room for her: she waits in the picture
            if (luna.clink > 0) luna.clink -= dt;
            if (luna.happy > 0) luna.happy -= dt;
            if (luna.bye > 0) {
                luna.lean = 0;
                if ((luna.bye -= dt) <= 0) luna.on = false; else if (luna.bye < .7) luna.y -= 300 * dt * (1 - luna.bye);
                return;
            }
            fetch(dt); guard(dt); seen(dt);
            if ((luna.left -= dt) <= 0 && !item && !stray) { luna.bye = WAVE; emit('lunaBye', luna.x, luna.y); }
        }
        function fire(beat) {
            if (!luna.on || luna.bye > 0 || g.out || ++volleys % 3) return;
            const p = powers.now();
            for (let i = 0; i < p.shots.length; i++) {
                const [dx, dy, angle, side] = p.shots[i], s = powers.piece(luna.x + dx, luna.y - 12 + dy, UP + angle, 270 * p.speed, p);
                if (!s) return;
                s.beat = beat; s.side = side; s.ink = i;
            }
        }
        return {begin, due, join, tick, fire};
    }
    return {create, SECONDS, FULL, CHANCE, NOTICED, BEAM, name: 'Luna\u2019s Fetch', line: 'Luna from Lune Synth flies with you. She brings you what falls and catches shots in her helmet.'};
});
