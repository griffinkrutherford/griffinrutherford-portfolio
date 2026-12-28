/*
 * The second batch of recorded effects: which event of a game plays which recording. A line here goes before the ones in
 * js/shooter-music.js and js/maze-recordings.js; events of worlds that are not there yet do no harm.
 *   event: [recording, loudness, speed, how much the speed varies, shortest time between two in seconds, more]
 *   more.by(value, kind) chooses [recording, speed] by what the event says; more.tone [from, to, seconds] plays without the file.
 */
(function (root, takes) {
    if (typeof module === 'object' && module.exports) module.exports = takes; else root.ArcadeTakes = takes;
})(typeof self !== 'undefined' ? self : this, (() => {
    'use strict';
    const half = n => 2 ** (n / 12), SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19], step = n => half(SCALE[Math.max(0, Math.min(8, (n || 1) - 1))]);
    const UP = [240, 620, 0.12], DOWN = [520, 240, 0.16], TICK = [900, 700, 0.05], LOW = [160, 60, 0.3];

    const shooter = {
        captured: ['joined', 0.8], fuse: ['fused', 0.9], ebb: ['ebb', 0.6], loose: ['loose', 0.7, 1, 0, 0, {tone: DOWN}], channel: ['dial', 0.8, 1, 0.05, 0, {tone: TICK}],
        bonk: ['bonk', 0.6, 1, 0.08, 0.06, {tone: LOW, by: v => ['bonk', v === 1 ? 0.8 : v === 2 ? 1.25 : 1]}], puff: ['puff', 0.6, 1, 0, 0, {tone: DOWN, by: v => [v ? 'inflate' : 'puff', 1]}],
        tear: ['tear', 0.8, 1, 0.05, 0, {tone: DOWN}], fold: ['fold', 0.6, 1, 0.05, 0, {tone: UP}], lamp: ['bulb', 0.7, 1, 0, 0, {tone: UP, by: v => ['bulb', half(4 * (v || 0))]}],
        shutter: ['shutter', 0.8, 1, 0, 0, {tone: TICK, by: v => ['shutter', v ? 0.85 : 1.1]}], meet: ['together', 0.6, 1, 0, 0.1, {tone: UP, by: v => ['together', v ? 1 : 0.75]}], part: ['halves', 0.6, 1, 0, 0, {tone: DOWN, by: v => ['halves', v ? 1 : 0.8]}],
        // Strange bullets: small, heavy, watching, or drawing a line
        brew: ['brew', 0.5, 1, 0.06, 0.12, {tone: UP, by: v => [3, 4, 10].includes(v) ? ['brew-big', 1] : [5, 6, 7].includes(v) ? ['watching', 1] : v >= 9 ? ['thread', 1] : ['brew', 1 + (v || 0) * 0.04]}],
        gaze: ['lid-eye', 0.6, 1, 0.04, 0.1, {tone: LOW}], leave: ['watching', 0.4, 1.25, 0.05, 0.1, {tone: UP}], open: ['pod', 0.5, 1, 0.1, 0.06, {tone: TICK}], break: ['pod', 0.5, 0.8, 0.08, 0.06, {tone: TICK}],
        pop: ['bubble', 0.45, 1, 0.1, 0.05, {tone: TICK, by: v => ['bubble', v ? 1 : 0.8]}], brushed: ['relief', 0.35, 1, 0.08, 0.1, {tone: UP}], skip: ['pebble', 0.3, 1, 0.12, 0.06, {tone: TICK}],
        choose: ['music-box', 0.7, 1, 0, 0.05, {tone: UP, by: v => v ? ['teaspoon', step(v)] : ['music-box', 1]}], ahead: ['kite', 0.6, 1, 0, 0, {tone: UP}],
        // Luna
        luna: ['yip', 0.8, 1, 0, 0, {tone: UP}], lunaFetch: ['snuffle', 0.4, 1, 0.08, 0.2, {tone: TICK}], lunaCatch: ['marble', 0.5, 1, 0, 0, {tone: UP, by: v => ['marble', step(v)]}], moonbeam: ['moonbeam', 0.9, 1, 0, 0, {tone: UP}], lunaBye: ['yips-away', 0.7, 1, 0, 0, {tone: DOWN}], lunaSeen: ['noticed', 0.9, 1, 0, 0, {tone: LOW}],
        // Guests, gifts and the levels between
        gift: ['present', 0.8, 1, 0, 0, {tone: UP}], guest: ['oh', 0.5, 1, 0.1, 0.12, {tone: UP}], snap: ['clasp', 0.6, 1, 0.06, 0, {tone: TICK}], kettle: ['kettle', 0.4, 1, 0, 0.35, {tone: UP, by: v => ['kettle', 0.7 + 0.5 * (v || 0)]}],
        door: ['door-rainbow', 0.8, 1, 0, 0, {tone: UP}], petal: ['petal', 0.7, 1, 0, 0, {tone: DOWN, by: v => ['petal', half(2 * Math.min(7, v || 0) - 7)]}], farewell: ['farewell', 0.9, 1, 0, 0, {tone: UP}],
        // The kitchen, the paper sky, the fair
        whistle: ['whistle-tea', 0.6, 1, 0, 0.6, {tone: [700, 1400, 0.8]}], bell: ['bell-desk', 0.8, 1, 0, 0, {tone: [1200, 1190, 0.5]}], lid: ['lid', 0.8, 1, 0, 0, {tone: DOWN}], hiss: ['steam', 0.5, 1, 0.1, 0.1, {tone: TICK}], vent: ['steam', 0.35, 1.2, 0.1, 0.2, {tone: TICK}],
        burn: ['fuse-out', 0.8, 1, 0, 0, {tone: DOWN}], boilover: ['soup', 0.8, 1, 0, 0, {tone: LOW}],
        star: ['paper-chime', 0.6, 1, 0, 0, {tone: UP, by: v => ['paper-chime', step(v)]}], alive: ['unfold-brave', 0.8, 1, 0, 0, {tone: UP}], pin: ['thumbtacks', 0.7, 1, 0, 0, {tone: TICK}], snip: ['cut', 0.6, 1, 0.05, 0, {tone: TICK}], scissors: ['cut', 0.5, 0.8, 0.05, 0, {tone: TICK}],
        flip: ['magnet', 0.5, 1, 0, 0, {tone: UP, by: v => ['magnet', v ? 0.8 : 1.1]}], flung: ['slingshot', 0.6, 1, 0.06, 0.08, {tone: UP}], dazed: ['heads-clap', 0.9, 1, 0, 0, {tone: LOW}],
        // The zoo, the wet picture, the room on its side
        clang: ['iron-thin', 0.35, 1, 0.1, 0.08, {tone: TICK}], bars: ['iron-thin', 0.35, 1, 0.1, 0.08, {tone: TICK}], rattle: ['cage', 0.5, 1, 0.06, 0.2, {tone: TICK}], munch: ['crisp-bite', 0.45, 1, 0.1, 0.08, {tone: TICK}], snack: ['crisp-bite', 0.45, 1, 0.1, 0.08, {tone: TICK}], trick: ['clap-few', 0.7, 1, 0, 0, {tone: UP}],
        reach: ['sleeve', 0.7, 1, 0, 0, {tone: LOW}], caught: ['cork', 0.8, 1, 0, 0, {tone: UP}], scrape: ['paint', 0.35, 1.2, 0.12, 0.05, {tone: TICK}], splat: ['paint', 0.45, 0.9, 0.12, 0.05, {tone: TICK}], wipe: ['paint', 0.4, 0.8, 0.08, 0.08, {tone: DOWN}],
        stain: ['sniff', 0.7, 1, 0, 0, {tone: UP}], turn: ['swish-coat', 0.7, 1, 0, 0, {tone: DOWN}], tilt: ['wood-creak', 0.7, 1, 0, 0, {tone: LOW}], turnover: ['room-slides', 0.8, 1, 0, 0, {tone: LOW}], sway: ['china', 0.6, 1, 0, 0.3, {tone: TICK}], smash: ['china-fall', 0.9, 1, 0, 0, {tone: LOW}],
        // Moss, trains, polite neighbors and the dark
        harvest: ['harp-stems', 0.5, 1, 0.1, 0.1, {tone: UP}], bloom: ['relief', 0.3, 1.2, 0.1, 0.06, {tone: UP}], signal: ['signal', 0.7, 1, 0, 0, {tone: [1100, 1090, 0.3]}], train: ['train', 0.7, 1, 0.04, 0.4, {tone: LOW}], aboard: ['pebble', 0.4, 0.8, 0.05, 0.1, {tone: TICK}], roof: ['pebble', 0.3, 0.8, 0.1, 0.06, {tone: TICK}],
        punctual: ['signal', 0.5, 1.3, 0, 0, {tone: UP}], punch: ['punch', 0.6, 1, 0.04, 0, {tone: TICK}], polite: ['doorbell', 0.7, 1, 0, 0, {tone: UP}], rude: ['lace', 0.7, 1, 0, 0, {tone: DOWN}],
        clink: ['glass-tap', 0.4, 1, 0.1, 0.05, {tone: TICK}], grasp: ['wool-drag', 0.8, 1, 0.04, 0.3, {tone: LOW}], letgo: ['swish-coat', 0.5, 1.3, 0, 0, {tone: DOWN}], flick: ['switch-old', 0.8, 1, 0, 0, {tone: TICK}],
        // Under water, on the thread, on the page
        carry: ['gulp', 0.3, 1.6, 0, 0.05, {tone: UP, by: v => ['gulp', 1.3 * half(Math.min(12, v || 0))]}], ravel: ['zip-wool', 0.4, 1, 0, 0.05, {tone: UP, by: v => ['zip-wool', half(Math.min(16, v || 0))]}], crease: ['paper-crease', 0.7, 1, 0, 0, {tone: DOWN, by: v => ['paper-crease', v ? 0.95 : 1.2]}],
        // The host is gone: only his turn is a sound of its own, every other phase keeps the old one
        bossPhase: ['boss-hurt', 0.9, 1, 0, 0, {by: v => v === 3 ? ['backwards', 1] : ['boss-hurt', 1]}]
    };

    const maze = {
        power: ['foil', 0.8], ghost: ['snap-shut', 0.8, 1, 0, 0, {by: v => ['snap-shut', half(2 * Math.max(0, Math.min(4, Math.log2((v || 200) / 200))))]}], fruit: ['found', 0.8], death: ['spilled', 1], home: ['home', 0.4, 1, 0.05, 0, {tone: TICK}],
        'boss-hit': ['big-snap', 1], 'boss-foil': ['afraid', 0.9, 1, 0, 0, {tone: DOWN}], dazed: ['stars', 0.8], regrow: ['plink', 0.35, 1, 0.06],
        'tell-roll': ['roll-warn', 0.7, 1, 0.04, 0, {tone: LOW}], 'tell-line': ['line-warn', 0.7, 1, 0.04, 0, {tone: UP}], 'tell-wave': ['wave-warn', 0.7, 1, 0, 0, {tone: UP}], 'tell-lob': ['lob-warn', 0.5, 1, 0.08, 0, {tone: UP}], 'tell-leap': ['leap-warn', 0.8, 1, 0, 0, {tone: DOWN}],
        line: ['gust', 0.6, 1, 0.05, 0, {tone: DOWN}], wave: ['wave', 0.7, 1, 0, 0, {tone: LOW}], landed: ['landed', 0.6, 1, 0.06, 0, {tone: LOW}], rolled: ['landed', 0.35, 1.25, 0.06, 0, {tone: LOW}], sticky: ['squelch', 0.5, 1, 0.08, 0, {tone: LOW}], lie: ['false', 0.5, 1, 0, 0, {tone: UP}], lied: ['spoon', 0.7, 1, 0, 0, {tone: DOWN}],
        form: ['somewhere', 0.9, 1, 0, 0, {tone: LOW}], turn: ['leaning', 1, 1, 0, 0, {tone: LOW}], hush: ['breath-held', 0.9, 1, 0, 0, {tone: UP}], 'tell-teeth': ['teeth', 0.7, 1, 0, 0, {tone: TICK}], struck: ['struck', 1, 1, 0, 0, {tone: LOW}], regained: ['drawer', 0.8, 1, 0, 0, {tone: UP}], knocked: ['coat', 0.7, 1, 0, 0, {tone: LOW}], aid: ['stairs', 0.8, 1, 0, 0, {tone: UP}], fled: ['type-bar', 0.6, 1, 0.06, 0, {tone: TICK}],
        // Luna
        item: ['item', 0.8, 1, 0, 0, {by: (v, kind) => [kind === 'luna' ? 'yip' : 'item', 1]}], 'luna-bark': ['bark', 0.7, 1, 0.03, 0], 'luna-token': ['dropped', 0.7, 1, 0, 0, {tone: UP}], 'luna-bye': ['yips-away', 0.7],
        // The museum, the greenhouse, two floors
        alarm: ['bell-brass', 0.8, 1, 0, 0, {tone: [900, 890, 0.6]}], still: ['marble-down', 0.4, 1, 0.08, 0, {tone: TICK}], whirr: ['motor-tiny', 0.45, 1, 0, 0, {tone: UP}], potted: ['cork-soil', 0.8, 1, 0, 0, {tone: LOW}], fall: ['slide-whistle', 0.7, 1, 0, 0, {tone: DOWN}], thud: ['heavy-thud', 0.5, 1, 0.08, 0, {tone: LOW}], knocking: ['knock-below', 0.6, 1, 0.05, 0, {tone: LOW}],
        // The snow globe, the shoes, the fun house
        'shake-warn': ['snow-tilt', 0.7, 1, 0, 0, {tone: UP}], shake: ['globe-turn', 0.8, 1, 0, 0, {tone: LOW}], 'caught-coins': ['coins-many', 0.6, 1, 0.05, 0, {tone: UP}], swap: ['shoe-in', 0.8, 1, 0, 0, {tone: UP}], back: ['shoe-in', 0.8, 0.8, 0, 0, {tone: DOWN}], tug: ['leather', 0.6, 1, 0.05, 0, {tone: LOW}],
        resize: ['grow', 0.7, 1, 0, 0, {tone: UP, by: (v, kind) => [kind === 'down' ? 'slide-whistle' : 'grow', 1]}], flat: ['board-flat', 0.8, 1, 0, 0, {tone: LOW}],
        // Lifts, the map, the magnets
        'lift-ding': ['ding-dong', 0.6, 1, 0, 0, {tone: UP}], 'lift-doors': ['gate-brass', 0.6, 1, 0, 0, {tone: TICK}], 'lift-ride': ['motor-lift', 0.5, 1, 0, 0, {tone: LOW}], 'lift-call': ['bell-desk', 0.6, 1.2, 0, 0, {tone: UP}],
        'map-fold': ['paper-crease', 0.7, 1, 0, 0, {tone: DOWN}], 'map-unfold': ['paper-shake', 0.7, 1, 0, 0, {tone: UP}], 'map-flutter': ['paper-tremble', 0.6, 1, 0, 0, {tone: TICK}], 'map-crease': ['fingernail', 0.7, 1, 0, 0, {tone: UP}], 'map-filed': ['fold', 0.6, 1.3, 0, 0, {tone: UP}],
        'pole-own': ['magnet', 0.35, 1.2, 0.05, 0, {tone: TICK}], 'pole-flip': ['magnet', 0.5, 1, 0.05, 0, {tone: TICK}], 'pole-turning': ['magnet', 0.7, 0.8, 0, 0, {tone: UP}], 'pole-repel': ['rubber', 0.5, 1, 0.08, 0, {tone: UP}], 'pole-clamp': ['clack', 0.6, 1, 0.05, 0, {tone: TICK}], 'pole-stuck': ['horseshoe', 0.8, 1, 0, 0, {tone: LOW}],
        // Waiting, spelling, building
        ticket: ['ticket-torn', 0.6, 1, 0.04, 0, {tone: TICK}], number: ['tin-chime', 0.6, 1, 0, 0, {tone: UP}], everybody: ['chairs', 0.8, 1, 0, 0, {tone: UP}], rung: ['bell-desk', 0.8, 1, 0, 0, {tone: UP}], spelled: ['cork-letter', 0.6, 1, 0.04, 0, {tone: UP}], rewritten: ['cork-letter', 0.6, 0.8, 0.04, 0, {tone: DOWN}], misspelled: ['buzz-flat', 0.8, 1, 0, 0, {tone: DOWN}],
        built: ['mortar', 0.2, 1, 0.1, 0, {tone: TICK}], forgotten: ['paper-breath', 0.6, 1, 0, 0, {tone: DOWN}], rubbed: ['eraser', 0.6, 1, 0.05, 0, {tone: TICK}], tipped: ['mixer-tips', 0.8, 1, 0, 0, {tone: LOW}], stuck: ['mud', 0.7, 1, 0, 0, {tone: LOW}],
        // Bank Two
        'bank-warn': ['switch-old', 0.6, 0.8, 0, 0, {tone: TICK}], bank: ['stamp-shutter', 0.7, 1.15, 0, 0, {tone: UP}], found: ['noticed', 0.6, 1, 0, 0, {tone: LOW}], carried: ['punch', 0.3, 1.2, 0.04, 0, {tone: TICK}], rewind: ['backwards', 0.35, 1.2, 0.04, 0, {tone: DOWN}],
        dialing: ['ring', 0.4, 1.2, 0, 0, {tone: UP}], crank: ['drum-rattle', 0.6, 1.2, 0, 0, {tone: TICK}], miscounted: ['china-fall', 0.6, 1.1, 0, 0, {tone: DOWN}],
        // The laundry, the tide, the mail
        'drum-warn': ['drum-rattle', 0.4, 1, 0, 0, {tone: TICK}], drum: ['drum-turn', 0.4, 1, 0, 0, {tone: LOW}], ride: ['whup', 0.5, 1, 0.05, 0, {tone: UP}], socks: ['socks', 0.6, 1, 0, 0, {tone: TICK}], pair: ['toy-chord', 0.8, 1, 0, 0, {tone: UP}],
        'tide-warn': ['bell-water', 0.6, 1, 0, 0, {tone: UP}], 'tide-in': ['wave-in', 0.6, 1, 0, 0, {tone: LOW}], 'tide-out': ['wave-out', 0.6, 1, 0, 0, {tone: LOW}], plug: ['plug-out', 0.8, 1, 0, 0, {tone: LOW}],
        parcel: ['parcel', 0.6, 1, 0.05, 0, {tone: TICK}], delivered: ['door-pleased', 0.8, 1, 0, 0, {tone: UP}], 'wrong-door': ['nobody', 0.7, 1, 0, 0, {tone: LOW}], recall: ['stamp-shutter', 0.8, 1, 0, 0, {tone: LOW}], 'post-done': ['bell-desk', 0.8, 0.9, 0, 0, {tone: UP}]
    };
    /* What a coin sounds like in each world: one small noise, never two in turn. Every other world has the purse. */
    const coins = {'': ['purse-coin', 0.3], ice: ['coin-ice', 0.3], factory: ['coin-washer', 0.3], moon: ['coin-glass', 0.3], clock: ['coin-cog', 0.3], flesh: ['coin-tooth', 0.3], hum: ['coin-far', 0.3]};
    /* Events that only one world has: their files are fetched when that world is near. An event that comes elsewhere all the same fetches its file then. */
    const packs = {
        shooter: {
            w10: 'bonk puff tear fold', w11: 'lamp shutter', w12: 'meet part', k1a: 'carry bonk puff', k1b: 'ravel meet', k1c: 'crease', k2a: 'whistle bell lid hiss vent burn boilover', k2b: 'star alive pin snip scissors', k2c: 'flip flung dazed clang',
            k3a: 'clang bars rattle munch snack trick reach caught', k3b: 'scrape splat wipe stain turn', k3c: 'tilt turnover sway smash bonk', k4a: 'harvest bloom munch', k4b: 'signal train aboard roof punctual punch', k4c: 'choose polite rude', k4d: 'clink grasp letgo flick', joy: 'petal farewell'
        },
        maze: {
            museum: 'alarm still whirr', greenhouse: 'potted', stairs: 'fall thud knocking', globe: 'shake-warn shake thud caught-coins', shoes: 'swap back tug', fun: 'resize flat', lifts: 'lift-ding lift-doors lift-ride lift-call', paper: 'map-fold map-unfold map-flutter map-crease map-filed',
            poles: 'pole-own pole-flip pole-turning pole-repel pole-clamp pole-stuck', waiting: 'ticket number everybody rung', spelling: 'spelled rewritten misspelled', plan: 'built forgotten rubbed tipped stuck', overflow: 'bank-warn bank found carried rewind dialing crank miscounted', laundry: 'drum-warn drum ride socks pair', tide: 'tide-warn tide-in tide-out plug', mail: 'parcel delivered wrong-door recall post-done',
            hollow: 'form turn hush tell-teeth struck regained knocked aid fled'
        }
    };
    const lists = {}; for (const game in packs) { lists[game] = {}; for (const world in packs[game]) lists[game][world] = packs[game][world].split(' '); }
    /* The recordings an event can choose from. */
    const filesOf = ([file, , , , , {by} = {}]) => by ? [...new Set([file, ...[undefined, ...Array(13).keys()].map(v => by(v)[0]), by(0, 'luna')[0], by(0, 'down')[0]])] : [file];
    /* What to fetch: everything common, and what the worlds named here need. */
    function files(game, recorded, worlds) {
        const own = new Set(Object.values(lists[game]).flat()), near = new Set(worlds.flatMap(world => lists[game][world] || []));
        return [...new Set(Object.keys(recorded).filter(type => !own.has(type) || near.has(type)).flatMap(type => filesOf(recorded[type])))];
    }
    return {shooter, maze, coins, packs: lists, files, filesOf};
})());
