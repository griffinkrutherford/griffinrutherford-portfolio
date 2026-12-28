/*
 * The worlds in their order, and level 256. Pure data and the numbers for each difficulty. More worlds come from packs (maze-packs.js).
 * Worlds 7 to 9 come from maze-dreams.js. They are saved after level 256, which was here first, so index 18 is still that one.
 * A stage's cast, layout and special rule are played by pacman-core.js; pictures are in maze-art.js.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const need = (file, name) => node ? require(file) : root[name];
    const made = make(need('./pacman-core.js', 'PacmanCore'), {...need('./maze-layouts.js', 'MazeLayouts'), ...need('./maze-dream-layouts.js', 'MazeDreamLayouts')}, need('./maze-layouts.js', 'MazeLayouts'),
        need('./maze-ghosts.js', 'MazeGhosts'), need('./maze-bosses.js', 'MazeBosses'), need('./maze-dreams.js', 'MazeDreams'), need('./maze-attacks.js', 'MazeAttacks'), need('./maze-packs.js', 'MazePacks'), need('./maze-planner.js', 'MazePlanner'), need('./maze-long.js', 'MazeLong'), need('./maze-lures.js', 'MazeLures'), need('./maze-luna.js', 'MazeLuna'));
    if (node) module.exports = made; else root.MazeLevels = made;
})(typeof self !== 'undefined' ? self : this, function (core, layouts, streets, ghosts, bosses, dreams, attacks, packs, planner, long, lures, luna) {
    'use strict';
    const {chaser, ambusher, flanker, shy, echo, mason, peep, twofer, other, bolt, doze, moth} = ghosts;

    const WORLDS = [
        {name: 'Coin Street', art: 'street', rule: '', hint: 'Pocket every coin. Your neighbors would like a word.', fruit: 'button'},
        {name: 'Cold Snap', art: 'ice', rule: 'ice', hint: 'Ice has no grip: you slide until it ends.', fruit: 'marble'},
        {name: 'Lights Out', art: 'cellar', rule: 'dark', hint: 'Your lantern burns down. Every coin feeds it.', fruit: 'key'},
        {name: 'Night Shift', art: 'factory', rule: 'belts', hint: 'Belts carry you. Tokens throw them into reverse.', fruit: 'ticket'},
        {name: 'Far Side', art: 'moon', rule: 'portals', hint: 'Rings of the same color are the same place.', fruit: 'stamp'},
        {name: 'Clock Tower', art: 'clock', rule: 'gates', hint: 'Two sets of gates take turns. They blink before they move.', fruit: 'spoon'},
        ...dreams.WORLDS
    ];
    const plain = [chaser, ambusher, flanker, shy];
    /* world, name, layout, cast, page colours, power-ups */
    const LIST = [
        [0, 'First Quarter', 'firstquarter', plain, ['#8a3b6e', '#e88a5a'], ['shield', 'magnet']],
        [0, 'Side Door', 'sidedoor', [chaser, ambusher, echo, shy], ['#a8503a', '#ffc27a'], ['shield', 'magnet', 'double']],
        [0, 'Rent Day', 'rentday', [bosses.landlord, shy, flanker], ['#c22f5e', '#ffc53d']],
        [1, 'Thin Ice', 'coldsnap', [chaser, ambusher, shy, echo], ['#1f8fe0', '#ff9ec4'], ['shield', 'freeze']],
        [1, 'No Skating', 'rink', [chaser, bolt, flanker, shy], ['#17a6a6', '#c9b3ff'], ['magnet', 'freeze', 'double']],
        [1, 'Avalanche', 'avalanche', [bosses.avalanche, shy, echo], ['#4a6bd8', '#e8f4ff']],
        [2, 'Lights Out', 'cellar', [chaser, moth, flanker, shy], ['#c2571a', '#ffd76a'], ['shield', 'magnet']],
        [2, 'Power Cut', 'powercut', [chaser, moth, peep, ambusher], ['#5b3fa8', '#ffb347'], ['shield', 'freeze', 'double']],
        [2, 'Porch Light', 'porchlight', [bosses.mothership, shy, moth], ['#2f6b4f', '#f4e07a']],
        [3, 'Night Shift', 'nightshift', [chaser, mason, flanker, shy], ['#c79a12', '#ff5a36'], ['shield', 'magnet']],
        [3, 'Overtime', 'overtime', [chaser, mason, bolt, ambusher], ['#5f9a1f', '#ffb020'], ['shield', 'freeze', 'double']],
        [3, 'The Foreman', 'foreman', [bosses.foreman, shy, mason], ['#d1491f', '#ffd23f']],
        [4, 'Far Side', 'farside', [chaser, twofer, other, flanker, shy], ['#a63de0', '#3ce6d0'], ['shield', 'magnet']],
        [4, 'Moonwalk', 'moonwalk', [chaser, twofer, other, echo, peep], ['#2747b8', '#ff6fd0'], ['magnet', 'freeze', 'double']],
        [4, 'The Eclipse', 'eclipse', [bosses.sun, bosses.moon, shy], ['#e07a12', '#7f8cff']],
        [5, 'Clock Tower', 'clocktower', [chaser, doze, ambusher, shy], ['#b3283f', '#e8b04a'], ['shield', 'freeze']],
        [5, 'Overwound', 'overwound', [chaser, doze, twofer, other, bolt], ['#1f7a5c', '#f0c24b'], ['shield', 'magnet', 'double']],
        [5, 'Closing Time', 'closingtime', [bosses.clock, bolt, shy], ['#7a1f8a', '#ffb84a']]
    ];

    /* The Foreman's levers: each stands where a straight lane ends, and its press comes down on that lane. */
    function levers(maze) {
        const found = [], open = t => !!maze.floor[t] && maze.portal[t] < 0 && !maze.tunnel[t], where = t => [t % maze.W, (t / maze.W) | 0], far = (a, b) => { const [x, y] = where(a), [u, v] = where(b); return Math.abs(x - u) + Math.abs(y - v); };
        for (let t = 0; t < maze.N; t++) for (const step of [1, maze.W]) {
            const side = step === 1 ? maze.W : 1;
            if (!open(t) || !open(t + step) || open(t + step + side) || open(t + step - side)) continue;
            const zone = [];
            for (let n = t + step; open(n) && !open(n + side) && !open(n - side); n += step) zone.push(n);
            if (zone.length > 2 && zone.length < 8 && maze.pellets[t] !== 2 && t !== maze.start && t !== maze.exit && !zone.includes(maze.start) && !zone.includes(maze.exit)) found.push({t, zone});
        }
        const chosen = [];
        while (chosen.length < 4 && found.length) {
            found.sort((a, b) => Math.min(99, ...chosen.map(c => far(c.t, b.t))) - Math.min(99, ...chosen.map(c => far(c.t, a.t))) || a.t - b.t);
            chosen.push(found.shift());
        }
        return chosen;
    }

    const KILLED = LIST.length; // where level 256 is saved
    const STAGES = [...LIST, ...dreams.LIST].map(([world, name, layout, cast, theme, items, hard, hooks], n) => {
        const boss = cast.find(kind => kind.boss), {rule} = WORLDS[world], fight = boss ? boss.fight : {}, index = n < KILLED ? n : n + 1;
        return {
            attacks, index, id: `${world + 1}-${n % 3 + 1}`, level: n + 1, world, hard, name, layout, cast, rule, items: items || null, boss: boss || null,
            theme: {primary: theme[0], secondary: theme[1]}, art: WORLDS[world].art, fruit: WORLDS[world].fruit,
            hint: boss ? boss.note : WORLDS[world].hint,
            gate: rule === 'gates' ? {period: boss ? 5 : 7, warn: 1.5} : rule === 'soft' ? {period: boss ? 4.2 : 5, warn: 1.6} : layout === 'allatonce' ? {period: 6, warn: 1.5} : null,
            powerFlipsBelts: (rule === 'belts' && !boss) || layout === 'allatonce', worldHooks: hooks || {}, ...(hooks ? dreams.together(hooks, fight) : fight), ...(boss === bosses.foreman ? {marks: levers} : {})
        };
    });
    const own = id => STAGES.find(stage => stage.id === id);
    own('5-1').stirs = 0.9; // a ring stirs this long before somebody comes out beside the runner
    own('4-2').opened = {eater: {wide: [[1, 8]]}}; // the corner on the left was a trap for whoever saw it for the first time
    /* The last level. The street's book is overdrawn: it asks for more coins than there are. */
    const KILL = {
        index: KILLED, id: '256', level: 256, world: 9, hard: 0.96, points: 2560, name: 'Overdrawn', layout: 'killscreen', cast: plain, rule: 'glitch', items: ['shield'], boss: null,
        theme: {primary: '#00a85a', secondary: '#ff2fa0'}, art: 'glitch', fruit: 'key', hint: 'The street\u2019s book is nine coins short. This level cannot be finished. Everybody knows that.', missing: 9, gate: null,
        goals: game => [[2, 5, 6][game.code]].map(n => game.maze.key.indexOf(n)) // for the pilot in the tests
    };
    for (const stage of STAGES) long.extend(stage, long.PARTS[stage.id]);
    const ALL = [...STAGES.slice(0, KILLED), KILL, ...STAGES.slice(KILLED)]; // by index
    /*
     * The order of play, easy to strange: a world of this file by its number, a world of a pack by its key. This is the one place to move a world.
     * A stage's id, index and code never change with it; the number on the screen (`no`) and the place on the map do. Packs that are switched off are skipped.
     */
    const ORDER = [1, 2, 3, 'm2a', 'm1a', 4, 'm1c', 'm1b', 'm2b', 5, 'm3a', 'm4a', 'm3b', 'm2c', 'm5a', 'm3c', 'm4c', 'm4b', 'm5b', 'm5c', 'm6a', 6, 7, 8, 9];
    const packOf = key => String(key).slice(0, 2), here = ORDER.filter(key => typeof key === 'number' || packs.NAMES.includes(packOf(key)));
    /* Every id in the order of play, known before the packs have loaded, so that codes and saves never depend on a file that is late. */
    const IDS = here.flatMap(key => [1, 2, 3].map(n => `${key}-${n}`));
    /* Where a pack's stage is saved: 28 to 75, worked out from its id, whichever packs are there. */
    const saved = id => { const [, pack, world, n] = /^m([1-6])([abc])-([123])$/.exec(id) || []; return pack ? 28 + (pack - 1) * 9 + 'abc'.indexOf(world) * 3 + (n - 1) : -1; };

    const OLD = [...STAGES], EXTRA = [], PLACES = [], byIndex = [...ALL];
    /* Takes in every pack that has loaded since the last call, and lays out the worlds anew. */
    /*
     * stage.view tells a camera what it must show: 'whole' where the trick needs the whole board, 'near' where it may follow the runner.
     * Boss fights and places that join or change far streets are whole; a level, a part or a mini boss may say otherwise with a view of its own.
     */
    const WIDE = ['portals', 'gates', 'drums', 'mail', 'lifts', 'folds', 'floors', 'shoes'];
    /* What a street of houses needs to look like this place: names of js/maze-street.js, a sky from top to horizon, a found thing as its sign, slow weather. */
    const HOME = {
        street: {walls: 'street', ground: 'street', sky: ['#1b1030', '#4a2350', '#c8644e'], sign: 'button', weather: null},
        ice: {walls: 'ice', ground: 'street', sky: ['#0c1a38', '#1f4a78', '#a9d4ea'], sign: 'marble', weather: {name: 'snow', colors: ['#f4faff', '#a9c4e0']}},
        cellar: {walls: 'cellar', ground: 'street', sky: ['#0e0a14', '#24172a', '#5a3524'], sign: 'key', weather: {name: 'dust', colors: ['#c9a878', '#6f5440']}},
        factory: {walls: 'factory', ground: 'factory', sky: ['#16181c', '#3c3a30', '#b5722c'], sign: 'ticket', weather: {name: 'smoke', colors: ['#6a6258', '#4a453e']}},
        moon: {walls: 'moon', ground: 'street', sky: ['#07060f', '#1a1236', '#4b3a7a'], sign: 'stamp', weather: {name: 'stars', colors: ['#fff6e0', '#8fd8ce']}},
        clock: {walls: 'clock', ground: 'factory', sky: ['#120d1c', '#3a2338', '#a8613a'], sign: 'spoon', weather: null},
        flesh: {walls: 'house', ground: 'street', sky: ['#1c1026', '#5a3458', '#e0a6a0'], sign: 'milk', weather: {name: 'feathers', colors: ['#ffe9c9', '#e0b8c8']}},
        house: {walls: 'house', ground: 'street', sky: ['#121a14', '#38462a', '#c99a5c'], sign: 'teacup', weather: {name: 'dust', colors: ['#ffcf8a', '#8a7a50']}},
        hum: {walls: 'clock', ground: 'factory', sky: ['#08080e', '#1c1c2e', '#4b4b66'], sign: 'fork', weather: null}
    };
    HOME.hollow = HOME.hum;
    /* Nobody is named before one has met them: a level called after its boss, or a hint that names it, waits until then. */
    const names = (stage, text) => !!stage.boss && text.toLowerCase().includes(stage.boss.name.toLowerCase().replace(/^the /, ''));
    const titleOf = (stage, met) => met || !names(stage, stage.name) ? stage.name : 'Boss', hintOf = (stage, met) => met || !names(stage, stage.hint) ? stage.hint : '';
    const framed = stage => { stage.home = stage.home || HOME[stage.art] || HOME.street; for (const one of [stage, ...(stage.parts || [])]) if (!Object.hasOwn(one, 'view')) one.view = one.boss || WIDE.includes(one.rule) ? 'whole' : 'near'; };
    function join() {
        for (const pack of packs.all()) {
            if (EXTRA.some(stage => stage.pack === pack.name)) continue;
            Object.assign(attacks.ACTS, pack.acts);
            for (const world of pack.worlds) for (const {hooks = {}, ...one} of world.stages) {
                const boss = one.cast.find(kind => kind.boss) || null, stage = {
                    attacks, index: saved(one.id), world: 7, points: 3000, items: null, boss, pack: pack.name, plans: pack.layouts, worldName: world.name,
                    rule: world.rule, art: world.art, fruit: world.fruit, hint: boss ? boss.note : world.hint, gate: null,
                    worldHooks: boss?.duel ? world.stages.find(other => !other.cast.some(kind => kind.boss)).hooks : hooks, ...one,
                    theme: {primary: one.theme[0], secondary: one.theme[1]}, ...(boss?.fight ? dreams.together(hooks, boss.fight) : hooks)
                };
                long.extend(stage, one.parts || long.PARTS[one.id]); framed(stage);
                if (stage.index < 28) throw new Error(`${one.id} is no id of a pack`);
                EXTRA.push(stage); byIndex[stage.index] = stage;
            }
        }
        OLD.forEach(framed); PLACES.length = STAGES.length = 0;
        for (const key of here) {
            const stages = typeof key === 'number' ? OLD.slice(key * 3 - 3, key * 3) : EXTRA.filter(stage => stage.id.startsWith(`${key}-`));
            if (stages.length !== 3) continue; // its file did not arrive: the game goes on without it
            const place = PLACES.length + 1;
            stages.forEach((stage, n) => { stage.key = key; stage.place = place; stage.no = `${place}-${n + 1}`; stage.level = STAGES.push(stage); });
            PLACES.push({key, name: stages[0].worldName || WORLDS[key - 1].name, dream: key > 6, stages});
        }
    }
    KILL.no = '256'; KILL.place = 0;
    join();
    const at = index => byIndex[index];
    /* What comes after a stage in a game that counts; level 256 is the end of it. */
    const after = stage => stage === KILL ? null : STAGES[STAGES.indexOf(stage) + 1] || KILL;
    /* How far on a saved index is; level 256 comes last. */
    const rank = index => index === KILLED ? 999 : IDS.indexOf(byIndex[index]?.id);

    const DIFFICULTIES = [
        {key: 'easy', name: 'Easy', steep: 0.5, speed: 0.86, rest: 1.4, cunning: 0.72, fright: 1.35, lives: 5, factor: 0.5, note: 'Slower neighbors. 5 lives, half points.'},
        {key: 'normal', name: 'Normal', steep: 0.9, speed: 1, rest: 1, cunning: 0.88, fright: 1, lives: 3, factor: 1, note: 'As it was meant to be.'},
        {key: 'hard', name: 'Hard', steep: 1.15, speed: 1.07, rest: 0.85, cunning: 1, fright: 0.72, lives: 3, factor: 1.5, note: 'Faster neighbors. Points times 1.5.'},
        {key: 'eater', name: 'Pickpocket', steep: 1.4, speed: 1.15, rest: 0.75, cunning: 1, fright: 0.5, lives: 1, factor: 2.5, note: 'One life, rent is due. Points times 2.5.'}
    ];
    const POINTS = [100, 300, 500, 700, 1000, 2000, 3000, 4000, 5000];

    /*
     * The one curve for how hard it gets: from world to world, inside a world, and from part to part. `steep` in DIFFICULTIES bends it.
     * First everybody works together more and warns a little later, then they are faster. It counts on what the mini bosses hand over.
     */
    const TUNED = ORDER.filter(key => key !== 'm6a'), along = key => key === 'm6a' ? along('m5c') + 0.5 / (TUNED.length - 1) : TUNED.indexOf(key) / (TUNED.length - 1); // Bank Two came later: it fits in between, and nothing that was tuned before it moves
    const heat = (stage, difficulty, part) => difficulty.steep * (0.03 + 0.78 * along(stage.key) ** 0.65 + 0.04 * (Number(stage.id.slice(-1)) - 1) + 0.15 * part / Math.max(1, stage.parts.length - 1));
    function longRules(stage, difficulty, part) {
        const hot = heat(stage, difficulty, part), warm = Math.min(1, hot), over = Math.max(0, hot - 1), base = rules(stage, difficulty), one = stage.parts[part];
        const ghost = (5.35 + 1.3 * warm + 0.5 * over) * difficulty.speed;
        return {
            ...base, pacSpeed: 6.6 + 0.7 * warm, ghostSpeed: [ghost, ghost * 0.98, ghost * 0.97, ghost * 0.94], frightSpeed: 3.3 + 0.7 * warm, tunnelSpeed: 3 + 0.8 * warm,
            fright: Math.max(one.boss ? 4.2 : 0, (7 - 2.8 * warm - over) * difficulty.fright), release: [0, 2, 5.5, 9].map(s => s * (1 - 0.6 * warm)),
            scatterScale: Math.max(0.25, 1 - 0.55 * hot), attackRest: difficulty.rest * Math.max(0.55, 1 - 0.3 * hot) * (one.boss ? 0.5 : 1), tell: Math.max(0.7, 1 - 0.2 * hot), cunning: Math.min(1, difficulty.cunning + 0.12 * hot)
        };
    }
    /* Later stages are faster and rest less, but each new world starts a little gentler than the last one ended. */
    function rules(stage, difficulty) {
        const curve = stage.hard ?? Math.min(1, (stage.world * 2.4 + stage.index % 3 * 1.5) / 15);
        const ghost = (5.35 + 1.35 * curve) * difficulty.speed;
        return {
            pacSpeed: 6.6 + 0.7 * curve,
            ghostSpeed: [ghost, ghost * 0.98, ghost * 0.97, ghost * 0.94],
            frightSpeed: 3.3 + 0.7 * curve, tunnelSpeed: 3 + 0.8 * curve, eyesSpeed: 13,
            fright: Math.max(stage.boss ? 4.2 : 0, (7 - 2.8 * curve) * difficulty.fright), // a boss always leaves time for a bite
            release: [0, 2, 5.5, 9].map(s => s * (1 - 0.45 * curve)),
            scatterScale: 1 - 0.5 * curve, attackRest: difficulty.rest,
            cunning: Math.min(1, difficulty.cunning + 0.1 * curve),
            fruit: {name: stage.fruit, points: stage.points || POINTS[stage.world]}
        };
    }

    const built = {};
    /* Mazes are built when they are first needed. */
    function maze(stage, shape = 'wide', mode = '') {
        if (stage.plan) { // laid out from a number; a street that only moves its walls starts from the one before
            const key = `${stage.id} ${stage.part} ${shape}`, {keep, ...both} = stage.plan;
            const {seeds, ...plan} = Object.fromEntries(Object.entries(both).map(([name, value]) => [name, Array.isArray(value) ? value[shape === 'wide' ? 0 : 1] : value])); // a pair is [wide, tall]
            if (!built[key]) built[key] = (stage.own || (plan => plan))(streets.settle(core.buildMaze(planner.find(seeds, shape, {...plan, keep: keep ? maze(stage.whole.parts[stage.part - 1], shape).rows : null}), {full: true})));
            return built[key];
        }
        const doors = stage.opened?.[mode]?.[shape]; // one wall fewer on this difficulty
        const key = `${stage.layout} ${shape}${doors ? ` ${mode}` : ''}`;
        if (doors && !built[key]) {
            const rows = (stage.plans || layouts)[stage.layout][shape].map(row => [...row]); for (const [x, y] of doors) rows[y][x] = '.';
            built[key] = streets.build(core, stage.layout, shape, {[stage.layout]: {[shape]: rows.map(row => row.join(''))}});
        }
        return built[key] || (built[key] = (stage.own || (plan => plan))(stage.build ? stage.build(stage.layout, shape) : streets.build(core, stage.layout, shape, stage.plans || layouts)));
    }
    const find = id => byIndex.find(stage => stage?.id === id) || null;
    /* Everything createGame needs for a stage. */
    const isLong = stage => stage?.parts?.length > 1; // a boss's place alone makes no long level
    const setup = (stage, difficulty, shape) => ({stage, lures, maze: maze(stage.parts ? stage.parts[0] : stage, shape, difficulty.key), rules: rules(stage, difficulty), mazeOf: part => maze(part, shape, difficulty.key), rulesOf: part => isLong(stage) ? longRules(stage, difficulty, part) : rules(stage, difficulty), factor: difficulty.factor, lives: difficulty.lives, level: stage.level, luna});

    const forget = () => { for (const key of Object.keys(built)) delete built[key]; }; // for tools/maze-long
    return {ORDER, heat, longRules, isLong, forget, titleOf, hintOf, PLACES, IDS, STAGES, EXTRA, KILL, ALL, join, rank, at, DIFFICULTIES, after, rules, maze, find, setup};
});
