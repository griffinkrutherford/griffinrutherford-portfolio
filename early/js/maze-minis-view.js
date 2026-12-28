/*
 * Draws the mini bosses of maze-minis.js, what they leave on the ground, and gives them their sounds. Each faces right; left is its mirror.
 * A picture is a body and two pairs of feet. LOOKS[key].ground draws what lies under everybody, .over what lies on top of the walls.
 */
window.createMazeMinisView = function (kit, skin, sound) {
    'use strict';
    const {figures, sprite, still} = kit, core = window.PacmanCore, TILE = 10, {DX, DY} = core;
    const P = {
        k: '#1d0f1f', w: '#fff6e0', W: '#d9c7ae', r: '#d8483c', R: '#8e2a33', y: '#f5bd3f', Y: '#a8702a', g: '#6f9a4e', G: '#3d5c3a', b: '#6aa0d8', B: '#33507f', n: '#b0703f', N: '#6b3f2a',
        m: '#a3a9bd', M: '#565a72', p: '#f0b8a0', s: '#eef7ff', S: '#a9c4e0', v: '#8f6fb8', V: '#523a78', o: '#f08a3c', t: '#ad9678', T: '#75604e', l: '#ff8f7a', c: '#cfe0f1', z: '#7793bd'
    };
    const ART = {
        sweeper: [['....yy................', '...kkkkkk.............', '..kggggggk....kkkkk...', '.kgGgggggk...kmmmmmk..', '.kGggggggkkkkmwwbbmk..', '.kGgggggggggkmwbbbmk..', '.kGgggggggggGkmmmmmk..', '.kGGggggggggGkrrrrrrk.', '..kGGggggggGkrrrrrrrk.', '..kkGGGGGGkkrrrRRRRrrk', '...kkkkkkkkRRRRRRRRRkk'],
            ['....kMMk....kMMk.knnnk', '....kMwk....kMwk.nNnNn', '.....kk......kk.nNnNnN'], ['....kMwk....kMwk.knnnk', '....kMMk....kMMk.NnNnN', '.....kk......kk.NnNnNn']],
        longdog: [['...kkk.........', '..kNNNkkkkk....', '.kNNNNknnnnkk..', '.kNNNNknnwknnkk', '.kNNNNknnkknnkk', '.kNNNkknnnnnnnk', '..kkk.kwwnnnkk.', '......kkrrkk...'], ['.......kkkk....'], ['......kkrrk....']],
        strongbox: [['..kkkkkkkkkkkkkk..', '.knnnnnnyynnnnnnk.', 'knnnnnnnyynnnnnnnk', 'knNnnnnnyynnnnnNnk', 'kyyyyyyyyyyyyyyyyk', 'kNNNNNNkyykNNNNNNk', 'knnkkknkywyknkkknk', 'knnkwknkykyknkwknk', 'knnnnnnnkyknnnnnnk', 'kNnnnnnnnnnnnnnnNk', 'kyyNNNNNNNNNNNNyyk', '.kkkkkkkkkkkkkkkk.'],
            ['..kMMk......kMMk..', '..kMMMk.....kMMMk.', '..kkkkk.....kkkkk.'], ['...kMMk....kMMk...', '...kMMMk...kMMMk..', '...kkkkk...kkkkk..']],
        walrus: [['......kkkkkk........', '....kknnnnnnkk......', '...knnnnnnnnnnk.....', '..knnnnnnnnknnkk....', '..knnnnnnnnwnnnnk...', '.knnnnnnnnnnWWWWkk..', '.knnnnnnnnnWWWWWWWk.', 'knnNnnnnnnnWkWWkWWk.', 'knNNNnnnnnnNWwWWwWk.', 'knNNNNnnnnnNNwkkwk..', 'kNNNNNNnnNNNkwk.wk..', '.kNNNNNNNNNNkwk.wk..'],
            ['..kkNNNNNNNkk.k.k...', 'kNNkkkkkkkkNNNk.....', '.kkk......kkkk......'], ['..kkNNNNNNNkk.k.k...', '.kNNkkkkkkNNNNk.....', '..kkk.....kkkkk.....']],
        warden: [['....kkkkkkk.......', '..kkBBbBBBBkk.....', '.kBbBBByyBBBBk....', '.kBBBBByYBBBBBkk..', 'kkkkkkkkkkkkkkkk..', '.krrlrrrrrrrrrkk..', '.krwwwwwwwwwkmMMk.', '.klwTtwwwwwwwkmMk.', '.krwtTTwwwwTtwkkk.', '.krrrwtwwwTTwwwRk.', '.krrrrrwwwwtwwwRk.', '.krwWrrrrwwwwrrRk.', '.kNwwwWrrrrrrrrNk.', '.krnwwwwWRrrRWwRk.', '.kNRrrrnrrrrrRRRk.', '..kkkkkkMmkkkkkk..'],
            ['.....kBBkkBBk.....', '.....kBBBkBBBk....', '.....mmmmmmmmmm...'], ['....kBBk..kBBk....', '....kBBBk.kBBBk...', '....mmmmm.mmmmm...']],
        cub: [['.......kk...kk..', '......kSskkksck.', '......kscsssssk.', '.kkk.ksssssssssk', 'kcsskkssskssssck', 'ksssscsssssssmkk', 'kssccscsscsssskk', 'kscsczcscsszkkk.', 'ksssckzcssssczk.', 'kcscskrrrrrrrk..', 'kzcssscrrRrRk...', 'kSzccssssckrRk..', '.kSzzccssszkRk..'],
            ['.kSszkkkSsszk...', '.kmkmk.kmkmkmk..'], ['..kSszkSsszk....', '..kmkmkmkmkmk...']],
        coat: [['.........kk.......', '........k..k......', '...........k......', '.........kk.......', '....kkkkkkkkkk....', '..kkVVvvkkvvVVkk..', '.kVvvvvkRRkvvvvVk.', 'kVvvvvvkRRkvvvvvVk', 'kVvkvwwvkkvwwvkvVk', 'kVvkvwkvkkvkwvkvVk', 'kVvkvvvvykvvvvkvVk', 'kvvkvvvvkkvvvvkvvk', 'kWWkvvvvykvvvvkWWk', '.kk.kvvvkkvvvk.kk.', '....kVvvykvvVk....', '....kVVvkkvVVk....'], ['....kVkVVkVkVk....', '.....k.kk.k.k.....'], ['....kVVkVVkVVk....', '.....kk.kk.kk.....']],
        watchman: [['....kkkkkk........', '...kBBBBBBk.......', '..kkkkyykkkk......', '...kppppkpk.......', '...kpppppppk......', '...kkWWWWkk.......', '..kBBBBBBBk.kkkk..', '.kBBByBBBBkkRmmwwk', '.kBBBBBBpppkRmmwwk', '.kBBByBBBBkkRmmwwk', '.kBBBBBBBk..kkkk..', '.kBBByBBBk........', '..kBBBBBBk........'], ['..kBBkkBBk........', '..kMMk.kMMk.......', '..kkkk.kkkk.......'], ['...kBBBBk.........', '...kMMMMk.........', '...kkkkkk.........']],
        cocoon: [['..........n...n...', '.....kk...nNknN...', '....kwwk..knNnk...', '...kwwWk.kkkNkkk..', '..kwWwwkkvvvvvvvk.', '..kWwwWkvvvvvvvvvk', '.kwwWwwkvkkkvvkkkk', '.kwWwwkkvwkyvvwkyk', '.kWwwWwkkvvvvvvvvk', '.kwwWwwWkkvkkkkvk.', '.kwWwwWwwkkkrrkkWk', '.kWwwWwwWwwkkkwwwk', '..kkkWwwWwwWwwWwk.', '..kWwkkkwwWwwWwwk.', '...kwwWwkkkWwwWk..', '....kkwwWwwkkkk...'], ['......kkkWwk......', '.........kk.......'], ['.....kkwWwk.......', '.......kkk........']]
    };
    /* What each of them wears on the highest difficulty: only the colors that change. A second shape of one (soap2) wears what the first does. */
    const SECOND = {
        sweeper: {g: '#8f6fb8', G: '#523a78', r: '#f5bd3f', R: '#a8702a'}, longdog: {n: '#8d97b8', N: '#4c5474', r: '#58a070'}, strongbox: {n: '#5a94b0', N: '#2c5068', y: '#f6b49c', Y: '#a85c4a'},
        walrus: {n: '#7f8fc8', N: '#48548c', W: '#f0c49a'}, warden: {B: '#6b3f7a', b: '#b487d4', r: '#e8923a', R: '#96501e'}, cub: {s: '#ffe2b0', c: '#ecbc80', z: '#a8703e', S: '#cc985a', r: '#3f8fb0', R: '#275a78'},
        coat: {v: '#5f9e7c', V: '#2f5c48', R: '#f5bd3f'}, watchman: {B: '#93414c', R: '#4c5a8c'}, cocoon: {w: '#d6f0d4', W: '#94bc9c', v: '#e07c5c', n: '#6a5ab0', N: '#403470'}
    };
    const looks = {};
    const dress = (art, colours, change = {}) => {
        for (const [key, [body, ...feet]] of Object.entries(art)) {
            const other = change[key] || change[key.replace(/\d+$/, '')];
            looks[key] = skin.outfit(tones => { const right = feet.map(f => figures.standing([...body, ...f], tones)); return [right.map(figures.mirrored), right]; }, colours, other && {...colours, ...other});
        }
    };
    dress(ART, P, SECOND);
    const fur = skin.outfit(tones => tones, P, {...P, ...SECOND.longdog});

    /* Small things on the ground, 10 x 10. */
    const thing = rows => sprite(rows, P), at = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE];
    const THINGS = {
        hatch: thing(['kkkkkkkkkk', 'knnnNnnnNk', 'knnnNnnnNk', 'kyynNnyynk', 'knnnNnnnNk', 'knnnNnnnNk', 'kyynNnyynk', 'knnnNnnnNk', 'knnnNnnnNk', 'kkkkkkkkkk']),
        ajar: thing(['nnkkkkkknn', 'nNkkkkkkNn', 'nNkkkkkkNn', 'yNkkkkkkNy', 'nNkkkkkkNn', 'nNkkkkkkNn', 'yNkkkkkkNy', 'nNkkkkkkNn', 'nNkkkkkkNn', 'nnkkkkkknn']),
        nailed: thing(['kkkkkkkkkk', 'kNNNNNNNNk', 'kNnnNNnnNk', 'kNNnnnnNNk', 'kNNNnnNNNk', 'kNNNnnNNNk', 'kNNnnnnNNk', 'kNnnNNnnNk', 'kNNNNNNNNk', 'kkkkkkkkkk']),
        drift: thing(['..........', '...ssss...', '..ssssss..', '.ssssssSs.', '.ssssssSS.', 'ssssssssSS', 'sssSsssSSS', 'sSsssSSSSS', '.SSSSSSSS.', '..........']),
        trodden: thing(['..........', '..........', '..........', '...S..S...', '..S.SS.S..', '.S.S..S.S.', '..SS.SS.S.', '...SS.SS..', '..........', '..........']),
        stone: thing(['..........', '...rrrr...', '...k..rk..', '..kkkkkk..', '.kmmmmmmk.', '.kmwmmmMk.', '.kmmmmmMk.', '.kMMMMMMk.', '..kkkkkk..', '..........']),
        wardrobe: thing(['NNNNNNNNNN', 'NkkkkkkkkN', 'NkVkkkkVkN', 'NkVkkkkVkN', 'NkvkkkkvkN', 'NkkkkkkkkN', 'NkkkkkkkkN', 'NkkkkkkkkN', 'NkkkkkkkkN', 'NNNNNNNNNN']),
        shut: thing(['NNNNNNNNNN', 'NnnnNNnnnN', 'NnnnNNnnnN', 'NnnnNNnnnN', 'NnnyNNynnN', 'NnnyNNynnN', 'NnnnNNnnnN', 'NnnnNNnnnN', 'NnnnNNnnnN', 'NNNNNNNNNN']),
        end: thing(['..........', '...www....', '..w...w...', '..w.w.w...', '..w..ww...', '...w......', '....wwww..', '........w.', '.....www..', '..........']),
        hole: thing(['..kkkkkk..', '.kBBBBBBk.', 'kBBBBBBBBk', 'kBBbBBBBBk', 'kBBBBBbBBk', 'kBBBBBBBBk', 'kBbBBBBBBk', 'kBBBBBBBBk', '.kBBBBBBk.', '..kkkkkk..'])
    };
    const GROUND = {
        strongbox(c, game) { for (const m of game.marks) c.drawImage(m.shut ? THINGS.nailed : m.on ? THINGS.ajar : THINGS.hatch, ...at(game.maze, m.t)); },
        cub(c, game) { for (const m of game.marks) c.drawImage(m.shut ? THINGS.trodden : THINGS.drift, ...at(game.maze, m.t)); },
        coat(c, game) { for (const m of game.marks) c.drawImage(m.shut ? THINGS.shut : THINGS.wardrobe, ...at(game.maze, m.t)); },
        walrus(c, game) {
            const {crack, hole} = game.den;
            for (let t = 0; t < crack.length; t++) if (crack[t] > 0) { const [x, y] = at(game.maze, t), old = crack[t] < 4; c.fillStyle = old ? '#8fb4d8' : '#2c4f80'; for (const [i, j] of [[1, 4], [2, 3], [3, 4], [4, 5], [5, 4], [6, 5], [7, 6], [8, 5], [4, 2], [4, 3], [6, 7], [5, 8]]) if (!old || (i + j) % 2) c.fillRect(x + i, y + j, 1, 1); }
            if (hole >= 0) c.drawImage(THINGS.hole, ...at(game.maze, hole));
        },
        warden(c, game, time) { for (const s of game.den.stones) { const [x, y] = at(game.maze, s.t), d = s.d < 0 ? 0 : s.p * TILE; c.drawImage(THINGS.stone, Math.round(x + (s.d < 0 ? 0 : DX[s.d] * d)), Math.round(y + (s.d < 0 ? 0 : DY[s.d] * d))); } },
        cocoon(c, game) {
            const {thread} = game.den, {maze} = game;
            for (const m of game.marks) if (!m.shut && !m.on) c.drawImage(THINGS.end, ...at(maze, m.t));
            if (!thread) return;
            const near = game.stage.length - thread.length < 5; c.fillStyle = near ? '#f5bd3f' : '#fff6e0';
            for (let k = 1; k < thread.length; k++) { const [x0, y0] = at(maze, thread[k - 1]), [x1, y1] = at(maze, thread[k]); if (Math.abs(x1 - x0) + Math.abs(y1 - y0) > TILE) continue; c.fillRect(Math.min(x0, x1) + 5, Math.min(y0, y1) + 5, Math.abs(x1 - x0) + 1, Math.abs(y1 - y0) + 1); }
        },
        /* The torch: the tiles that it sees. */
        watchman(c, game) {
            const {maze} = game, g = game.ghosts[0]; if (g.stun > 0) return;
            c.fillStyle = kit.veil(game.den.alarm > 0 ? '#f08a3c' : '#f5dc7a', 0.45);
            for (let k = 0, t = g.t; k < 8; k++) { t = maze.next[t * 4 + g.d]; if (t < 0) break; c.fillRect(...at(maze, t), TILE, TILE); }
        },
        /* The dog itself, as long as it is. */
        longdog(c, game) {
            const {body, knot} = game.den, {maze} = game, all = knot || body;
            const tube = (grow, colour, dy = 0) => { c.fillStyle = colour; for (let k = 1; k < all.length; k++) { const [x0, y0] = at(maze, all[k - 1]), [x1, y1] = at(maze, all[k]); if (Math.abs(x1 - x0) + Math.abs(y1 - y0) > TILE) continue; c.fillRect(Math.min(x0, x1) + 2 - grow, Math.min(y0, y1) + 2 - grow + dy, Math.abs(x1 - x0) + 6 + grow * 2, Math.abs(y1 - y0) + 5 + grow * 2); } };
            const F = fur(); tube(1, P.k); tube(0, F.N); tube(-1, F.n, -1);
            if (all.length > 1) { const [x, y] = at(maze, all.at(-1)); c.fillStyle = P.k; c.fillRect(x + 3, y - 3, 3, 6); c.fillStyle = F.n; c.fillRect(x + 4, y - 2, 1, 5); }
        }
    };

    const POSES = {}; // how somebody stands at a special moment, for those of maze-minis-view-2.js and of the packs
    skin.minis = {
        under(c, game, time) { if (game.den) GROUND[game.stage.host]?.(c, game, time); },
        pose: (g, game, time) => POSES[g.kind.key]?.(g, game, time) || {},
        ghost(place, g, game, pos, time) {
            const pose = skin.minis.pose(g, game, time), lift = pose.up || 0; pos = pose.at || pos;
            const moving = !still.matches && !pose.sleeps, set = looks[pose.form || g.form || g.kind.key](), dizzy = g.daze > 0 || g.stun > 0.8, face = g.d === 1 ? 0 : g.d === 3 ? 1 : (g.face ?? 1); g.face = face;
            const kind = g.kind.key, walk = !moving || dizzy ? 0 : kind === 'cocoon' ? (time % 1.7 < 0.4 ? 1 : 0) : kind === 'cub' ? (g.p > 0 ? Math.floor(time * 7) % 2 : 0) : g.hold <= 0 ? Math.floor(time * 7) % 2 : 0, shake = moving && g.kind.key === 'coat' && g.afraid ? Math.floor(time * 14) % 2 : 0;
            const large = skin.large?.has(g, game, time); if (!large) place(set[face][walk], pos, shake, (dizzy ? 1 : 0) - lift); // the larger ones lie further back: js/maze-boss-view.js
            const top = large ? -skin.large.top(g, game, pos, time) : -(set[0][0].height >> 2) - 6;
            if (dizzy) for (let k = 0; k < 3; k++) { const a = (moving ? time * 5 : 0) + k * 2.1; place(kit.dot(k ? '#ffd93d' : '#ffffff', 2), pos, Math.round(Math.cos(a) * 11), top + Math.round(Math.sin(a) * 2)); }
            if (pose.say && !dizzy) place(pose.say, pos, face ? 9 : -9, top - 2 - (moving ? Math.floor(time * 3) % 2 : 0));
            if (pose.sleeps && !dizzy) { const z = still.matches ? 1 : Math.floor(time * 2) % 3; kit.word(place, pos, (face ? -7 : 7) + z, top - 1 - z * 2); }
            if (kind === 'cub' && moving && !dizzy) { const puff = time % 2.4; if (puff < 0.9) place(kit.dot(P.c, puff < 0.45 ? 2 : 1), pos, (face ? 1 : -1) * (9 + Math.round(puff * 4)), -1 - Math.round(puff * 3)); } // its breath in the cold
            if (g.kind.key === 'watchman' && game.den.alarm > 0) { place(kit.bar('#ff4a2e', 2, 5), pos, 0, top - 7); place(kit.bar('#ff4a2e', 2, 2), pos, 0, top - 2); }
        },
        /* A still picture, for sheets and tests. */
        names: () => Object.keys(looks), face: key => looks[key]()[1][0],
        /* For packs: pictures as in ART with their colors and the second ones as in SECOND, what lies on the ground, and the sounds to borrow. */
        add({art = {}, colours = P, second = {}, ground = {}, poses = {}, as = {}}) { Object.assign(POSES, poses); dress(art, colours, second); Object.assign(GROUND, ground); Object.assign(AS, as); }
    };

    /* What js/maze-lures.js brings: each glitters, and pales before it goes. */
    const SHINE = [[-5, -4], [5, -6], [6, 3], [-4, 5]];
    const LURES = {
        silver: [thing(['...kkkk...', '.kkwwwwkk.', '.kwwssssk.', 'kwwskkssSk', 'kwskwwkssk', 'kwsswwssSk', 'kssskkssSk', '.ksssssSk.', '.kkSSSSkk.', '...kkkk...']), thing(['....kk....', '...kwwk...', '..kwwsSk..', '..kwksSk..', '..kwksSk..', '..kwksSk..', '..kwksSk..', '..kwwsSk..', '...kSSk...', '....kk....'])],
        magpie: [sprite(['..............', '........kkk...', '.......kkwkk..', '.......kkkkyy.', 'k.....kkkkk.k.', 'kkk..kkwwwk.k.', '.kkkkkwwwwk.y.', '..kbbkkwwk.yYy', '...kkkkkk..yYy', '.....y.y....y.', '....yy.yy.....'], P), sprite(['........kkk...', '.......kkwkk..', 'k......kkkkyy.', 'kkk...kkkkk.k.', '.kkbbkkwwwk.k.', '..kkkbbwwwk.y.', '....kkkwwk.yYy', '.....kkkk..yYy', '......y.y...y.', '..............', '..............'], P)],
        coin: thing(['..........', '..........', '...kkkk...', '..kwwssk..', '..kwssSk..', '..kwssSk..', '..kssSSk..', '...kkkk...', '..........', '..........']),
        door: [thing(['.kkkkkkkk.', 'krrrrrrRRk', 'krkkkkkkRk', 'krkyyyykRk', 'krkyyyykRk', 'krkyyyykRk', 'krkyyyykRk', 'krkyyyykRk', 'krkyyyykRk', 'krkyyyykRk']), thing(['.kkkkkkkk.', 'krrrrrrRRk', 'krkkkkkkRk', 'krkrrrRkRk', 'krkrrrRkRk', 'krkrryRkRk', 'krkrrrRkRk', 'krkrrrRkRk', 'krkrrrRkRk', 'krkkkkkkRk'])]
    };
    LURES.magpie = LURES.magpie.map(right => [figures.mirrored(right), right]);
    skin.lure = (c, game, time) => {
        const one = game.lure, {maze} = game, moving = !still.matches; if (moving && one.left < 2 && Math.floor(one.left * 3) % 2) return; // about to go
        const glitter = (x, y) => { const k = moving ? Math.floor(time * 5) % 4 : 0, [i, j] = SHINE[k]; c.fillStyle = '#fffbe0'; c.fillRect(x + 5 + i, y + 5 + j, 1, 1); c.fillRect(x + 4 + i, y + 5 + j, 3, 1); c.fillRect(x + 5 + i, y + 4 + j, 1, 3); };
        if (one.kind === 'trail') { one.coins.forEach((t, i) => { const [x, y] = at(maze, t); c.drawImage(LURES.coin, x, y - (moving && (Math.floor(time * 8) - i) % 9 === 0 ? 2 : 0)); }); glitter(...at(maze, one.t)); return; }
        if (one.kind === 'door') { for (const t of [one.t, one.to]) { const [x, y] = at(maze, t); c.drawImage(LURES.door[one.rest > 0 ? 1 : 0], x, y); glitter(x, y); } return; }
        const p = game.position(one), x = Math.round(p.x * TILE), y = Math.round(p.y * TILE), step = moving ? Math.floor(time * 6) % 2 : 0, own = LURES[one.kind] ? null : skin.lures?.[one.kind];
        if (own) own(c, game, time, x, y); else if (one.kind === 'magpie') c.drawImage(LURES.magpie[step][one.d === 1 ? 0 : 1], x - 2, y - 2 - step); else c.drawImage(LURES.silver[step], x, y);
        glitter(x, y);
    };

    /* Until they are recorded: the nearest sounds that are there already. See SOUNDS-NEEDED.md. */
    const AS = {'mini-enters': 'tell', 'mini-hit': 'boss-hit', 'mini-down': 'boss-down', 'way-out': 'gate', part: 'gate-warn', swept: 'brick', stalled: 'crash', dumped: 'landed', knot: 'crash', creak: 'gate-warn', 'fell-in': 'crash', crackle: 'brick', kicked: 'brick-laid', clack: 'brick', buried: 'crash', 'locked-in': 'crash', spotted: 'tell', unplugged: 'snuff', thread: 'item', snapped: 'shield', unwound: 'award', lure: 'item-appears', silver: 'fruit', trail: 'pellet', 'trail-done': 'award', door: 'portal'};
    window.addMazeMinis?.(kit, skin);
    const play = sound.play; sound.play = function (type, ...more) { return play.call(this, AS[type] || type, ...more); };
};
