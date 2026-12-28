/*
 * Draws the mini bosses of maze-minis-2.js: pictures as in ART of maze-minis-view.js (a body and two pairs of feet, facing right), what each
 * leaves on the ground, how it stands at special moments (poses), and the sounds its events borrow.
 */
window.addMazeMinis = function (kit, skin) {
    'use strict';
    const {sprite, still} = kit, TILE = 10;
    const P = {
        k: '#1d0f1f', w: '#fff6e0', W: '#d3c0a4', r: '#d8483c', R: '#8e2a33', y: '#f5bd3f', Y: '#a8702a', g: '#6f9a4e', G: '#3d5c3a', b: '#6aa0d8', B: '#33507f', n: '#b8773f', N: '#74452a',
        m: '#a9b0c4', M: '#5a6078', p: '#f2b6c0', P: '#b96a80', s: '#dff2fb', S: '#93bcd4', v: '#8f6fb8', V: '#463a66', o: '#f08a3c', O: '#a8521f', a: '#7cc4e4', A: '#3f84b0'
    };
    /* Rows may be written short: they are filled up to the widest. */
    const even = parts => { const wide = Math.max(...parts.flat().map(row => row.length)); return parts.map(rows => rows.map(row => row.padEnd(wide, '.'))); };
    const WHEELS = [['...kmMk....kmMk', '...kMmk....kMmk', '....kk......kk'], ['...kMmk....kMmk', '...kmMk....kmMk', '....kk......kk']];
    const glass = level => [['..............kk', '.............krrk', '..kkkkkkkkkkkkrk', ...Array.from({length: 11}, (_, y) => {
        const inset = y >> 2, full = y >= level, inner = 11 - inset * 2, water = full ? y === level ? 's' : 'a' : 'S'; let row = '.'.repeat(1 + inset) + 'ks' + water.repeat(inner - 2) + (full ? 'A' : 'S') + 'k';
        const straw = 13 - Math.floor(y * 0.7); if (straw > inset + 3) row = row.slice(0, straw - 1) + 'kr' + row.slice(straw + 1);
        if (y === 6 || y === 7) row = row.slice(0, 4) + (y === 6 ? 'wk' : 'kk') + row.slice(6, 8) + (y === 6 ? 'wk' : 'kk') + row.slice(10);
        return row.slice(0, 15);
    }), '....kkkkkkkk'], ['....kbk..kbk', '....kkk..kkk'], ['.....kbkkbk', '.....kkkkkk']];
    const ART = {
        /* A stand with an awning, a pot on it that is still hot, and wheels that nobody has ever checked. */
        lunch: [['...kkkkkkkkkkkkkkk', '..krrwwrrwwrrwwrrwk', '..krrwwrrwwrrwwrrwk', '..kRRWWRRWWRRWWRRWk', '...kkkkkkkkkkkkkkk', '....kNk...w....kNk', '....kNk.w..w...kNk', '....kNk.kkkkkk.kNk', '....kNk.kmMMMk.kNk', '.kkkkkkkkkkkkkkkkkk', 'kNnnnnnnnnnnnnnnnnk', '.kknwknnwknnnkyyknk', '..knkknnkknnnkyyknk', '..kNNNNNNNNNNkkkkNk', '...kkkkkkkkkkkkkkk'], ...WHEELS],
        /* A vending machine. It looks out of the flap where the cans come down. */
        change: [['..kkkkkkkkkkkkkk', '.kbbbbbbbbbbbbbbk', '.kbwwbwbwbwwbyybk', '.kbkkkkkkkkkbkkbk', '.kbkrkgkokskbyybk', '.kbkrkgkokskbbbbk', '.kbkkkkkkkkkbkmbk', '.kbkokskrkgkbkmbk', '.kbkokskrkgkbkmbk', '.kbkkkkkkkkkbbbbk', '.kBBBBBBBBBBBBBBk', '.kBkkkkkkkkkBrrBk', '.kBkwwkkwwkkBrrBk', '.kBkwkkkwkkkBBBBk', '.kBkkkkkkkkkBBBBk', '.kBBBBBBBBBBBBBBk', '..kkkkkkkkkkkkkk'], ['...kMk.....kMk', '...kMMk....kMMk', '...kkkk....kkkk'], ['....kMk...kMk', '....kMMk..kMMk', '....kkkk..kkkk']],
        /* A time clock with somebody's card between its teeth and its lever up. */
        punch: [['...............kk', '..............kyyk', '..kkkkkkkkkkk..kyk', '.kmmmmmmmmmmmk.kMk', '.kmkkkkkkkkkmkkMk', '.kmkwwwkwwwkmkMk', '.kmkwwwkwwwkmMk', '.kmkwwwkkkwkmkk', '.kmkwwwwwwwkmk', '.kmkkkkkkkkkmk', '.kmmyrymmgmmmk', '.kMkkkkkkkkkMk', '.kMkwwwwwwwkMk', '.kkkwkkwkwwkkk', '...kwwwwwwwk', '...kwkwkkwwk', '...kWWWWWWWk', '...kkkkkkkkk'], ['..kNk.....kNk', '..kNNk....kNNk', '..kkkk....kkkk'], ['...kNk...kNk', '...kNNk..kNNk', '...kkkk..kkkk']],
        /* A buggy that somebody taught to fetch: an antenna to wag, a panel for a coat, one lens and a very good nose. */
        rover: [['krk', 'krk..kkkkkkkkkk', '.k..kbBbbBbbBbbk..kkk', '.k..kBBBBBBBBBBk.kMwwk', '.kk..kkkkkkkkkk.kMkwwwkk', '..k.....kMk.....kMkwbkwwk', '..kkkkkkkkkkkkkkkkkwkkwwkk', '...kyyYyyYyyYyywwwwwwwwwkk', '...kyYyyYyyYyyYkkkwwwwkkk', '...kYyyYyyYyyYyk..kkrrk', '....kkkkkkkkkkk....krrk'], ['...kMmk.kmMk.kMmk', '...kmMk.kMmk.kmMk', '....kk...kk...kk'], ['...kmMk.kMmk.kmMk', '...kMmk.kmMk.kMmk', '....kk...kk...kk']],
        /* Thin gold legs, a very small ladder, and the flag it means to leave. */
        lander: [['...............krrrk', '......kkkk.....krwrk', '....kkwwwwkk...krrrk', '...kwwwwwwwwk..kkkk', '..kwwkkkwwwwWk.kM', '..kwkbbskwwwWk.kM', '..kwkbbbkwwWWkkkM', '...kwkkkwwWWkk..k', '..kkkkkkkkkkkkk', '.kyyYyyYyyYyyYyk', '.kYyyYyyYyyYyyYk', '..kkkkkkkkkkkkk', '..kYkkmkmkkkYk', '.kYk.kmmmk.kYk'], ['kYk..kmkmk..kYk', 'kkkk.kkkkk.kkkk'], ['.kYk.kmkmk.kYk', '.kkkkkkkkkkkkkk']],
        /* The balloon is only what holds it up. Who it is hangs below, in a box, and reads the wind. */
        balloon: [['.....kkkkkkk', '...kkwwwwwwWkk', '..kwwwwwwwwWWWk', '.kwwswwwwwwwWWWk', '.kwswwwwwkkkWWWk', '.kwswwwwkrrrkWWk', '.kwwwwwwkrrrkWWk', '..kwwwwwwkkkWWk', '..kwwwwwwwwWWWk', '...kwwwwwwWWWk', '....kwwwwWWWk', '.....kwwWWWk', '......kkkkk', '......kM.kk', '.....k....k..kk', '....kkkkkkkkkmk', '....kowkooowkkmk', '....kokkoookkk.k', '....kOOOOOOOk', '....kkkkkkkkk'], ['.....k.....k', '....kMk...kMk', '....kkk...kkk'], ['......k...k', '.....kMk.kMk', '.....kkk.kkk']],
        /* A house for one. The bird is out on its spring, whether anybody asked for the time or not. */
        cuckoo: [['........kk', '......kkggkk', '....kkgGGGGgkk', '..kkgGGnnnnGGgkk', '.kgGGnnkkkknnGGgk', 'kkkknnkkkkkknnkkkk', '...knnkkkkkkmkmkkk', '...knnkkkkkkkmkmkkkkk', '...knnnkkkkkkkkkkyyyyk', '...kNnnnnnnnnNk.kykyyook', '...kNnkwwwwknNk.kyyyyok', '...kNkwwkwwwkNk..krrrk', '...kNkwwkkkwkNk...kkk', '...kNnkwwwwknNk', '...kNNNNNNNNNNk', '....kkkkkkkkkk'], ['....kok....kok', '....kok....kok', '...kooook.kooook'], ['.....kok..kok', '.....kok..kok', '....kooookooook']],
        singing: [['........kk', '......kkggkk', '....kkgGGGGgkk....kkkkk', '..kkgGGnnnnGGgkk.kyyyyyk', '.kgGGnnkkkknnGGgkkyrkkyook', 'kkkknnkkkkkknnkkkkykkyyk', '...knnkkkkkkmkmkmkmyyykkook', '...knnkkkkkkkmkmkmkkrrrk', '...knnnkkkkkkkkkk..kkkkk', '...kNnnnnnnnnNk', '...kNnkwwwwknNk', '...kNkwwkwwwkNk', '...kNkwwkkkwkNk', '...kNnkwwwwknNk', '...kNNNNNNNNNNk', '....kkkkkkkkkk'], ['....kok....kok', '....kok....kok', '...kooook.kooook'], ['.....kok..kok', '.....kok..kok', '....kooookooook']],
        /* A snail of steel ribbon, with the key still in its back. */
        spring: [['.....kkk.kkk', '....kyyykyyyk', '.....kkkykkk', '.......kyk', '....kkkkkkkkk', '..kkmmmmmmmmmkk', '.kmmkkkkkkkkkmmk', '.kmk.kkkkkkk.kmmk...k.k', 'kmk.kmmmmmmmk.kmk...k.k', 'kmk.kmkkkkkmk.kMk..kwkwk', 'kmk.kmkmmkkmk.kMk..kkwkk', 'kmk.kmkkmmmk.kMk..kmmmmk', 'kmmk.kkmkkk.kkMkkkkmmmmmk', '.kmmkkkkkkkkMMkmmmmmmmkkk', '..kkMMMMMMMMMMMMMMMMMMk', '....kkkkkkkkkkkkkkkkkk'], ['..kkk..kkk..kkk..kkk'], ['....kkk..kkk..kkk']],
        /* Asleep: all of it under the covers but the bells. */
        snooze: [['...kkk.kkk', '..kyyykyyyk', '..kyyYkyyYk', '...kkkkkkk', '..krrrrrrrkk..kkkkk', '.krwwwwwwwrkkkbbbbbkk', '.krwwwwwwwrkbbbbbbbbbk', '.krwkkwkkwrkbbsbbsbbsk', '.krwwwwwwwrkbsbbsbbsbk', 'kkkwwwkwwwwkbbbbbbbbbk', 'kwwwwwwwwwwwwbbbbbbbbk', 'kWWWWWWWWWWWWkBBBBBBBk', '.kkkkkkkkkkkkkkkkkkkk'], ['..kNk............kNk', '..kkk............kkk'], ['..kNk............kNk', '..kkk............kkk']],
        ringing: [['..kkkk....kkkk', '.kyyyykkkkyyyyk', 'kyyyYkkMMkkyyyYk', 'kyyYk.kMMk.kyyYk', '.kkkkkkkkkkkkkk', '..kkrrrrrrrrkk', '.krrwwwwwwwwrrk', '.krwkkwwwwkkwrk', '.krwwkkwwkkwwRk', '.krwwkwwwkwwwRk', '.krwwwwwwwwwwRk', '.krwwwkkkkwwwRk', '.kRRwkrrrrkwRRk', '..kkRRkkkkRRkk', '....kkkkkkkk'], ['...kNk....kNk', '..kNNk....kNNk', '..kkkk....kkkk'], ['....kNk..kNk', '....kNNkkNNk', '....kkkkkkkk']],
        /* It brought another pillow. */
        pillow: [['.kk...........kk', 'kppkkkkkkkkkkkppk', 'kpppppppppppppppk', '.kpwwwwwwwwwwwpk..kk....k', '.kpwkkkwwwkkkwpk.kbbkkkkbk', '.kpwwwkwwwwwkwpkkkbssssssk', '..kwwwwwwwwwwwk.kkssssssbk', '..kwwwwwwwwwwwkppkssssssbk', '.kpwwwwkkkwwwwpkkbssssssbk', '.kpwswwwwwwwswpk.kbkkkkkbbk', '.kppppppppppppPk..k.....kk', 'kpppPPPPPPPPPpppk', 'kppkkkkkkkkkkkppk', '.kk...........kk'], ['...kPPk....kPPk', '...kPPPk...kPPPk', '...kkkkk...kkkkk'], ['....kPPk..kPPk', '....kPPPk.kPPPk', '....kkkkk.kkkkk']],
        glass: glass(1), glass1: glass(4), glass2: glass(8),
        /* Open at the good part, on two bookmarks. */
        story: [['kkk...............kkk', 'kvwkkk.........kkkwvk', 'kvwwwwkkk...kkkwwwwvk', 'kvwwwwwwwkkkwwwwwwwvk', 'kvwbbbbwwwkwwkkkkwwvk', 'kvwbybbwwwkwwwwwwwwvk', 'kvwbbbbwwwkwwkkkkkwvk', 'kvwggggwwwkwwwwwwwwvk', 'kvwwwwwwwwkwwkwkkwwvk', 'kvwkwkkwwwkwwwwwwwwvk', 'kvwwwwwwwwkwwkkkkwwvk', 'kvvvvwwwwwkwwwwwvvvvk', '.kkkkvvvwwkwwvvvkkkk', '.....kkkvvvvvkkk', '........kkkkk'], ['.......krk.krk', '.......krk.krrk', '.......kRkkkRRk'], ['........krkrk', '.......kkrkrk', '......kRRkkRk']],
        /* It walks the way a caterpillar does, and thinks nobody notices. */
        doormat: [[], ['......kkkkkkkk', '....kknnnnnnnnkk', '...knnnNnNnNnnnnkkk', '..knnnkkkkkkkknnnnnkk', '..knnk........kknnnnnk', '.knnk...........knwknwk', '.knnk...........knkknkk', 'kNwNk............kNNNNNk', 'k.k.k.............k.k.k'], ['....................', '.........kkkkk', '......kkknnnnnkkk', '...kkknnnnNnNnnnnkkkk', '.kknnnNnkkkkkknNnnnnnk', '.knnnkkk......kkknwknwk', '.knnk............knkknkk', 'kNwNk.............kNNNNNk', 'k.k.k..............k.k.k']],
        flat: [['.k.k.k.k.k.k.k.k.k.k.k', 'kkkkkkkkkkkkkkkkkkkkkk', 'knnnnnnnnnnnnnnnnnnnnk', 'knnwnwnwwwnnnnnnnnnnnk', 'knnwnwnnwnnnnnnkknkknk', 'knnwwwnnwnnnnnnnnnnnnk', 'knnwnwnnwnnnnnnnkkknnk', 'knnwnwnwwwnnnnnnnnnnnk', 'kNNNNNNNNNNNNNNNNNNNNk', 'kkkkkkkkkkkkkkkkkkkkkk'], ['.k.k.k.k.k.k.k.k.k.k.k'], ['.k.k.k.k.k.k.k.k.k.k.k']],
        /* A kitchen chair that grew a horn to have its own music. */
        chairs: [['.........kkkkkkkkk', '.......kkyyyyyyyyyk', '......kyyyyYYkkkYyyk', '.kkk.kyyyyYkkkkkkYyk', '.knkkyyyyYkkkkkkkYyk', '.knkyyyyYk.kkkkkYyyk', '.knkyyyYk...kkYYyyk', '.knkkyyk......kkkk', '.kNnkyyk', '.knnkkyyk', '.knk..kyk', '.knkkkkykkkkkk', '.krrrrrrrrrrrrk', '.kRRRRRRRRRRRRk', '.knnnnnnnnnnnnk', '.knkkkkkkkkkknk'], ['.knk........knk', '.knk.......knk', '.kkk.......kkk'], ['.knk........knk', '..knk.......knk', '..kkk.......kkk']],
        /* The door has gone for a walk with everything that was stuck to it. */
        fridge: [['..kkkkkkkkkkkk', '.ksssssssssssSk', '.kswkkwsssrrsSk', '.kskwwksssrrsSk', '.ksssssssssssSk', '.kkkkkkkkkkkkkk', '.ksssssssssssSk', '.ksyysskkskksSk', '.ksyyskwwkwwkSkk', '.ksssskwkkwkkSkMk', '.ksssssssssssSkMk', '.kswwwsssssssSkMk', '.kswkwsskkkssSkk', '.kswwwssssssgSk', '.ksssssbbssggSk', '.kSSSSSbbSSSSSk', '..kkkkkkkkkkkk'], ['..kMMk...kMMk', '..kkkk...kkkk'], ['...kMMk.kMMk', '...kkkk.kkkk']],
        /* A cabinet with a beard of iron, and nobody has ever found anything in it. */
        filings: [['..kkkkkkkkkkk', '.kmmmmmmmmmMk', '.kmkkkkkkkmMk', '.kmkwwwwykmMk', '.kmkkkkkkkmMk', '.kmmkkmkkmmMk', '.kmkwkkwkkmMk', '.kmmkkmkkmmMkkkk', '.kkkkkkkkkkkkwwwk', '.kMMkMkMkMkMkkwyk', 'kMkMkMkMkMkMkmmmk', 'kkMkMkMkMkMkkkkkk', '.kmkMkMkMkmMk', '.kmkkkkkkkmMk', '.kmmmmmmmmmMk', '.kkkkkkkkkkkk'], ['..kMk...kMk', '..kkkk..kkkk'], ['...kMk.kMk', '...kkkkkkkk']],
        /* Two sleeves, no hands, and every hair on end. */
        sweater: [['....k..k..k..k', '.k..kkkkkkkk..k', '..k.kwwwwwwk.k', '...kkvwvwvwkk', '.kkvvkkkkkkvvkk', 'kvvvvvvvvvvvvvvk', 'kvvkvwwvvwwvkvvk', 'kvvkvwkvvwkvkvvk', 'kvvkvvvvvvvvkvvk', 'kyykyvyvyvyvkyyk', 'kvvkvyvyvyvykvvk', 'kwwkvvvvvvvvkwwk', '.kkkvvkkkkvvkkk', '...kVVVVVVVVk', '...kwVwVwVwVk', '....kkkkkkkk'], ['....kNk.kNk', '....kkkkkkkk'], ['...kNk...kNk', '...kkk...kkk']],
        /* Skis on the back, a camera in front, a pom-pom on top: it has seen everything through a very small window. */
        tourist: [['.b..b....kpk', '.b..b...kpppk', '.b.kbkkkkkkkkkk', '.b.kbrrrrrrrrrk', '.b.kbrwrrwrrwrk', '.b.kkkkkkkkkkkk', '.b..bkwwwkkkkkkk', '.b..bkwwkmmmkkkmk', '.b..bkwwkmmMksskMk', '.b..kkwwkmmmkkkmk', '.bkkoookkkkkkkkk', '.bkooooooookkk', '.bkoooooooowwk', '.bkOOOOOOOOkkk', '.bkoooooooook', '.b.kkkkkkkkkk'], ['.b..kBk..kBk', '.b.kkkk.kkkk'], ['.b...kBkkBk', '.b..kkkkkkkk']],
        /* A reindeer with somebody else's name on its collar, and a red nose held on with string. */
        understudy: [['..........N..N..N..N', '..........NN.N..N.NN', '...........NNN..NNN', '.............NkkN', '............knnnnk', '............knwknnkk', '...........kknkknnnnkk', '..kk.......knnnnnnnnkrk', '.kwwkkkkkkkkknnnnnkkkrrk', '.kwknnnnnnnnkggggkk..kk', '..knnnnnnnnnnkkyk', '..knnNnnNnnnnnkkk', '..knnnnnnnnnnnk', '..kNNNwwwwwNNNk', '...kkkkkkkkkkk'], ['...knk.....knk', '...kNk.....kNk', '...kkk.....kkk'], ['....knk...knk', '.....kNk.kNk', '.....kkk.kkk']],
        /* A shovel that no longer needs anybody to hold it. */
        shovel: [['.kkkkk', '.knnnk', '.kkkkk', '...knk', '...knk', '....knk', '....knk.kkkkkkk', '....kkkkrrrrrrrk', '....krrrrrrrrrrRk', '...krrwwrrrwwrrRk', '...krrkwrrrkwrrRk', '...krrrrrrrrrrrRk', '...krrrrkkkkrrrRk', '...krrrrrrrrrrRRkkkk', '...kRrrrrrrrrRRwwwwwk', '....kRRRRRRRRwwwwsswwk', '....kkkkkkkkkkkkkkkkkk'], ['.....kBk....kBk', '.....kkkk...kkkk'], ['......kBk..kBk', '......kkkk.kkkk']],
        /* A silver cover in tails. Nobody has asked what is under it. */
        butler: [['......kk', '.....kmmk', '....kkkkkk', '...kmwwmmmk....kwk', '..kmwmmmmmMk.kkkkkkk', '..kmwmmmmmMk.krrrryk', '.kkkkkkkkkkkkkkkkkkkkk', '.kMMMMMMMMMk.kmmmmmmmk', '..kkwkkwkkk...kkwwkkk', '...kwwwwwk.....kwwk', '..kkVwrwVkkkkkkVVk', '.kVVVwwwVVVVVVVVk', '.kVVVwkwVVkkkkkk', '.kVVVwwwVVk', '.kVVVVkVVVk', 'kVVVVVkVVk', 'kVVkkkkkk', 'kVk.kMMMk', 'kk..kMkMk'], ['...kMk.kMk', '...kkkkkkkk'], ['....kMMk', '....kkkkk']]
    };
    const thing = rows => sprite(rows, P), at = (maze, t) => [(t % maze.W) * TILE, ((t / maze.W) | 0) * TILE], blink = (time, pace = 4) => still.matches || Math.floor(time * pace) % 2;
    const THINGS = Object.fromEntries(Object.entries({
        lever: ['..kkk.....', '.krrrk....', '.krrrk....', '..kkkk....', '....kMk...', '....kMk...', '.kkkkkkkk.', 'kyykyykyyk', 'kYYYYYYYYk', 'kkkkkkkkkk'], pulled: ['..........', '..........', '......kkk.', '.....krrrk', '.....kRRRk', '....kMkkk.', '.kkkkkkkk.', 'kyykyykyyk', 'kYYYYYYYYk', 'kkkkkkkkkk'],
        clock: ['..kkkkkk..', '.kMMMMMMk.', 'kMkkkkkkMk', 'kMkMMkMkMk', 'kMkMMkMkMk', 'kMkMMkkkMk', 'kMkkkkkkMk', 'kMMMMMMMMk', '.kkkkkkkk.', '..........'], lit: ['..kkkkkk..', '.kyyyyyyk.', 'kykwwwwkyk', 'kykwwkwkyk', 'kykwwkwkyk', 'kykwwkkkyk', 'kykwwwwkyk', 'kYyyyyyyYk', '.kkkkkkkk.', '..........'],
        dust: ['..........', '...kkkk...', '.kkmmmmkk.', 'kmmMMMMmmk', 'kmMkkkkMmk', 'kmMMkkMMmk', 'kmmMMMMmmk', '.kkmmmmkk.', '...kkkk...', '..........'], shadow: ['..........', '..........', '..kkkkkk..', '.kkkkkkkk.', 'kkkkkkkkkk', 'kkkkkkkkkk', '.kkkkkkkk.', '..kkkkkk..', '..........', '..........'],
        peg: ['...kkkk...', '..krrrrk..', '..krwrRk..', '...kkkk...', '...kyYk...', '...kyYk...', '.kkkyYkkk.', '.kMMkkMMk.', '..kkkkkk..', '..........'], out: ['..........', '..........', '..kkkkkk..', '.kMMMMMMk.', '.kMkkkkMk.', '.kMkkkkMk.', '.kMMMMMMk.', '..kkkkkk..', '..........', '..........'],
        page: ['..........', '..kkkkkkk.', '..kwwwwwk.', '.kwkkkwwk.', '.kwwwwwk..', '.kwkkwwk..', 'kwwwwwwk..', 'kwwwwwk...', 'kkkkkkk...', '..........'], drop: ['..........', '..........', '....kk....', '...kaak...', '..kasaak..', '..kaaaAk..', '...kkkk...', '..........', '..........', '..........'],
        seat: ['.knnnnnnk.', '.knNnnNnk.', '.knkkkknk.', '.kkkkkkkk.', '.krrrrrrk.', '.krrrrrrk.', '.kRRRRRRk.', '.kkkkkkkk.', '.knk..knk.', '.kkk..kkk.'], taken: ['.knnnnnnk.', '.knNnnNnk.', '.knkkkknk.', '.kkkkkkkk.', '.kyyyyyyk.', '.kywwwwyk.', '.kYYYYYYk.', '.kkkkkkkk.', '.knk..knk.', '.kkk..kkk.'],
        parcel: ['..kk..kk..', '.kyykkyyk.', '..kkyykk..', 'kkkkyykkkk', 'krrryyrrrk', 'kyyyyyyyyk', 'krrryyrrrk', 'krrryyrrrk', 'kRRRYYRRRk', 'kkkkkkkkkk'], opened: ['..........', '..........', '..........', 'kk......kk', 'krk....krk', 'kkkkkkkkkk', 'krrryyrrrk', 'krrryyrrrk', 'kRRRYYRRRk', 'kkkkkkkkkk'],
        bulbs: ['..........', '.k......k.', 'kykk..kkrk', 'kyk.kk.krk', '.k.kgk..k.', '...kgk....', '....k..k..', '.k....kbk.', 'kok...kbk.', '.k.....k..'],
        bell: ['....kk....', '...kyyk...', '...kkkk...', '..kyyyyk..', '.kywyyyyk.', '.kyyyyyYk.', 'kyyyyyyYYk', 'kkkkkkkkkk', '.kNNNNNNk.', '.kkkkkkkk.'], rung: ['.w..kk..w.', 'w..kyyk..w', '...kkkk...', 'w.kwwwwk.w', '.kwwwwwwk.', '.kwwwwwyk.', 'kwwwwwwyyk', 'kkkkkkkkkk', '.kNNNNNNk.', '.kkkkkkkk.'],
        note: ['..........', '...kkkkk..', '...kwwwk..', '...kwkwk..', '...kwkwk..', '.kkkwkwk..', '.kwwkwwk..', '.kwwkwwk..', '..kkkkk...', '..........']
    }).map(([name, rows]) => [name, thing(rows)]));
    const each = (c, game, pick) => { for (const m of game.marks) { const picture = pick(m); if (picture) c.drawImage(picture, ...at(game.maze, m.t)); } };
    /* A ring that somebody could get stuck in, a gate that is being called at: a dotted frame round one tile. */
    const frame = (c, maze, t, colour) => { const [x, y] = at(maze, t); c.fillStyle = colour; for (let k = -1; k < 11; k += 3) { c.fillRect(x + k, y - 2, 2, 1); c.fillRect(x + k, y + 11, 2, 1); c.fillRect(x - 2, y + k, 1, 2); c.fillRect(x + 11, y + k, 1, 2); } };
    const ground = {
        lunch(c, game) { each(c, game, m => m.on ? THINGS.pulled : THINGS.lever); },
        punch(c, game) { each(c, game, m => m.on ? THINGS.lit : THINGS.clock); const m = game.marks.find(one => one.on); if (!m) return; const [x, y] = at(game.maze, m.t); c.fillStyle = P.k; c.fillRect(x, y + 10, 10, 3); c.fillStyle = game.den.left < 3 ? P.r : P.y; c.fillRect(x + 1, y + 11, Math.max(1, Math.round(8 * game.den.left / 9)), 1); },
        rover(c, game) { const {den, maze} = game; if (den.warm > 0) for (const t of [den.ring, maze.portal[den.ring]]) frame(c, maze, t, P.y); },
        lander(c, game) { each(c, game, () => THINGS.dust); const {hop} = game.ghosts[0]; if (hop) { const [x, y] = at(game.maze, hop.to), k = Math.max(0.3, 1 - hop.left / hop.seconds), w = Math.round(6 + 8 * k); c.fillStyle = P.k; c.fillRect(x + 5 - (w >> 1), y + 3, w, 4); c.fillRect(x + 7 - (w >> 1), y + 2, w - 4, 6); if (hop.fixed) frame(c, game.maze, hop.to, P.r); } },
        balloon(c, game) { each(c, game, m => m.on ? THINGS.out : THINGS.peg); for (const m of game.marks) if (m.on) { const [x, y] = at(game.maze, m.t); c.fillStyle = P.y; c.fillRect(x + 1, y + 10, Math.max(1, Math.round(8 * m.left / game.stage.hold)), 1); } },
        cuckoo(c, game) { const {den, maze} = game; if (maze.call >= 0 && (den.due > 0 || den.sings > 0)) frame(c, maze, maze.call, P.y); },
        glass(c, game) { game.den.drops.forEach((t, k) => { if (k < 7) c.drawImage(THINGS.drop, ...at(game.maze, t)); }); },
        story(c, game) { for (const {t} of game.den.pages) c.drawImage(THINGS.page, ...at(game.maze, t)); },
        understudy(c, game) { each(c, game, m => m.on ? THINGS.opened : THINGS.parcel); for (const {t, left} of game.den.lights) if (left > 1 || blink(left)) c.drawImage(THINGS.bulbs, ...at(game.maze, t)); },
        fridge(c, game) { const g = game.ghosts[0]; for (const m of game.maze.magnets) if (m.sign < 0 && m.t !== game.den.last && g.stun <= 0) frame(c, game.maze, m.t, P.b); },
        sweater(c, game) { const [x, y] = at(game.maze, game.ghosts[0].t), n = game.den.rubs.length; for (let k = 0; k < game.stage.need; k++) { c.fillStyle = P.k; c.fillRect(x - 4 + k * 5, y + 13, 4, 4); c.fillStyle = k < n ? P.y : P.M; c.fillRect(x - 3 + k * 5, y + 14, 2, 2); } },
        shovel(c, game) { const [x, y] = at(game.maze, game.ghosts[0].t); for (let k = 0; k < game.den.load; k++) { c.fillStyle = P.k; c.fillRect(x - 3 + k * 5, y + 13, 4, 4); c.fillStyle = P.w; c.fillRect(x - 2 + k * 5, y + 14, 2, 2); } },
        chairs(c, game) { each(c, game, m => m.on ? THINGS.taken : THINGS.seat); },
        butler(c, game) { each(c, game, m => m.on || game.maze.rung === m.t ? THINGS.rung : THINGS.bell); if (game.maze.rung >= 0) frame(c, game.maze, game.maze.rung, P.y); }
    };
    /* form: another of its pictures. at and up: somewhere else than it is, and off the ground. say: a small picture over its head. */
    const poses = {
        lander: (g, game) => { if (!g.hop) return null; const k = 1 - Math.max(0, g.hop.left) / g.hop.seconds, spot = t => ({x: t % game.maze.W, y: (t / game.maze.W) | 0}), a = spot(g.hop.from), b = spot(g.hop.to), far = Math.min(1, k * 1.25); return {at: {x: a.x + (b.x - a.x) * far, y: a.y + (b.y - a.y) * far}, up: Math.round(Math.sin(k * Math.PI) * 30)}; },
        cuckoo: (g, game) => game.den.sings > 0 ? {form: 'singing', say: THINGS.note} : null,
        snooze: (g, game) => game.den.awake > 0 ? {form: 'ringing'} : {sleeps: true},
        glass: (g, game) => ({form: game.den.full > 5 ? 'glass' : game.den.full > 2 ? 'glass1' : 'glass2'}),
        doormat: (g, game) => game.den.flat > 0 ? {form: 'flat'} : null,
        chairs: (g, game) => g.daze > 0 ? null : game.den.warned ? null : {say: THINGS.note},
        change: (g, game, time) => g.daze > 0 && !blink(time) ? {up: 1} : null
    };
    skin.minis.add({
        art: Object.fromEntries(Object.entries(ART).map(([key, parts]) => [key, even(parts)])), colours: P, ground, poses,
        second: {
            lunch: {r: '#3f9a8c', R: '#1f5a58', n: '#c8a05a', N: '#80582c'}, change: {b: '#e07a5c', B: '#8c3430'}, punch: {m: '#c8a878', M: '#74543a', N: '#33507f'}, rover: {y: '#f2a0b4', Y: '#a0506c', b: '#7cc48c', B: '#2f6c4c'},
            lander: {y: '#9cb4f0', Y: '#4c5ca8', b: '#f0a04c'}, balloon: {w: '#ffd0a8', W: '#d08a68', o: '#5fa0c4', O: '#2c5878', r: '#4f9a5c'}, cuckoo: {g: '#c86a54', G: '#803430', n: '#8fa4c8', N: '#4c5c84', y: '#a0e0c0'}, singing: {g: '#c86a54', G: '#803430', n: '#8fa4c8', N: '#4c5c84', y: '#a0e0c0'},
            spring: {m: '#f0c060', M: '#9c6428', y: '#8cc8e8'}, snooze: {r: '#4f8cc8', b: '#d87c94', B: '#8c3c58'}, ringing: {r: '#4f8cc8', R: '#28507c', y: '#e8ecf4', Y: '#8c98b0'}, pillow: {p: '#a8d0b0', P: '#5c8c6c', s: '#ffe0b0', b: '#d89c4c'},
            glass: {a: '#f0a8c0', A: '#b85c80', s: '#fff0f4', r: '#3f9a6c', b: '#d89c4c'}, story: {v: '#3f9a7c', b: '#7c4c8c', r: '#e8a83c', R: '#9c6420'}, doormat: {n: '#7c94b8', N: '#40547c'}, flat: {n: '#7c94b8', N: '#40547c'},
            chairs: {y: '#e88c94', Y: '#9c404c', n: '#8c9cc0', N: '#4c5c84', r: '#4f9a6c', R: '#2c5c44'}, fridge: {s: '#f2b8a0', S: '#c07860', b: '#6f9a4e', r: '#6aa0d8', g: '#8f6fb8', y: '#d8483c'}, filings: {m: '#8cb48c', M: '#3f6048', y: '#d8483c', w: '#ffe6b8'}, sweater: {v: '#4f9c8c', V: '#275a54', y: '#f2b6c0', w: '#ffe6b8'}, tourist: {o: '#5f9ad0', O: '#33507f', r: '#f5bd3f', p: '#d8483c', b: '#6f9a4e'}, understudy: {n: '#8fa4c8', N: '#50608c', r: '#f5bd3f', g: '#c8483c'}, shovel: {r: '#4f9c94', R: '#2c5c58', n: '#d0a0c0'}, butler: {m: '#f0c878', M: '#94642c', V: '#6c2c44'}
        },
        as: {
            lever: 'gate-warn', tipped: 'crash', jammed: 'key', punched: 'key', late: 'gate-warn', wedged: 'crash', liftoff: 'hop', dusty: 'tell', touchdown: 'landed', bogged: 'crash', peg: 'cork', adrift: 'swallow', 'on-duty': 'gate-warn', calls: 'ring', coiled: 'tell', unwinds: 'crash',
            rings: 'ring', snores: 'snuff', feathers: 'landed', spill: 'pellet', empty: 'swallow', page: 'hop', read: 'item', bookmark: 'brick', welcome: 'landed', trodden: 'brick', 'last-bars': 'gate-warn', 'no-seat': 'tell', 'fridge-stuck': 'crash', drawers: 'crash', static: 'pellet', crackle: 'crash', smile: 'crash', tangled: 'crash', unpacked: 'item', 'light-up': 'pellet', buried: 'crash', snowed: 'brick', rung: 'key', 'you-rang': 'tell', 'worn-out': 'crash'
        }
    });
};
