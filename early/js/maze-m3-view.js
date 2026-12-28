/*
 * What Elevator Music, Paper Town and Opposites look and sound like. Fetched shortly before one of them is played.
 * First the people: one character is one pixel. Then what the streets are built of, pure painting on boards of
 * pixels (maze-street.js), so that a test can look at it too. Last the page itself. The rules are in maze-m3-rules.js.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, made = make();
    if (node) module.exports = made; else (root.MazePackViews = root.MazePackViews || {}).m3 = made.view;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const T = 10, LINE = '#170c20';

    const art = (() => {
        /* Lays rows over a picture; a space keeps what is there. */
        const over = (rows, x, y, patch) => rows.map((row, j) => patch[j - y] === undefined ? row : [...row].map((c, i) => { const p = patch[j - y][i - x]; return p === undefined || p === ' ' ? c : p; }).join(''));
        const wide = rows => rows.map(row => row + [...row].reverse().join('')), on = (body, feet) => feet.map(two => [...body, ...two]);
        const views = (side, front, back, feet, ahead = feet) => ({side: on(side, feet), front: on(front, ahead), back: on(back, ahead)});

        /* After You: a luggage trolley. Two of the cases have eyes, and neither is yours. */
        const CART = ['....kkkkkkkk....', '...kGGGGGGGGk...', '..kGkkkkkkkkGk..', '..kGk......kGk..', '..kGkkkkk..kGk..', '..kGkTTTTk.kGk..', '..kGkTeTek.kGk..', '..kGktTTtk.kGk..', '..kGkkkkkkkkGk..', '..kGkRRRRRRkGk..', '..kGkReRReRkGk..', '..kGkRRYYRRkGk..', '..kGkrrrrrrkGk..', '.kGGGGGGGGGGGGk.', '.kkkkkkkkkkkkkk.'];
        const WHEELS = [['..kSk......kSk..', '..kkk......kkk..'], ['..kWk......kWk..', '..kkk......kkk..']];
        const porter = {name: 'After You', art: views(CART, CART, over(CART, 5, 5, ['TTTT', 'TTTT', 'tttt', 'kkkkkk', 'RRRRRR', 'RRRRRR', 'RrrrrR']), WHEELS), colours: {k: '#241018', G: '#f0bd54', T: '#7fae9c', t: '#4d7c70', R: '#c9543f', r: '#8c3230', Y: '#ffe08a', e: '#1b0a10', S: '#8c7f92', W: '#d9cfe0'}, tone: {L: '#ffe08a', B: '#f0bd54'}};

        /* Track Four: a loudspeaker that hums to itself. */
        const BOX = ['.kkkkkkkkkkkkkk.', 'kWNNNNNNNNNNNNnk', 'kNkkkkkkkkkkkknk', 'kNkCCCCCCCCCCknk', 'kNkCeCCCCCCeCknk', 'kNkCCCkkkkCCCknk', 'kNkCCkDDDDkCCknk', 'kNkCkDDkkDDkCknk', 'kNkCkDkSSkDkCknk', 'kNkCkDDkkDDkCknk', 'kNkCCkDDDDkCCknk', 'kNkcCCkkkkCCcknk', 'kNkkkkkkkkkkkknk', 'knnnGnnnnnnGnnnk', '.kkkkkkkkkkkkkk.'];
        const PEGS = [['...knk....knk...', '...kkk....kkk...'], ['....knk..knk....', '....kkk..kkk....']];
        const muzak = {name: 'Track Four', art: views(over(BOX, 4, 4, ['CeCCCeCC']), BOX, over(BOX, 3, 3, Array(9).fill('nNnnNnnNnn')), PEGS), colours: {k: '#1f1410', W: '#e8b98a', N: '#b97b4f', n: '#80502f', C: '#e7d8b0', c: '#c0ab80', D: '#5a4a52', S: '#f4a08a', e: '#1f1410', G: '#f0bd54'}, tone: {L: '#e7d8b0', B: '#b97b4f'}};

        /* Airmail: a letter that folded itself. It never lands. */
        const DART = [['................', 'kk..............', 'kWkkk...........', '.kWWWkkk........', '.kwWWWWWkkk.....', '..kWWWWWWWWkkk..', '..kwWWWeWWeWWWkk', '...kkkkkkkkkkkk.', '..kRWBWRWBWkk...', '..kwwwwwkkk.....', '.kwwkkkk........', '.kkk............', '................', '................', '....ssssssss....', '................']];
        DART.push([...DART[0].slice(1, 13), '................', '................', '.....ssssss.....', '................']);
        const NOSE = wide(['........', '.......k', '.......k', '......kW', '......kW', '.....kWW', '.....kWe', '....kWWW', 'kkkkkWWR', 'kWWWWWWB', '.kkwwwwR', '...kkkkk', '........', '........', '....ssss', '........']);
        const airmail = {name: 'Airmail', art: {side: DART, front: [NOSE, [...NOSE.slice(1, 13), '................', '................', '.....ssssss.....', '................']], back: [NOSE, NOSE].map((rows, n) => (n ? [...rows.slice(1, 13), '................', '................', '.....ssssss.....', '................'] : rows).map(row => row.replace(/e/g, 'W')))}, colours: {k: '#22304a', W: '#fdfaf0', w: '#c5cfdf', R: '#e0523f', B: '#3f6fb5', e: '#22304a', s: '#1c1f30'}, tone: {L: '#fdfaf0', B: '#e0523f'}};

        /* Crane: folded once too often, and very light on its feet. */
        const BIRD = ['.kk.............', 'kPek........kk..', 'kkPPk......kPk..', '..kPPk....kPpk..', '...kPk...kPPpk..', '...kPPk.kPPPk...', '....kPPkPPPpk...', '....kpPPPPPpkkk.', '.....kPPPPPPPPpk', '.....kpPPPPPpkk.', '......kppppkk...', '.......kkkk.....'], SHANKS = [['.......k.k......', '......kk..k.....', '......k...k.....', '.....kk..kk.....'], ['........kk......', '.......k.k......', '.......kk.......', '......kk........']];
        const FAN = wide(['........', 'k.......', 'Pk....kk', 'PPk..kPP', 'pPPk.kPe', '.pPPkkPP', '.kpPPPkk', '..kpPPPP', '...kpPPP', '....kkpP', '......kk', '........']), LEGS = [['......k..k......', '......k..k......', '......k..k......', '.....kk..kk.....'], ['......k..k......', '......k..kk.....', '......k.........', '.....kk.........']];
        const mirror = rows => rows.map(row => [...row].reverse().join(''));
        const crane = {name: 'Crane', art: views(mirror(BIRD), FAN, FAN.map(row => row.replace(/e/g, 'P')), SHANKS, LEGS), colours: {k: '#4a1c3c', P: '#ff9fb8', p: '#d9688e', e: '#4a1c3c'}, tone: {L: '#ffd0dc', B: '#ff9fb8'}};

        /* You Are Here: a pin out of some other map. It is always sure. */
        const PIN = ['....kkkkkkkk....', '..kkRRRRRRRRkk..', '.kRLLRRRRRRRRrk.', '.kRLRRkkkkRRRrk.', 'kRLRRkWWWWkRRRrk', 'kRRRkWWWWWWkRRrk', 'kRRRkWWeeWWkRRrk', 'kRRRkWWeeWWkRRrk', 'kRRRRkWWWWkRRRrk', '.kRRRRkkkkRRRrk.', '.kRRRRRRRRRRRrk.', '..kRRRRRRRRRrk..', '...kRRRRRRRrk...', '....kkRRRrkk....', '......kRrk......', '.......kk.......'];
        const HOPS = [PIN, ['................', ...PIN.slice(0, 13), '.....kkRrkk.....', '......skks......']];
        const here = {name: 'You Are Here', art: {side: HOPS.map(rows => over(rows, 7, rows === PIN ? 6 : 7, ['WWee', 'WWee'])), front: HOPS, back: HOPS.map(rows => rows.map(row => row.replace(/e/g, 'W')))}, colours: {k: '#3a0f1c', R: '#e8503f', L: '#ffab94', r: '#a82f38', W: '#fffaf0', e: '#26304a', s: '#3a0f1c'}, tone: {L: '#ffab94', B: '#e8503f'}};

        /* Due You: a compass. North is wherever you stand. */
        const DIAL = ['......kkkk......', '.....kGkkGk.....', '......kkkk......', '....kkGGGGkk....', '..kkGWWWWWWgkk..', '.kGWWWWkkWWWWgk.', '.kGWeWWRRWWeWgk.', 'kGWWWWRRRRWWWWgk', 'kGWkWWWkkWWWkWgk', 'kGWWWWBBBBWWWWgk', '.kGWWWWBBWWWWgk.', '.kGWWWWkkWWWWgk.', '..kkgWWWWWWgkk..', '....kkggggkk....'];
        const TOES = [['...kgk....kgk...', '...kkk....kkk...'], ['....kgk..kgk....', '....kkk..kkk....']];
        const compass = {name: 'Due You', art: views(over(DIAL, 4, 5, ['WWWkWWWW', 'eWWRRRRe', 'WWRRRkWW', 'WWWkkBBB']), DIAL, over(DIAL, 3, 5, ['GGGGGGGGGG', 'GGggggggGG', 'GggggggggG', 'GggGGGGggG', 'GggggggggG', 'GGggggggGG', 'GGGGGGGGGG']), TOES), colours: {k: '#21182a', G: '#f0bd54', g: '#a8742a', W: '#fbf3df', R: '#ec5a48', B: '#4c86d8', e: '#21182a'}, tone: {L: '#fbf3df', B: '#f0bd54'}};

        /* Clingy: paper clips that found each other. */
        const CLIP = ['....kkkkkkkk....', '...kSssssssSk...', '..kSskkkkkksSk..', '..kSk.kkkk.kSk..', '..kSkkSssSkkSk..', '..kSkkSkkSkkSk..', '..kSekSkkSkeSk..', '..kSkkSkkSkkSk..', '..kSkkSkkSkkSk..', '..kSkkSkkSkkSk..', '..kSkkSkkSkkSk..', '..kSkkSkkSkkkk..', '..kSskSkkSk.....', '..kkSSSkkSkkkk..', '...kkkkkkSSSSk..', '........kkkkkk..'], SWAY = ['................', ...CLIP.slice(0, 14), '...kkkkkkkkkkk..'];
        const clip = {name: 'Clingy', art: {side: [CLIP, SWAY], front: [CLIP, SWAY], back: [CLIP, SWAY].map(rows => rows.map(row => row.replace(/e/g, 'k')))}, colours: {k: '#1a1f33', S: '#dfe8f5', s: '#ffffff', e: '#ffd35c'}, tone: {L: '#ffffff', B: '#b5c2d9'}};

        /* ---------- Bosses, 22 pixels wide ---------- */

        const BOSSES = {
            /* The Operator: a uniform with a floor indicator where a face would be. */
            operator: {
                rows: [
                    '..........kkkkkk..........', '.........kRRRRRRk.........', '.........kRRRRRRk.........', '.........kYYYYYYk.........', '.......kkkkkkkkkkkk.......',
                    '......kSSSSSSSSSSSSk......', '......kSkkkkkkkkkkSk......', '......kSkWWWWWWWWkSk......', '......kSkWkkWWkkWkSk......', '......kSkWkkWWkkWkSk......',
                    '......kSkWWkkkkWWkSk......', '......kSkkkkkkkkkkSk......', 'k.k.k.kRRRRRRRRRRRRk.k.k.k', 'kSkSkSkRkkRRRRRRkkRkSkSkSk', '.kSkSkkkyykRRRRkyykkkSkSk.',
                    'kSkSkSkRkkRRRRRRkkRkSkSkSk', 'wwk.k.kRRRRRRRRRRRRk.k.kww', 'wwwk..kRRkkRRRRkkRRk..kwww', '.ww...kRkoykRRkoykRk...ww.', '......kRRkkRRRRkkRRk......',
                    '......kRkoykRRkyykRk......', '......kRRkkRRRRkkRRk......', '......kYYYYYYYYYYYYk......', '......krrrrrrrrrrrrk......', '......kkkkkkkkkkkkkk......',
                    '.......kDDk....kDDk.......', '.......kkkkk...kkkkk......'
                ],
                colours: {k: '#22101c', R: '#c8343c', r: '#86202e', Y: '#f0b84a', S: '#c8a060', W: '#fff2d4', y: '#ffe88a', o: '#ff9d3d', w: '#f4f8ff', D: '#3a2430'},
                second: {k: '#181030', R: '#7c50c8', r: '#4c2c88', Y: '#a0ecd0', S: '#8ca0c8', W: '#f0f4ff', y: '#d0fff0', o: '#60d0b0', w: '#f4f8ff', D: '#28304c'}
            },
            /* The Surveyor: a pair of dividers. It measures twice. */
            surveyor: {
                rows: wide(['.........kk', '........kGG', '........kGg', '.......kkGG', '......kGGGG', '.....kGGkkk', '.....kGkWWW', '.....kGkWWW', '.....kGGkWW', '......kGGkk', '.....kkSkGG', '....kSSkYYY', '....kSskYkY', '...kSSk.kkk', '...kSsk....', '..kSSk.....', '..kSsk.....', '.kSSk......', '.kSsk......', 'kBBk.......', 'kBk........', 'kk.........']),
                colours: {k: '#1d1a26', G: '#f0bd54', g: '#fff0a8', W: '#fdfaf0', S: '#d5dfe9', s: '#8b9aab', Y: '#ffe08a', B: '#3f6fb5'},
                second: {k: '#2a1420', G: '#f0806c', g: '#ffdccc', W: '#fdfaf0', S: '#ffeab0', s: '#c09a48', Y: '#a8e8dc', B: '#2f9a6c'}
            },
            /* Old Flame: a horseshoe magnet, rusty under the paint. One half of it still likes you. The filings in its brows and beard stand along the field: two pictures. */
            flame: {
                rows: ['.......kkkkkkkk.......', '.....kkuLLLllllkk.....', '...kkLLLLRRBBllllkk...', '..kLLLLRRRRBBBBllllk..', '.kLLLRRRRRRBBBBBBuulk.', '.kLLRRRRkkkkkkBBBBllk.', 'kuRRrrkk......kklBBbbk', 'kkRkrrk........klBkbkk', 'kjjjjkk........kkjjjjk', 'kWWWWnk........knWWWWk', 'kWWkkWk........kWkkWWk', 'kWWkkWk........kWkkWWk', 'knWWWnk........knWWWnk', 'kLRRrrk........klBBbbk', 'kURRrrk........klBBbuk', 'kuURrkk........kkBBuuk', 'kuuUrjk........kjBUuuk', 'kuuuujjk.k..k.kjjuuuuk', 'kSSSSkjjkjkkjkjjkSSSsk', 'kSSwSkjijjijjijjkwSSsk', 'kSSSsskjjkjjkjjkSSSssk', '.kkkkk.k..kk..k.kkkkk.'],
                stirred: ['.......kkkkkkkk.......', '.....kkuLLLllllkk.....', '...kkLLLLRRBBllllkk...', '..kLLLLRRRRBBBBllllk..', '.kLLLRRRRRRBBBBBBuulk.', '.kLLRRRRkkkkkkBBBBllk.', 'kuRRrrkk......kklBBbbk', 'kLkRkrk........klkBkbk', 'kjjjjkk........kkjjjjk', 'kWWWWnk........knWWWWk', 'kWWkkWk........kWkkWWk', 'kWWkkWk........kWkkWWk', 'knWWWnk........knWWWnk', 'kLRRrrk........klBBbbk', 'kURRrrk........klBBbuk', 'kuURrrk........klBBuuk', 'kuuUrkkk......kkkBUuuk', 'kuuuujkjk....kjkjuuuuk', 'kSSSSjjjkk.kkkjjjSSSsk', 'kSSwSkjijjkjjijjkwSSsk', 'kSSSsskjjijjijjkSSSssk', '.kkkkkk..k..k..kkkkkk.'],
                colours: {k: '#1c1426', R: '#d9483a', L: '#ff9a80', r: '#94293a', B: '#4379c4', l: '#92baf0', b: '#28508f', u: '#8a4a28', U: '#c47838', W: '#fff3dc', n: '#c9a98a', i: '#6d7488', j: '#434a60', S: '#ccd6e4', s: '#8494ad', w: '#f6fbff'},
                second: {k: '#1c1426', R: '#e85a94', L: '#ffb4d4', r: '#94295c', B: '#36a88c', l: '#9cf0d0', b: '#1c6a5c', u: '#5c4a8c', U: '#8c78c4', W: '#e8ffe4', n: '#98b898', i: '#a07848', j: '#6c4c2c', S: '#ffd884', s: '#c08c34', w: '#fff6d0'} // still one warm half and one cool one
            }
        };
        const {flame} = BOSSES, swap = {R: 'B', L: 'l', r: 'b', B: 'R', l: 'L', b: 'r'}, swapped = rows => rows.map(row => [...row].map(c => swap[c] || c).join(''));
        flame.other = {rows: swapped(flame.rows), stirred: swapped(flame.stirred), colours: flame.colours, second: flame.second};

        /* ---------- Small things ---------- */

        const INK = {k: '#1c1426', R: '#ff6a55', r: '#c93f3a', B: '#5fa0f5', b: '#3568b8', W: '#fffaf0', G: '#f0bd54', g: '#fff0a8', o: '#a5681f', S: '#dfe8f5', s: '#9aa9c4', C: '#e8674a', c: '#ffb39c', P: '#fdfaf0', p: '#c5cfdf'};
        const THINGS = {
            plus: ['.kkk.', 'kkRkk', 'kRRRk', 'kkRkk', '.kkk.'], minus: ['.....', 'kkkkk', 'kBBBk', 'kkkkk', '.....'],
            coinPlus: ['..kk..', '.kRRk.', 'kkRRkk', 'kRRRRk', 'kkRRkk', '.krrk.', '..kk..'], coinMinus: ['kkkkkkk', 'kBBBBBk', 'kBBBBBk', 'kbbbbbk', 'kkkkkkk'],
            gluePlus: ['.kkkkkkk.', 'kWWWWWWWk', 'kWWWRWWWk', 'kWWWRWWWk', 'kWRRRRRWk', 'kWWWRWWWk', 'kWWWRWWWk', 'kWWWWWWWk', '.kkkkkkk.'], glueMinus: ['.kkkkkkk.', 'kWWWWWWWk', 'kWWWWWWWk', 'kWWWWWWWk', 'kWBBBBBWk', 'kWWWWWWWk', 'kWWWWWWWk', 'kWWWWWWWk', '.kkkkkkk.'],
            /* A horseshoe in the wall, its two ends towards the street: drawn for a magnet above the lane. */
            magnetPlus: ['.kkkkkkkk.', 'kRRRRRRRRk', 'kRRRRRRRRk', 'kRRkkkkRRk', 'kRRk..kRRk', 'kRRk..kRRk', 'kSSk..kSSk', 'kSSk..kSSk', '.kk....kk.', '..........'],
            dogear: ['PPPPPPkkkk', 'PPPPPkCCCk', 'PPPPkCCCk.', 'PPPkCCCk..', 'PPkCCCk...', 'PkCCCk....', 'kCCCk.....', 'kCCk......', 'kCk.......', 'kk........'],
            bigPlus: ['..kkk..', '..kRk..', 'kkkRkkk', 'kRRRRRk', 'kkkRkkk', '..kRk..', '..kkk..'], bigMinus: ['kkkkkkk', 'kBBBBBk', 'kBBBBBk', 'kkkkkkk'],
            note: ['..kkk', '..kGk', '..k.k', '.kk.k', 'kGk..', 'kkk..']
        };
        THINGS.magnetMinus = THINGS.magnetPlus.map(row => row.replace(/R/g, 'B'));
        /* What the attacks of these worlds throw and leave; maze-attacks-view.js draws them. */
        const THROWN = {
            trolley: ['kkkkkkkkk', 'kGkkkkkGk', 'kGkCCCkGk', 'kGkCcCkGk', 'kGkkkkkGk', 'kGkBBBkGk', 'kGGGGGGGk', 'kkkkkkkkk', '.kk...kk.'], button: ['..kkkkk..', '.kGGGGGk.', 'kGkkkkkGk', 'kGkkWkkGk', 'kGkWWWkGk', 'kGWWWWWGk', 'kGkkkkkGk', '.kGGGGGk.', '..kkkkk..'],
            stamp: ['kk.kkk.kk', 'kPPPPPPPk', '.PBBBBBP.', 'kPBWWBBPk', 'kPBBBWBPk', '.PCCCCCP.', 'kPPPPPPPk', 'kk.kkk.kk', '.........'], pin: ['..kkkkk..', '.kCCCCCk.', 'kCcCCCCCk', 'kCCkkkCCk', 'kCCkkkCCk', '.kCCCCCk.', '..kCCCk..', '...kCk...', '....k....'],
            crumple: ['..kkkkk..', '.kPPpPPk.', 'kPpPPPpPk', 'kPPPpPPPk', 'kpPpkPpPk', 'kPPPPPpPk', 'kPpPpPPpk', '.kPPPPpk.', '..kkkkk..'], iron: ['..kkkkk..', '.kSSsssk.', 'kSWSsssbk', 'kSSSsssbk', 'kSssssbbk', 'ksssssbbk', 'kssssbbbk', '.kssbbbk.', '..kkkkk..'],
            nails: ['.kk...kk.', 'kSSk.kSSk', '.kSkkkSk.', '..kSkSk..', '...kSk...', '..kSkSk..', '.kSkkkSk.', '.kSk.kSk.', '..k...k..']
        };
        /* What fills a dangerous tile: spilt ink, a field between two poles, and clips that hold on to your feet. Two frames each. */
        const TILES = {
            ink: [['..bb...b..', '.bBBb.bBb.', 'bBBBBbBBBb', 'bBWBBBBBBb', '.bBBBBBBb.', 'bBBBBBBBBb', 'bBBBBBBWBb', '.bBBbBBBb.', '..bb.bBb..', '......b...'], ['...bb...b.', '..bBBb.bBb', '.bBBBBbBBb', 'bBWBBBBBb.', 'bBBBBBBBBb', '.bBBBBBBBb', 'bBBBBBWBBb', 'bBBBbBBBb.', '.bbb.bBb..', '......b...']],
            field: [['RR......BB', 'RRR....BBB', '.RRR..BBB.', '..gg..gg..', '...gWWg...', '...gWWg...', '..gg..gg..', '.BBB..RRR.', 'BBB....RRR', 'BB......RR'], ['.RR....BB.', 'RRR....BBB', 'RRR....BBB', '...gggg...', '...gWWg...', '...gWWg...', '...gggg...', 'BBB....RRR', 'BBB....RRR', '.BB....RR.']],
            clips: [['..kkkk....', '.kSSSSk...', '.kSkkSk...', '.kSkSSk.k.', '.kSkkkkkSk', '..kSSk.kSk', '.kkkkSSSSk', 'kSSSSkkkk.', 'kSkkSSk...', '.k..kk....'], ['...kkkk...', '..kSSSSk..', '..kSkkSk..', 'k.kSSkSk..', 'kSkkkkSk..', 'kSk.kSSk..', 'kSSSSkkkk.', '.kkkkSSSSk', '...kSSkkSk', '....kk..k.']]
        };
        return {NEIGHBOURS: {porter, muzak, airmail, crane, here, compass, clip}, BOSSES, THINGS, THROWN, TILES, INK, over};
    })();

    /* ---------- What the streets are built of ---------- */

    const SCENES = street => {
        

        /* Letters of 3 by 5 pixels: for street names, floor numbers and polite conversation. */
        const FONT = {
            A: '.#.#.#####.##.#', B: '##.#.###.#.###.', C: '.###..#..#...##', D: '##.#.##.##.###.', E: '####..##.#..###', F: '####..##.#..#..', G: '.###..#.##.#.##', H: '#.##.#####.##.#', I: '###.#..#..#.###', J: '..#..#..##.#.#.', K: '#.##.###.#.##.#', L: '#..#..#..#..###',
            M: '#.########.##.#', N: '##.#.##.##.##.#', O: '.#.#.##.##.#.#.', P: '##.#.###.#..#..', Q: '.#.#.##.#.#..##', R: '##.#.###.#.##.#', S: '.###...#...###.', T: '###.#..#..#..#.', U: '#.##.##.##.####', V: '#.##.##.##.#.#.', W: '#.##.########.#', X: '#.##.#.#.#.##.#', Y: '#.##.#.#..#..#.', Z: '###..#.#.#..###',
            0: '####.##.##.####', 1: '.#.##..#..#.###', 2: '##...#.#.#..###', 3: '##...#.#...###.', 4: '#.##.####..#..#', 5: '####..##...###.', 6: '.###..####.####', 7: '###..#.#..#..#.', 8: '####.#####.####', 9: '####.####..###.',
            '?': '##...#.#.....#.', '-': '......###......', '.': '.............#.', '!': '.#..#..#.....#.', "'": '.#..#..........', ',': '..........#.#..', ' ': '...............'
        };
        const write = (put, text, x, y, colour) => { [...text].forEach((letter, i) => [...(FONT[letter] || FONT['?'])].forEach((on, k) => { if (on === '#') put(x + i * 4 + k % 3, y + (k / 3 | 0), 1, 1, colour); })); return text.length * 4 - 1; };
        const hash = (x, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
        /* A board whose drawing starts somewhere else. */
        const moved = (put, dx, dy) => (x, y, w, h, c) => put(x - dx, y - dy, w, h, c);

        /* ---------- Materials ---------- */

        /* A grand hotel, a department store, and the floor between twelve and fourteen. */
        const HOTELS = [
            {wood: '#8c5a3c', woodLight: '#c08a5c', woodDark: '#5a3628', rail: '#e0ae52', paper: '#4f7f6c', stripe: '#42705f', skirt: '#2c1a1c', carpet: '#33202c', dash: '#432a38', motif: '#5a3644', car: '#7a2a38', carDash: '#8f3a44', carMotif: '#d99a5a', shaft: '#140d18', brick: '#21162a'},
            {wood: '#b9c7bd', woodLight: '#eaf1e4', woodDark: '#7d9189', rail: '#f0a58c', paper: '#e6d2b8', stripe: '#d9b79c', skirt: '#4f6660', carpet: '#1f3638', dash: '#294446', motif: '#38585a', car: '#8a4a54', carDash: '#9c5a60', carMotif: '#f4c9a8', shaft: '#0e181c', brick: '#172529'},
            {wood: '#3f3046', woodLight: '#7a5c78', woodDark: '#241a2c', rail: '#f0c878', paper: '#8f2c3e', stripe: '#7a2336', skirt: '#1a0e18', carpet: '#1f1522', dash: '#2a1c2e', motif: '#3d2638', car: '#3a2a4c', carDash: '#48365c', carMotif: '#c94f5e', shaft: '#0a060d', brick: '#150c18'},
            {wood: '#4b5a5e', woodLight: '#a9bcb8', woodDark: '#263236', rail: '#f0a03c', carpet: '#1c2327', dash: '#262f34', motif: '#33404a', car: '#6b3a22', carDash: '#7d4628', carMotif: '#e0a05a', shaft: '#0b0f14', brick: '#1b232b'} // the shaft itself: its walls are in maze-places-view-4.js
        ];
        const hotel = ({wood, woodLight, woodDark, rail, paper, stripe, skirt}) => ({
            rise: 6,
            front: (p, j) => j === 5 ? rail : j === 0 ? skirt : !p.left || !p.right ? woodDark : j === 1 ? wood : p.x % 4 < 2 ? paper : stripe,
            top: p => !p.up || !p.left ? woodLight : !p.down || !p.right ? woodDark : (p.up === 2 && p.left > 1 && p.right > 1) || (p.left === 2 && p.up > 1 && p.down > 1) ? rail : (p.x * 3 + p.y) % 17 < 2 ? woodDark : wood
        });
        /* Inside a car the walls are brass and glass. */
        const cabin = ({wood, woodLight, woodDark, rail}) => ({rise: 4, front: (p, j) => j === 3 ? rail : j === 0 ? woodDark : p.x % 5 === 0 ? woodDark : wood, top: p => !p.up || !p.left ? '#fff0b8' : !p.down || !p.right ? '#a06c2c' : (p.x + p.y) % 7 === 0 ? woodLight : rail});

        /* A printed map whose blocks have been cut out and glued on top. */
        const TOWNS = [
            {road: '#34495f', line: '#2c3f54', kerb: '#425972', print: [['#eadfbd', '#d3c49a'], ['#a9c48c', '#8bab70'], ['#e2ac94', '#c98a74'], ['#e6cf86', '#cdb263']], water: '#8fc0cf', ink: '#6d5c4c', table: ['#5a3a2c', '#4c3025', '#6b4836']},
            {road: '#3f4a3c', line: '#364034', kerb: '#52604d', print: [['#f0e6cf', '#d8c9a8'], ['#9cc3b8', '#7aa69c'], ['#e89aa8', '#cb7a8c'], ['#c4d08a', '#a5b368']], water: '#8fb2dc', ink: '#5a4a5c', table: ['#3f4450', '#363a45', '#4d5361']},
            {road: '#54402f', line: '#493728', kerb: '#69523d', print: [['#f0ddb0', '#d8bf8a'], ['#c9b27c', '#ad955f'], ['#9fb8c9', '#7f9aae'], ['#dba070', '#bf8256']], water: '#7fa0b8', ink: '#5c4030', table: ['#26364a', '#203040', '#30445a']},
            {road: '#263250', line: '#38486c', ink: '#8f9cc0', table: ['#4a3040', '#3f2836', '#59404e']} // the back of the map: its paper is in maze-places-view-5.js
        ];
        const parcel = (x, y) => Math.floor(hash(Math.floor((x + (Math.floor(y / 37) % 2) * 19) / 43), Math.floor(y / 37) + 7) * 5) % 5;
        const printed = ({print, water, ink}) => ({
            rise: 3,
            front: (p, j) => j === 2 ? '#fffaf0' : !p.left || !p.right ? '#a89a80' : j ? '#d9cdb4' : '#b8aa90',
            top(p) {
                const kind = parcel(p.x, p.y), pair = print[kind] || print[0];
                if (!p.up || !p.left) return '#fffdf4';
                if (p.left > 0 && parcel(p.x - 1, p.y) !== kind || p.up > 0 && parcel(p.x, p.y - 1) !== kind) return ink;
                if (kind === 4) return Math.abs((p.y + Math.round(Math.sin(p.x / 4))) % 5) === 0 ? '#e4f2f4' : water;
                if (kind === 1) return p.x % 6 === 2 && p.y % 6 === 2 || p.x % 6 === 5 && p.y % 6 === 5 ? '#5f8450' : pair[0];
                if (kind === 2) return (p.x + p.y) % 6 === 0 ? pair[1] : pair[0];
                if (kind === 3) return p.y % 4 === 0 ? pair[1] : pair[0];
                return p.x % 9 < 4 && p.y % 8 < 3 ? pair[1] : pair[0];
            }
        });

        /* A workshop for magnets. */
        const SHOPS = [
            {plate: '#1f2e2a', line: '#192622', filing: '#33493f', top: '#7ba38a', light: '#cfe6c6', dark: '#4c6b5a', front: '#567a66', band: '#a3c4a4', bolt: '#f1f6dc'},
            {plate: '#2c2136', line: '#241a2e', filing: '#443353', top: '#a3769c', light: '#e6c0dc', dark: '#6b4a6e', front: '#7a5680', band: '#c496ba', bolt: '#ffe6f4'},
            {plate: '#1a2230', line: '#141b27', filing: '#2f3f55', top: '#6d86a6', light: '#c3d6ea', dark: '#41546f', front: '#4d6382', band: '#93abc8', bolt: '#f0f6ff'},
            {plate: '#33142a', line: '#2a0f23', filing: '#54243f'} // the locket: its gold is in maze-places-view-5.js
        ];
        const iron = ({top, light, dark, front, band, bolt}) => ({
            rise: 5,
            front: (p, j) => j === 4 ? band : j === 0 ? '#1a1524' : !p.left || !p.right ? dark : p.x % 10 === 4 && j === 2 ? bolt : j === 1 ? dark : front,
            top: p => !p.up || !p.left ? light : !p.down || !p.right ? dark : p.x % 10 === 5 && p.y % 10 === 5 ? bolt : p.x % 10 === 6 && p.y % 10 === 6 ? dark : p.x % 20 === 0 || p.y % 20 === 0 ? dark : top
        });

        const HOMES = {
            lifts: {roof: ['#fff0b8', '#c98a3c', '#b57632', '#7a4a24'], front: ['#e6cfa8', '#a8845c', '#d4b688'], door: ['#ffd98a', '#d9a04a', '#8a5a22'], step: '#f0e0c0', mat: ['#8f2c3e', '#701f32', '#f0bd54']},
            paper: {roof: ['#fffdf4', '#e8674a', '#d6563c', '#a83e30'], front: ['#fdf6e3', '#c9bb9a', '#e6d9ba'], door: ['#8fc0e6', '#3f6fb5', '#27487c'], step: '#fffdf4', mat: ['#7fae7a', '#5f8f5e', '#fdf6e3']},
            poles: {roof: ['#ffffff', '#e8503f', '#4c86d8', '#2a2a44'], front: ['#dfe8f5', '#8b9aab', '#c5d1e2'], door: ['#ffd98a', '#e0a83c', '#8a6420'], step: '#dfe8f5', mat: ['#4a5678', '#38425f', '#dfe8f5']}
        };
        /* Teaches the street painter the new materials. */
        function learn() {
            if (street.MATERIALS.lifts0) return street;
            HOTELS.forEach((one, n) => { street.MATERIALS[`lifts${n}`] = street.MATERIALS[`lifts${n}`] || hotel(one); street.MATERIALS[`car${n}`] = cabin(one); });
            TOWNS.forEach((one, n) => { street.MATERIALS[`paper${n}`] = street.MATERIALS[`paper${n}`] || printed(one); });
            SHOPS.forEach((one, n) => { street.MATERIALS[`poles${n}`] = street.MATERIALS[`poles${n}`] || iron(one); });
            Object.assign(street.HOMES, HOMES);
            return street;
        }

        /* ---------- The scenes ---------- */

        const isWall = maze => (x, y) => y >= 0 && y < maze.H && x >= 0 && x < maze.W && maze.rows[y][x] === '#';
        function atHome(maze) { const dx = maze.door % maze.W, dy = (maze.door / maze.W) | 0; return (x, y) => Math.abs(x - dx) < 3 && y <= dy && y > dy - 3; }
        const placeHome = (put, maze, name) => street.home(put, maze.door % maze.W * T + 5 - street.HOME.w / 2, (((maze.door / maze.W) | 0) - 2) * T - 5, 1, name);

        /* The house that stands still, the shafts, and each car by itself. */
        function lifts(maze, n) {
            learn();
            const look = HOTELS[n], W = maze.W * T, H = maze.H * T, house = street.createBoard(W, H), wall = isWall(maze), own = atHome(maze), {put} = house;
            const carpet = (at, x0, y0, w, h, base, dash, motif) => {
                at(x0, y0, w, h, base);
                for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const a = Math.abs(x % 10 - 5), b = Math.abs(y % 10 - 5); if (a + b === 5) at(x, y, 1, 1, dash); else if (a + b === 0 && (x + y) % 20 === 10) at(x, y, 1, 1, motif); }
            };
            carpet(put, 0, 0, W, H, look.carpet, look.dash, look.motif);
            const inShaft = (x, y) => maze.shafts.some(s => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h);
            for (const s of maze.shafts) {
                const x = s.x * T, y = s.y * T, w = s.w * T, h = s.h * T;
                put(x, y, w, h, look.shaft);
                for (let j = 0; j < h; j += 5) for (let i = (j / 5 % 2) * 4; i < w; i += 9) if (hash(i + x, j) > 0.55) put(x + i, y + j, Math.min(7, w - i), 1, look.brick);
                for (const at of [(w >> 1) - 5, (w >> 1) + 4]) { put(x + at, y, 1, h, '#4a4152'); for (let j = 0; j < h; j += 4) put(x + at, y + j, 1, 1, '#8c7f92'); } // cables
                for (const at of [2, w - 3]) put(x + at, y, 1, h, look.brick);
            }
            street.walls(put, (x, y) => wall(x, y) && !own(x, y) && !inShaft(x, y), maze.W, maze.H, `lifts${n}`);
            placeHome(put, maze, n === 3 ? 'place-operator' : 'lifts');
            const cars = maze.shafts.map((s, at) => s.cars.map((car, c) => {
                const w = s.w * T, h = car.h * T, board = street.createBoard(w, h), mine = (x, y) => x >= 0 && y >= 0 && x < s.w && y < car.h && wall(x + s.x, y + car.y);
                carpet(board.put, 0, 0, w, h, look.car, look.carDash, look.carMotif);
                street.walls(board.put, mine, s.w, car.h, `car${n}`);
                for (const [x, y, a, b] of [[0, 0, w, 1], [0, h - 1, w, 1]]) board.put(x, y, a, b, LINE); // a car has a lid and a floor, and a rail in between
                return {board, x: s.x, y: car.y, shaft: at, car: c};
            }));
            return {house, cars: cars.flat(), look};
        }

        const NAMES = [['OLD ST', 'PARK', 'LOW LANE', 'MEWS', 'HIGH ST', 'QUAY', 'EAST', 'MILL ROAD', 'HILL', 'BACK ST', 'DOCK'], ['TOLD ST', 'DARK', 'SLOW LANE', 'NEWS', 'SIGH ST', 'OKAY', 'LEAST', 'STILL ROAD', 'ILL', 'BLACK ST', 'LOCK']];
        /* The map, once as it is sold and once as it is after the first fold: the same streets, other names. Or pages: what a boss's place has drawn on each. */
        function paper(maze, n, pages) {
            learn();
            const look = TOWNS[n], W = maze.W * T, H = maze.H * T, wall = isWall(maze), own = atHome(maze), names = [];
            const maps = (pages || [null, null]).map((page, turn) => {
                const board = street.createBoard(W, H), {put} = board;
                put(0, 0, W, H, look.road);
                for (let t = 0; t < maze.N; t++) if (maze.floor[t]) { // printed roads: a thin edge line
                    const x = t % maze.W * T, y = (t / maze.W | 0) * T;
                    if (maze.floor[t - 1] && maze.floor[t + 1]) { put(x + 1, y + 1, 3, 1, look.line); put(x + 6, y + 9, 3, 1, look.line); } else { put(x + 1, y + 2, 1, 3, look.line); put(x + 8, y + 6, 1, 3, look.line); }
                }
                street.walls(put, (x, y) => wall(x, y) && !own(x, y), maze.W, maze.H, `paper${n}`);
                if (page) page(put);
                if (!pages) for (let x = 1; x < maze.W - 1; x += 2) write(put, String.fromCharCode(65 + (x >> 1) % 26), x * T + 4, H - 9, look.ink); // the grid of a street map
                if (!pages) for (let y = 2, k = 1; y < maze.H - 1; y += 3, k++) write(put, String(k % 10), 2, y * T + 1, look.ink);
                // Names stand where a block is wide enough for them.
                if (!turn && !pages) for (let y = 1; y < maze.H - 1; y++) for (let x = 1; x < maze.W - 1; x++) {
                    let run = 0; while (wall(x + run, y) && !own(x + run, y) && x + run < maze.W - 1) run++;
                    if (run < 3) { x += run; continue; }
                    const k = names.length, order = NAMES[0].map((_, i) => (i + k * 4) % NAMES[0].length), fits = order.find(i => Math.max(NAMES[0][i].length, NAMES[1][i].length) * 4 + 4 <= run * T - 4) ?? -1;
                    if (fits >= 0 && hash(x, y) > 0.35 && !names.some(o => Math.abs(o.y - y) < 2 && Math.abs(o.x - x) < 7)) names.push({x, y, run, fits});
                    x += run;
                }
                for (const {x, y, run, fits} of names) { const text = NAMES[turn][fits], w = text.length * 4 - 1, left = x * T + ((run * T - w) >> 1); put(left - 1, y * T, w + 2, 6, '#fdf6e3'); write(put, text, left, y * T, look.ink); }
                for (const strip of maze.strips) for (const edge of strip.w ? [strip.x, strip.x + strip.w] : [strip.y, strip.y + strip.h]) { // where it has been folded before
                    const long = strip.w ? H : W;
                    for (let k = 0; k < long; k++) { const at = strip.w ? [edge * T, k] : [k, edge * T]; if (k % 5 < 3) put(at[0], at[1], 1, 1, '#fffdf4'); if (k % 5 < 3) put(at[0] - (strip.w ? 1 : 0), at[1] - (strip.w ? 0 : 1), 1, 1, look.ink); }
                }
                return board;
            });
            const home = street.createBoard(W, H); placeHome(home.put, maze, pages ? 'place-surveyor' : 'paper');
            const table = street.createBoard(W, H);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) table.put(x, y, 1, 1, y % 26 === 0 ? look.table[1] : Math.sin(x / 19 + Math.sin(y / 5) * 1.6 + (y / 26 | 0) * 3) > 0.86 ? look.table[2] : look.table[0]);
            return {maps, table, home, look};
        }

        function poles(maze, n) {
            learn();
            const look = SHOPS[n], W = maze.W * T, H = maze.H * T, wall = isWall(maze), own = atHome(maze), board = street.createBoard(W, H), {put} = board;
            put(0, 0, W, H, look.plate);
            for (let y = 0; y < H; y += 20) put(0, y, W, 1, look.line);
            for (let x = 0; x < W; x += 20) put(x, 0, 1, H, look.line);
            // Iron filings on the floor lie the way the nearest magnet tells them to.
            const spots = maze.magnets.map(m => { const d = m.d; return {x: (m.t % maze.W + [0, -1, 0, 1][d]) * T + 5, y: ((m.t / maze.W | 0) + [-1, 0, 1, 0][d]) * T + 5}; });
            for (let y = 2; y < H; y += 3) for (let x = 2 + y % 2; x < W; x += 4) {
                if (hash(x, y) < 0.45) continue;
                let fx = 0, fy = 0;
                spots.forEach((s, i) => { const dx = x - s.x, dy = y - s.y, r = dx * dx + dy * dy + 30, q = maze.magnets[i].sign / (r * Math.sqrt(r)); fx += dx * q; fy += dy * q; });
                const a = Math.atan2(fy, fx), i = Math.round(Math.cos(a)), j = Math.round(Math.sin(a));
                put(x, y, 1, 1, look.filing); put(x + i, y + j, 1, 1, look.filing);
            }
            street.walls(put, (x, y) => wall(x, y) && !own(x, y), maze.W, maze.H, `poles${n}`);
            placeHome(put, maze, n === 3 ? 'place-flame' : 'poles');
            return {board, look, spots};
        }

        return {learn, lifts, paper, poles, write, moved, HOTELS, TOWNS, SHOPS, LINE};
    };

    /* ---------- The page: pictures that move, and sounds ---------- */

    const TALK = ['WARM TODAY.', 'WHICH FLOOR?', 'NICE COINS.', 'I ALWAYS GET OUT HERE.', 'ALMOST THERE.', 'IS IT 13? IT IS 13.', 'HAVE WE MET?', 'AFTER YOU. I INSIST.', 'MIND THE GAP.', 'YOU SMELL OF LEATHER.', 'LOVELY MUSIC.', 'SAME TIME TOMORROW?'];
    const ALONE = ['JUST YOU?', 'STAND CLEAR.', 'YOU ARE 1 PERSON.', 'NOBODY GOT IN.', 'PLEASE DO NOT WAVE.', 'WE MISSED YOU.'];
    const {R, B, k: INK} = art.INK;

    function view(kit, skin, sound) {
        const {figures, core, street, still} = kit, {UP, DOWN, LEFT, RIGHT, DX, DY} = core, m3 = window.MazePacks.all().find(pack => pack.name === 'm3');
        const {DOORS, TRAVEL, BEND, FLUTTER, PHASE, moving} = m3, scenes = SCENES(street);
        const sprite = (rows, colours = art.INK) => kit.sprite(rows, colours), round = Math.round, floorOf = Math.floor;
        for (const [look, one] of Object.entries(art.NEIGHBOURS)) figures.add(look, one);
        for (const [look, one] of Object.entries(art.BOSSES)) skin.addBoss(look, {...one, whole: true});
        skin.addBoss('flameOther', {...art.BOSSES.flame.other, whole: true});
        const {flame} = art.BOSSES, stirred = [flame, flame.other].map(one => skin.outfit(colours => sprite(one.stirred, colours), one.colours, one.second));
        const TH = art.THROWN, still2 = rows => { const flat = sprite(rows); return [flat, flat]; };
        for (const [name, rows] of Object.entries(TH)) { skin.attacks.addThing(name, rows, art.INK); skin.attacks.addLook(name, still2(rows)); }
        for (const [name, frames] of Object.entries(art.TILES)) skin.attacks.addLook(name, frames.map(rows => sprite(rows)));
        const things = Object.fromEntries(Object.entries(art.THINGS).map(([name, rows]) => [name, sprite(rows)]));
        const rotate = rows => [...rows[0]].map((_, i) => rows.map(row => row[rows[0].length - 1 - i]).join('')); // a quarter turn against the clock
        const magnets = {}; for (const [sign, name] of [[1, 'magnetPlus'], [-1, 'magnetMinus']]) { let rows = art.THINGS[name]; magnets[sign] = [0, 1, 2, 3].map(() => { const made = sprite(rows); rows = rotate(rows); return made; }); }

        /* Whatever is drawn by the number of its tile goes where that tile is now. */
        const now = (maze, t) => t + round(maze.ox[t]) + round(maze.oy[t]) * maze.W, ours = game => game.stage?.pack === 'm3' && game.maze.ox;
        const attacks = skin.attacks, under = skin.under;
        skin.attacks = Object.assign((c, game, time) => {
            if (!ours(game) || !game.hazards) return attacks(c, game, time);
            const {maze} = game;
            attacks(c, Object.create(game, {hazards: {value: game.hazards.filter(h => h.on).map(h => ({...h, from: now(maze, h.from ?? 0), tiles: Array.from({length: h.count}, (_, k) => now(maze, h.tiles[k]))}))}}), time);
        }, attacks);
        skin.under = (c, game, time, colours) => under(c, ours(game) ? Object.create(game, {regrow: {value: game.regrow.filter(one => !game.maze.hidden[one.t]).map(one => ({...one, t: now(game.maze, one.t)}))}}) : game, time, colours);

        const put = (c, colour, x, y, w, h) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
        const at = (e, dx = 0, dy = 0) => [round((e.x + 0.5) * T) + dx, round((e.y + 0.5) * T) + dy];
        function bubble(c, text, x, y, side = 1) { // side: -1 points up, at whoever hangs above it
            const w = text.length * 4 + 5, W = c.canvas.width, left = Math.max(1, Math.min(W - w - 1, x - (w >> 1))), top = Math.max(1, y - 13);
            put(c, LINE, left, top, w, 11); put(c, '#fffaf0', left + 1, top + 1, w - 2, 9); const tip = side > 0 ? top + 10 : top - 1; put(c, LINE, x - 1, tip, 3, 2); put(c, '#fffaf0', x, tip, 1, 2);
            scenes.write((a, b, i, j, colour) => put(c, colour, a, b, i, j), text, left + 3, top + 3, '#3a2434');
        }
        function pellet(c, game, t, x, y, time, dim) {
            if (dim && game.pellets[t] === 1) { put(c, '#6a5c58', x + 4, y + 4, 2, 2); return; }
            if (game.pellets[t] === 2) c.drawImage(figures.token[still.matches ? 0 : figures.glint(time, t)], x, y - 1);
            else figures.lay(c, t, x, y);
        }

        /* The light goes down in a car that moves: bright walls that rush past would flicker. */
        function dimmed(board, much = 0.42) {
            const data = board.data.slice(); for (let i = 0; i < data.length; i++) if (i % 4 < 3) data[i] = Math.round(data[i] * much + (i % 4 === 2 ? 14 : 6));
            return kit.picture({w: board.w, h: board.h, data});
        }

        /* ---------- Elevator Music ---------- */

        function lifts(stage, maze) {
            const n = stage.lair ? 3 : Number(stage.id.slice(-1)) - 1, scene = scenes.lifts(maze, n), house = kit.picture(scene.house), {shafts, shaftOf, carOf, W, N} = maze;
            const cars = scene.cars.map(car => ({...car, picture: kit.picture(car.board), dim: dimmed(car.board), tile: car.y * W + car.x}));
            const landings = [], doors = [];
            for (let t = 0; t < N; t++) if (maze.floor[t]) for (const d of [LEFT, RIGHT]) {
                const n = t + DX[d];
                if (shaftOf[t] < 0 && shaftOf[n] >= 0) landings.push({t, d, s: shaftOf[n]});
                else if (shaftOf[t] >= 0 && shaftOf[n] < 0 && maze.variants.some(one => one.open[t * 4 + d] >= 0)) doors.push({t, d, s: shaftOf[t]});
            }
            const plates = shafts.map((s, at) => {
                const stops = [...new Set(s.cars[0].stops)].sort((a, b) => b - a), x = s.x * T + (s.w * T >> 1) - 10, y = s.y * T - 10;
                return maze.floor[(s.y - 1) * W + s.x + (s.w >> 1)] || y < 0 ? null : {x, y, names: stops.map((stop, k) => n > 1 ? [['12', '14', '15'], ['11', '12', '14']][n - 2][k] : String(k + 1)), stops, s: at};
            }).filter(Boolean);
            let arrived = -9, talk = null, clock = 0;
            const gone = game => DOORS + TRAVEL - game.gateLeft, rides = (game, s) => { const {ride} = game.maze; return !!ride && ride.from[s] !== ride.to[s]; };
            const travels = (game, s) => rides(game, s) && gone(game) >= DOORS;
            /* A folding gate of brass: 0 is open, 1 is shut. */
            function grille(c, x, y, shut) {
                const h = round(5 * shut);
                for (const [from, to] of [[0, h], [10 - h, 10]]) if (to > from) { put(c, LINE, x - 1, y + from, 4, to - from); for (let j = from; j < to; j++) put(c, j % 3 ? '#f0bd54' : '#8a5a22', x + (j % 3 === 2 ? 1 : 0), y + j, 1, 1); }
            }
            const inside = (c, s, draw) => { const {x, y, w, h} = shafts[s]; c.save(); c.beginPath(); c.rect(x * T, y * T, w * T, h * T); c.clip(); draw(); c.restore(); };
            const wraps = (game, s) => shafts[s].round && rides(game, s) ? [0, -shafts[s].h * T, shafts[s].h * T] : [0];
            function shutness(game, t, d, s, time) {
                const way = game.maze.open[t * 4 + d] >= 0;
                if (!way) return 1;
                if (rides(game, s)) return Math.min(1, gone(game) / DOORS);
                return Math.max(0, 1 - (time - arrived) / 0.3);
            }
            return {
                ownWalls: true,
                back(c, game, time) {
                    clock = time; c.drawImage(house, 0, 0);
                    const {oy} = game.maze;
                    for (const car of cars) inside(c, car.shaft, () => { for (const over of wraps(game, car.shaft)) c.drawImage(travels(game, car.shaft) ? car.dim : car.picture, car.x * T, round((car.y + oy[car.tile]) * T) + over); });
                },
                over(c, game, time) {
                    const {maze: live} = game, variants = live.variants, next = variants[(game.gate + 1) % variants.length];
                    for (const {t, d, s} of landings) {
                        const x = (t % W) * T + (d === RIGHT ? 7 : 1), y = (t / W | 0) * T, soon = !live.ride && game.gateWarned && next.ride?.from[s] !== next.ride?.to[s];
                        grille(c, x, y, shutness(game, t, d, s, time));
                        if (soon || rides(game, s)) { put(c, LINE, x - 1, y - 4, 4, 4); put(c, '#ffb03a', x, y - 3, 2, 2); }
                    }
                    for (const {t, d, s} of doors) inside(c, s, () => { for (const over of wraps(game, s)) grille(c, (t % W) * T + (d === RIGHT ? 7 : 1), round(((t / W | 0) + live.oy[t]) * T) + over, shutness(game, t, d, s, time)); });
                },
                dots(c, game, time) {
                    const {oy} = game.maze;
                    for (let t = 0; t < N; t++) if (game.pellets[t] && !(shaftOf[t] >= 0 && wraps(game, shaftOf[t]).length > 1)) pellet(c, game, t, (t % W) * T, round(((t / W | 0) + oy[t]) * T), time, shaftOf[t] >= 0 && travels(game, shaftOf[t]));
                    shafts.forEach((shaft, s) => { if (wraps(game, s).length > 1) inside(c, s, () => { for (let t = 0; t < N; t++) if (game.pellets[t] && shaftOf[t] === s) for (const over of wraps(game, s)) pellet(c, game, t, (t % W) * T, round(((t / W | 0) + oy[t]) * T) + over, time, travels(game, s)); }); });
                },
                front(c, game, pac, time, place) {
                    const {maze: live} = game, travelling = live.ride && gone(game) >= DOORS;
                    if (travelling) shafts.forEach((s, at) => { // nobody is seen on the way over the top
                        if (!s.round || !rides(game, at)) return;
                        const x = s.x * T, w = s.w * T, top = s.y * T, end = (s.y + s.h) * T;
                        c.drawImage(house, x, 0, w, top, x, 0, w, top); c.drawImage(house, x, end, w, house.height - end, x, end, w, house.height - end);
                    });
                    for (const {x, y, names, stops, s} of plates) {
                        const from = stops.indexOf(shafts[s].cars[0].stops[live.stops[s]]), ride = live.ride || live.variants[(game.gate + 1) % live.variants.length].ride, going = ride && ride.from[s] !== ride.to[s], shown = going && live.ride && travelling && n > 1 ? '13' : names[going && travelling && gone(game) > DOORS + TRAVEL / 2 ? stops.indexOf(shafts[s].cars[0].stops[ride.to[s]]) : from];
                        put(c, '#f0bd54', x, y, 20, 9); put(c, '#2a141c', x + 1, y + 1, 18, 7);
                        scenes.write((a, b, i, j, colour) => put(c, colour, a, b, i, j), shown, x + (shown.length < 2 ? 5 : 3), y + 2, '#ffd98a');
                        if (going && (live.ride || game.gateWarned)) { const up = shafts[s].round ? shafts[s].round < 0 : shafts[s].cars[0].stops[ride.to[s]] < shafts[s].cars[0].stops[ride.from[s]]; for (let k = 0; k < 3; k++) put(c, '#ffb03a', x + 14 - k, y + (up ? 3 + k : 5 - k), 1 + k * 2, 1); }
                    }
                    for (const g of game.ghosts) if (g.playing && g.state === 'hunt' && !g.scared) for (let k = 0; k < 2; k++) { const a = still.matches ? k * 0.5 : (time * 0.7 + k * 0.5) % 1; place(things.note, game.position(g), 7 + k * 3 + round(Math.sin(a * 6)), -6 - round(a * 12)); }
                    const boss = game.ghosts.find(g => g.boss);
                    if (boss && !boss.scared && !boss.away && boss.state !== 'house') { const [x, y] = at(game.position(boss), round(-6 + 12 * game.boss.hp / game.boss.max), -4 + (still.matches || boss.daze > 0 ? 0 : round(Math.sin(time * 4 + boss.i)))); put(c, '#c8303c', x, y, 1, 3); }
                    if (talk && time - talk.time < TRAVEL + 0.6 && game.state === 'play') {
                        const plate = talk.i === undefined && plates.find(one => one.s === talk.s);
                        plate ? bubble(c, talk.text, plate.x + 10, plate.y + 23, -1) : bubble(c, talk.text, ...at(game.position(talk.i === undefined ? game.pac : game.ghosts[talk.i]), 0, -7));
                    }
                },
                hear(event) {
                    if (event.type === 'lift-ding') arrived = clock;
                    if (event.type === 'lift-talk') talk = {i: event.i, s: event.s, text: event.i === undefined ? ALONE[event.n % ALONE.length] : TALK[event.n % TALK.length], time: clock};
                }
            };
        }

        /* ---------- Paper Town ---------- */

        const {FLAT, CLOSING, UNDER, OPENING} = PHASE, squeezed = new Map();
        /* Somebody who has been folded away: every third column is missing for a while. */
        function creased(picture) {
            if (!squeezed.has(picture)) {
                const c = figures.canvasOf(Math.ceil(picture.width * 2 / 3), picture.height), x = c.getContext('2d');
                for (let i = 0, to = 0; i < picture.width; i++) if (i % 3 !== 1) x.drawImage(picture, i, 0, 1, picture.height, to, to % 4 > 1 ? 0 : 1, 1, picture.height - 1) || to++;
                squeezed.set(picture, c);
            }
            return squeezed.get(picture);
        }
        function paper(stage, maze, colours, pages) {
            const scene = scenes.paper(maze, stage.lair ? 3 : Number(stage.id.slice(-1)) - 1, pages), maps = scene.maps.map(kit.picture), shaded = scene.maps.map(map => dimmed(map, 0.34)), table = kit.picture(scene.table), home = kit.picture(scene.home), {W, H, N, strips, sides} = maze, wide = W * T, high = H * T;
            const small = maze.variants.map(one => kit.shape(`m3-small-${stage.id}-${W}-${maze.variants.indexOf(one)}`, W + 4, H + 4, c => { put(c, '#fffdf4', 0, 0, W + 4, H + 4); put(c, '#c9bb9a', 0, H + 3, W + 4, 1); for (let t = 0; t < N; t++) if (one.floor[t] && !one.hidden[t]) put(c, scene.look.road, 2 + t % W + one.ox[t], 2 + (t / W | 0) + one.oy[t], 1, 1); }));
            const ends = strips.map(s => Object.assign(s.w ? [s.x * T, (s.x + s.w) * T] : [s.y * T, (s.y + s.h) * T], {long: s.w ? high : wide}));
            let names = 0;
            const bent = game => { const {phase, left} = game.fold || {phase: FLAT}; return phase === FLAT ? 0 : phase === UNDER ? 1 : moving.ease(Math.min(1, Math.max(0, phase === CLOSING ? 1 - left / BEND : left / BEND))); };
            return {
                ownWalls: true,
                back(c, game, time) {
                    if (pages) names = window.MazePlaces.mood(game);
                    const k = bent(game), map = maps[names], {f} = game.fold || {f: 0};
                    if (!k) { c.drawImage(map, 0, 0); c.drawImage(home, 0, 0); return; }
                    const [from, to] = ends[f], upright = !!strips[f].w, side = sides[f], size = to - from, warn = game.fold.phase === UNDER && game.fold.left < FLUTTER && !still.matches ? floorOf(time * 2) & 1 : 0, gap = round(size * k) - warn;
                    const slab = (a, b, x) => { const page = x !== a && gap < size - 1 ? shaded[names] : map; if (b > a) upright ? c.drawImage(page, a, 0, b - a, high, x, 0, b - a, high) : c.drawImage(page, 0, a, wide, b - a, 0, x, wide, b - a); }; // the page that is lifted lies in shadow
                    const bar = (colour, x, w) => upright ? put(c, colour, x, 0, w, high) : put(c, colour, 0, x, wide, w);
                    c.drawImage(table, 0, 0);
                    const start = side > 0 ? from + gap : from, thin = size - gap; // the strip, getting narrower between its two edges
                    if (side > 0) { slab(0, from, gap); slab(to, upright ? wide : high, to); bar(LINE, gap - 3, 2); bar('#fffdf4', gap - 1, 1); } else { slab(0, from, 0); slab(to, upright ? wide : high, to - gap); const edge = (upright ? wide : high) - gap; bar(LINE, edge + 1, 2); bar('#fffdf4', edge, 1); }
                    if (thin > 1) { bar('#5f5646', start, thin >> 1); bar('#756a56', start + (thin >> 1), thin - (thin >> 1)); } // plain paper in two halves: a picture that shrinks would flicker
                    bar(LINE, start + thin, 1); bar(game.fold.phase === UNDER && game.fold.left < FLUTTER ? '#ff8a5a' : '#fffdf4', start - 1, 1);
                    c.drawImage(home, 0, 0);
                    // Under the map is a table, and on the table lies a map.
                    const box = small[game.maze.fold ? f + 1 : 0], middle = side > 0 ? size >> 1 : (upright ? wide : high) - (size >> 1), x = (upright ? middle : wide >> 1) - (box.width >> 1), y = (upright ? high >> 1 : middle) - (box.height >> 1);
                    if (gap > size - 8) { put(c, LINE, x + 2, y + 2, box.width, box.height); c.drawImage(box, x, y); const dot = (e, colour, big) => { const p = game.position(e); if (p.y > -9) put(c, colour, x + 2 + round(p.x), y + 2 + round(p.y), big, big); }; for (const g of game.ghosts) if (g.state === 'hunt') dot(g, '#ff8a5a', 1); dot(game.pac, '#ffe08a', 2); }
                },
                over(c, game, time) {
                    const {fold, maze: live} = game; if (!fold) return;
                    const ready = fold.phase === FLAT && fold.rest <= 0;
                    strips.forEach((strip, f) => strip.tabs.forEach(([x, y]) => {
                        const t = y * W + x; if (live.hidden[t]) return;
                        const px = round((x + live.ox[t]) * T), py = round((y + live.oy[t]) * T);
                        if (ready) { c.drawImage(things.dogear, px, py + (still.matches ? 0 : floorOf(time * 2 + f) & 1)); } else { put(c, '#fffdf4', px, py, 4, 1); put(c, '#fffdf4', px, py, 1, 4); put(c, '#e8674a', px + 1, py + 1, 2, 2); }
                    }));
                    if (fold.tell > 0) { // it is going to fold you
                        const [from, to] = ends[fold.f], up = !!strips[fold.f].w, step = still.matches ? 0 : floorOf(time * 8) % 8;
                        c.fillStyle = kit.veil('#e8503f', 0.25); up ? c.fillRect(from, 0, to - from, high) : c.fillRect(0, from, wide, to - from);
                        for (let k = step - 8; k < ends[fold.f].long; k += 8) for (const edge of [from - 1, to - 1]) up ? put(c, '#ff5a46', edge, k, 2, 5) : put(c, '#ff5a46', k, edge, 5, 2);
                    }
                },
                dots(c, game, time) { const {ox, oy, hidden} = game.maze; for (let t = 0; t < N; t++) if (game.pellets[t] && !hidden[t] && !(game.fold.phase !== FLAT && maze.inside[game.fold.f][t])) pellet(c, game, t, round((t % W + ox[t]) * T), round(((t / W | 0) + oy[t]) * T), time, (ox[t] || oy[t]) && game.fold.phase !== UNDER); },
                ghost(c, place, g, game, where, time) {
                    if (g.pressed && bent(game) > 0.6) return true;
                    if (g.hop && !g.scared) { // over the crease, one long step
                        const k = 1 - Math.max(0, g.hold) / g.hop.seconds, a = game.position({t: g.hop.from, d: 0, p: 0}), b = game.position({t: g.hop.to, d: 0, p: 0}), spot = {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
                        place(kit.bar(LINE, 8, 2), spot, 0, 6); place(kit.bar('#ff5a46', 6, 1), b, 0, 5); place(figures.of(g.kind.look).walk[g.hop.to > g.hop.from ? RIGHT : LEFT][0], spot, 0, -round(Math.sin(k * Math.PI) * 14));
                        return true;
                    }
                    if (g.creased > 0 && !g.boss && !g.scared) { place(creased(figures.of(g.kind.look).walk[g.d][0]), where); return true; }
                    if (g.kind.look === 'airmail' && !g.scared) { place(figures.of('airmail').walk[g.d][still.matches ? 0 : floorOf(time * 4 + g.i) % 2], where, 0, -2); return true; }
                    return false;
                },
                hear(event) { if (event.type === 'map-touch' && !pages) names = 1 - names; }
            };
        }

        /* ---------- Opposites ---------- */

        const ARROWS = {};
        /* Small arrows that crawl the way a magnet moves you. */
        const arrows = (colour, d, step) => { const key = `${colour}${d}${step}`; return ARROWS[key] || (ARROWS[key] = kit.shape(`m3-arrow${key}`, T, T, c => { for (let k = 0; k < 3; k++) { const along = (step + 10 - k) % 10; for (const b of k ? [5 - k, 4 + k] : [4, 5]) { const a = d === RIGHT || d === DOWN ? along : 9 - along; DX[d] ? put(c, colour, a, b, 1, 1) : put(c, colour, b, a, 1, 1); } } })); };
        function poles(stage, maze) {
            const scene = scenes.poles(maze, stage.lair ? 3 : Number(stage.id.slice(-1)) - 1), ground = kit.picture(scene.board), {W, N, sign, glue} = maze;
            let sorry = null, clock = 0, flipped = {};
            const mark = (c, pole, x, y) => { const p = pole > 0 ? things.bigPlus : things.bigMinus; c.drawImage(p, x - (p.width >> 1), y - (p.height >> 1)); };
            return {
                ownWalls: true,
                back(c, game, time) {
                    clock = time; c.drawImage(ground, 0, 0);
                    const step = still.matches ? 6 : floorOf(time * 9) % 10, pole = game.pole || 1;
                    for (const m of maze.magnets) {
                        const pulls = m.sign !== pole, d = pulls ? m.d : core.reverse(m.d);
                        for (const t of m.tiles) c.drawImage(arrows(m.sign > 0 ? '#c8574e' : '#4f7fc4', d, step), (t % W) * T, (t / W | 0) * T);
                    }
                },
                over(c) {
                    maze.magnets.forEach((m, i) => c.drawImage(magnets[m.sign][m.d], scene.spots[i].x - 5, scene.spots[i].y - 5));
                    for (let t = 0; t < N; t++) if (glue[t]) c.drawImage(glue[t] > 0 ? things.gluePlus : things.glueMinus, (t % W) * T, (t / W | 0) * T);
                },
                dots(c, game, time) {
                    for (let t = 0; t < N; t++) if (game.pellets[t]) {
                        const x = (t % W) * T, y = (t / W | 0) * T;
                        if (game.pellets[t] === 2 || !sign[t]) pellet(c, game, t, x, y, time); else if (sign[t] > 0) c.drawImage(things.coinPlus, x + 2, y + 2); else c.drawImage(things.coinMinus, x + 2, y + 3);
                    }
                },
                ghost(c, place, g, game, where, time) {
                    if (!g.boss || g.scared || g.daze > 0 || g.flee > 0) return false;
                    const other = g.pole >= 0, stir = !still.matches && Math.floor(time * 3) % 2 === 1; if (!other && (!stir || g.hold > 0)) return false;
                    place(stir ? stirred[+other]() : skin.bosses.flameOther.normal, where, 0, other || still.matches ? 0 : round(Math.sin(time * 4 + g.i))); return true;
                },
                front(c, game, pac, time, place) {
                    if (!['play', 'ready'].includes(game.state)) return;
                    const boss = game.ghosts.find(g => g.boss);
                    if (boss && game.tug > 0) { const [x, y] = at(pac), [u, v] = at(game.position(boss)), far = Math.hypot(u - x, v - y), way = boss.pole === game.pole ? -1 : 1, shift = still.matches ? 0 : time * 24 % 8; for (let a = 8 + (way > 0 ? shift : 8 - shift); a < far - 8; a += 8) put(c, boss.pole > 0 ? R : B, round(x + (u - x) * a / far), round(y + (v - y) * a / far), 2, 2); }
                    for (const g of game.ghosts) {
                        if (!g.pole || g.state !== 'hunt' || g.scared || g.away) continue;
                        const [x, y] = at(game.position(g)); // the big one carries it between its arms
                        mark(c, g.turning && floorOf(time * 5) & 1 ? -g.pole : g.pole, x + (g.boss ? 0 : 7), y + (g.boss ? 3 : -7));
                    }
                    const [x, y] = at(pac), fresh = time - (flipped.time ?? -9) < 0.3 && !still.matches ? 1 : 0; c.drawImage((game.pole || 1) > 0 ? things.gluePlus : things.glueMinus, x - 4, y < 19 ? y + 8 + fresh : y - 18 - fresh);
                    if (sorry && time - sorry.time < 1.5) for (const [i, text, dy] of [[sorry.i, 'SORRY.', -6], [sorry.with, 'NO, I AM SORRY.', -20]]) if (i === sorry.i || time - sorry.time > 0.5) bubble(c, text, ...at(game.position(game.ghosts[i]), 0, dy));
                },
                hear(event) { if (event.type === 'pole-clamp') sorry = {i: event.i, with: event.with, time: clock}; if (event.type === 'pole-own') flipped = {time: clock}; }
            };
        }

        /* ---------- Sound ---------- */

        Object.assign(sound.coins, {lifts: ['bite-metal', 0.3, 1.2], paper: ['bite-soft', 0.35, 1.5], poles: ['bite-metal', 0.35, 0.8]});
        Object.assign(sound.voices, {
            lifts: {wave: 'sine', coin: 659, tune: [523, 659, 784, 698, 587, 523], power: [392, 784]}, paper: {wave: 'triangle', coin: 740, tune: [494, 587, 740, 659, 587, 440], power: [294, 587]}, poles: {wave: 'triangle', coin: 440, tune: [330, 415, 494, 415, 370, 330], power: [220, 660]}
        });
        Object.assign(sound.recorded, { // the last place is what plays until the recording is there
            'lift-doors': ['gate', 0.35, 0.85, 0, {tone: [180, 120, 0.4]}], 'lift-ride': ['belts', 0.3, 0.7, 0, {tone: [70, 96, 1]}], 'map-fold': ['brick', 0.4, 1.7, 0, {tone: [900, 200, 0.25]}], 'map-unfold': ['brick', 0.35, 1.3, 0, {tone: [200, 700, 0.25]}],
            'pole-clamp': ['tooth', 0.7, 0.8, 0, {tone: [260, 180, 0.08]}], 'pole-stuck': ['crash', 0.6, 1.2, 0, {tone: [140, 60, 0.3]}]
        });
        const before = sound.play, SOUNDS = {
            'lift-ding': [[784, 780, 0.5, 'sine', 0.3], [622, 618, 0.7, 'sine', 0.3, 0.22]], 'lift-call': [[988, 980, 0.12, 'triangle', 0.4], [988, 980, 0.12, 'triangle', 0.4, 0.18]],
            'lift-talk': [[330, 300, 0.07, 'triangle', 0.4], [370, 330, 0.07, 'triangle', 0.4, 0.1], [294, 350, 0.12, 'triangle', 0.4, 0.2]], 'lift-soothe': [[392, 392, 0.4, 'sine', 0.3], [494, 494, 0.5, 'sine', 0.25, 0.15]],
            'map-touch': [[210, 140, 0.12, 'triangle', 0.7]], 'map-flutter': [[600, 760, 0.06, 'triangle', 0.3], [620, 780, 0.06, 'triangle', 0.3, 0.12], [640, 800, 0.06, 'triangle', 0.3, 0.24]], 'map-filed': [[440, 110, 0.25, 'sine', 0.5]], 'map-crease': [[160, 420, 0.7, 'triangle', 0.5]],
            'pole-own': [[330, 495, 0.08, 'sine', 0.3]], 'pole-flip': [[520, 260, 0.14, 'triangle', 0.35]], 'pole-turning': [[220, 330, 0.7, 'sine', 0.5]], 'pole-tug': [[70, 140, 0.9, 'sine', 0.8]], 'pole-repel': [[190, 420, 0.12, 'sine', 0.5]]
        };
        sound.play = function (type, points, kind) {
            if (!SOUNDS[type]) before.call(this, type, points, kind); else if (this.context && !this.muted) for (const note of SOUNDS[type]) this.note(...note);
        };
        return {looks: {lifts, paper, poles}};
    }
    return {art, SCENES, view};
});
