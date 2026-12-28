/*
 * Pictures and sounds of pack M1: The Laundromat, Low Tide, Lost Mail. One character is one pixel; everything turns in whole steps.
 * Fetched shortly before one of these worlds is played (js/pacman.js). The rules are in js/maze-m1-rules.js.
 */
window.MazePackViews = window.MazePackViews || {};
window.MazePackViews.m1 = function (kit, skin, sound) {
    'use strict';
    const {pixels, core, sprite, still, street, figures} = kit, {shared} = window.MazePacks.all().find(pack => pack.name === 'm1'), TILE = pixels.TILE, {DX, DY} = core, LINE = '#170c20';
    const {createBoard} = street, hash = (x, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
    const half = rows => rows.map(row => row + [...row].reverse().join('')), blank = n => Array(n).fill('.'.repeat(16)), blind = (rows, skinKey) => rows.map(row => row.replace(/[eW]/g, skinKey));
    const hop = rows => [[...blank(2), ...rows], [...rows, ...blank(2)]];
    const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const painted = (w, h, colourAt) => { const c = canvasOf(w, h), x = c.getContext('2d'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const colour = colourAt(i, j); if (colour) { x.fillStyle = colour; x.fillRect(i, j, 1, 1); } } return c; };
    const ground = (maze, colourAt) => painted(maze.W * TILE, maze.H * TILE, colourAt);
    const looks = {};

    /* ---------- The Laundromat ---------- */

    street.MATERIALS.laundry = { // rows of machines: white lids with a seam between them, round windows in front
        rise: 6,
        front(p, j) {
            const k = p.x % 10, up = j === 0 || j === 5;
            if (!p.left || !p.right || k === 9) return '#7f9c98';
            if (up || k < 1 || k > 7) return j === 5 ? '#f4fbf8' : '#b7cdc9';
            const corner = (k === 1 || k === 7) && (j === 1 || j === 4);
            return corner ? '#b7cdc9' : k === 1 || k === 7 || j === 1 || j === 4 ? '#5b7a80' : k === 3 && j === 3 ? '#f4fbf8' : hash(Math.floor(p.x / 10), p.y) > 0.6 ? '#ff9f8a' : '#2c4a5c';
        },
        top: p => !p.up || !p.left ? '#ffffff' : p.down < 3 ? p.down === 1 && p.x % 10 === 3 ? '#ff8a6a' : p.down === 1 && p.x % 10 === 5 ? '#ffe08a' : '#9dbab6' : p.x % 10 === 9 ? '#a4beba' : !p.right ? '#a4beba' : p.y % 10 === 0 ? '#c3d6d2' : '#dfece8'
    };
    street.HOMES.laundry = {roof: ['#ffffff', '#f2a08c', '#e4826f', '#a9524c'], front: ['#dfece8', '#8fb0ab', '#f4fbf8'], door: ['#ffe9a8', '#d9a441', '#8f6424'], step: '#f4fbf8', mat: ['#2f8f86', '#1f6660', '#bdf0e4']};

    const FEET = [['.kRRRk....kRRRk.', '.kRRRk....kRRRk.', '.kwwwk....kwwwk.', '..kkk......kkk..'], ['..kRRRk..kRRRk..', '..kRRRk..kRRRk..', '..kwwwk..kwwwk..', '...kkk....kkk...']];
    const JOHNS = half(['..kkkkkk', '.kNNNNNN', '.kNNWeNN', '.kNNWWNN', '.kwwwwww', '.kRrRRRr', '.kRrRRRb', '.kRrRRRr', '.kRrRRkk']), walks = body => FEET.map(feet => [...body, ...feet]);
    figures.add(100, {name: 'Long Johns', art: {side: walks(JOHNS), front: walks(JOHNS), back: walks(blind(JOHNS, 'N'))}, colours: {k: '#2a0f16', N: '#3b1420', W: '#ffffff', e: '#1b0a10', w: '#fff0e2', R: '#d8504a', r: '#b03a3c', b: '#ffe08a'}, tone: {L: '#fff0e2', B: '#d8504a'}});
    const COAT = half(['...kkkkk', '..kFfFkN', '.kFFfkNN', '.kfFkNWe', '.kFFkNWW', 'kFfFFkNN', 'kFFFfFkk', 'kfFFFFFk', 'kFFfFFgk', 'kFFFFfFk', 'kfFFfFFk', 'kFFfFFgk']), HEM = [half(['kFfFFFfk', '.kkFFkkk', '...kk...']), half(['kfFFfFFk', 'kFFkkFFk', '.kk..kk.'])];
    const coat = body => HEM.map(hem => [...body, ...hem]);
    figures.add(101, {name: 'The Good Coat', art: {side: coat(COAT), front: coat(COAT), back: coat(half(['...kkkkk', '..kFfFFF', '.kFFfFFf', '.kfFFFFF', '.kFFFfFF', 'kFfFFFFf', 'kFFFfFFF', 'kfFFFFfF', 'kFFfFFFF', 'kFFFFfFk', 'kfFFfFFk', 'kFFfFFfk']))}, colours: {k: '#24120c', F: '#b9854f', f: '#8a5a32', N: '#1c0d0a', W: '#fff6da', e: '#1c0d0a', g: '#f2c65a'}, tone: {L: '#f0cd9a', B: '#b9854f'}});
    const SOCK = ['....kkkkkkk.....', '....kwwwwwk.....', '....kYwYwYk.....', '....kWWWWWk.....', '....kGGGGGk.....', '....kWWWWWk.....', '....kGGGGGk.....', '....kWeWWeWk....', '....kWeWWeWkkk..', '....kWWWWWWWWGk.', '....kGWWWWWWGGk.', '....kGGWWWWWGGk.', '.....kkkkkkkkk..'], sockBack = SOCK.map((row, y) => y === 7 || y === 8 ? row.replace(/e/g, 'W') : row);
    figures.add(102, {name: 'Sock', art: {side: hop(SOCK), front: hop(SOCK), back: hop(sockBack)}, colours: {k: '#122a2c', w: '#ffffff', W: '#f7f3e6', Y: '#ffd35a', G: '#2fa39a', e: '#122a2c'}, tone: {L: '#ffffff', B: '#2fa39a'}});
    const KNIT = half(['.....kkk', '..kkkNNN', '.kBBkNWe', 'kBBBkNWW', 'kBBBBkkk', 'kBkBYBYB', 'kBkYBYBY', 'kBkBBBBB', 'kwkRRRRR', 'kkkBRBRB', '..kBBBBB', '..kwwwww', '..kkkkkk']);
    figures.add(103, {name: 'Jumper', art: {side: hop(KNIT), front: hop(KNIT), back: hop(blind(KNIT, 'N'))}, colours: {k: '#1f1230', N: '#2c1840', W: '#ffffff', e: '#1f1230', B: '#8c5fc4', Y: '#ffd35a', R: '#ff8a9c', w: '#cdb2ee'}, tone: {L: '#cdb2ee', B: '#8c5fc4'}});
    skin.addBoss('bigload', {whole: true, rows: [
        '..kkkkkkkkkkkkkkkkkk......', '.kwwwwwwwwwwwwwwwwwwk.....', '.kwkGGGkwwwwwwwkrkbkwk....', '.kwkkkkkwwwwwwwkkkkkwk....', '.kWWWWWWWWWWWWWWWWWWWk....',
        '.kwwwwkkkkkkkkkwwwwwwk....', '.kwwkkMMMMMMMMMkkwwwwk....', '.kwkMMkkkkkkkkkMMkwwwk....', '.kwkMkaaaaaaaaakMkwwwk....', 'kkkkMkaaaasaaaakMkkkkk....',
        'kSSkMkaaooooaoakMkSSSSk...', 'SSskMkaookoooookMkSssSSk..', 'kSSkMkaoooooaoakMkSSSSSk..', 'ksskMkAAoooAAAAkMksskkssk.', 'kSSkMMkAAAAAAAkMMkSSk.kSSk',
        'ksskkMMkkkkkkkMMkkssk.kssk', 'kSSkSkMMMMMMMMMkSSSSk.kSSk', 'kssksskkkkkkkkksssssk.kwwk', 'kSSkSSSSSSSSSSSSSSSSk.kPPk', 'kwwksssssssssssssssskk.kk.',
        'kPPkSSSSSSSSSSSSSSSSk.....', '.kkkwWwWwWwWwWwWwWwWk.....', '..kkkkkkkkkkkkkkkkkkk.....', '...kDDk.........kDDk......', '...kkkk.........kkkk......'
    ], colours: {k: '#1c2433', w: '#f2f5f7', W: '#b9c6d2', G: '#7ee0a0', r: '#ff8a5c', b: '#5cb0ff', M: '#9aa8b8', a: '#6ac4ec', A: '#3a8cc4', s: '#c8403c', S: '#e8625a', o: '#ff9d3d', P: '#f0b48a', D: '#4a5668'},
    second: {k: '#1c2433', w: '#ffd9a0', W: '#d89a54', G: '#ff9cc0', r: '#4cc0a0', b: '#a060d0', M: '#b07038', a: '#b8f0c8', A: '#58b890', s: '#2c5ca0', S: '#4c8cd8', o: '#e85c9c', P: '#f8d0a8', D: '#6c4420'}});
    skin.addFruit('sock', ['..KKKKK.....', '..KWWWK.....', '..KRRRK.....', '..KWWWK.....', '..KRRRK.....', '..KWWWKK....', '..KWWWWWKK..', '..KRWWWWWRK.', '..KRRWWWRRK.', '...KKKKKKK..', '............', '............'], {K: '#2a1020', W: '#fffaf0', R: '#e2555c'});
    skin.attacks.addThing('sock', ['..kkkkk..', '.kWWGGWk.', 'kWWGGWWGk', 'kWGGWWGGk', 'kGGWkkWWk', 'kGWWkWWGk', 'kWWGWWGGk', '.kGGGGWk.', '..kkkkk..'], {k: '#122a2c', W: '#fffaf0', G: '#2fa39a'});
    skin.attacks.addPuddle('lint', ['#7a6a5e', '#c9b8a4', '#efe4d2']);
    const bubble = (put, x, y, r) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const far = Math.hypot(i, j); if (far <= r + 0.3) put(x + i, y + j, far > r - 0.7 ? '#a24a78' : i < 0 && j < 0 ? '#ffffff' : '#ffc9de'); } };
    const foam = spots => { const c = canvasOf(TILE, TILE), x = c.getContext('2d'), put = (i, j, colour) => { x.fillStyle = colour; x.fillRect(i, j, 1, 1); }; x.fillStyle = '#f08db4'; x.fillRect(0, 0, TILE, TILE); for (const [i, j, r] of spots) bubble(put, i, j, r); return c; };
    skin.attacks.addLook('suds', [foam([[2, 2, 2], [7, 3, 3], [3, 7, 3], [8, 8, 1]]), foam([[3, 3, 3], [8, 2, 1], [2, 8, 1], [7, 7, 3]])]);

    /* The turning part from above, in 24 steps: an eight-sided steel plate with a street through it; its rim runs on across the street. */
    const FULL = 24, drumPictures = {};
    function drumPicture(arms, step) {
        const key = `${arms.join()} ${step}`;
        if (drumPictures[key]) return drumPictures[key];
        const angle = -step / FULL * Math.PI * 2, cos = Math.cos(angle), sin = Math.sin(angle), R = 15;
        return (drumPictures[key] = painted(R * 2, R * 2, (i, j) => {
            const a = i + 0.5 - R, b = j + 0.5 - R, x = a * cos - b * sin, y = a * sin + b * cos, r = Math.max(Math.abs(x), Math.abs(y), (Math.abs(x) + Math.abs(y)) * 0.7071) * 1.07;
            if (r > 14.6) return null;
            const lane = arms.some(d => { const along = x * DX[d] + y * DY[d], across = Math.abs(x * DY[d] - y * DX[d]); return along > -4 && across < 4.2; });
            if (lane && r > 11.6 && r <= 13.6) return '#5f8286';
            if (lane) return Math.round(x * 2) % 7 === 0 && Math.round(y * 2) % 7 === 0 ? '#27464a' : '#35595c';
            const edge = arms.some(d => { const along = x * DX[d] + y * DY[d], across = Math.abs(x * DY[d] - y * DX[d]); return along > -5.2 && across < 5.4; });
            if (edge || r > 13.6) return '#1b2b33';
            if (r > 11.6) return a + b < -6 ? '#a9bfc0' : a + b > 8 ? '#5c757b' : '#839b9f'; // dull steel: the square tub is what you see first
            if (Math.abs(Math.abs(x) - Math.abs(y)) < 0.8) return '#4a6268'; // seams from the middle to the corners
            return (Math.floor(x + 40) % 4 === 0 && Math.floor(y + 40) % 4 === 0) ? '#3a5259' : a + b < 0 ? '#6a8388' : '#5b747a';
        }));
    }
    /* What it stands in: a square tub with an opening in the middle of each side. The two marks say which way it goes. */
    const tub = (way, lit) => painted(32, 32, (i, j) => {
        const a = i - 15.5, b = j - 15.5, x = Math.abs(a), y = Math.abs(b), corner = x > 13 && y > 13;
        if (Math.min(x, y) < 4.5) return null;
        if (corner && x + y > 29.5) return null;
        if (x > 14.6 || y > 14.6) return LINE;
        if (Math.hypot(a, b) < 14.6) return null;
        if (Math.hypot(a, b) < 15.4) return LINE;
        if (a * b * way > 0 && x > 10.5 && y > 10.5) return lit ? '#ff7a3a' : '#7fa09c'; // two lamps on the corners it turns towards
        return a + b < 0 ? '#ffffff' : '#c3d6d2';
    });
    const tubs = {'1': [tub(1, false), tub(1, true)], '-1': [tub(-1, false), tub(-1, true)]};
    /* What goes round in a big dryer: a striped sock, a blue shirt that has hold of it, and something yellow nobody has asked for. */
    const WASH = ['...rrr......', '..rrrrr.bb..', '..wwwww.bbb.', '..rrrr.bbbbb', '..wwwwbbbbBb', '...rrrrbbBB.', '...wwwwwBB..', '....rrrrrr..', '..yyywwwwwr.', '.yyyyyrrrrr.', '.yYyyy.rrr..', '..YYY.......'];
    const inDryer = Array.from({length: 8}, (_, step) => {
        const angle = -step / 8 * Math.PI * 2, cos = Math.cos(angle), sin = Math.sin(angle), tone = {r: '#d8584c', w: '#f4e6d0', b: '#7fb0d0', B: '#4f7fa4', y: '#e8b850', Y: '#a87434'};
        return painted(20, 20, (i, j) => {
            const a = i - 9.5, b = j - 9.5, r = Math.hypot(a, b);
            if (r > 9.8) return null;
            if (r > 8.8) return LINE;
            if (r > 7.2) return a + b < 0 ? '#f4fbf8' : '#86a3a2';
            const x = Math.floor(a * cos - b * sin + 6), y = Math.floor(a * sin + b * cos + 5), key = WASH[y]?.[x];
            return key && key !== '.' ? tone[key] : a + b < -7 ? '#6fa0a8' : '#27434f';
        });
    });
    function places(maze) { // thick walls with room for a dryer
        const solid = (x, y) => maze.rows[y]?.[x] === '#', found = [], dx = maze.door % maze.W, dy = (maze.door / maze.W) | 0;
        for (let y = 0; y < maze.H - 2; y++) for (let x = 0; x < maze.W - 2; x++) {
            if (![0, 1, 2].every(j => [0, 1, 2].every(i => solid(x + i, y + j))) || Math.abs(x + 1 - dx) < 5 && Math.abs(y + 1 - dy) < 4) continue;
            const at = {x: (x + 1.5) * TILE, y: (y + 1.5) * TILE - 5};
            if (found.every(o => Math.hypot(o.x - at.x, o.y - at.y) > 44)) found.push(at);
        }
        return found.slice(0, 6);
    }

    looks.laundry = function (stage, maze) {
        const {drums} = shared.laundry(stage, maze), floor = ground(maze, (x, y) => { const a = Math.floor(x / 5), b = Math.floor(y / 5), n = hash(a, b); return (a + b) % 2 ? n > 0.93 ? '#27474b' : '#1d3639' : n > 0.93 ? '#1b3235' : '#172c30'; });
        const dryers = places(maze), foamUp = Array.from({length: 10}, () => ({x: 0, y: 0, left: 0, size: 1})), light = maze.W * 7;
        const drift = game => still.matches || !(game.wash.spin > 0) ? 0 : game.wash.spin / shared.SPIN; // how much of the turn is still to come
        /* Whoever rides is drawn on the way round. */
        const ride = (who, at, game) => {
            const drum = who.ride, left = drift(game);
            if (!drum || !left) return;
            const angle = drum.way * Math.PI / 2 * left, a = at.x - drum.x, b = at.y - drum.y;
            at.x = drum.x + a * Math.cos(angle) - b * Math.sin(angle); at.y = drum.y + a * Math.sin(angle) + b * Math.cos(angle);
        };
        return {
            back(c) { c.drawImage(floor, 0, 0); },
            over(c, game, time) {
                const {wash} = game, warn = wash.left < shared.SHAKE && game.state === 'play', left = drift(game), moving = !still.matches;
                for (const drum of drums) {
                    for (const side of [-15, 5]) c.drawImage(floor, drum.x * TILE + 5 + side, drum.y * TILE - 16, TILE, 6, drum.x * TILE + 5 + side, drum.y * TILE - 16, TILE, 6); // a tub is flat: no wall behind it
                    const x = drum.x * TILE + 5, y = drum.y * TILE + 5, step = ((Math.round((-drum.way * wash.quarter / 4 + drum.way * left / 4) * FULL) % FULL) + FULL) % FULL;
                    const shake = warn && moving ? Math.floor(time * 9 + drum.x) % 2 : 0;
                    c.drawImage(drumPicture(drum.arms, step), x - 15 + shake, y - 15); c.drawImage(tubs[drum.way][warn || left ? 1 : 0], x - 16, y - 16);
                }
                const turn = moving ? Math.floor(time * 2.2) : 0;
                dryers.forEach((at, i) => c.drawImage(inDryer[(turn + i * 3) % 8], at.x - 10, at.y - 10));
            },
            ghost(c, place, g, game, at) { ride(g, at, game); return false; },
            runner(c, place, game, at) { ride(game.pac, at, game); return false; },
            front(c, game, pac, time) {
                const passed = still.matches ? 1 : 1 / 60;
                for (const b of foamUp) if (b.left > 0) { b.left -= passed; b.y -= 0.25; const x = Math.round(b.x + Math.sin(b.left * 6) * 2), y = Math.round(b.y); c.fillStyle = '#ffc9de'; c.fillRect(x, y - 1, b.size, 1); c.fillRect(x - 1, y, 1, b.size); c.fillRect(x + b.size, y, 1, b.size); c.fillRect(x, y + b.size, b.size, 1); }
            },
            hear(event) {
                if (event.type !== 'drum' || still.matches) return;
                foamUp.forEach((b, i) => { const drum = drums[i % drums.length]; Object.assign(b, {x: drum.x * TILE + 5 + (hash(i, light) - 0.5) * 22, y: drum.y * TILE + 2 + (i % 3) * 5, left: 0.7 + i * 0.09, size: 1 + i % 3}); });
            }
        };
    };
    sound.voices.laundry = {wave: 'triangle', coin: 294, tune: [294, 349, 440, 349, 294, 262], power: [140, 560]};
    sound.coins.laundry = ['bite-metal', 0.3, 1.25];
    Object.assign(sound.recorded, {
        drum: ['belts', 0.55, 0.75], 'drum-warn': ['lamp', 0.35, 0.6], ride: ['hop', 0.5, 0.7], socks: ['item', 0.5, 1.4], pair: ['award', 0.9, 0.9]
    });

    /* ---------- Low Tide ---------- */

    const HUTS = [['#e8796a', '#fff2dc'], ['#4fa39a', '#fff2dc'], ['#e6b04c', '#fff2dc'], ['#7d8fc4', '#fff2dc']];
    street.MATERIALS.tide = { // beach huts, shoulder to shoulder
        rise: 6,
        hut: (x, y) => Math.floor(hash(Math.floor(x / 12), Math.floor(y / 40) + 5) * 4) % 4,
        front(p, j) {
            const k = p.x % 12, [paint, white] = HUTS[this.hut(p.x, p.y)];
            if (j === 5) return '#fff8e8';
            if (!p.left || !p.right || k === 0 || j === 0) return '#5a3a3c';
            return k > 4 && k < 8 ? j === 2 && k === 7 ? '#ffe08a' : '#6b4644' : k % 2 ? paint : white;
        },
        top(p) {
            const [paint, white] = HUTS[this.hut(p.x, p.y)];
            return !p.up || !p.left ? '#fff8e8' : p.x % 12 === 0 ? '#8a6a5c' : p.y % 6 === 0 ? '#b99a7c' : p.down < 2 ? paint : (p.y + (p.x % 12 >> 1)) % 11 === 5 ? white : p.y % 6 === 3 ? '#c9ab88' : '#d8bd98';
        }
    };
    street.HOMES.tide = {roof: ['#fff8e8', '#4fa39a', '#3f8a84', '#2a5f60'], front: ['#fff2dc', '#c9a07c', '#ffffff'], door: ['#ffb09c', '#d8604f', '#8f3440'], step: '#f0dcb4', mat: ['#d8bd98', '#b99a7c', '#fff2dc']};

    const steps = (body, legs) => legs.map(feet => [...body, ...feet]);
    const POT = ['......kkkk......', '......kYYk......', '....kkkkkkkk....', '...kPPPPPPPPk...', '...kNWeNNWeNk...', '...kNWWNNWWNkk..', '.kkkPPPPPPPPkPk.', 'kPkPPYPPPPYPPkPk', 'kPPPYYYPPYYYPkPk', '.kPPPYPPPPYPPPk.', '..kPppppppppkk..', '...kkkkkkkkkk...'], CLAWS = [['.kRkkRk..kRkkRk.', 'kRk.kRk..kRk.kRk', 'kk..kk....kk..kk'], ['..kRkRk..kRkRk..', '.kRkkRk..kRkkRk.', '.kk..kk..kk..kk.']];
    figures.add(120, {name: 'The Lodger', art: {side: steps(POT, CLAWS), front: steps(POT, CLAWS), back: steps(POT.map((row, y) => y === 4 || y === 5 ? row.replace(/[WeN]/g, 'P') : row), CLAWS)}, colours: {k: '#241626', Y: '#f2b63c', P: '#f3ead8', p: '#c9b8a0', N: '#2a1420', W: '#ffffff', e: '#241626', R: '#e8604f'}, tone: {L: '#ffffff', B: '#e8604f'}});
    const BOOT = ['.kkkkkk.', 'kBBBBBBk', 'kbWeWebk', 'kbWWWWbk', 'kGGGGGGk', 'kGgGGGGk', 'kGgGGGGk', 'kyyyyyyk', 'kGgGGGGk', 'kGgGGGGk', 'kGGGGGGk', 'kDDDDDDk', '.kkkkkk.'], bootBack = BOOT.map((row, y) => y === 2 || y === 3 ? 'kbbbbbbk' : row), gap8 = '........';
    const boots = boot => [[...boot.map(row => row + gap8).map((row, y) => row.slice(0, 8) + (boot[y - 2] || gap8)), gap8 + boot[11], gap8 + boot[12]], [...boot.map((row, y) => (boot[y - 2] || gap8) + row), boot[11] + gap8, boot[12] + gap8]];
    figures.add(121, {name: 'Wellingtons', art: {side: boots(BOOT), front: boots(BOOT), back: boots(bootBack)}, colours: {k: '#10261f', B: '#c8fff0', b: '#3f9aa0', W: '#ffffff', e: '#10261f', G: '#4f9a4a', g: '#a8dc7a', y: '#ffd35a', D: '#2f6638'}, tone: {L: '#a8dc7a', B: '#4f9a4a'}});
    const GULL = ['......kkkkk.....', '.....kWWWWWk....', '.....kWWWWeWkk..', '.....kWWWWWkOOk.', '.....kWWWWkkkk..', '.....kRwRwRk....', '..kkkkwRwRwk....', '.kGGGGWWWWWWk...', 'kGGGGGGWWWWWk...', 'kDkGGGGWWWWWk...', '.kkDGGGWWWWk....', '...kkkkkkkk.....'], WALK = [['....kOk..kOk....', '....kOOk.kOOk...', '....kkkk.kkkk...'], ['.....kOkkOk.....', '.....kOOkOOk....', '.....kkkkkkk....']];
    figures.add(122, {name: 'The Gull', art: {side: steps(GULL, WALK), front: steps(GULL, WALK), back: steps(GULL.map(row => row.replace('e', 'W')), WALK)}, colours: {k: '#1f1b33', W: '#ffffff', w: '#ffe9e0', R: '#e2555c', e: '#1f1b33', O: '#ff9a3c', G: '#a9b6cc', D: '#4d5775'}, tone: {L: '#ffffff', B: '#a9b6cc'}});
    const SHADE = half(['.......k', '.....kkR', '...kkWWR', '..kWWWRR', '.kRWWWRR', 'kRRWWWRR', 'kRRWWRRR', 'kkkkkkkk', '..kNNWeN', '..kNNWWN', '...kkkkk']), ARMS = [['...k..k..k..k...', '..kPkkPkkPkkPk..', '..kPk.kPk.kPk...', '...kPk.kPk.kPk..', '....k...k...k...'], ['...k..k..k..k...', '..kPkkPkkPkkPk..', '...kPk.kPk.kPk..', '..kPk.kPk.kPk...', '...k...k...k....']];
    figures.add(123, {name: 'Parasol', art: {side: steps(SHADE, ARMS), front: steps(SHADE, ARMS), back: steps(blind(SHADE.map((row, y) => y < 8 ? row.replace(/W/g, 'V') : row), 'N'), ARMS)}, colours: {k: '#3a1230', R: '#ff7a8a', W: '#fff4e4', V: '#fff4e4', N: '#5a2050', e: '#3a1230', P: '#ffb8d0'}, tone: {L: '#fff4e4', B: '#ff7a8a'}});
    const DOOR = half(['..kkkkkk', '.kwwwwww', '.kwGGGGG', '.kwGkkkk', '.kwGkNWe', '.kwGkNWW', '.kwGkkkk', '.kwGGGGG', '.kwGGYYY', '.kwGGGGG', '.kwSGGGg', '.kwGSGGg', '.kkkkkkk']), STAR = [['...kFFk..kFFk...', '...kFFFk.kFFFk..', '...kkkkk.kkkkk..'], ['....kFFkkFFk....', '....kFFFkFFFk...', '....kkkkkkkkk...']];
    figures.add(124, {name: 'Number 14', art: {side: steps(DOOR, STAR), front: steps(DOOR, STAR), back: steps(blind(DOOR, 'G').map(row => row.replace(/N/g, 'G')), STAR)}, colours: {k: '#14202c', w: '#f0dcb4', G: '#2f7f78', g: '#1f5a5a', N: '#0f1a26', W: '#fff3b0', e: '#14202c', Y: '#f2b63c', S: '#ffd0c0', F: '#ff8a5a'}, tone: {L: '#f0dcb4', B: '#2f7f78'}});
    skin.addBoss('duck', {whole: true, rows: [
        '......kkkkkkkk........', '....kkHHmHYYYYkk......', '...kHHHHmYYYYYYYk.....', '..kHHHYYmYYYYYYyyk....', '..kHYYYYmYYYYyyyyk....', '..kYkkkYYYYyymyyyk....', '..kYkWkYYyyymymyyk....', '..kYkkkyyyyyymmook....', '..kYYyyyRRRRRooook....', '..kyyyyRrrRRRRooOk....', '...kyyPkkkkkkRoOk.....',
        '....kyySSkrrrOOk..kk..', '.....kkoooOOOkk..kYyk.', '...kkOOOOOOmOOOkkYyyk.', '..kHHHYYOOOHHYYyoyyyk.', '.kHYYYYYYYHYYYYyoyyyk.', '.kwwYYYYYYOyYYyyoyyyk.', '.kYYwwYYYyyOyyooyyyok.', '.kYYgYwwwyymOOOggoook.', '..kYgggyyyymyyogoook..', '...kkyyyyyyyoooookk...', '.....kkkkkkkkkkkk.....'
    ], colours: {k: '#3a1a10', H: '#fff0a8', Y: '#ffd23f', y: '#efb12c', o: '#c98320', O: '#96561c', m: '#b87a1e', W: '#fff6e0', R: '#f07c38', r: '#b8481e', P: '#ffc08a', S: '#8f3418', w: '#fff6cf', g: '#8f9a4a'},
    second: {k: '#3a1028', H: '#ffe0ee', Y: '#ff9cc4', y: '#e878a8', o: '#b84f80', O: '#823058', m: '#a84878', W: '#fff6fa', R: '#ffb52e', r: '#b87410', P: '#ffe09a', S: '#7a4a10', w: '#fff0f6', g: '#6a9aa8'}});
    skin.addFruit('plug', ['.kk.kk......', 'kSSkSSk.....', '.kk.kkSk....', '......kSk...', '......kSk...', '....kkkkkk..', '...kRRRRRRk.', '...kRrrrrRk.', '...kkkkkkkk.', '....kRRRRk..', '.....kkkk...', '............'], {k: '#2a1020', S: '#c9d3df', R: '#4a4f66', r: '#8a90ac'});
    skin.attacks.addThing('chip', ['....kkk..', '...kYYyk.', '...kYYyk.', '..kYYyk..', '..kYYyk..', '.kYYyk...', '.kYYyk...', '.kkkk....', '.........'], {k: '#3a1a10', Y: '#ffd76a', y: '#d9942c'});
    skin.attacks.addThing('soap', ['..kkkkk..', '.kPPPPPk.', 'kPWWPPPPk', 'kPWPPPPpk', 'kPPPPPPpk', 'kPPPPPppk', 'kPPPppppk', '.kpppppk.', '..kkkkk..'], {k: '#3a1230', P: '#ffb8d0', p: '#e07aa0', W: '#ffffff'});
    skin.attacks.addPuddle('brine', ['#1f5a5a', '#4fb0aa', '#d8fff2']);
    skin.attacks.addLook('swell', [0, 1].map(n => painted(TILE, TILE, (i, j) => { // a crest with a dark rim and teeth of foam
        const top = [4, 2, 1, 1, 2, 4, 3, 1, 2, 4][(i + n * 3) % 10];
        return j < top ? null : j === top ? LINE : j < top + 3 ? '#ffffff' : (i + j + n) % 5 === 0 ? '#bff6ea' : j > 8 ? '#17484f' : '#2f8f94';
    })));

    const SEAS = {springtide: ['#1f6a72', '#2b828a', '#17545e', '#c8fff0'], neaptide: ['#2d6a55', '#3a8268', '#205243', '#e4ffd0'], bathtime: ['#77508c', '#8d63a2', '#5f3f74', '#ffe6f6'], 'place-duck': ['#23587c', '#347a9c', '#1a4564', '#4f93b8', ['#4f4f7c', '#74769f', '#45456e', '#3d3d62', '#1f1d3a', '#38365e', '#2f2d52', '#28264a']]};
    const SAND = ['#776646', '#d8bd98', '#9a8359', '#86724e', '#3a2328', '#5d3d3a', '#523434', '#3d3128'];
    /* Whose water it is, one can only guess: a tap in the wall, and at the end more than a tap. */
    const TAP = ['......kkkkkk......', '.....kWSSSSsk.....', '......kkSskk......', '....kkkWSskkk.....', '...kWWWWSSSSSkk...', '..kWSSSSSSSSSSsk..', '..kWSskkkkkkSSsk..', '..kSssk....kSSsk..', '..kkkkk....kSSsk..', '...........kkkkk..'], tapTone = {k: LINE, W: '#ffffff', S: '#c9d6de', s: '#7f93a2'};
    const TOES = ['..kkk.............', '.kPPPk.kk.........', '.kPwPkkPPk.kk.....', '.kPwPkPwPkkPPk.kk.', '.kPPPkPPPkPwPkkPPk', '.kPPPPPPPPPPPkPwPk', '.kPPPPPPPPPPPPPPPk', 'kFFPPPPPPPPPPPPFFk', 'FffFFPFFPPFFPFFffF', 'ffffffffffffffffff'], toeTone = {k: '#5a2140', P: '#ffb9a0', w: '#ffe4d6', F: '#ffffff', f: '#ffe6f6'};
    const tap = sprite(TAP, tapTone), toes = sprite(TOES, toeTone), bell = sprite(['kkkkk', 'kYYYk', 'kYRYk', 'kYYYk', 'kkkkk'], {k: LINE, Y: '#f2b63c', R: '#fff3b0'});
    const LEVELS = 8;

    looks.tide = function (stage, maze) {
        const {bar, low} = shared.coast(stage, maze), plan = stage.layout, [deep, wave, dark, spray, sand = SAND] = SEAS[plan], W = maze.W * TILE, H = maze.H * TILE, field = new Float32Array(W * H), DRY = shared.SEA;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) field[y * W + x] = shared.height(plan, (x + 0.5) / TILE - 0.5, (y + 0.5) / TILE - 0.5);
        const hollow = Array.from({length: maze.N}, (_, t) => bar[t]);
        const base = ground(maze, (x, y) => {
            const h = field[y * W + x], t = Math.floor(y / TILE) * maze.W + Math.floor(x / TILE);
            if (!low[t] && maze.floor[t]) return y % 5 === 4 || (x + Math.floor(y / 5) * 23) % 37 === 0 ? sand[4] : hash(x >> 3, Math.floor(y / 5)) > 0.72 ? sand[5] : sand[6]; // boards stay dry
            if (hollow[t]) return sand[7];
            const ripple = Math.sin(y * 0.9 + Math.sin(x * 0.13) * 2.4);
            return h < -0.9 && ripple > 0.2 ? sand[0] : hash(x, y) > 0.985 ? sand[1] : ripple > 0.82 ? sand[2] : sand[3];
        });
        /* The sea at eight heights, each with two kinds of ripples. */
        const lowest = -1.7, sheets = Array.from({length: LEVELS}, (_, k) => [0, 1].map(n => k === 0 ? null : ground(maze, (x, y) => {
            const t = Math.floor(y / TILE) * maze.W + Math.floor(x / TILE), level = lowest + (DRY + 0.35 - lowest) * k / (LEVELS - 1), h = field[y * W + x];
            if (maze.floor[t] && !low[t] || !hollow[t] && h > level || hollow[t] && k < 5) return null;
            const shoreline = !hollow[t] && h > level - 0.09 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const n2 = Math.floor((y + b) / TILE) * maze.W + Math.floor((x + a) / TILE); return maze.floor[n2] && !low[n2]; });
            if (shoreline) return (x + y + n) % 4 ? spray : wave;
            const v = Math.sin(y * 0.55 + Math.sin(x * 0.11 + n * 1.6) * 1.7 + n * 0.8);
            return hollow[t] ? (x + y) % 2 && v < 0.6 ? dark : deep : v > 0.93 ? wave : v < -0.95 ? dark : deep;
        })));
        const bars = []; for (let t = 0; t < maze.N; t++) if (bar[t]) bars.push(t);
        const groyne = painted(TILE, 14, (i, j) => { const k = i % 5; return j === 0 ? k > 0 && k < 4 ? LINE : null : k === 0 ? LINE : j < 4 ? k === 1 ? '#c9ab88' : '#a3835f' : j === 13 ? LINE : k === 1 ? '#8a6a4c' : j > 9 ? '#3f5a42' : '#6b4d38'; });
        const tips = painted(TILE, 4, (i, j) => { const k = i % 5; return k > 0 && k < 4 ? j === 0 ? LINE : j === 3 ? spray : '#8a6a4c' : null; });
        const spots = places(maze), level = game => {
            const {high, left} = game.tide, moving = Math.max(0, Math.min(1, 1 - left / shared.RISE)), step = high ? 7 - Math.round(moving * 4) : Math.round(moving * 4);
            return step;
        };
        let shown = 0;
        const lap = [0, 1].map(n => painted(14, 5, (i, j) => { const top = (i + n * 2) % 4 < 2 ? 1 : 0; return j < top ? null : j === top ? spray : j < 4 || (i > 1 && i < 12) ? deep : null; }));
        const float = (c, at, n) => { const x = Math.round((at.x + 0.5) * TILE) - 7, y = Math.round((at.y + 0.5) * TILE) + 2; c.drawImage(lap[n], x, y); };
        return {
            back(c, game, time) {
                const goal = level(game), n = still.matches ? 0 : Math.floor(time * 1.4) & 1;
                if (still.matches) shown = goal; else if (shown !== goal) shown += Math.sign(goal - shown) * Math.min(Math.abs(goal - shown), 0.13);
                c.drawImage(base, 0, 0);
                const sheet = sheets[Math.round(shown)][n]; if (sheet) c.drawImage(sheet, 0, 0);
            },
            over(c, game, time) {
                for (const t of bars) { const x = (t % maze.W) * TILE, y = ((t / maze.W) | 0) * TILE; if (!game.tide.high) c.drawImage(groyne, x, y - 4); else c.drawImage(tips, x, y + 1); }
                spots.forEach((at, i) => { c.drawImage(plan === 'bathtime' && i % 2 === 0 ? toes : tap, at.x - 9, at.y - 6 + (plan === 'bathtime' && i % 2 === 0 && !still.matches && Math.floor(time / 1.7 + i) % 3 === 0 ? 1 : 0)); if (i % 2 || plan !== 'bathtime') { const drop = still.matches ? 3 : Math.floor(time * 5 + i * 4) % 12; if (drop < 6) { c.fillStyle = spray; c.fillRect(at.x + 4, at.y + 4 + drop, 1, 2); } } });
            },
            front(c, game, pac, time) {
                if (!game.tide.high || game.state === 'clear') return;
                const n = still.matches ? 0 : Math.floor(time * 3) & 1;
                if (shared.wet(game, game.pac) && game.state !== 'over') float(c, pac, n);
                for (const g of game.ghosts) if ((g.state === 'hunt' || g.state === 'leave') && !g.away && g.kind.key !== 'gull' && shared.wet(game, g)) float(c, game.position(g), n ^ 1);
            }
        };
    };
    sound.voices.tide = {wave: 'sine', coin: 392, tune: [330, 392, 494, 440, 392, 330], power: [196, 784]};
    sound.coins.tide = ['bite-soft', 0.35, 1.3];
    Object.assign(sound.recorded, {'tide-warn': ['snuff', 0.5, 0.6], 'tide-in': ['gate', 0.5, 0.7], 'tide-out': ['gate', 0.5, 0.55], plug: ['gulp', 0.9, 0.6]});

    /* ---------- Lost Mail ---------- */

    street.MATERIALS.mail = { // letter boxes in rows, and bottle-green cupboards above them, so that a red purse stands out
        rise: 6,
        front(p, j) {
            const k = p.x % 6, box = Math.floor(p.x / 6), full = hash(box, p.y) > 0.66;
            if (!p.left || !p.right || k === 0 || j === 0) return '#6b4a22';
            return j === 5 ? '#ffe3a0' : j === 3 && k > 1 && k < 5 ? full ? '#fffaf0' : '#3a2418' : full && j === 4 && k === 3 ? '#fffaf0' : j === 1 && k === 3 ? '#fff3b0' : '#c9963c';
        },
        top: p => !p.up || !p.left ? '#a9d8bf' : p.down < 1 ? '#173a35' : p.x % 12 === 0 || p.y % 10 === 9 ? '#22534a' : (p.x % 12 === 6 && p.y % 10 === 4) ? '#f2c65a' : p.y % 10 === 0 ? '#4b8f7a' : '#357464'
    };
    street.HOMES.mail = {roof: ['#fff3d8', '#6a7f74', '#5a6d64', '#3d4d48'], front: ['#e6d3a8', '#a58a5e', '#f7ead0'], door: ['#ffb09c', '#c2453a', '#7f2830'], step: '#e6d3a8', mat: ['#8f3a46', '#6e2838', '#ffe3a0']};

    const PIGEON = ['....kkkkkk......', '...kRRRRRRk.....', '...kRYRRRRkk....', '...kkkkkkkkkk...', '...kGGGGWeGk....', '...kGGGGWWGkOk..', '...kPPPPPPkkk...', '..kkPLPLPPk.....', '.kGGGGGGGPk.....', 'kGDGDGGGGGk.....', 'kDGGGGGGGGk.....', '.kkGGGGGGk......', '...kkkkkk.......'];
    const PECK = [['...kOk..kOk.....', '...kOOk.kOOk....', '...kkkk.kkkk....'], ['....kOkkOk......', '....kOOkOOk.....', '....kkkkkkk.....']];
    figures.add(140, {name: 'Pigeon', art: {side: steps(PIGEON, PECK), front: steps(PIGEON, PECK), back: steps(PIGEON.map(row => row.replace(/[We]/g, 'G')), PECK)}, colours: {k: '#1f1b2c', R: '#c2453a', Y: '#ffd35a', G: '#9aa3b8', D: '#5c6480', W: '#ffffff', e: '#1f1b2c', O: '#ff9a5a', P: '#7ab08a', L: '#c9a0e0'}, tone: {L: '#ffffff', B: '#9aa3b8'}});
    const WINDOW = half(['..kkkkkk', '.kBBBBBB', '.kBYYYYY', '.kBkkkkk', '.kBkNNNk', '.kBkNWek', '.kBkNWWk', '.kBkNNNk', '.kBkkkkk', '.kBBBBBB', 'kCCCCCCC', 'kkkkkkkk', '..kBBbBB']), SHOES = [['..kDDk....kDDk..', '..kDDDk...kDDDk.', '..kkkkk...kkkkk.'], ['...kDDk..kDDk...', '...kDDDk.kDDDk..', '...kkkkk.kkkkk..']];
    figures.add(141, {name: 'Next Window', art: {side: steps(WINDOW, SHOES), front: steps(WINDOW, SHOES), back: steps(blind(WINDOW, 'N'), SHOES)}, colours: {k: '#24160f', B: '#4f7a5c', b: '#33553f', Y: '#ffe08a', N: '#1b1420', W: '#fffaf0', e: '#1b1420', C: '#e6d3a8', D: '#6b4a22'}, tone: {L: '#ffe08a', B: '#4f7a5c'}});
