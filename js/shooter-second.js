/*
 * A second set of colors for every boss of Kaleidovoid, worn on the highest difficulty only. Nothing but colors: shapes, attacks,
 * times and warnings are the same. Each set was picked by hand for its boss, from another material or another time of day.
 *   {id: {color: the color in its place}}
 * A color that is not named here stays as it is: outlines, the light before an attack, the blink when a shot lands.
 * shooter-bosses.js paints with them (wear). Those behind the glass keep theirs beside their own pictures.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterSecond = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /* Two lists of the same length, color for color. */
    const from = (...pairs) => { const o = {}; for (let i = 0; i < pairs.length; i += 2) { const a = pairs[i].split(' '), b = pairs[i + 1].split(' '); a.forEach((c, n) => { o[`#${c}`] = `#${b[n]}`; }); } return o; };
    return {
        /* A harvest moon, low over the water. Once she is angry, the sea lights up in her: green, like plankton. */
        b1: from(
            'fff3d6 ffdcb0 ffb59a e58296 a8558f', 'fff0a8 ffcf52 ff9a34 d85a34 7c2c4c',
            'c9f7ff 8fd8f0 6a9fe0 6a6cc8 5a429c 3f2670', 'e4f3e5 a1dab6 4ead84 248376 1a5a68 193755',
            '2f7fc4 ff8fb8', '1c8a7c ffb04a'),
        /* Copper that has stood in the sea air, with fins of saffron paper and a hat of plum velvet. */
        b2: from(
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f4ffe4 bcf2cc 6eccaa 3a9084 245a6c 1a3448',
            'ffe9c8 f0b890 b87058', 'ffe2d4 ffb49c cc6c5e',
            'e6b45c dfa952 d59c49 c98e41 ba7e3a a86c33', '9cdcbc 90d2b2 82c6a6 74b89a 66a88e 589680',
            'e8c096 e0b58a d6a87e ca9a72', 'f0c4b4 e8b8a6 dea998 d29a8a',
            'ff9a8a f04a4f a81f4a 5c1238', 'fff0a4 ffc23c d67a22 6c2c22',
            '8fd8ff 3f86d8 24408f 161c50', 'f0bcff ac66da 5e3098 2a164e',
            'dfe9ff', 'ffe9c4'),
        /* The night edition: black paper, printed in light, bound in ivory. Blue stays blue and red stays red, for they are the rule of its world. */
        b3: from(
            'fffdf2 f6e8cc dcc49a a8845c', '443c6c 383060 2c2650 201a3c',
            'eedfc4 eadabd e4d3b3 dccaa8', '403868 3c3464 383060 342c5a',
            'cfccc6 e6c0a8', '4c4c84 5c4468',
            'bfe4ff 5fa8f0 2f5fc0 1c2f78', 'e0f8ff 7cd4ff 3c94e0 2458a8',
            'ffd0b0 ff7a4a c04e48 6a1a34', 'ffecc4 ffac64 dc7c4c 985040',
            'b8485a 8a2a3c 551a34 33102a', 'f6ecd2 dcc89e a88e68 5e4a40',
            'd9a04a 3a1428', '9c4058 6c5444'),
        /* Moonflowers. They open blue and close violet, on leaves of silver sage, and the eye is amber. */
        b4: from(
            'ffe6fa ff9fe0 e84fb8 a8288f 5c1660', 'f6fcff c4e8ff 7cb8f4 466ccc 26367c',
            'e8ffb0 a9e84f 4f9a35 1f5230', 'f4fce0 ccdca4 84986c 3c4c40',
            'fff0c0 ffc05a e8703a a03050 4a1450', 'fdeeff e0b4fc a874e0 6c3ea4 341c5c',
            '7fd02a 6fc02a ff8a3a', 'ffb63c ffb63c ff86b4'),
        /* First malachite, then amethyst. The corner that can be hit still shines gold. */
        b5: from(
            'dfe8ff b4c4ff 86a0ff 6680f0 4c62d0 3a4498 2a327c 1c2256', 'd8f8d4 a4e4b4 58d09c 38b088 248c74 1c6258 164a4a 103438',
            'fffbe8 ffe6b0 ffc878 ff8f66 f06a50 cc4650 8a2458 681c50 441444', 'fff8ff f4daff dcacf8 c484f0 a464dc 8048bc 543084 402068 2a144c',
            '7a86c8 5a64a8 3a4280', '7ca894 587c70 38544c',
            '3a45b8 741f54', '1c7c6c 543084'),
        /* Five figures of candle wax, honey and ivory. */
        b6: from('efdcff c9a6f5 8f62c8 5a3890 321c58', 'fff0c8 f4cc84 c88c4c 84503c 4c2a3c'),
        /* It has been out all day: the hull carries the last of a sunset instead of a night. */
        b7: from(
            '6f66d6 4a3fb8 2c2468 1c1648 120d30 b03a80 3a2f8a', 'a06844 8a3836 5a1329 3c0b21 25071d 1f727b 6d2436',
            'c4ccff 8f86ff', 'ffe2bc ffb894',
            'ff9ad0 ffe7a3', '8ceeff f0feff',
            'eef0ff', 'fff4e0'),
        /* The parlor in summer, painted white, with moss velvet, pink shades and the evening sun in its panes. */
        b8: from(
            'ffe2a8 e0a058 a86634 6c3a28 3a1c1e', 'fbfcff d4dcec 98a8c4 5c6c90 2c3658',
            'ffc0c8 d8607c 96345c 54183c', 'e4f8bc 90c46c 4c8850 264e40',
            'd8f4ff 8cc8e0 4878a8 283c70', 'fff0c4 ffcc78 d08050 743c50',
            'fff6d0 ffd070 d88838 8a4a28', 'fff0f4 ffacc4 d4607c 843454',
            'd8909c f0b4b0 c05a34 ff8a3c', '88a88c b8d0a8 3c78a8 58b4f0',
            '2f7a68', '3c64c4'),
        /* Glazed lips, green as a tiled stove, and every tooth is gold. */
        b9: from(
            'e8dcf4 b494c4 7e5a96 523468 2a143c', 'd4e5db 73ab95 367364 1a474a 0c2129',
            'fffbe8 efe0b0 c0a470 745a48', 'fff4b8 ffd45c cc8c30 744c28',
            '3cbcae', 'ff9c54'),
        /* Gold leaf, new leaves, rose quartz, deep ice: four other irises, behind lashes of brass. */
        final: from(
            'eafff8 8ff5ea 2fa8c8 1c4a9a', 'fffce4 ffdc78 d09434 743c24',
            'fff3c4 ffb63d e85e5a 8a1a58', 'f0ffe0 a4f088 3ca474 1c4c5c',
            'fff7e2 ff9a6a 7a6ae8 3a2a90', 'fff0f8 ff94c0 a4449c 401c60',
            'f4ffd0 c8ff6b ff7fd1 8a1f7a', 'f0fcff 98d8ff 5478e0 2a2c80',
            'c4ccff 8f86ff', 'ffe8bc e4a060',
            'ffe7a3 b48cff', 'c8fff0 3cbcac'),
        /* The same programme on the kitchen set: sea-green enamel, chrome, and a tube that glows amber. */
        xl: from(
            'e8b070 b87840 824a28 54301c 2a1610', 'adbfb3 648f7f 316057 1c3f3c 091e21',
            'c8e4dc 86b4b4 4a7480 28465a 142438', 'efdcb6 cea56c 8c6737 583d26 302018',
            '1c3448', '442c1c',
            'fff0b0 e0b050 a06c28 5c3a18', 'efefef afb8c7 6d778e 384158',
            'd8b48c 8c5a3c 5a3226 341c1c', 'e3aea0 9e4f43 65292f 3b171e',
            'fbfff2 d6eadc 9cbcb8 5e8290 33495e 182234', 'fffef3 f9e3b7 d4b079 a0734a 603f32 2c1a1c',
            '8a7aa8 5c4c7c', '66897f 365b58',
            'c8503c', '297daf')
    };
});
