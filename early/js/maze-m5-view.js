/*
 * Pictures and sounds of The Waiting Room, Spelling and The Unbuilt Street, made for this site: one character is one pixel.
 * js/maze-m5-rules.js holds the rules. Fetched shortly before one of these levels is played (js/maze-packs.js).
 * looks[art](stage, maze, colours) makes a level's picture like the ones in js/maze-dream-skin.js.
 */
(window.MazePackViews = window.MazePackViews || {}).m5 = function (kit, skin, sound) {
    'use strict';
    const {core, sprite, still, street, figures, pixels, art} = kit, TILE = pixels.TILE, INK = '#1d1420', {hash} = street;
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const paint = (w, h, draw) => { const c = canvasOf(w, h), x = c.getContext('2d'); draw((a, b, i, j, colour) => { x.fillStyle = colour; x.fillRect(a, b, i, j); }, x); return c; };
    const beat = (time, rate, frames) => still.matches ? 0 : Math.floor(time * rate) % frames;

    /* ---------- Letters: 5 by 7, for words on walls; the small 3 by 5 digits come from pacman-art.js ---------- */

    const LETTERS = {
        A: '.###.#...##...#######...##...##...#', B: '####.#...##...#####.#...##...#####.', C: '.#####....#....#....#....#.....####', D: '####.#...##...##...##...##...#####.', E: '######....#....####.#....#....#####',
        F: '######....#....####.#....#....#....', G: '.#####....#....#..###...##...#.####', H: '#...##...##...#######...##...##...#', I: '#####..#....#....#....#....#..#####', K: '#...##..#.#.#..##...#.#..#..#.#...#',
        L: '#....#....#....#....#....#....#####', M: '#...###.###.#.##.#.##...##...##...#', N: '#...###..##.#.##..###...##...##...#', O: '.###.#...##...##...##...##...#.###.', P: '####.#...##...#####.#....#....#....',
        R: '####.#...##...#####.#.#..#..#.#...#', S: '.#####....#.....###.....#....#####.', T: '#####..#....#....#....#....#....#..', U: '#...##...##...##...##...##...#.###.', V: '#...##...##...##...##...#.#.#...#..',
        W: '#...##...##...##.#.##.#.###.###...#', X: '#...##...#.#.#...#...#.#.#...##...#', Y: '#...##...#.#.#...#....#....#....#..', '?': '.###.#...#....#...#...#.........#..', '.': '..............................##...', "'": '..#....#...........................'
    };
    const letter = (put, key, x, y, colour) => { const rows = LETTERS[key]; if (rows) for (let i = 0; i < 35; i++) if (rows[i] === '#') put(x + i % 5, y + (i / 5 | 0), 1, 1, colour); };
    const written = {};
    /* A word as a picture, with an edge that keeps it readable on anything. */
    function word(text, colour, edge = INK) {
        const key = text + colour + edge;
        return written[key] || (written[key] = paint(text.length * 6 + 1, 9, put => {
            for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) [...text].forEach((k, i) => letter(put, k, 1 + i * 6 + dx, 1 + dy, edge));
            [...text].forEach((k, i) => letter(put, k, 1 + i * 6, 1, colour));
        }));
    }
    const digit = (put, n, x, y, colour, scale = 1) => pixels.DIGITS[n].forEach((row, j) => [...row].forEach((on, i) => { if (on === '#') put(x + i * scale, y + j * scale, scale, scale, colour); }));

    /* ---------- The neighbours ---------- */

    const steps = (body, legs) => legs.map(feet => [...body, ...feet]);
    const views = (legs, front, side = front, back = front) => ({front: steps(front, legs), side: steps(side, legs), back: steps(back, legs)});
    const rub = (rows, keys, skin) => rows.map(row => [...row].map(c => keys.includes(c) ? skin : c).join(''));
    const right = rows => rows.map(row => row.replace(/([^e])e([^ek.])/g, (all, a, b) => a + b + 'e')); // eyes one pixel ahead
    const mirror = rows => rows.map(row => row + [...row].reverse().join(''));
    const SHOES = [['....kfk..kfk....', '...kffk..kffk...', '...kkkk..kkkk...'], ['...kfk....kfk...', '..kffk....kffk..', '..kkkk....kkkk..']];
    const METAL = [['...kSk....kSk...', '...kkk....kkk...'], ['....kSk..kSk....', '....kkk..kkk....']];

    const ROW = ['.kkkkkk..kkkkkk.', '.kOOOok..kOOOok.', '.kOOOok..kOOOok.', '.keOeok..keOeok.', '.kOOOok..kOOOok.', '.kOkOok..kkkOok.', '.kOOOok..kOOOok.', '.kkkkkkkkkkkkkk.', 'kOOOOOOkkOOOOOOk', 'koooooosSooooook', '.kkkkkkkkkkkkkk.'];
    const COOLER = ['.....kkkkkk.....', '....kbBBBBnk....', '....kbBBBBnk....', '....kbBBwBnk....', '....kbwBBBnk....', '....kBBBBBnk....', '.....kkkkkk.....', '...kkWWWWWWkk...', '...kWWWWWWWwk...', '...kWeWWeWWwk...', '...kWeWWeWWwk...', '...kWWWWWWWwk...', '...kWrrWBBWwk...', '...kwwwwwwwwk...', '...kkkkkkkkkk...'];
    const ISSUE = ['.kkkkkkkkkkkkkk.', '.kRRRRRRRRRRRrk.', '.kRWRWRWWRWRRrk.', '.kRWWWRWRRWRRrk.', '.kRRRRRRRRRRRrk.', '.kPPhhhhhhPPPpk.', '.kPhhffffhhPPpk.', '.kPhfeffefhPPpk.', '.kPhffffffhPPpk.', '.kPPfRRRRfPPPpk.', '.kPPPffffPPPPpk.', '.kYYYYYYYYYYYyk.', '.kYkkkYkkkkYYyk.', '.kkkkkkkkkkkkkk.'];
    const AD = ['.kkkkkkkkkkkkkk.', '.kPPPPPPPPPPPpk.', '.kPkkkkkkkkPPpk.', '.kPPPPPPPPPPPpk.', '.kPkkkkkkPPPPpk.', '.kPPPPPPPPPPPpk.', '.kPYYYYPkkkkPpk.', '.kPYRRYPPPPPPpk.', '.kPYRRYPkkkPPpk.', '.kPYYYYPPPPPPpk.', '.kPPPPPPPPPPPpk.', '.kPkkkkkkkkPPpk.', '.kPPPPPPPPPPPpk.', '.kkkkkkkkkkkkkk.'];
    const COMMA = ['.....kkkkkkk....', '....kIIIIIIik...', '...kIIIIIIIIik..', '...kIWeIIWeIik..', '...kIWeIIWeIik..', '...kIIIIIIIIik..', '...kIIIkkIIIik..', '....kIIIIIIIik..', '.....kkkIIIIik..', '.......kIIIik...', '......kIIIik....', '....kkIIiik.....', '....kiiikk......', '.....kkk........'];
    const KNIGHT = ['..kkkkkk..kkkkk.', '..kKKKhk.kKKKhk.', '...kKKk.kKKKkk..', '...kKKkkKKKk....', '...kKKkKKKk.....', '...kKKKKKk......', '...kKeKKeKk.....', '...kKeKKeKKk....', '...kKKKKKKKKk...', '...kKKkkKKKKk...', '...kKKk.kKKKKk..', '..kKKKhk.kKKKhk.', '..kkkkkk.kkkkkk.'];
    const QUERY = ['....kkkkkkkk....', '...kQQQQQQQqk...', '..kQQQQQQQQQqk..', '..kQeQQQQeQQqk..', '..kQeQkkQeQQqk..', '..kQQk..kQQQqk..', '..kkk...kQQQqk..', '.......kQQQqk...', '......kQQQqk....', '......kQQqk.....', '......kkkkk.....'], HOPS = [['................', '......kkkk......', '......kQqk......', '......kkkk......'], ['......kkkk......', '......kQqk......', '......kkkk......', '................']];
    const CONE = ['......kkkk......', '.....kOOOok.....', '.....kOOOok.....', '....kWWWWWwk....', '....kWWWWWwk....', '....kOOOOOok....', '...kOeOOeOOok...', '...kOeOOeOOok...', '...kOOOOOOOok...', '..kWWWWWWWWWwk..', '..kWWWWWWWWWwk..', '..kOOOOOOOOOok..', '.kkkkkkkkkkkkkk.', '.kOOOOOOOOOOOok.', '.kkkkkkkkkkkkkk.'];
    const BARROW = ['.....kkkk.......', '...kkggggkk.....', '..kgGgggGggkk...', '.kgggGggggGggk..', 'kkkkkkkkkkkkkkkk', 'kBBBBBBBBBBBBBbk', '.kBWeBBWeBBBBbk.', '.kBWeBBWeBBBBbk.', '..kBBBBBBBBBbk..', '..kBBkkkkBBBbk..', '...kbbbbbbbbk...', '...kkkkkkkkkk...'], WHEEL = [['....kSkkk..kSk..', '....kkSkk..kSk..', '.....kkk...kkk..'], ['....kkSkk..kSk..', '....kSkSk..kSk..', '.....kkk...kkk..']];
    const INCH = ['..kkkkkkkkkkkk..', '.kYYYYYYYYYYYyk.', '.kYYkkkkkkkYYyk.', '.kYkWWWWWWWkYyk.', '.kYkWeWWWeWkYyk.', '.kYkWeWWWeWkYyk.', '.kYkWWWWWWWkYyk.', '.kYkWWRRRWWkYyk.', '.kYYkkkkkkkYYyk.', '.kYYYYYYYYYYYyk.', '.kyyyyyyyyyyyyk.', '..kkkkkkkkkkkk..'];
    const people = {
        500: {name: 'Row C', art: views(METAL, ROW, right(ROW), rub(ROW, 'e', 'O')), colours: {k: '#2a1710', O: '#ee8f3c', o: '#b35f22', e: '#2a1710', S: '#c3ccd8', s: '#8b97a8'}, tone: {L: '#ffd09a', B: '#ee8f3c'}},
        501: {name: 'Gulp', art: views(METAL, COOLER, right(COOLER), rub(rub(COOLER, 'e', 'W'), 'r', 'W')), colours: {k: '#16243a', b: '#e6fbff', B: '#7cc7ee', n: '#4a93c4', w: '#c2ccd8', W: '#f7f8f4', e: '#16243a', r: '#e2555c', S: '#8b97a8'}, tone: {L: '#e6fbff', B: '#7cc7ee'}},
        502: {name: 'Last Year\u2019s Issue', art: views(SHOES, ISSUE, right(ISSUE), AD), colours: {k: '#2b1420', R: '#d8434e', r: '#99283a', W: '#ffffff', P: '#a8dcd2', p: '#6faea6', h: '#8a5a2c', f: '#f3c9a2', e: '#2b1420', Y: '#f7df7d', y: '#c4a13e'}, tone: {L: '#ffffff', B: '#d8434e'}},
        503: {name: 'Comma', art: views(SHOES, COMMA, right(COMMA), rub(COMMA, 'eW', 'I')), colours: {k: '#260f22', I: '#b0508f', i: '#7c3468', W: '#ffffff', e: '#260f22', f: '#e8c06a'}, tone: {L: '#f4c4e2', B: '#b0508f'}},
        504: {name: 'Silent K', art: views(SHOES, KNIGHT, right(KNIGHT), rub(KNIGHT, 'e', 'K')), colours: {k: '#1c2a2e', K: '#d3efe6', h: '#94c2b6', e: '#1c2a2e', f: '#b0513e'}, tone: {L: '#ffffff', B: '#94c2b6'}},
        505: {name: 'Query', art: views(HOPS, QUERY, right(QUERY), rub(QUERY, 'e', 'Q')), colours: {k: '#33101f', Q: '#ff7d9c', q: '#c04769', e: '#33101f'}, tone: {L: '#ffd0dc', B: '#ff7d9c'}},
        506: {name: 'Cone', art: views(SHOES, CONE, right(CONE), rub(CONE, 'e', 'O')), colours: {k: '#33140c', O: '#ff7a2e', o: '#c24e14', W: '#fff6ea', w: '#cfc3bb', e: '#33140c', f: '#5a5f78'}, tone: {L: '#fff6ea', B: '#ff7a2e'}},
        507: {name: 'Barrow', art: views(WHEEL, BARROW, right(BARROW), rub(BARROW, 'eW', 'B')), colours: {k: '#14231c', B: '#3fa36c', b: '#256a45', g: '#a7a9b4', G: '#d4d6de', W: '#ffffff', e: '#14231c', S: '#b8c0cc'}, tone: {L: '#d4d6de', B: '#3fa36c'}},
        508: {name: 'Inch', art: views(SHOES, INCH, right(INCH), rub(INCH, 'eRW', 'Y')), colours: {k: '#241c10', Y: '#ffd23f', y: '#b98c14', W: '#fffbe8', e: '#241c10', R: '#d8434e', f: '#5a5f78'}, tone: {L: '#fffbe8', B: '#ffd23f'}}
    };
    for (const [look, one] of Object.entries(people)) figures.add(Number(look), one);
    const shoes = SHOES.map(rows => figures.standing([...Array(13).fill('.'.repeat(16)), ...rows], people[504].colours));

    /* ---------- The bosses ---------- */

    skin.addBoss('desk', { // The Receptionist: she and the counter are one piece of furniture
        rows: ['......hHHHH', '....hHHHHhH', '...hHHhHHHH', '...HHHHHhHH', '...HHhHHHHH', '...HHHFFFFF', '...HHFFFFFF', '..RRGGGGGFF', '...HGWWPGGG', '...HGWWPGFF', '...HGGGGGFF', '..YHFFFFFFF', '..Y.FFRRRRR', '....FFRWWWW', '....fFFRRRR', '.....ffFFFF', '..CCCCCCfff', 'kkkkkkkkkkk', 'kBBBBBBBBBB', 'kbbbbbbbbbb', 'kBBWWWWWWWW', 'kBBWkkWkkWk', 'kBBWWWWWWWW', 'kBBBBBBBBBB', 'kkkkkkkkkkk'],
        colours: {H: '#b98ad8', h: '#7d55a0', F: '#ffd2b0', f: '#cf9478', G: '#2b1a34', W: '#ffffff', P: '#2b1a34', R: '#e23d5a', Y: '#ffd24a', C: '#3f8f86', k: '#2a1512', B: '#a5643c', b: '#6e3c22'},
        second: {H: '#ff9a5a', h: '#c05a2c', F: '#ffd2b0', f: '#cf9478', G: '#14383c', W: '#ffffff', P: '#14383c', R: '#8a48c8', Y: '#a4f0d4', C: '#c04a84', k: '#161a34', B: '#6a80b0', b: '#445480'}
    });
    skin.addBoss('bee', { // The Spelling Bee: reading glasses, and letters that stuck in the fur
        whole: true, rows: ['....k...........k.....', '.....k.........k......', '......k..kkkk.k.......', '.......kkFHFFkk.......', '......kHHHFFFFfk......', 'kkkk..kHHFFFFffk..kkkk', 'kvwwk.kgggFFgggk.kwwvk', 'kwvwwkkWWWggWWWkkwwvwk', 'kwwvvwkWkWffWkWkwvvwwk', '.kwvwwvgggFfgggvwwvwk.', '.kwwvwwkkkkkkkkwwvwwk.', '..kkwvwkFkFFkFkwvwkk..', '....kkkHHHFFFFfkkk....', '....WWWWHFFFFFFFfk....', '...FWkWWFFFFFFFffdd...', '...kWkWWNNNfNNNNdNk...', '...nWkkWNnNNNnNNnNk...', '...FHFFFFNFFffNfddk...', '...kHFFFFFFffCCCCdk...', '....kNNNNNNfNCWWCk....', '....kNnNNnNNnCWCCk....', '.....kFNffffdCWWC.....', '......kkNNNNNNkk......', '........kkNNkk........', '..........kk..........'],
        colours: {k: '#231a10', F: '#f7b92c', H: '#ffe58a', f: '#d08a1c', d: '#8f5a16', N: '#3a2816', n: '#6a4a26', w: '#d6eef4', v: '#7fa9ba', g: '#a83244', W: '#fff6e0', C: '#3f7fa8'},
        second: {k: '#160e24', F: '#8fd86a', H: '#dcffb0', f: '#5aa83c', d: '#356c28', N: '#3c2458', n: '#7450a0', w: '#ffe4c8', v: '#c89a70', g: '#2f5fb0', W: '#fff6e0', C: '#d0583c'}
    });
    skin.addBoss('planner', { // The Architect: a drafting table with a lamp for a head and a set square on either arm
        whole: true,
        rows: [
            '.........kkkkk..........', '........kgGGGGk.........', '.......kgGGGGGGk........', '......kkkkkkkkkkk.......', '.......kYYkYYkYk........', '........kkYYYkk.........',
            '..........kSk...........', 'k.........kSk.........k.', 'kk........kkSk.......kk.', 'kOkk......kSSk.....kkOk.', 'kOoOkkkkkkkSkkkkkkkOoOk.', 'kOoooOkPPPPPPPPPPkOoooO.',
            'kOokooOkPbbbPPbPkOookoOk', 'kOokkooOkbPPbPbkOookkoOk', 'kOoookoOkbbbbbbkOokoooOk', '.kkkkkkkkPPbPPbPkkkkkkk.', '......kPPbbbPbbPPk......', '.....kPPPPPPPPPPPPk.....',
            '....kkkkkkkkkkkkkkkk....', '....kNNNNNNNNNNNNNNk....', '....kkkkkkkkkkkkkkkk....', '......knk......knk......', '.....knkk......kknk.....', '.....knk........knk.....',
            '....kkkk........kkkk....'
        ], colours: {k: '#1b2440', G: '#2f8f6c', g: '#8fe0b0', Y: '#ffe88a', S: '#c0cce0', O: '#ffb84a', o: '#e0802c', P: '#e8f4ff', b: '#4a8cd8', N: '#b87840', n: '#8a5430'},
        second: {k: '#1b2440', G: '#c8406c', g: '#ffa8c0', Y: '#d8fff0', S: '#e0c890', O: '#90e0d0', o: '#409c94', P: '#fff0d8', b: '#d06840', N: '#7868b0', n: '#4c3c80'}
    });

    /* ---------- What they throw ---------- */

    const {attacks} = skin, INKS = {...attacks.colours, N: '#3f6fa8', T: '#5c6270', t: '#9aa0ae', O: '#ff7a2e'};
    attacks.addThing('stamp', ['..kkkkk..', '..kRRrk..', '..kkkkk..', '...kCk...', '...kCk...', '..kCCDk..', '.kCCCCDk.', 'kCCCCCCDk', 'kEEEEEEEk', 'kkkkkkkkk'], INKS);
    attacks.addThing('page', ['kkkkkkkk.', 'kWWWWWWkk', 'kWkkkkWWk', 'kWWWWWWwk', 'kWRRkkkWk', 'kWRRWWWwk', 'kWWWkkkWk', 'kWWWWWWwk', 'kkkkkkkkk'], INKS);
    attacks.addThing('dot', ['..kkkkk..', '.krrRRRk.', 'krrRRRREk', 'krRRRRREk', 'kRRRRRREk', 'kRRRRRREk', 'kRRRRREEk', '.kREEEEk.', '..kkkkk..'], {...INKS, r: '#ffd0dc', R: '#ff7d9c', E: '#c04769'});
    attacks.addThing('cone', ['....k....', '...kOk...', '...kOk...', '..kWWWk..', '..kOOOk..', '.kWWWWWk.', '.kOOOOOk.', 'kkkkkkkkk', 'kOOOOOOOk', 'kkkkkkkkk'], INKS);
    attacks.addThing('eraser', ['.kkkkkkk.', 'krrrrrrrk', 'krRRRRRRk', 'krRRRRRRk', 'kkkkkkkkk', 'kBBBBBBBk', 'knnnnnnnk', 'kBBBBBBBk', '.kkkkkkk.'], {...INKS, r: '#ffd6d0', R: '#f59a94'});
    attacks.addThing('square', ['k........', 'kk.......', 'kbk......', 'kBbk.....', 'kBkbk....', 'kBkkbk...', 'kBkkkbk..', 'kBBBBBbk.', 'kkkkkkkkk'], INKS);
    attacks.addThing('drone', ['.kkk.kkk.', 'kbbbkbbbk', '.kbbkbbk.', '..kkkkk..', '.kGkGkGk.', 'kGGkGkGWk', 'kGGkGkGGk', '.kGkGkGk.', '..kkkkk..'], INKS);
    attacks.addThing('swarm', ['.kk...kk.', 'kGgk.kGgk', '.kk.k.kk.', '...kGk...', '.kk.k.kk.', 'kGgk.kGgk', '.kk...kk.', '...kGk...', '....k....'], INKS);
    const tileOf = draw => [0, 1].map(n => paint(TILE, TILE, put => draw(put, n)));
    attacks.addLook('stamp', attacks.spikes('#99283a', '#e2555c', '#ffd0c4')); attacks.addLook('page', attacks.swirl('#99283a', '#f3e2bd', '#ffffff')); attacks.addLook('sting', attacks.spikes('#8a5a08', '#ffc62e', '#fff3b0')); attacks.addLook('square', attacks.spikes('#2b4f98', '#9fdcff', '#ffffff'));
    attacks.addLook('swarm', tileOf((put, n) => { for (const [x, y] of n ? [[0, 1], [6, 0], [3, 4], [0, 7], [6, 7]] : [[1, 0], [5, 2], [0, 4], [4, 6], [7, 5]]) { put(x, y, 4, 3, INK); put(x + 1, y + 1, 1, 1, '#ffc62e'); put(x + 2, y + 1, 1, 1, '#fff3b0'); } }));
    attacks.addLook('rope', tileOf((put, n) => { put(0, 0, 2, 10, INK); put(8, 0, 2, 10, INK); put(0, 1, 1, 8, '#f2b63c'); put(9, 1, 1, 8, '#f2b63c'); for (let x = 1; x < 9; x++) { const y = 3 + n + (x > 2 && x < 7 ? 2 : 1); put(x, y - 1, 1, 4, INK); put(x, y, 1, 2, x % 3 ? '#c23a4e' : '#ff8f9c'); } }));
    attacks.addLook('ruler', tileOf(put => { put(0, 1, 10, 8, INK); put(0, 2, 10, 6, '#ffd23f'); put(0, 7, 10, 1, '#b98c14'); for (let x = 0; x < 10; x += 2) put(x, 2, 1, x % 4 ? 2 : 4, INK); }));
    attacks.addLook('circle', tileOf((put, n) => { put(1, 1, 8, 8, INK); put(2, 2, 6, 6, '#ff6a5a'); put(3 + n, 3, 3, 4, '#ffe0d8'); }));
    attacks.addPuddle('water', ['#3f7ea8', '#9fdcff', '#ffffff']); attacks.addPuddle('cement', ['#6d707c', '#a7a9b4', '#d4d6de']); attacks.addPuddle('honey', ['#a5681f', '#ffb52e', '#fff0a8']);

    /* ---------- Shared: marks on the floor, words that rise ---------- */

    const at = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE];
    const bell = [0, 1].map(down => paint(12, 12, put => { put(0, 8, 12, 4, INK); put(1, 9, 10, 2, '#8a5a24'); put(1, 3 + down, 10, 6 - down, INK); put(3, 2 + down, 6, 1, INK); put(3, 3 + down, 6, 1, '#fff0a8'); put(2, 4 + down, 8, 4 - down, down ? '#8b97a8' : '#f2b63c'); put(3, 4 + down, 2, 2, '#fff0a8'); put(5, 1 + down * 2, 2, 2, INK); put(5, 1 + down * 2, 2, 1, '#e2555c'); }));
    const mixer = [0, 1].map(down => paint(12, 12, put => { put(1, 9, 10, 3, INK); put(2, 10, 8, 1, '#ff7a2e'); put(1, 1 + down * 2, 10, 8 - down, INK); put(2, 2 + down * 2, 8, 6 - down, down ? '#8b97a8' : '#ffd23f'); put(4, 2 + down * 2, 1, 6 - down, INK); put(7, 2 + down * 2, 1, 6 - down, INK); put(down ? 9 : 3, down ? 8 : 0, 4, 3, down ? '#a7a9b4' : INK); }));

    let rising = [];
    /* A word over the place where it happened. It climbs and is gone after a moment. */
    const rise = (text, t, colour) => { rising.push({text, t, colour, from: -1}); if (rising.length > 3) rising.shift(); };
    function risen(c, maze, time) {
        rising = rising.filter(one => { if (one.from < 0) one.from = time; return time - one.from < 1.7; });
        for (const one of rising) {
            const picture = word(one.text, one.colour), [x, y] = at(maze, one.t), up = still.matches ? 20 : 14 + Math.min(10, Math.floor((time - one.from) * 14));
            c.drawImage(picture, Math.max(0, Math.min(maze.W * TILE - picture.width, x + 5 - (picture.width >> 1))), Math.max(0, y - up));
        }
    }

    /* ---------- The Waiting Room ---------- */

    const NUMBERS = ['#e2555c', '#c9801c', '#3f9f7c', '#4f86c6', '#a86cc9']; // a second sign beside the digit
    street.FLOORS.waiting = {base: '#2b3a37', line: '#253330', spot: '#33453f'};
    street.HOMES.waiting = {...street.HOMES.street, roof: ['#e8e4d0', '#8f9a86', '#7d8a78', '#5f6b5e'], front: ['#d8d0b4', '#9c9478', '#ece6cc'], mat: ['#b3543c', '#7f3828', '#f0c9a0']};
    street.MATERIALS.waiting = { // painted to shoulder height, like every office of its kind
        rise: 6,
        front: (p, j) => j === 0 ? '#2f4a40' : j === 3 ? '#e8dfb8' : !p.left || !p.right ? '#3f6454' : j < 3 ? p.x % 10 === 0 ? '#4a7563' : '#5f8f78' : j === 5 ? '#fff9dc' : hash(p.x >> 3, p.y) > 0.86 && p.x % 8 > 1 && p.x % 8 < 6 ? '#b3543c' : '#d8cfa8',
        top: p => !p.up || !p.left ? '#fffbe6' : p.down < 1 || p.right < 1 ? '#a8a07e' : p.x % 10 === 4 || p.y % 10 === 7 ? '#bdb592' : p.up > 3 && p.down > 3 && p.left > 5 && p.right > 5 && p.y % 20 > 9 && p.y % 20 < 14 && p.x % 20 > 5 ? '#fdfff2' : '#d3cbaa'
    };
    /* A shut door stands up; an open one is only the mat that lay in front of it, so nobody takes it for a wall. */
    const door = Array.from({length: 6}, (_, n) => ['shut', 'open', 'next'].map(how => n && paint(12, 15, put => {
        const paintedIn = NUMBERS[n - 1];
        if (how === 'open') { put(1, 4, 10, 10, INK); put(2, 5, 8, 8, paintedIn); put(3, 6, 6, 6, '#fff6d8'); digit(put, n, 5, 7, INK); return; }
        put(0, 0, 12, 15, how === 'next' ? '#fff6d8' : INK); put(1, 1, 10, 13, '#c9925c'); put(1, 1, 10, 1, '#e9bd87'); put(2, 2, 8, 11, paintedIn);
        digit(put, n, 4, 3, INK, 2);
        digit(put, n, 3, 2, '#ffffff', 2); put(10, 8, 1, 2, '#ffe08a'); put(1, 13, 10, 1, '#7a4f2c');
    })));
    const tag = Array.from({length: 6}, (_, n) => n && paint(7, 9, put => { put(0, 0, 7, 9, INK); put(1, 1, 5, 7, '#fffbe6'); put(1, 1, 5, 1, NUMBERS[n - 1]); digit(put, n, 2, 3, INK); }));
    const machine = [true, false].map(ready => paint(12, 15, put => { put(1, 0, 10, 11, INK); put(2, 1, 8, 9, ready ? '#e2555c' : '#7a5a60'); put(2, 1, 8, 2, ready ? '#ff9a94' : '#9a7a80'); put(3, 5, 6, 2, INK); put(5, 11, 2, 3, INK); put(3, 13, 6, 2, INK); if (ready) { put(4, 6, 4, 6, INK); put(5, 6, 2, 5, '#fffbe6'); } }));
    const seat = paint(16, 7, put => { put(1, 0, 14, 4, INK); put(2, 1, 12, 2, '#ee8f3c'); put(3, 4, 2, 3, INK); put(11, 4, 2, 3, INK); });
    const board = paint(30, 17, put => { put(0, 0, 30, 17, INK); put(1, 1, 28, 15, '#59606e'); put(2, 2, 26, 13, '#120d14'); put(4, 0, 1, 1, '#c3ccd8'); put(25, 0, 1, 1, '#c3ccd8'); });
    function waiting(stage, maze) {
        const ground = street.createBoard(maze.W * TILE, maze.H * TILE), {put} = ground, home = maze.home, rooms = window.MazePacks.all().find(p => p.name === 'm5').roomsOf(maze);
        street.floor(put, ground.w, ground.h, 'waiting');
        for (let t = 0; t < maze.N; t++) if (rooms.room[t] > 0 || rooms.door[t]) { // behind the doors it is warm, and there is a carpet
            const [x, y] = at(maze, t); put(x, y, TILE, TILE, '#5b3140');
            for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) if ((x + i + y + j) % 10 === 0 || (x + i - y - j + 400) % 10 === 0) put(x + i, y + j, 1, 1, '#74404c');
            put(x + 4, y + 4, 2, 2, '#4a2735');
        }
        const picture = kit.picture(ground);
        return {
            back: c => c.drawImage(picture, 0, 0),
            over(c, game) {
                const {queue} = game;
                for (let t = 0; t < maze.N; t++) if (rooms.door[t]) { const [x, y] = at(maze, t); const n = rooms.door[t]; c.drawImage(door[n][queue.called === n ? 1 : queue.next === n && queue.left < 1.6 ? 2 : 0], x - 1, y - 4); }
                rooms.machines.forEach((t, k) => { const [x, y] = at(maze, t); c.drawImage(machine[queue.rest[k] > 0 || queue.ticket ? 1 : 0], x - 1, y - 5); });
                for (const mark of game.marks) { const [x, y] = at(maze, mark.t); c.drawImage(bell[mark.on ? 1 : 0], x - 1, y - 2); }
            },
            runner(c, place, game, spot) {
                const {queue} = game;
                if (queue.ticket && game.state === 'play') place(tag[queue.ticket], spot, 0, -14);
                return false;
            },
            ghost(c, place, g, game, spot) {
                if (game.queue.sat > 0 && g.state === 'hunt' && !g.scared) place(seat, spot, 0, 3);
                return false;
            },
            front(c, game, pac, time, place) {
                const {queue} = game, [hx, hy] = at(maze, home), x = hx + 5 - 15, y = hy - 17, sat = queue.sat > 0;
                for (const g of game.ghosts) if (g.kind.key === 'row' && g.state === 'hunt' && !g.scared) place(tag[g.number], game.position(g), 0, -13);
                c.drawImage(board, x, y);
                const ink = (a, b, w, h, colour) => { c.fillStyle = colour; c.fillRect(x + a, y + b, w, h); };
                const soon = queue.left < 1.6 && !sat, show = soon && !still.matches ? 1 + Math.floor(queue.left * 6) % rooms.numbers : queue.called;
                if (sat) { const all = word('ALL', '#ffb84a', '#120d14'); c.drawImage(all, x + 6, y + 4); }
                else if (show) { digit(ink, show, 5, 4, soon ? '#8a5a2c' : '#ffb84a', 2); for (let k = 0; k < Math.ceil(queue.left); k++) ink(14 + k % 4 * 3, 5 + (k >> 2) * 4, 2, 2, '#3fae7c'); if (queue.next && soon) { ink(20, 9, 5, 5, NUMBERS[queue.next - 1]); digit(ink, queue.next, 21, 9, '#ffffff'); } }
                risen(c, maze, time);
            },
            hear(event, game) {
                if (event.type === 'ticket') rise('TAKEN', event.t, '#fffbe6');
                if (event.type === 'number' && event.yours) rise('YOU', game.pac.t, '#ffe08a');
                if (event.type === 'everybody') rise('SIT', event.t, '#ffb84a');
                if (event.type === 'rung') rise('RING', event.t, '#ffe08a');
                if (event.type === 'next') rise('NEXT', event.t, '#ff9aa8');
            }
        };
    }

    /* ---------- Spelling ---------- */

    street.FLOORS.spelling = {base: '#262a4a', line: '#20233f', spot: '#2e3358'};
    street.HOMES.spelling = {...street.HOMES.street, roof: ['#f3e2bd', '#b3543c', '#99452f', '#6e2f24'], front: ['#f0dfb8', '#b39a6c', '#fff3d2'], mat: ['#3f6fa8', '#2b4f7c', '#cfe4ff']};
    street.MATERIALS.spelling = { // books on their sides, and pages lying open on top of them
        rise: 5,
        front: (p, j) => j === 4 ? '#fff6dc' : j === 0 ? '#5a2430' : !p.left || !p.right ? '#8f3a3c' : j === 2 ? '#e8d6a8' : j === 3 ? '#cbb584' : p.x % 13 === 4 ? '#ffd76a' : '#a8484a',
        top: p => !p.up || !p.left ? '#fffaf0' : !p.down || !p.right ? '#b8a478' : p.up > 1 && p.down > 1 && p.left > 1 && p.right > 1 && p.y % 3 === 0 && (hash(p.x >> 2, p.y) > 0.3 || p.x % 4 === 0) && hash(p.x, p.y) > 0.12 ? '#9c8f7c' : '#ecdfc0'
    };
    const block = (key, gold) => paint(12, 17, put => { // a wooden letter, or a gold one that sits loose
        const [face, light, side, ink] = gold ? ['#ffd24a', '#fff6c4', '#b3761a', '#5a2c08'] : ['#f7edd6', '#ffffff', '#a98a62', '#33203a'];
        put(0, 0, 12, 17, INK); put(1, 1, 10, 11, face); put(1, 1, 10, 1, light); put(1, 1, 1, 11, light); put(1, 12, 10, 4, side); put(1, 12, 10, 1, gold ? '#8a5410' : '#7d6242'); letter(put, key, 3, 3, ink); for (let i = 0; i < 35; i++) if (gold && LETTERS[key][i] === '#') put(4 + i % 5, 3 + (i / 5 | 0), 1, 1, ink);
    });
    const blocks = {}, blockOf = (key, gold) => blocks[key + gold] || (blocks[key + gold] = block(key, gold));
    const hole = paint(TILE, TILE, put => { for (let i = 0; i < 10; i += 2) { put(i, 0, 1, 1, '#8f86b8'); put(i, 9, 1, 1, '#8f86b8'); put(0, i, 1, 1, '#8f86b8'); put(9, i, 1, 1, '#8f86b8'); } });
    const hut = paint(16, 8, put => { for (let j = 0; j < 7; j++) { put(7 - j, j, 2 + j * 2, 1, INK); if (j) put(8 - j, j, j * 2, 1, j % 2 ? '#c98a4a' : '#a4672f'); } put(0, 7, 16, 1, INK); });
    const bus = [false, true].map(back => paint(26, 15, put => {
        const p = (x, y, w, h, colour) => put(back ? 26 - x - w : x, y, w, h, colour);
        p(0, 0, 26, 13, INK); p(1, 1, 24, 11, '#e2453c'); p(1, 1, 24, 1, '#ff9a8a'); p(1, 9, 24, 1, '#ffe08a'); for (let x = 2; x < 18; x += 5) p(x, 3, 4, 4, '#bfe4f2'); p(21, 3, 4, 6, '#bfe4f2'); p(24, 10, 2, 2, '#fff3b0'); // nobody sits in it
        for (const x of [3, 18]) { p(x, 10, 5, 5, INK); p(x + 1, 11, 3, 3, '#9aa0ae'); }
    }));
    const RIGHTNOW = {here: 'HERE', old: 'OLD'};
    function spelling(stage, maze) {
        const ground = street.createBoard(maze.W * TILE, maze.H * TILE);
        street.floor(ground.put, ground.w, ground.h, 'spelling');
        const picture = kit.picture(ground), hung = {time: Infinity, x: 0, y: 0};
        return {
            back: c => c.drawImage(picture, 0, 0),
            over(c, game, time) {
                const {map, states} = game.spelling;
                for (const one of map.words) {
                    const state = states[one.n], soon = state.gone >= 0 && state.left < 2;
                    [...one.word].forEach((key, i) => {
                        const [x, y] = at(maze, one.tiles[i]), loose = state.gone < 0 && one.loose.includes(i);
                        if (i === state.gone) { c.drawImage(hole, x, y); if (soon) { c.fillStyle = kit.veil('#fff6c4', 1 - state.left / 2); c.fillRect(x + 1, y + 1, 8, 8); } return; }
                        c.drawImage(blockOf(key, loose), x - 1, y - 5 - (loose && beat(time * 1 + i * 0.3, 2.4, 2)));
                    });
                }
                if (game.spelling.lure < 0) return;
                const [x, y] = at(maze, game.spelling.lure), r = still.matches ? 6 : 3 + beat(time, 6, 6); // everybody comes here
                c.fillStyle = '#ffe08a'; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; c.fillRect(Math.round(x + 5 + Math.cos(a) * r), Math.round(y + 5 + Math.sin(a) * r), 1, 1); }
            },
            ghost(c, place, g, game, spot, time) {
                if (g.kind.key === 'silent' && !g.scared && !g.seen && g.state === 'hunt') { place(shoes[beat(time, 7, 2)], spot); return true; }
                return false;
            },
            front(c, game, pac, time, place) {
                const {spelling: s, bee} = game, {map, states} = s;
                for (const one of map.words) if (states[one.n].does === 'hut') { const [x, y] = at(maze, one.tiles[states[one.n].gone]); c.drawImage(hut, x - 3, y - 8); }
                for (const g of game.ghosts) if (g.state === 'hunt' && !g.scared) {
                    const where = game.position(g);
                    if (g.fiend > 0) place(kit.shape('horns', 12, 5, p => { p.fillStyle = INK; p.fillRect(0, 0, 4, 5); p.fillRect(8, 0, 4, 5); p.fillStyle = '#ff6a5a'; p.fillRect(1, 1, 1, 3); p.fillRect(2, 3, 1, 1); p.fillRect(10, 1, 1, 3); p.fillRect(9, 3, 1, 1); }), where, 0, -11);
                    if (s.old > 0 && !g.boss) place(kit.shape('stick', 4, 11, p => { p.fillStyle = INK; p.fillRect(0, 0, 4, 3); p.fillRect(1, 0, 3, 11); p.fillStyle = '#c98a4a'; p.fillRect(1, 1, 2, 1); p.fillRect(2, 1, 1, 9); }), where, 9, 0);
                }
                if (s.bus) { const picture = bus[s.bus.dir > 0 ? 0 : 1]; if (s.bus.wait > 0) { c.fillStyle = '#ffe08a'; const x = s.bus.dir > 0 ? s.bus.x * TILE + 12 : s.bus.x * TILE - 4; c.fillRect(Math.round(x), s.bus.y * TILE + 3, 3, 3); } else c.drawImage(picture, Math.round((s.bus.x + 0.5) * TILE - 13), s.bus.y * TILE - 5); }
                if (stage.layout === 'spelling') plate(c, s.found);
                if (bee) spell(c, game, bee, time);
                risen(c, maze, time);
            },
            hear(event) {
                if (event.type === 'spelled') rise(event.word, event.t, '#ffe08a');
                if (event.type === 'misspelled') rise(event.word, event.t, '#bfffd8');
            }
        };
        /* The plate over the neighbours' door collects what is missing. It is not a list. */
        function plate(c, found) {
            const [x, y] = at(maze, maze.home); c.fillStyle = INK; c.fillRect(x - 9, y - 15, 29, 11); c.fillStyle = '#f3e2bd'; c.fillRect(x - 8, y - 14, 27, 9);
            [...'STAY'].forEach((key, i) => { if (found[i]) letter((a, b, w, h, colour) => { c.fillStyle = colour; c.fillRect(a, b, w, h); }, key, x - 6 + i * 6, y - 13, '#a8322e'); else { c.fillStyle = '#b39a6c'; c.fillRect(x - 6 + i * 6, y - 7, 5, 1); } });
        }
        function spell(c, game, bee, time) {
            const g = game.ghosts.find(one => one.boss), near = game.position(g); if (time < hung.time || time - hung.time > 0.7) Object.assign(hung, {time, x: near.x, y: near.y}); // letter after letter sliding by would flicker: the word catches up now and then
            const where = hung, mid = Math.round((where.x + 0.5) * TILE), top = Math.round((where.y + 0.5) * TILE) - 27;
            const text = bee.word ? bee.word.word : bee.saidLeft > 0 ? bee.said.word : '';
            if (!text) return;
            const many = bee.word ? Math.min(text.length, 1 + Math.floor(bee.age / bee.long * text.length)) : text.length, wide = text.length * 11 + 1, left = Math.max(0, Math.min(maze.W * TILE - wide, mid - (wide >> 1))), y = Math.max(0, top < 0 ? top + 42 : top);
            for (let i = 0; i < many; i++) c.drawImage(blockOf(text[i], bee.word ? i === bee.word.at : !bee.word), left + i * 11, y);
            if (!bee.word) return;
            const [x, row] = at(maze, bee.letter); // the same letter, on the floor
            c.drawImage(blockOf(text[bee.word.at], true), x - 1, row - 5 - beat(time, 3, 2));
            const r = 9; c.fillStyle = '#fff6c4'; for (const [i, j] of [[-r, -r], [r, -r], [-r, r - 2], [r, r - 2]]) c.fillRect(x + 5 + i - 1, row + 3 + j, 2, 2);
        }
    }

    /* ---------- The Unbuilt Street ---------- */

    const PLAN = {base: '#1f4038', grid: '#25493f', strong: '#30584c', line: '#f3e2b4', faint: '#b89a5e', card: '#c9ab72', fold: '#8a6c40', shade: '#132a26'}; // a cutting mat, and streets of brown card laid out on it;
    const NOTES = [[0, 'PROPOSED'], [0.35, 'WHO ASKED?'], [0.75, 'YOU ASKED']];
    street.HOMES.plan = street.HOMES.street;
    /* own: the two drawings of a boss's place, flat and built. */
    function plan(stage, maze, colours, own) {
        const W = maze.W * TILE, H = maze.H * TILE;
        const real = own ? own.built : kit.picture(street.paint(maze, 'street', {tint: '#e08a5a', lit: false, doors: false, floor: true}));
        const solid = (x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && maze.rows[y][x] === '#';
        const drawing = own ? own.flat : paint(W, H, put => {
            put(0, 0, W, H, PLAN.base);
            for (let x = 0; x < W; x += 5) put(x, 0, 1, H, x % 50 ? PLAN.grid : PLAN.strong); for (let y = 0; y < H; y += 5) put(0, y, W, 1, y % 50 ? PLAN.grid : PLAN.strong);
            const inside = (x, y) => { const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); return solid(tx, ty); };
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inside(x, y)) {
                const outer = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1), foot = !inside(x, y + 2) || !inside(x, y + 3) || !inside(x, y + 4);
                // a flat piece of card: a cut edge in front, pencil hatching on top, and no outline anywhere
                put(x, y, 1, 1, outer ? PLAN.shade : foot ? PLAN.fold : (x + y) % 8 === 0 ? PLAN.faint : PLAN.card);
            }
            for (let t = 0; t < maze.N; t++) if (maze.floor[t] && !maze.house[t]) { const [x, y] = at(maze, t); put(x + 4, y + 5, 2, 1, PLAN.strong); }
        });
        /* The widest piece of wall holds the note in the margin: one word above the other, on paper of its own. */
        let note = null, widest = 0;
        for (let y = 0; y < maze.H - 1; y++) for (let x = 0; x < maze.W; x++) { let w = 0; while (solid(x + w, y) && solid(x + w, y + 1) && Math.abs(x + w - maze.home % maze.W) + Math.abs(y - ((maze.home / maze.W) | 0)) > 3) w++; if (w > widest) { widest = w; note = [x * TILE + w * 5, y * TILE + 10]; } }
        const notes = NOTES.map(([, text]) => { const parts = text.split(' '), w = Math.max(...parts.map(part => part.length)) * 6 + 5, h = parts.length * 8 + 5; return paint(w, h, put => { put(0, 0, w, h, INK); put(1, 1, w - 2, h - 2, '#fff6d8'); parts.forEach((part, row) => [...part].forEach((k, n) => letter(put, k, ((w - part.length * 6) >> 1) + n * 6, 3 + row * 8, '#7a3f2a'))); }); });
        const now = canvasOf(W, H), n = now.getContext('2d'); let shown = null, count = -1;
        const wetness = kit.veil('#c9cbd6', 0.55);
        function build(built) {
            shown = built.slice(); n.clearRect(0, 0, W, H);
            for (let t = 0; t < maze.N; t++) if (built[t]) { const [x, y] = at(maze, t); n.drawImage(real, x - 10, y - 10, 30, 30, x - 10, y - 10, 30, 30); }
            const door = at(maze, maze.home); n.drawImage(real, door[0] - 20, door[1] - 20, 50, 48, door[0] - 20, door[1] - 20, 50, 48);
            // tiles that are still cardboard stay cardboard, whatever stands beside them
            for (let t = 0; t < maze.N; t++) if (maze.floor[t] && !built[t]) { const [x, y] = at(maze, t); n.drawImage(drawing, x, y, TILE, TILE, x, y, TILE, TILE); n.fillStyle = own ? own.line : PLAN.line; for (const [d, a, b, w, h] of [[0, 0, 0, 10, 1], [1, 0, 0, 1, 10], [2, 0, 9, 10, 1], [3, 9, 0, 1, 10]]) { const o = maze.open[t * 4 + d]; if (o >= 0 && built[o]) for (let k = 0; k < 10; k += 3) n.fillRect(x + a + (w > 1 ? k : 0), y + b + (h > 1 ? k : 0), w > 1 ? 2 : 1, h > 1 ? 2 : 1); } }
        }
        return {
            ownWalls: true,
            back(c, game) {
                const {plan: p} = game;
                c.drawImage(drawing, 0, 0);
                if (count !== p.count || !shown || p.built.some((v, t) => !!v !== !!shown[t])) { build(p.built); count = p.count; }
                c.drawImage(now, 0, 0);
                for (const t of p.pouring) { const [x, y] = at(maze, t); c.fillStyle = '#8d909c'; c.fillRect(x + 1, y + 1, 8, 8); c.fillStyle = wetness; c.fillRect(x, y, TILE, TILE); }
            },
            over(c, game) {
                for (const mark of game.marks) {
                    if (mark.spill > 0) for (const t of mark.zone) { const [x, y] = at(maze, t); c.fillStyle = '#8d909c'; c.fillRect(x, y + 1, TILE, 8); c.fillStyle = '#c9cbd6'; c.fillRect(x + (t * 3) % 6, y + 3, 3, 1); c.fillRect(x + (t * 5) % 7, y + 6, 2, 1); }
                    const [x, y] = at(maze, mark.t); c.drawImage(mixer[mark.on ? 1 : 0], x - 1, y - 2);
                }
                if (own) return;
                const share = game.plan.count / game.plan.whole, sign = notes[NOTES.findLastIndex(([from]) => share >= from)]; c.drawImage(sign, Math.max(0, Math.min(W - sign.width, note[0] - (sign.width >> 1))), Math.max(0, note[1] - (sign.height >> 1)));
                if (!stage.fades) return;
                for (let t = 0; t < maze.N; t++) if (game.plan.built[t] === 2 && maze.exitDist[t] > 3 && game.time - game.plan.used[t] > 21) { const [x, y] = at(maze, t); c.fillStyle = kit.veil(PLAN.base, 0.5); c.fillRect(x, y, TILE, TILE); } // nobody has come this way for a while
            },
            front(c, game, pac, time) { risen(c, maze, time); },
            hear(event, game) {
                if (event.type === 'forgotten' && event.n > 3) rise('CLOSED', event.t, '#f3e2b4');
                if (event.type === 'tipped') rise('OOPS', event.t, '#ffe08a');
                if (event.type === 'stuck') rise('STUCK', event.t, '#ffe08a');
            }
        };
    }

    /* ---------- Sound: other worlds' recordings, treated ---------- */

    if (sound.recorded) Object.assign(sound.recorded, {ticket: ['key', 0.8, 0.8], number: ['gate', 0.7, 1.2], everybody: ['lamp', 0.9], rung: ['ring', 1, 1.4], next: ['stare', 0.6], spelled: ['key', 0.9, 1.3], rewritten: ['key', 0.4, 0.7], spelling: ['tooth', 0.8], misspelled: ['item', 0.9], built: ['brick', 0.22, 1.4, 0.05], forgotten: ['doubt', 0.4], rubbed: ['belts', 0.3, 1.5, 0.2], tipped: ['gulp', 0.9], stuck: ['crash', 0.7]});
    return {looks: {waiting, spelling, plan}};
};