/* A hank of string: wound, tied in at the waist, and one end already up and looking for something. */
    const HANK = ['....kkkkkk...kk.', '..kkSsSsSSkk.ksk', '.kSsSsSSsSsSkksk', '.kskkSsSkksSskk.', '.kSWekSsWekSsk..', '.ksSsSkkSsSsSk..', '..kkSskksSskk...', '....krrrrrk.....', '..kkSsSsSsSkk...', '.kSsSSsSsSSsSk..', '..kkkkkkkkkkk...'], HANK_BACK = ['....kkkkkk...kk.', '..kkSsSsSSkk.ksk', '.kSsSsSSsSsSkksk', '.ksSsSsSsSsSskk.', '.kSsSsSsSSsSsk..', '.ksSsSsSsSsSsk..', '..kkSskksSskk...', '....krrrrrk.....', '..kkSsSsSsSkk...', '.kSsSSsSsSSsSk..', '..kkkkkkkkkkk...'], THREAD = [['....sk....ks....', '...sk......ks...', '..ssk......kss..'], ['.....sk..ks.....', '....sk....ks....', '....ssk..kss....']];
    figures.add(142, {name: 'String', art: {side: steps(HANK, THREAD), front: steps(HANK, THREAD), back: steps(HANK_BACK, THREAD)}, colours: {k: '#3a2110', S: '#e8c08a', s: '#b5824c', W: '#ffffff', e: '#3a2110', r: '#c8483c'}, tone: {L: '#fff0d0', B: '#e8c08a'}});
    const BOX = half(['.kkkkkkk', 'kBBBBBBS', 'kBBBBBBS', 'kSSSSSSS', 'kBBBBBBS', 'kNNWeNNN', 'kNNWWNNN', 'kbbbbbbS', 'kbbbbbbS', 'kbbbbbbS', 'kkkkkkkk']), TOE = [['..kFFk....kFFk..', '..kFFFk...kFFFk.', '..kkkkk...kkkkk.'], ['...kFFk..kFFk...', '...kFFFk.kFFFk..', '...kkkkk.kkkkk..']];
    figures.add(143, {name: 'Not a Parcel', art: {side: steps(BOX, TOE), front: steps(BOX, TOE), back: steps(blind(BOX, 'N'), TOE)}, colours: {k: '#2a160c', B: '#c9935a', b: '#a87340', S: '#f7ead0', N: '#1b0d0a', W: '#fff3b0', e: '#1b0d0a', F: '#ffb9a0'}, tone: {L: '#f7ead0', B: '#c9935a'}});
    skin.addBoss('postmaster', {whole: true, rows: [
        '......kkkkkkkk........', '....kkRRRRRRRRkk......', '...kRRHHRRRRRRRRk.....', '..kkkkkkkkkkkkkkkk....', '...krrrrrrrrrrrrk.....', '...kRRRRRRkkkkRRk.....',
        '..kRRRRRRkwwwwkRkk....', '..kRRRRRRkwwkwkRYYkk..', '..kRRRRRRkwwkwkkYYYYk.', '..kRRRRRRRkkkkRkkkkYYk', '..kRRRRRRRRRRRRkwwkkYk', '..kRwwwkRRRRRRRRkkk.kk',
        '.kkwwwwwkRRRRRRRRk....', '.kwwkwwwwkRRRRRRRk....', 'kwwwwkkwwwkRwwwwwk....', 'kbwwwwwwkwwkwwrwwk....', 'kkbwwkwwwwwkwwwwwk....', '.kkbbwwkkwwkkkkkkk....',
        '..kkkbbwwwwkRRRRk.....', '..kRRkkbbwkrRRRRk.....', '..kRRRRkkkrrRRRRk.....', '..krrrrrrrrrrrrrk.....', '..kkkkkkkkkkkkkkkk....', '..kKKKKKKKKKKKKKKk....',
        '..kkkkkkkkkkkkkkkk....', '.....kYkYk.kYkYk......', '.....kkkkk.kkkkk......'
    ], colours: {k: '#2a1020', R: '#d8403c', r: '#9a2834', H: '#ff9a86', w: '#fff6e0', b: '#c4a884', Y: '#f5bd3f', K: '#3a3346'},
    second: {k: '#2a1020', R: '#3c74d8', r: '#24489c', H: '#a8d0ff', w: '#ffe8c0', b: '#d09060', Y: '#ff8a7a', K: '#2c4450'}});
    skin.addFruit('letter', ['............', '............', 'KKKKKKKKKKKK', 'KWwWWWWWRRWK', 'KWWwWWWWRRWK', 'KWWWwWWWWWWK', 'KWkkkkWWWWWK', 'KWWWWWWWWWWK', 'KWkkkWWWWWWK', 'KKKKKKKKKKKK', '............', '............'], {K: '#3a2110', W: '#fffaf0', w: '#d9c8a4', R: '#ea5545', k: '#8a7a9a'});
    const NOTE = {k: '#2a160c', W: '#fffaf0', w: '#d9c8a4', R: '#c2453a', Y: '#ffd76a', I: '#8a63c4'};
    skin.attacks.addThing('letter', ['.........', 'kkkkkkkkk', 'kwWWWWWwk', 'kWwWWWwWk', 'kWWwWwWWk', 'kWWWRWWWk', 'kWWWWWWWk', 'kkkkkkkkk', '.........'], NOTE);
    skin.attacks.addThing('stamp', ['...kkk...', '..kRRRk..', '..kRRRk..', '...kRk...', '..kRRRk..', '.kRRRRRk.', 'kYYYYYYYk', 'kIIIIIIIk', 'kkkkkkkkk'], NOTE);
    skin.attacks.addPuddle('ink', ['#2a1840', '#5a3a8a', '#b59ae0']); skin.attacks.addPuddle('knot', ['#6b4a22', '#e8c08a', '#fff0d0']);
    const stamped = painted(TILE, TILE, (i, j) => { const edge = i === 0 || j === 0 || i === 9 || j === 9; return edge ? LINE : i === j || i + j === 9 || Math.abs(i - j) === 1 ? '#fffaf0' : (i + j * 3) % 11 === 0 ? '#ff8a7a' : '#c2453a'; });
    skin.attacks.addLook('stamp', [stamped, stamped]);

    const SIGNS = [['.###.', '#####', '#####', '#####', '.###.'], ['..#..', '..#..', '.###.', '.###.', '#####'], ['#####', '#####', '#####', '#####', '#####'], ['##.##', '#####', '.###.', '#####', '##.##']], PAINT = [['#ffcf4a', '#a8701c'], ['#6fd0b0', '#2f7a68'], ['#ff8fa8', '#a83f5e'], ['#b9b0ff', '#5f55a8']];
    const sign = (n, x, y, i, j) => SIGNS[n][j - y]?.[i - x] === '#';
    const parcels = PAINT.map(([paint], n) => painted(13, 12, (i, j) => { const edge = i === 0 || j === 0 || i === 12 || j === 11; return edge ? (i === 0 || i === 12) && (j === 0 || j === 11) ? null : LINE : i > 2 && i < 10 && j > 2 && j < 10 ? sign(n, 4, 4, i, j) ? '#2a160c' : paint : i === 6 || j === 5 ? '#f7ead0' : j < 5 ? '#d9a468' : '#b07a44'; }));
    /* A front door in the wall over the street: shut, waiting for what is on its way, and open with somebody's hand in it. */
    const doorway = (n, state) => painted(14, 16, (i, j) => {
        const [paint, dark] = PAINT[n];
        if (i === 0 || i === 13 || j === 0 || j === 15) return LINE;
        if (j < 8 && i > 2 && i < 11) return j === 1 || j === 7 || i === 3 || i === 10 ? '#fffaf0' : sign(n, 4, 2, i, j) ? '#2a160c' : '#fffaf0';
        if (state === 2) return i < 3 ? dark : j > 9 && i > 6 && i < 10 && j < 13 ? j === 10 && i === 8 ? '#fff2bd' : '#ffc9a8' : j > 11 && i > 6 && i < 9 ? '#c2453a' : '#ffd977';
        return i === 1 || i === 12 ? '#fff2dc' : j === 11 && i > 3 && i < 9 ? '#2a160c' : i === 10 && j === 12 ? '#ffe08a' : state === 1 && j === 14 ? '#fff2bd' : i === 2 || j === 8 ? dark : paint;
    });
    const doorways = PAINT.map((_, n) => [0, 1, 2].map(state => doorway(n, state)));
    const shutter = PAINT.map(([paint, dark], n) => [0, 1].map(marked => painted(TILE, 14, (i, j) => i === 0 || i === 9 ? '#4d5775' : j === 0 || j === 13 ? LINE : marked && i > 1 && i < 8 && j > 3 && j < 11 ? sign(n, 2, 5, i, j) ? '#2a160c' : paint : j % 3 === 0 ? '#6d7896' : j % 3 === 1 ? '#c9d3e8' : i % 9 === 1 ? dark : '#a3aec9')));
    const pointer = kit.shape('m1pointer', 7, 5, c => { for (const [colour, rows] of [[LINE, [[0, 0, 7], [1, 2, 5], [2, 4, 3]]], ['#fff2bd', [[1, 1, 5], [2, 2, 3], [3, 3, 1]]]]) { c.fillStyle = colour; for (const [x, y, w] of rows) c.fillRect(x, y, w, colour === LINE ? 2 : 1); } });
    /* What never arrived. The stamp on every one of them is you. */
    const envelope = painted(24, 16, (i, j) => {
        if (i === 0 || j === 0 || i === 23 || j === 15) return LINE;
        if (i > 15 && i < 22 && j > 1 && j < 9) return i === 16 || i === 21 || j === 2 || j === 8 ? '#fffaf0' : j === 3 ? '#f2b63c' : j === 5 && (i === 18 || i === 20) ? '#2b0f1e' : '#ea5545';
        if (j > 7 && j < 13 && (j === 8 && i > 2 && i < 11 || j === 10 && i > 2 && i < 13 || j === 12 && i > 2 && i < 8)) return '#8a7a9a';
        return i > 9 && i < 15 && j > 2 && j < 6 && (i + j) % 3 === 0 ? '#c9a878' : j === 14 || i === 22 ? '#d9c8a4' : '#f7ead0';
    });

    looks.mail = function (stage, maze) {
        const {behind, cuts, doors, homes} = shared.office(stage, maze), floor = ground(maze, (x, y) => { const a = x % 20, b = y % 20, n = hash(x >> 1, y >> 1); return a === 0 || b === 0 ? '#1d2620' : n > 0.985 ? '#48584c' : (a + b) % 20 === 0 && a > 7 && a < 13 ? '#35453a' : '#28342c'; });
        const spots = places(maze), rolled = cuts.map(() => 1), at = t => ({x: t % maze.W, y: (t / maze.W) | 0}), middles = cuts.map(tiles => tiles[tiles.length >> 1]);
        return {
            back(c) { c.drawImage(floor, 0, 0); },
            over(c, game, time) {
                const {parcels: post, held} = game.mail, moving = !still.matches;
                for (const spot of spots) c.drawImage(envelope, spot.x - 12, spot.y - 6);
                cuts.forEach((tiles, n) => { // a shutter rolls up in half a second
                    const goal = post[n] === shared.DONE ? 0 : 1; rolled[n] = moving ? Math.max(0, Math.min(1, rolled[n] + (goal ? 0.05 : -0.035))) : goal;
                    const tall = Math.round(rolled[n] * 14);
                    if (tall) for (const t of tiles) { const {x, y} = at(t); c.drawImage(shutter[n][t === middles[n] ? 1 : 0], 0, 14 - tall, TILE, tall, x * TILE, y * TILE - 4, TILE, tall); }
                });
                doors.forEach((t, n) => {
                    const {x, y} = at(t); c.drawImage(doorways[n][post[n] === shared.DONE ? 2 : held === n ? 1 : 0], x * TILE - 2, y * TILE - 14);
                    if (held === n) c.drawImage(pointer, x * TILE + 2, y * TILE - 21 + (moving ? Math.floor(time * 3) % 2 : 0));
                });
            },
            ghost(c, place, g, game, at2) {
                if (!g.sits || g.scared || g.state !== 'hunt') return false;
                place(sitting, at2, 0, 1); return true;
            },
            front(c, game, pac, time, place) {
                homes.forEach((t, n) => { if (game.mail.parcels[n] === shared.LIES) place(parcels[n], at(t), 0, still.matches || Math.floor(time * 2 + n) % 6 ? 0 : -1); });
                if (game.mail.held >= 0 && game.state !== 'over') place(parcels[game.mail.held], pac, 0, -11);
            }
        };
    };
    /* A parcel, if you do not look for the sign. */
    const sitting = sprite(BOX.map((row, y) => y === 5 ? row.replace(/[NWe]/g, 'B') : y === 6 ? 'kNNNNNNNNNNNNNNk' : row), {k: '#2a160c', B: '#c9935a', b: '#a87340', S: '#f7ead0', N: '#1b0d0a'});
    sound.voices.mail = {wave: 'triangle', coin: 247, tune: [392, 392, 494, 587, 494, 392], power: [165, 660]};
    sound.coins.mail = ['bite-metal', 0.28, 0.9];
    Object.assign(sound.recorded, {parcel: ['item', 0.7, 0.8], delivered: ['award', 0.8, 1.1], 'wrong-door': ['knock', 0.7], recall: ['belts', 0.7, 0.6], 'post-done': ['life', 0.7, 0.9]});

    /* ---------- The nine mini bosses (MINIS in the rules) ---------- */

    const INK = {
        k: '#1d0f1f', w: '#fff6e0', W: '#d9c7ae', r: '#d8483c', R: '#8e2a33', y: '#f5bd3f', Y: '#a8702a', g: '#6f9a4e', G: '#3d5c3a', b: '#6aa0d8', B: '#33507f', n: '#ecd096', N: '#b98f52',
        m: '#a3a9bd', M: '#565a72', p: '#f7b9c0', P: '#c9707f', s: '#dff4ff', S: '#8fc4dc', o: '#f08a3c'
    };
    const CUFF = ['..kkkkkkkkkk....', '.kwWwwwwwwWwk...', '.kwWwwwwwwWwkkk.', '.kwWwwwwwwWkyyyk', '.kwWwwwwwwWkrwyk', '.kwWwwwwwwWkyyyk', '.kwWwwwwwwWwkkk.', 'kkkkkkkkkkkkkk..', 'krrrrrrrrrrrrk..', 'kRrRrRrRrRrRrk..', 'kkkkkkkkkkkkkk..', '..kyyyyyyyyyk...', '..kyywkyywkyk...', '..kyykkyykkyk...', '..kyYyYyYyyyk...'], STEPS = [['...kMk..kMk...', '...kkk..kkk...'], ['..kMk....kMk..', '..kkk....kkk..']];
    const FINGERS = [['..kyk.kykkyk....', '..kkk.kyk.kk....'], ['..kykkyk.kyk....', '..kk.kyk.kkk....']];
    const TOWER = half(['......kk', '.kk..knn', 'knnk.knN', 'knnnkknn', 'knnnnnnn', 'knNnkwwn', 'knnnkkwn', 'kNnnkkwn', 'knnnnnnn', 'kNnnNnkk', 'knNnnnkr', 'kNNNNNkr']);
    const GLASS = half(['...kkkkk', '..kyyyyy', '.kyYkkkk', 'kyYkssss', 'kyYksskk', 'kyYkskww', 'kyYkskkw', 'kyYksskk', 'kyYkssss', 'kyYksBss', 'kyYkssBB', '.kyYkkkk', '..kyyyyy', '...kkkkk']);
    skin.minis.add({
        colours: INK,
        second: {board: {b: '#d8647c', s: '#ffe2c8', S: '#94405c', r: '#4f9c74', m: '#f0c878'}, cuff: {y: '#c9d6e8', Y: '#6c7c9c', r: '#8a5cc0', R: '#543488', w: '#ffe2c8', W: '#d09c70'}, cuff2: {y: '#c9d6e8', Y: '#6c7c9c', b: '#4fae7c', B: '#2c6c50', w: '#ffe2c8', W: '#d09c70'}, soap: {p: '#a8e4b8', P: '#5aa884'}, castle: {n: '#b8a4d8', N: '#7058a0', r: '#4f9c8c', o: '#6cb8a0'},
            pelican: {w: '#ffd8d0', W: '#e09c98', M: '#a05c68', y: '#8fd0c0', o: '#4f9c94'}, mirror: {y: '#d8dce8', Y: '#7c84a0', s: '#ffd8c0', S: '#c08878'}, band: {r: '#4fa0d8', p: '#e0a078', y: '#4f9c74', w: '#ffe8a0'}, scales: {r: '#4f9c74', R: '#2c5c48', m: '#f0c878', p: '#e0a078'}, franker: {g: '#d8794c', G: '#94452c', y: '#ffe0a8', p: '#9c74d0', R: '#5c3c94'}},
        art: {
            board: [['..............kkkkk.', '.............krrrrrk', '............kkkkkkrk', '...........kmmmmmmkk', '..........kmwkmmmmmk', '..........kkkkkkkkkk', '................kbk.', '.kkkkkkkkkkkkkkkkbk.', 'kbsbsbsbsbsbsbsbbk..', 'kSbbsbsbsbsbsbsbk...', '.kkkkkkkkkkkkkkk....', 'k..kmk......kmk.....', '....kmk....kmk......'], ['...kmk......kmk.....', '..kkkk......kkkk....'], ['.....kmk..kmk.......', '.....kkkk.kkkk......']],
            cuff: [CUFF, ...FINGERS], cuff2: [CUFF.map(row => row.replace(/r/g, 'b').replace(/R/g, 'B')), ...FINGERS],
            soap: [['...kkkkkkkkkkkk...', '..kppppppppppwpk..', '.kpwwppppppppppwk.', 'kpwppPPPPPPPPpppwk', 'kppppPwwkpwwkPpppk', 'kppppPwkkpwkkPpppk', 'kpppppPPPPPPPppppk', 'kPpppppppppppppPPk', '.kPPpppRRRpppPPPk.', '..kkkkkkkkkkkkkk..'], ['..sSs.sSs..sSs....', '.sSwSsSwSssSwSs...'], ['....sSs.sSs..sSs..', '...sSwSsSwSssSwSs.']],
            soap1: [['...kkkkkkkk...', '..kppppppwpk..', '.kpwpPPPPppwk.', 'kppPwwkwwkPppk', 'kppPwkkwkkPppk', 'kpppPPPPPPpppk', '.kPPpRRRpPPPk.', '..kkkkkkkkkk..'], ['.sSs.sSs.sSs..', 'sSwSsSwSsSwSs.'], ['..sSs.sSs.sSs.', '.sSwSsSwSsSwSs']],
            soap2: [['..kkkkkk..', '.kppppwpk.', 'kpwwkwwkpk', 'kpwkkwkkpk', '.kPRRRPPk.', '..kkkkkk..'], ['.sSs.sSs..', 'sSwSsSwSs.'], ['..sSs.sSs.', '.sSwSsSwSs']],
            castle: [['..........krrr......', '..........krr.......', '...kk.kkk.k.kk......', '..knnkknnkkknnk.....', '..knnnnnnnnnnNk.....', '...knnkknnnnNk......', '..knnnkknnnnnNkk....', '.knnnnnnnkknnnnNk...', '.knnNnnnnkknnNnnk...', 'knnnnnnNnnnnnnnNk...', 'kNnNnnnnnnNnnNNNkkk.', '.kkkkkkkkkkkkkkkoook', '....krrkkrrkkkoowkok', '.krk.kkrkkrkrkoookkk', 'krrrk..kk..kkkkkkk..'], ['kk.krk.krk..krk.....', '...kk...kk...kk.....'], ['kk..krk.krk.krk.....', '....kk..kk..kk......']],
            pelican: [['.....kkkk...........', '....kwwwwk..........', '....kwwkwkkkkkkkkk..', '....kwwkwoooooooook.', '....kwwwkoooooookk..', '.....kwwkyyyyyyyk...', '..kkkkwwkyyyyyyk....', '.kwwwwwwwkyyyyk.....', 'kwWWWWWwwwkkkk......', 'kwwWMMMWwwwk........', '.kkwWWWwwwwk........', '...kkkkkkkk.........'], ['....ok...ok.........', '....ooo..ooo........'], ['.....ok.ok..........', '.....ooo.ooo........']],
            mirror: [GLASS, ['..kYYk....kYYk..', '..kYYYk...kYYYk.', '..kkkkk...kkkkk.'], ['...kYYk..kYYk...', '...kYYYk.kYYYk..', '...kkkkk.kkkkk..']],
            band: [['.....kkkkkkkk.......', '...kkrwrrwrrwkk.....', '..krrwrrwrrwrrrk....', '.krrwkkkkkkkkwrrk...', '.krwk........kkrk...', 'krrk..........krrk..', 'kwrk...kkkkk..kwrk..', 'krrk..kpppppk.krrk..', 'krwk..kpwkpwkkkrk...', 'krrk..kpkkpkkpppk...', '.krwk.kpppppk.kk....', '.krrk..kyyykk.......', '..kppk.kkkk.........', '..kpppk.............'], ['...kpppk....kppk....', '....kkkkkkkkkkk.....'], ['..kpppk.....kppk....', '...kkkk.....kkkk....']],
            scales: [['kkkkkkkkkkkkkkkkkk..', '.kmmmmmmmmmmmmmmk...', '..kkkkkkkkkkkkkk....', '.......kMMk.........', '...kkkkkMMkkk.......', '..krrrrrrrrrrkkkk...', '.krrrrrrrrrrrrpppk..', '.krkkkkkkrrrrkpwkpk.', '.kkwwwwwwkrrrkpkkppk', '.kwwwrwwwwkrrkpppkk.', '.kwkkwrwkkkrrrkwwk..', '.kwwwwwrwwkrRRkkk...', '..kkkkkkkkrRRk......', '..kRRRRkkRRRk.......'], ['.kRRk....kRRk.......', '.kkkkk...kkkkk......'], ['...kRRk.kRRk........', '...kkkkkkkkkk.......']],
            franker: [['..........kkk.......', '.........kwwwk......', '.........kwkkkk.....', '...kkkkkkkwkkgk.....', '..kggggggggggggk....', '.kgggyyygggggggk....', 'kggggyRygggkkkkkkkkk', 'kgGggyyyggkppppppprk', 'kgGGgggggggkkkkkkkrk', 'kgGGGgggggyyyyk..krk', '.kgGGGGyyyyyyyk..kkk', 'kgkkGGGGyyyyyk......', 'kggkkkkkkkkkk.......'], ['kgggk....kggk.......', '.kkkkk...kkkkk......'], ['.kgggk..kggk........', '.kkkkkk.kkkkk.......']]
        },
        ground: {
            soap(c, game) { const {foam} = game.den; for (let t = 0; t < foam.length; t++) if (foam[t] > 0) { const [x, y] = corner(game.maze, t); c.drawImage(BITS.foam, x, y); } },
            pelican(c, game) { for (const m of game.marks) if (!m.on) c.drawImage(BITS.fish, ...corner(game.maze, m.t)); if (!game.den.fish) return; const p = game.position(game.pac); c.drawImage(BITS.fish, Math.round(p.x * TILE), Math.round(p.y * TILE) - 10); },
            mirror(c, game) { for (const m of game.marks) c.drawImage(m.shut ? BITS.plugged : BITS.drain, ...corner(game.maze, m.t)); },
            /* The rubber, from the nail along the streets. It grows thin and pale before it gives up. */
            band(c, game) {
                const {den, maze} = game; if (den.nail < 0) return; const tight = maze.dist[den.nail * maze.N + game.ghosts[0].t] / den.long, wide = tight > 0.75 ? 1 : tight > 0.4 ? 2 : 3;
                c.fillStyle = tight > 0.75 ? '#ff9d8c' : INK.r;
                for (let t = game.ghosts[0].t, k = 0; t !== den.nail && k < 40; k++) { let to = -1, best = 999; for (let d = 0; d < 4; d++) { const n = maze.next[t * 4 + d]; if (n >= 0 && maze.dist[n * maze.N + den.nail] < best) { best = maze.dist[n * maze.N + den.nail]; to = n; } } if (to < 0) break; line(c, maze, t, to, wide); t = to; }
                c.drawImage(BITS.nail, ...corner(maze, den.nail));
            },
            /* A plate, its hatch, and the crack in the floor between the two. */
            scales(c, game) {
                const {maze} = game;
                for (const m of game.marks) {
                    if (!m.shut) { c.fillStyle = m.on ? INK.y : INK.M; for (let t = m.t, k = 0; t !== m.hatch && k < 5; k++) { let to = -1, best = 999; for (let d = 0; d < 4; d++) { const n = maze.next[t * 4 + d]; if (n >= 0 && maze.dist[n * maze.N + m.hatch] < best) { best = maze.dist[n * maze.N + m.hatch]; to = n; } } if (to < 0) break; line(c, maze, t, to, 1); t = to; } }
                    c.drawImage(m.shut ? BITS.nailed : m.on ? BITS.ajar : BITS.hatch, ...corner(maze, m.hatch)); c.drawImage(m.shut || m.on ? BITS.pressed : BITS.plate, ...corner(maze, m.t));
                }
            },
            franker(c, game) {
                const {maze, den} = game; for (const m of game.marks) c.drawImage(m.on ? BITS.inked : BITS.pad, ...corner(maze, m.t));
                for (const one of den.mail) { const [x, y] = corner(maze, one.t); c.drawImage(one.back ? BITS.returned : BITS.post, Math.round(x + DX[one.d] * one.p * TILE), Math.round(y + DY[one.d] * one.p * TILE)); }
            }
        },
        as: {folded: 'crash', linked: 'crash', thinner: 'landed', washed: 'tide-in', fish: 'item', fed: 'swallow', drained: 'swallow', 'snapped-back': 'crash', weighed: 'crash', padded: 'brick', posted: 'hop', returned: 'portal', refused: 'crash'}
    });
    const corner = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE];
    function line(c, maze, a, b, wide) { const [x0, y0] = corner(maze, a), [x1, y1] = corner(maze, b); if (Math.abs(x1 - x0) + Math.abs(y1 - y0) > TILE) return; const low = 5 - (wide >> 1); c.fillRect(Math.min(x0, x1) + low, Math.min(y0, y1) + low, Math.abs(x1 - x0) + wide, Math.abs(y1 - y0) + wide); }
    const bit = rows => sprite(rows, INK), BITS = {
        foam: bit(['..........', '..........', '...sSs....', '..sSwSs...', '..SwsSSsS.', '...SSSswSs', '....sSssSS', '....SS.SS.', '..........', '..........']),
        fish: bit(['..........', '..........', 'k....kkk..', 'bk.kkbbbk.', 'bbkbbbbwkk', '.bbbbssbbk', 'bbkbsssbk.', 'bk.kkkkk..', 'k.........', '..........']),
        drain: bit(['..kkkkkk..', '.kmmmmmmk.', 'kmkMkkMkmk', 'kmMkkkkMmk', 'kmkkkkkkmk', 'kmkkkkkkmk', 'kmMkkkkMmk', 'kmkMkkMkmk', '.kmmmmmmk.', '..kkkkkk..']),
        plugged: bit(['..........', '..kkkkkk..', '.krrrrrrk.', '.krPPPPrk.', '.krPkkPrk.', '.krPkkPrk.', '.krPPPPrk.', '.kRRRRRRk.', '..kkkkkk..', '..........']),
        nail: bit(['..........', '...kkkk...', '..kmmmmk..', '..kmwmMk..', '..kmmMMk..', '...kkkk...', '....kk....', '....kk....', '....k.....', '..........']),
        hatch: bit(['kkkkkkkkkk', 'kNnNNNNnNk', 'kNnNNNNnNk', 'kmmNNNNmmk', 'kNnNNNNnNk', 'kNnNNNNnNk', 'kmmNNNNmmk', 'kNnNNNNnNk', 'kNnNNNNnNk', 'kkkkkkkkkk']),
        ajar: bit(['NnkkkkkknN', 'NnkkkkkknN', 'NnkkkkkknN', 'mmkkkkkkmm', 'NnkkkkkknN', 'NnkkkkkknN', 'mmkkkkkkmm', 'NnkkkkkknN', 'NnkkkkkknN', 'NnkkkkkknN']),
        nailed: bit(['kkkkkkkkkk', 'kNNNNNNNNk', 'kNmNNNNmNk', 'kNNNNNNNNk', 'kkkkkkkkkk', 'kNNNNNNNNk', 'kNNNNNNNNk', 'kNmNNNNmNk', 'kNNNNNNNNk', 'kkkkkkkkkk']),
        plate: bit(['..........', '.kkkkkkkk.', '.kyyyyyyk.', '.kyYYYYyk.', '.kyYkkYyk.', '.kyYkkYyk.', '.kyYYYYyk.', '.kyyyyyyk.', '.kkkkkkkk.', '..........']),
        pressed: bit(['..........', '..........', '..kkkkkk..', '..kYYYYk..', '..kYkkYk..', '..kYkkYk..', '..kYYYYk..', '..kkkkkk..', '..........', '..........']),
        pad: bit(['..........', '..kkkkkk..', '.kmmmmmmk.', 'kmMMMMMMmk', 'kmMMMMMMmk', 'kmMMMMMMmk', 'kmMMMMMMmk', '.kmmmmmmk.', '..kkkkkk..', '..........']),
        inked: bit(['..........', '..kkkkkk..', '.kyyyyyyk.', 'kyRrrrrRyk', 'kyrrwwrryk', 'kyrwwwwryk', 'kyRrwwrRyk', '.kyyyyyyk.', '..kkkkkk..', '..........']),
        post: bit(['..........', '..........', 'kkkkkkkkkk', 'kwWwwwwWwk', 'kwwWwwWwwk', 'kwwwWWwwwk', 'kwwwwwwwwk', 'kkkkkkkkkk', '..........', '..........']),
        returned: bit(['..........', '..........', 'kkkkkkkkkk', 'kwrwwwwrwk', 'kwwrwwrwwk', 'kwwwrrwwwk', 'kwwrwwrwwk', 'kkkkkkkkkk', '..........', '..........'])
    };

    return {looks};
};
