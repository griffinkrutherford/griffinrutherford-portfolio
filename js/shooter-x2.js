/* The place behind the last boss that no list, count or hint speaks of before somebody has been there. Its files come late (shooter-x2-*.js). */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2 = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const ID = 'x2';
    const STAGE = {id: ID, world: ID, home: 'w10', kind: 'boss', boss: ID, name: 'Boss', no: 'Last', intensity: 1, aside: true, fine: true, next: null};
    /* Beyond it, for whoever finds the way (outcome 'in'): somebody, everybody, what Void lay in, and Void. quiet: what its number and name are until somebody has been there. */
    Object.assign(STAGE, {place: ID, then: 'xl', found: true}); const LATER = [{...STAGE, id: 'xl', world: 'w10', boss: 'xl', no: 'On', then: 'xg', found: false}, {...STAGE, id: 'xg', boss: 'xg', no: 'All', then: 'xs', found: false}, {...STAGE, id: 'xs', boss: 'xs', no: 'Shell', then: 'x3', found: false, quiet: ['Hush', 'Somebody asleep'], clear: 'It is open'}, {...STAGE, id: 'x3', boss: 'x3', no: 'Void', then: '', found: false}];
    const WORLD = {id: ID, seed: 11, name: 'Behind the Glass', line: 'Turn it, and look.', bpm: 80, veil: 'rgba(3, 2, 10, .1)', palette: {primary: '#7c2c54', secondary: '#1c6a6a', hues: ['#d8ecff', '#ffb0c8'], bullet: '#ff5c8c', dark: '#04030a'}};
    /* Who gets there from the end of a stage. */
    const leads = (stage, difficulty, outcome) => !!stage.final && !stage.onward && !!outcome && difficulty === 'abyss';
    return {ID, STAGE, LATER, WORLD, BOSSES: {x2: 'Kaleidovoid', xl: 'Uncle Static', xg: 'Everybody', xs: 'The Shell', x3: 'Void'}, leads};
});
