/*
 * The strange bullets of pack K1, who throws them, and two attacks more for each of its bosses. Joined to shooter-attacks.js,
 * shooter-attacks-look.js and shooter-boss-attacks.js; everything said there about tells, safety and shapes holds here too.
 *   puffer   swells and shrinks as it sinks. The time to pass is while it is small
 *   float    a swimming ring made of corks. There is room for one ship inside
 *   needle   sews across the sky, up and down, and leaves stitches with gaps between them
 *   yarn     a ball that bounces off the sides, and is smaller each time
 *   plane    a paper plane: it sails from side to side and drops at each turn
 *   flake    folded paper that opens, and opens again
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterK1Attacks = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const {sin, cos, floor, max, min, PI} = Math, TAU = PI * 2, DOWN = PI / 2;
    const KINDS = ['puffer', 'float', 'needle', 'yarn', 'plane', 'flake'], AT_ONCE = {puffer: 5, float: 20, needle: 1, yarn: 3, plane: 4, flake: 4};
    const OWN = {
        k1a: {late: true, often: .34, grunt: 'puffer', wing: 'skip', heavy: 'float', captor: 'gaze', courier: 'seed', splitter: 'waiter', drifter: 'puffer'},
        k1b: {late: true, often: .32, grunt: 'yarn', wing: 'rain', heavy: 'needle', captor: 'thread', courier: 'seed', splitter: 'yarn', drifter: 'needle'},
        k1c: {late: true, often: .34, grunt: 'rain', wing: 'plane', heavy: 'flake', captor: 'gaze', courier: 'letter', splitter: 'flake', drifter: 'plane'}
    };

    /* one(kind, x, y, angle, speed, size) makes a bullet; `b` is the bullet, `dt` its own time. */
    const make = {
        puffer({one}, x, y, angle) { const b = one('puffer', x, y, angle, 46, 2); if (b) b.u = .2; },
        float({one}, x, y) { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; one('float', x + cos(a) * 19, y + sin(a) * 19, DOWN, 40); } },
        needle({one}, x, y) { const side = x < 90 ? 1 : -1, b = one('needle', x, y, side > 0 ? .3 : PI - .3, 64, 1); if (b) { b.n = side; b.v = y + 22; } },
        yarn({one}, x, y, angle) { const b = one('yarn', x, y, max(.5, min(PI - .5, angle)), 74, 6); if (b) b.n = 3; },
        plane({one}, x, y) { const b = one('plane', x, y, x < 90 ? 0 : PI, 60, 2); if (b) b.u = x < 90 ? 0 : PI; },
        flake({one}, x, y, angle) { one('flake', x, y, angle, 66, 2); }
    };
    const minds = ({one, emit}) => ({
        puffer(b, dt) { b.u += dt; const k = b.u % 2.4, big = k < 1 ? 0 : k < 1.35 ? (k - 1) / .35 : k < 2.05 ? 1 : 1 - (k - 2.05) / .35; b.size = 2 + 5 * big; b.v = k > .72 && k < 1 ? 1 : 0; return 0; },
        needle(b, dt) {
            if (b.n > 0 ? b.x > 172 : b.x < 8) { b.n = -b.n; b.v += 40; }
            b.u += dt * b.speed / 13; b.vx = b.n * b.speed; const y = b.v + b.t * 5 + 13 * sin(b.u); b.vy = (y - b.y) / max(dt, .001) * min(1, dt * 12);
            if (floor(b.u / PI) !== floor((b.u - dt * b.speed / 13) / PI)) { const s = one('stitch', b.x, b.y, 0, 1); if (s) s.vx = s.vy = 0; }
            return b.t > 7 || b.v > 250 ? 1 : 0;
        },
        stitch(b) { b.safe = b.t > 1.7; return b.t > 2.1 ? 1 : 2; },
        yarn(b) { if (b.x < b.size + 1 && b.vx < 0 || b.x > 179 - b.size && b.vx > 0) { b.vx = -b.vx; b.a = Math.atan2(b.vy, b.vx); if (--b.n <= 0) return 1; b.size -= 2; emit('skip', b.x, b.y); } return 0; },
        plane(b, dt) { b.u += dt * 1.9; const side = Math.cos(b.u); b.vx = b.speed * 1.35 * side; b.vy = b.speed * (.25 + 1.1 * (1 - Math.abs(side))); if (b.x < 6 && b.vx < 0 || b.x > 174 && b.vx > 0) b.vx = 0; return 0; },
        flake(b, dt) { const now = b.t < 1 ? 0 : b.t < 2 ? 1 : 2; if (now !== b.n) { b.n = now; emit('open', b.x, b.y); } const want = [2, 4, 7][now]; b.size += (want - b.size) * min(1, dt * 14); const k = 1 - .3 * now; b.vx = cos(b.a) * b.speed * k; b.vy = sin(b.a) * b.speed * k; return 0; }
    });

    const SHAPES = {
        puffer: ['...KKKK..', '..KRRRRK.', 'K.KRWWRRK', 'KKRWWWWRK', 'KRRWWWWRK', 'KKRWWWWRK', 'K.KRWWRRK', '..KRRRRK.', '...KKKK..'],
        puffed: ['......K.K......', '..K..KRKRK..K..', '..KKKRRRRRKKK..', '...KRRRRRRRK...', '..KRRWWWWWRRK..', '.KRRWWWWWWWRRK.', 'KRRWWKKWKKWWRRK', '.KRWWKWWWKWWRK.', 'KRRWWWWWWWWWRRK', '.KRRWWKKKWWRRK.', '..KRRWWWWWRRK..', '...KRRRRRRRK...', '..KKKRRRRRKKK..', '..K..KRKRK..K..', '......K.K......'],
        float: ['.KKKK.', 'KRRRRK', 'KRWWRK', 'KWWWWK', 'KRWWRK', 'KRRRRK', '.KKKK.'],
        needle: ['......KK.', '.....KWWK', '....KWKWK', '...KWWWK.', '..KWWWK..', '.KWRWK...', 'KWRRK....', 'KRRK.....', '.KK......'],
        eel: ['.KK......', 'KWWK.....', 'KWKWK....', '.KWWWK...', '..KWWWK..', '...KWRWK.', '....KRRWK', '.....KRRK', '......KK.'],
        stitch: ['KK...KK', 'KRK.KRK', '.KWKWK.', '..KWK..', '.KWKWK.', 'KRK.KRK', 'KK...KK'], undone: ['.......', '.G...G.', '..G.G..', '...G...', '..G.G..', '.G...G.', '.......'],
        yarn: ['....KKKKK....', '..KKRRWRRKK..', '.KRRWRRWRRRK.', '.KRWRRWRRWRK.', 'KRWRRWRRWRRRK', 'KRRRWRRWRRWRK', 'KWRWRRWRRWRRK', 'KRWRRWRRWRRWK', 'KRRRWRRWRRWRK', '.KRWRRWRRWRK.', '.KRRRWRRWRRK.', '..KKRRRRRKKW.', '....KKKKK..WW'],
        ball: ['..KKKKK..', '.KRWRRWK.', 'KRWRRWRRK', 'KWRRWRRWK', 'KRRWRRWRK', 'KRWRRWRRK', 'KWRRWRRWK', '.KRWRRRK.', '..KKKKK..'],
        clew: ['.KKK.', 'KRWRK', 'KWRWK', 'KRWRK', '.KKK.'],
        plane: ['KK...........', 'KWKK.........', '.KWWKKK......', '.KRWWWWKKK...', '..KRRWWWWWKKK', '..KWWWWWWWWWK', '.KWWKKKKKKKK.', '.KKK.........', '.............'],
        glide: ['...........KK', '.........KKWK', '......KKKWWK.', '...KKKWWWWRK.', 'KKKWWWWWRRK..', 'KWWWWWWWWWK..', '.KKKKKKKKWWK.', '.........KKK.', '.............'],
        nose: ['.....K.....', '....KWK....', '....KWK....', '...KWRWK...', '...KWRWK...', '..KWWRWWK..', '..KWKRKWK..', '.KWK.K.KWK.', '.KK.....KK.'],
        flake: ['...K...', '..KWK..', '.KWRWK.', 'KWRRRWK', '.KWRWK.', '..KWK..', '...K...'],
        flake2: ['....KKK....', '...KWWWK...', '..KWRKRWK..', '.KWRWWWRWK.', 'KWRWWRWWRWK', 'KWKWRRRWKWK', 'KWRWWRWWRWK', '.KWRWWWRWK.', '..KWRKRWK..', '...KWWWK...', '....KKK....'],
        flake3: ['......KKKKK......', '...KKKWWRWWKKK...', '..KWWKKWRWKKWWK..', '.KWRWWKKWKKWWRWK.', '.KWWRRWKKKWRRWWK.', '.KKWRWWWKWWWRWKK.', 'KWKKWWRWWWRWWKKWK', 'KWWKKWWRRRWWKKWWK', 'KRRWKKWRKRWKKWRRK', 'KWWKKWWRRRWWKKWWK', 'KWKKWWRWWWRWWKKWK', '.KKWRWWWKWWWRWKK.', '.KWWRRWKKKWRRWWK.', '.KWRWWKKWKKWWRWK.', '..KWWKKWRWKKWWK..', '...KKKWWRWWKKK...', '......KKKKK......']
    };
    const frame = b => b.kind === 'puffer' && b.size > 4 ? 'puffed' : b.kind === 'yarn' && b.size < 6 ? b.size > 3 ? 'ball' : 'clew' : b.kind === 'stitch' && b.safe ? 'undone' : b.kind === 'needle' && b.n > 0 !== b.vy < 0 ? 'eel' : b.kind === 'flake' && b.n ? b.n > 1 ? 'flake3' : 'flake2' : b.kind === 'plane' ? Math.abs(b.vx) < 28 ? 'nose' : b.vx > 0 ? 'plane' : 'glide' : b.kind;

    const attack = (id, shows, from, length, step) => ({id, shows, from, tell: .9, length, rest: 1, step});
    /* Thrown from the places of `from` in turn; easier games wait longer. */
    const turns = (id, shows, from, gap, angle) => attack(id, shows, from, gap * 4.2, (t, dt, api) => {
        const wait = gap * (1.2 - api.level * .1); if (!api.every(t, dt, wait)) return;
        const n = floor(t / wait + .5), [x, y] = from[n % from.length]; api.launch(shows, x, y, angle ? angle(n, api, x, y) : max(DOWN - .6, min(DOWN + .6, api.aim(x, y))));
    });
    const MORE = {
        bk1a: [turns('small fry', 'puffer', [[-30, 24], [30, 24], [0, 28]], .85, n => DOWN + .6 * sin(n * 2.2)), turns('one each', 'float', [[-28, 20], [28, 20]], 1.9)],
        bk1b: [turns('wool', 'yarn', [[-34, 16], [34, 16]], .95, n => DOWN + (n % 2 ? .75 : -.75)), turns('mending', 'needle', [[-30, 24], [30, 24]], 2.6)],
        bk1c: [turns('airmail', 'plane', [[-26, 20], [26, 20]], .8), turns('cut-outs', 'flake', [[-24, 18], [24, 18], [0, 22]], .95)]
    };
    return {KINDS, AT_ONCE, OWN, make, minds, SHAPES, frame, MORE};
});
