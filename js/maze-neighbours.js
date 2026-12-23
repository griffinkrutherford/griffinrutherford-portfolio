/*
 * The neighbours of the later worlds, drawn by hand for this site: one character is one pixel. Nobody shares a body.
 * Each has pictures for the side, the front and the back, two steps each, with its own feet on the bottom row.
 * The keys are the looks that maze-ghosts.js and maze-dreams.js name.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./maze-cast.js')); else root.MazeNeighbours = make(root.MazeCast);
})(typeof self !== 'undefined' ? self : this, function (cast) {
    'use strict';
    const {over, CLASP} = cast;
    const LEGS = [['...kfk....kfk...', '...kfFk...kfFk..', '...kkkk...kkkk..'], ['....kfk..kfk....', '...kfFk..kfFk...', '...kkkk..kkkk...']];
    const on = (body, legs = LEGS) => legs.map(feet => [...body, ...feet]);
    const views = (side, front = side, back = side, legs = LEGS) => ({side: on(side, legs), front: on(front, legs), back: on(back, legs)});
    const wide = rows => rows.map(row => row + [...row].reverse().join('')), blank = n => Array(n).fill('.'.repeat(16)), blind = (rows, skin) => rows.map(row => row.replace(/e/g, skin));

    /* Echo: a dressing mirror. Somebody small and red is always in it. */
    const MIRROR = ['....kkkkkkkk....', '...kFFFFFFFFk...', '..kFkkkkkkkkfk..', '..kFkgggggWkfk..', '..kFkggGGWgkfk..', '..kFkgGGGGgkfk..', '..kFkgReeRgkfk..', '..kFkgRRRRgkfk..', '..kFkggCCggkfk..', '..kFkWgggggkfk..', '..kfkkkkkkkkfk..', '...kffffffffk...', '....kkkkkkkk....'];
    const echo = {name: 'Echo', art: views(over(MIRROR, 6, 6, ['RReR']), MIRROR, over(MIRROR, 4, 2, ['ffffffff', 'fkFFFFkf', 'fFkFFkFf', 'fFFkkFFf', 'fFFkkFFf', 'fFkFFkFf', 'fkFFFFkf', 'ffffffff', 'ffffffff'])),
        colours: {k: '#1f1220', F: '#c9835c', f: '#8a4d3c', g: '#a9c9e8', W: '#ffffff', G: '#f2b63c', R: '#ea5545', e: '#2b0f1e', C: '#f8e8cc'}, tone: {L: '#ffffff', B: '#a9c9e8'}};

    /* Brix: a stack of bricks with a hard hat on. */
    const STACK = ['......kkkk......', '....kkYYHYkk....', '...kYYYYHYYyk...', '..kYYYYYYYYyyk..', '.kkkkkkkkkkkkkk.', '.kBBBBmBBBBBmbk.', '.kbbbbmbbbbbmbk.', '.kmmmmmmmmmmmmk.', '.kBBmBeBBBeBmBk.', '.kbbmbebbbebmbk.', '.kmmmmmmmmmmmmk.', '.kBBBBmBBBBBmbk.', '.kbbbbmbbbbbmbk.', '.kkkkkkkkkkkkkk.'];
    const plain = STACK.map((row, y) => blind([row], y === 8 ? 'B' : 'b')[0]);
    const brix = {name: 'Brix', art: views(over(plain, 7, 8, ['eBBBe', 'ebbbe']), STACK, plain), colours: {k: '#2a1018', Y: '#ffc93f', H: '#fff3b0', y: '#c98a1c', B: '#d96b45', b: '#a8472f', m: '#e6c3a6', e: '#1b0a10', f: '#7a5a40', F: '#a9805c'}, tone: {L: '#e6c3a6', B: '#d96b45'}};

    /* Peep: a puppet booth. The curtain is open only while nobody looks. */
    const BOOTH = ['.......kk.......', '.......kWWk.....', '......kkkk......', '....kkPPWWkk....', '..kkPPWWPPWWkk..', '.kPPPWWWPPPWWWk.', '.kkkkkkkkkkkkkk.', '..kNkPQiiQPknk..', '..kNkPiyiyPknk..', '..kNkQiiiiQknk..', '..kNkQiiiiQknk..', '..kNkkkkkkkknk..', '..kNNNNNNNNnnk..', '..kkkkkkkkkkkk..'];
    const peep = {name: 'Peep', art: {...views(BOOTH, BOOTH, over(BOOTH, 4, 7, ['NNNNNNNN', 'NnnnnnnN', 'NNNNNNNN', 'NnnnnnnN', 'NNNNNNNN'])), shut: on(over(BOOTH, 5, 7, Array(4).fill('PQPPQP')))}, colours: {k: '#2a1024', P: '#ff7fae', W: '#fff1f6', Q: '#c94a80', i: '#1d0a1a', y: '#ffe9a8', N: '#e6b98a', n: '#a97a58', f: '#a97a58', F: '#e6b98a'}, tone: {L: '#fff1f6', B: '#ff7fae'}};

    /* Twofer: salt and pepper in one stand. Out of it, two shakers. */
    const SHAKER = ['..kkkk..', '.kSSSsk.', '.kSkSkk.', 'kkkkkkkk', 'kLGGGGgk', 'kLeGGegk', 'kLGGGGgk', 'kLGGGggk', '.kkkkkk.'], SALT = SHAKER.map(row => row.replace(/L/g, 'W').replace(/G/g, 'w').replace(/g/g, 'x'));
    const caddy = (left, right) => ['.......kk.......', '......kSSk......', ...left.slice(0, 8).map((row, i) => i < 3 ? row.slice(0, 7) + 'kk' + right[i].slice(1) : row + right[i]), 'kSSSSSSSSSSSSSsk', 'kkkkkkkkkkkkkkkk'], stand = caddy(SHAKER, SALT);
    const twofer = {name: 'Twofer', art: views(stand, stand, caddy(blind(SALT, 'w'), blind(SHAKER, 'G'))), colours: {k: '#16201a', S: '#d5dde4', s: '#8b98a6', L: '#e3ffa0', G: '#a4d63f', g: '#5f8f1d', W: '#ffffff', w: '#eef2e6', x: '#aeb8a4', e: '#16201a', f: '#8b98a6', F: '#d5dde4'}, tone: {L: '#ffffff', B: '#a4d63f'}};
    const STEPS = [['.kfk.kfk', '.kkk.kkk'], ['..kfkfk.', '..kkkkk.']];
    const shaker = {name: 'Shaker', art: {side: on(SHAKER, STEPS), front: on(SHAKER, STEPS), back: on(blind(SHAKER, 'G'), STEPS)}, colours: twofer.colours, tone: twofer.tone};

    /* Bolt: a roller skate. */
    const SKATE = ['....kkkkk.......', 'kk..kYYYyk......', 'kWkkkWYYyk......', '.kWWkYYYyk......', '..kkkWYYYykk....', '....kYYYYYYYkk..', '....kWYYYYeYeYk.', '....kyyyyyyyyyk.', '...kkkkkkkkkkkkk', '...kRRRRRRRRRRrk', '....kkkkkkkkkkk.'], WHEELS = [['....kSWk..kSWk..', '....kWSk..kWSk..', '.....kk....kk...'], ['....kWSk..kWSk..', '....kSWk..kSWk..', '.....kk....kk...']];
    const TOE = wide(['........', '....kkkk', '....kYYW', '....kYYY', '....kYWW', '...kYYYY', '...kYeYY', '...kyyyy', '..kkkkkk', '..kRRRRR', '...kkkkk']), TOE_WHEELS = [['....kSk..kSk....', '....kWk..kWk....', '.....k....k.....'], ['....kWk..kWk....', '....kSk..kSk....', '.....k....k.....']];
    const bolt = {name: 'Bolt', art: {side: on(SKATE, WHEELS), front: on(TOE, TOE_WHEELS), back: on(blind(TOE, 'Y'), TOE_WHEELS)}, colours: {k: '#241420', Y: '#ffa94a', y: '#c96a24', W: '#ffffff', R: '#4b8fe0', r: '#2c5aa0', S: '#aab4c8', e: '#241420'}, tone: {L: '#ffffff', B: '#ffa94a'}};

    /* Doze: an alarm clock. Its hands are its eyebrows. */
    const ALARM = ['..kkk......kkk..', '.kbBBk.kk.kBBbk.', '.kBBkkkHHkkkBBk.', '..kkkBBBBBBkkk..', '...kBWWWWWWDk...', '..kBWkWWWWkWDk..', '..kBWWkWWkWWDk..', '..kBWeeWWeeWDk..', '..kBWWWWWWWWDk..', '..kBWWWkkWWWDk..', '...kBWWWWWWDk...', '....kDDDDDDk....', '.....kkkkkk.....'];
    const CAP = ['......kkkkkk....', '....kkNNnNNNkkk.', '...kNNnNNNnNkkWk', '..kNNnNNNnNNk.k.', '..kWWWWWWWWWWk..'];
    const napping = over([...CAP, ...ALARM.slice(5)], 4, 5, ['WWWWWWWW', 'WWWWWWWW', 'WkkWWkkW']);
    const doze = {name: 'Doze', art: {...views(ALARM, ALARM, over(ALARM, 4, 4, ['BBBBBBBD', 'BBBBBBBB', 'BBDDDDBB', 'BBDDDDBB', 'BBBBBBBB', 'BBDBBDBB', 'BBBBBBBD'])), nap: on(napping)}, colours: {k: '#171a33', b: '#e3e9ff', B: '#8fa3e8', D: '#5468b8', H: '#f0b84a', W: '#fdf8e6', e: '#171a33', N: '#d9616b', n: '#f7b0a4', f: '#5468b8', F: '#8fa3e8'}, tone: {L: '#fdf8e6', B: '#8fa3e8'}};

    /* Mothball: a moth. It never puts its feet down. */
    const MOTH = [['..k..k....k..k..', '...k..kkkk..k...', 'kkk..kBBBBk..kkk', 'kLLkkkeBBekkkLLk', 'kLWLLkBBBBkLLWLk', 'kLLLLkBLLBkLLLLk', '.kLWLkBBBBkLWLk.', '.kDLLkBLLBkLLDk.', '..kDDkBBBBkDDk..', '...kkkkBBkkkk...', '.......kk.......', ...blank(3)], ['kk..k......k..kk', 'kLk..kkkkkk..kLk', 'kLLk.kBBBBk.kLLk', 'kLWLkkeBBekkLWLk', '.kLLLkBBBBkLLLk.', '.kDLLkBLLBkLLDk.', '..kDDkBBBBkDDk..', '...kkkBLLBkkk...', '.....kBBBBk.....', '......kkkk......', ...blank(4)]];
    const mothball = {name: 'Mothball', art: {side: MOTH, front: MOTH, back: MOTH.map(rows => blind(rows, 'B'))}, colours: {k: '#2a1d14', L: '#f1dcb0', W: '#c9583c', B: '#a98a5e', D: '#b0905c', e: '#fff3b0'}, tone: {L: '#fff7dd', B: '#cdb48a'}};

    /* Number Nine: a sheep, counted. */
    const SHEEP = ['...kkkkkkkkk....', '..kWWwWWWWwWk...', '.kWWWWWWwWWkkkk.', 'kWwWWNNNWWkFFFFk', 'kWWWWNWNWWkFeFFk', 'kWWwWNNNWwkFFFpk', 'kWWWWWWNWWWkkkk.', '.kwWWNNNWWwk....', '..kwwWwwWwk.....', '...kkkkkkkk.....'], FLOCK = wide(['....kkkk', '..kkWWWW', '.kWWWWwW', 'kkkWWWWW', 'kFkkFFFF', '.kkFFFFF', '..kFeFFF', '..kFFFFp', '.kWkFFFF', '.kwWkkkk', '..kwwWwW', '...kkkkk']);
    const HOOVES = [['...kFk....kFk...', '...kkk....kkk...'], ['....kFk..kFk....', '....kkk..kkk....']];
    const nine = {name: 'Number Nine', art: {side: on(SHEEP, HOOVES), front: on(FLOCK, HOOVES), back: on(wide(['....kkkk', '..kkWWWW', '.kWWWWwW', 'kWWwWWWW', 'kWWWWWWW', 'kWWwWWkk', 'kWWWWkWW', '.kWWWkWW', '.kwWWWkk', '..kwwWwW', '...kkkkk']), HOOVES)}, colours: {k: '#1f1830', W: '#f4f1ff', w: '#c9c2e2', F: '#5a5478', p: '#d98aa0', e: '#ffffff', N: '#d9484f'}, tone: {L: '#ffffff', B: '#c9c2e2'}};

    /* Downstairs: a stool from the floor below. Everything it has points up; it hops on its seat. */
    const STOOL = wide(['.kkk.kk.', '.kOk.kok', '.kOk.kok', '.kOkkkok', '.kOkoooo', '.kOkkkok', '.kOk.kok', '.kOk.kok', 'kkkkkkkk', 'kOOOOOOO', 'kOOeOOOO', 'koOeOOOO', 'kkkkkkkk']);
    const hop = rows => [[...blank(1), ...rows], [...rows, ...blank(1)]];
    const downstairs = {name: 'Downstairs', art: {side: hop(over(blind(STOOL, 'O'), 6, 10, ['eOOOOe', 'eOOOOe'])), front: hop(STOOL), back: hop(blind(STOOL, 'O'))}, colours: {k: '#2a130c', O: '#f0a064', o: '#b5653a', e: '#2a130c'}, tone: {L: '#ffd0a8', B: '#f0a064'}};

    /* Molly: a back tooth, one filling. */
    const MOLAR = ['...kkkk..kkkk...', '..kWWWWkkWWWwk..', '.kWWWWWWWWWWwwk.', '.kWWWWWWWWWWWwk.', '.kWWeWWWWeWWWwk.', '.kWWeWWWWeWWWwk.', '.kWWWWWWWWWWwwk.', '..kWWWWGGWWWwk..', '..kWWWWWWWWwwk..'], ROOTS = [['..kWWWWkkWWwwk..', '...kWWk..kWwk...', '...kWk....kwk...', '....k......k....'], ['..kWWWWkkWWwwk..', '..kWWWk..kWwwk..', '...kkWk..kwkk...', '.....k....k.....']];
    const molly = {name: 'Molly', art: views(over(blind(MOLAR, 'W'), 6, 4, ['eWWWWe', 'eWWWWe']), MOLAR, MOLAR.map(row => row.replace(/[eG]/g, 'W')), ROOTS), colours: {k: '#2a2030', W: '#fffbee', w: '#cfc6b4', G: '#f0b84a', e: '#2a2030'}, tone: {L: '#ffffff', B: '#eadfb8'}};

    /* Auntie: she comes with the frame. */
    const FRAME = ['......kkkk......', '.kkkkkkkkkkkkkk.', '.kGgGGGGGGGGGok.', '.kGkkkkkkkkkkok.', '.kGkTTThhTTTkok.', '.kGkTThhhhTTkok.', '.kGkThhffhhTkok.', '.kGkTheffehTkok.', '.kGkTTffffTTkok.', '.kGkTTTffTTTkok.', '.kGkTppPPppTkok.', '.kGkkkkkkkkkkok.', '.kGoooooooooook.', '.kkkkkkkkkkkkkk.'];
    const auntie = {name: 'Auntie', art: {...views(over(FRAME, 5, 7, ['hfefeh']), FRAME, over(FRAME, 4, 4, ['NNNNNNNN', 'NnNNNNnN', 'NNnNNnNN', 'NNNnnNNN', 'NNNnnNNN', 'NNnNNnNN', 'NnNNNNnN'])), watch: on(over(FRAME, 5, 6, ['WWffWW', 'WeffeW']))}, colours: {k: '#22141c', G: '#e6b44c', g: '#fff3b0', o: '#9a6a24', T: '#3f6f70', h: '#c9c2d6', f: '#f0c8a0', p: '#6a4a8c', P: '#ffe9d0', e: '#22141c', W: '#ffffff', N: '#a9805c', n: '#6a4a34', F: '#e6b44c'}, tone: {L: '#fff3b0', B: '#e6b44c'}};

    /* Knock Knock: a door on feet. */
    const DOOR = ['..kkkkkkkkkkkk..', '..kFFFFFFFFFfk..', '..kFkkkkkkkkfk..', '..kFkBBBBBbkfk..', '..kFkBkkkkbkfk..', '..kFkBeBBebkfk..', '..kFkBBBBBbkfk..', '..kFkBBGGBbkfk..', '..kFkBGBBGbkfk..', '..kFkBBGGBbkfk..', '..kFkBBBBBbkfk..', '..kFkBkkkkbkfk..', '..kFkBBBBBbkfk..', '..kkkkkkkkkkkk..'];
    const knock = {name: 'Knock Knock', art: views(over(DOOR, 5, 5, ['BeBBeb']), DOOR, over(DOOR, 5, 3, Array(10).fill('BBbBBb'))), colours: {k: '#241010', F: '#f3e4c4', f: '#b59a74', B: '#4f8f86', b: '#2c5a58', G: '#ffd76a', e: '#ffffff'}, tone: {L: '#f3e4c4', B: '#4f8f86'}};

    /* Almost You: the same purse, put together by somebody who had only heard of you. */
    const wrong = rows => { const cut = rows.length - 11; return [...rows.slice(cut, cut + 8).reverse(), ...rows.slice(0, cut).reverse(), ...rows.slice(cut + 8)]; };
    const almost = {name: 'Almost You', art: Object.fromEntries(['side', 'front', 'back'].map(view => [view, [wrong(CLASP[view][0]), wrong(CLASP[view][2])]])),
        colours: {k: '#1c2018', R: '#a9ad74', L: '#d6d9a2', D: '#777b4c', d: '#4f5334', G: '#b8bcc0', g: '#eceff0', o: '#6c7276', C: '#3f3a4a', c: '#2c2836', b: '#8f879c', s: '#4f5334', i: '#0d0f0b', e: '#1c2018', w: '#ffffff', P: '#a9ad74', p: '#a9ad74'}, tone: {L: '#eceff0', B: '#a9ad74'}};

    /* Choir: three organ pipes, one note. */
    const PIPE = {top: 'kkkkk', rim: 'kWWWk', mouth: 'kWiik', body: 'kWCck'};
    const pipes = seen => [...Array.from({length: 13}, (_, y) => [3, 0, 5].map(from => { const j = y - from; return j < 0 ? '.....' : PIPE[j === 0 ? 'top' : j === 1 ? 'rim' : seen && (j === 4 || j === 5) ? 'mouth' : 'body']; }).join('') + '.'), 'kkkkkkkkkkkkkkk.', 'kBBBBBBBBBBBBbk.', 'kkkkkkkkkkkkkkk.'];
    const choir = {name: 'Choir', art: views(pipes(true), pipes(true), pipes(false), [['..kbk.....kbk...'], ['...kbk...kbk....']]), colours: {k: '#10202c', W: '#f0fdff', C: '#9adbe8', c: '#4f93ad', i: '#10202c', e: '#10202c', B: '#7a5a8c', b: '#4d3860'}, tone: {L: '#f0fdff', B: '#9adbe8'}};

    return {4: echo, 5: brix, 6: peep, 7: twofer, 8: bolt, 9: doze, 10: mothball, 11: nine, 12: downstairs, 13: molly, 14: auntie, 15: knock, 16: almost, 21: choir, shaker};
});
