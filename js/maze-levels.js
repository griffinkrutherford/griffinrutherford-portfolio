/*
 * The worlds: 27 stages in 9 worlds, and level 256. Pure data and the numbers for each difficulty.
 * Worlds 7 to 9 come from maze-dreams.js. They are saved after level 256, which was here first, so index 18 is still that one.
 * A stage's cast, layout and special rule are played by pacman-core.js; pictures are in maze-art.js.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports;
    const need = (file, name) => node ? require(file) : root[name];
    const made = make(need('./pacman-core.js', 'PacmanCore'), {...need('./maze-layouts.js', 'MazeLayouts'), ...need('./maze-dream-layouts.js', 'MazeDreamLayouts')}, need('./maze-layouts.js', 'MazeLayouts'),
        need('./maze-ghosts.js', 'MazeGhosts'), need('./maze-bosses.js', 'MazeBosses'), need('./maze-dreams.js', 'MazeDreams'), need('./maze-luna.js', 'MazeLuna'));
    if (node) module.exports = made; else root.MazeLevels = made;
})(typeof self !== 'undefined' ? self : this, function (core, layouts, streets, ghosts, bosses, dreams, luna) {
    'use strict';
    const {chaser, ambusher, flanker, shy, echo, mason, peep, twofer, other, bolt, doze, moth} = ghosts;

    const WORLDS = [
        {name: 'Coin Street', art: 'street', rule: '', hint: 'Pocket every coin. Your neighbours would like a word.', fruit: 'button'},
        {name: 'Cold Snap', art: 'ice', rule: 'ice', hint: 'Ice has no grip: you slide until it ends.', fruit: 'marble'},
        {name: 'Lights Out', art: 'cellar', rule: 'dark', hint: 'Your lantern burns down. Every coin feeds it.', fruit: 'key'},
        {name: 'Night Shift', art: 'factory', rule: 'belts', hint: 'Belts carry you. Tokens throw them into reverse.', fruit: 'ticket'},
        {name: 'Far Side', art: 'moon', rule: 'portals', hint: 'Rings of the same colour are the same place.', fruit: 'stamp'},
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
            index, id: `${world + 1}-${n % 3 + 1}`, level: n + 1, world, hard, name, layout, cast, rule, items: items || null, boss: boss || null,
            theme: {primary: theme[0], secondary: theme[1]}, art: WORLDS[world].art, fruit: WORLDS[world].fruit,
            hint: boss ? boss.note : WORLDS[world].hint,
            gate: rule === 'gates' ? {period: boss ? 5 : 7, warn: 1.5} : rule === 'soft' ? {period: boss ? 4.2 : 5, warn: 1.6} : layout === 'allatonce' ? {period: 6, warn: 1.5} : null,
            powerFlipsBelts: (rule === 'belts' && !boss) || layout === 'allatonce', ...(hooks ? dreams.together(hooks, fight) : fight), ...(boss === bosses.foreman ? {marks: levers} : {})
        };
    });
    /* The last level. The street's book is overdrawn: it asks for more coins than there are. */
    const KILL = {
        index: KILLED, id: '256', level: 256, world: 9, hard: 0.96, points: 2560, name: 'Overdrawn', layout: 'killscreen', cast: plain, rule: 'glitch', items: ['shield'], boss: null,
        theme: {primary: '#00a85a', secondary: '#ff2fa0'}, art: 'glitch', fruit: 'key', hint: 'The street\u2019s book is nine coins short. This level cannot be finished. Everybody knows that.', missing: 9, gate: null,
        goals: game => [[2, 5, 6][game.code]].map(n => game.maze.key.indexOf(n)) // for the pilot in the tests
    };
    const ALL = [...STAGES.slice(0, KILLED), KILL, ...STAGES.slice(KILLED)]; // by index
    /* What comes after a stage in a game that counts; level 256 is the end of it. */
    const after = stage => stage === KILL ? null : STAGES[STAGES.indexOf(stage) + 1] || KILL;

    const DIFFICULTIES = [
        {key: 'easy', name: 'Easy', speed: 0.86, cunning: 0.72, fright: 1.35, lives: 5, factor: 0.5, note: 'Slower neighbours, five lives, half the points.'},
        {key: 'normal', name: 'Normal', speed: 1, cunning: 0.88, fright: 1, lives: 3, factor: 1, note: 'As it was meant to be.'},
        {key: 'hard', name: 'Hard', speed: 1.07, cunning: 1, fright: 0.72, lives: 3, factor: 1.5, note: 'Quick, sharp neighbours. Points times 1.5.'},
        {key: 'eater', name: 'Pickpocket', speed: 1.15, cunning: 1, fright: 0.5, lives: 1, factor: 2.5, note: 'One life. This is how arcades paid the rent. Points times 2.5.'}
    ];
    const POINTS = [100, 300, 500, 700, 1000, 2000, 3000, 4000, 5000];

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
            scatterScale: 1 - 0.5 * curve,
            cunning: Math.min(1, difficulty.cunning + 0.1 * curve),
            fruit: {name: stage.fruit, points: stage.points || POINTS[stage.world]}
        };
    }

    const built = {};
    /* Mazes are built when they are first needed. */
    function maze(stage, shape = 'wide') {
        const key = `${stage.layout} ${shape}`;
        return built[key] || (built[key] = streets.build(core, stage.layout, shape, layouts));
    }
    const find = id => ALL.find(stage => stage.id === id) || null;
    /* Everything createGame needs for a stage. */
    const setup = (stage, difficulty, shape) => ({stage, maze: maze(stage, shape), rules: rules(stage, difficulty), factor: difficulty.factor, lives: difficulty.lives, level: stage.level, luna});

    return {WORLDS, STAGES, KILL, ALL, DIFFICULTIES, after, rules, maze, find, setup};
});
