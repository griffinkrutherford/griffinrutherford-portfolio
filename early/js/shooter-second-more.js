/*
 * The second set of colors for the small bosses and for the bosses of the worlds that came later; see shooter-second.js, which joins them.
 * Shade for shade they are as light as the first ones, so nothing can flash that did not flash before. Where a color is the rule of a
 * fight (the two inks, the lamp that is lit, the painter's five paints) it is left out.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterSecondMore = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    /* Two lists of the same length, color for color. */
    const from = (...pairs) => { const o = {}; for (let i = 0; i < pairs.length; i += 2) { const a = pairs[i].split(' '), b = pairs[i + 1].split(' '); a.forEach((c, n) => { o[`#${c}`] = `#${b[n]}`; }); } return o; };
    return {
        /* The winter season: a fish of plum and rose, a cape of green baize, and all the brass has been silvered. */
        b2: from(
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f0f6fe c9dfff a3b6d6 6d7d9b 3d4865 23293d',
            'fdf6cc b4e4b0 62bc9c 36868a 285470 1c3050', 'fef3f0 fecbcc f68ca4 ba5b85 823168 50194d',
            'ffb098 f0564c b8284c 701c48 3c1238', '6ad7ab 089d7d 076f5f 00463f 022826',
            'a8c8f8 5880d0 304c9c 1e2c68 121a40', 'f6bb76 b17435 7d4101 532400 371100',
            'f8a898 a8582c', 'e5a9df 7a62a2'),
        /* A paper lantern of a jellyfish, lilac by night. */
        bell: from(
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'f8f4ff efe9fc cec2ef 9081c5 54498d',
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'fff0f2 f7c2cc ce768e 914063 542445',
            '101a3c a8ece0', '2d1325 f9d6dc',
            'dcb894 c49874 a87c64 805850 543c48', 'c4b7e9 a498d6 8c7bbd 6357a1 433b72',
            '8c3c5c 6c2c5c 805838', '64469c 423789 804c90'),
        /* A sea urchin of old glass, green outside and gold within. */
        urchin: from(
            'fff0f4 ffb8c8 e8708c a03c70 581f54', 'd9faf3 89dace 49a4a8 266880 163952',
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'fff7d6 f3ca76 be843d 82502f 4b2e26'),
        /* Copper scales gone green, a coral crest. */
        eel: from(
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'ffecf0 edc5cf bf7d97 88466f 54224e',
            'fff0f4 ffb8c8 e8708c a03c70 581f54', 'e2fae5 9adaaf 57a584 2f6a67 193a43',
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'fff4e4 fce9d4 edbf9b b57c68 724651',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'dcfcf4 ace8de 6dc4be 348795 1c4d68 122b44',
            '4c8c94 dcb894 c49874 a87c64 805850 543c48', 'b16f82 e5b580 d78f6f a67989 795b4c 533b4f',
            '74688c', '477578'),
        /* A dragon for the winter street: ice where it was gold, and moss where it was rose. */
        lanterns: from(
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'edf7fd bde2ff 81baf2 537eb7 2c477f 1d2750',
            'fff2a0 ffc050 e07040 883848', 'b0fff9 63dbef 359ac4 16558c',
            'fff0f4 ffb8c8 e8708c a03c70 581f54', 'd3feda 81dea6 3ca97c 016e54 053e33',
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'fef5ee fec3a2 d67654 9c3d30 68161f',
            'f0c8a0 c89878', 'bcd0f1 96a2c3'),
        /* A shell of rose and pearl. */
        clam: from(
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'fff0f2 fde6ea f5b8c3 c7708a 84385c',
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'fff0ff e6c3f6 af7ad5 7446a2 43266c'),
        /* A box of sea green, a jester in midnight blue. */
        jack: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '2d0f32 fce4ea da9eae 944f76 582451',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'a7e6dc 5bb4b3 318090 1c4f6a 122b43',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'faf5e4 e9dcc0 c5b293 8a7965 514646 2e2732',
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'f8f4ff efe9fc cec2ef 9081c5 54498d'),
        /* Walnut and silver. */
        metronome: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '0c1d2f c6f3ea 65bcb9 286e84 163a54',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f3f5fe d8dded acb4ce 727a9f 3f466d 232748',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'edd0f9 c393e1 9460be 5e368c 321c57'),
        /* Painted for the evening show: plum and mint, with silver studs. */
        wheel: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '2b122d fde3e7 e499aa 9d4b6c 582647',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f3f5fe d8dded acb4ce 727a9f 3f466d 232748',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'edd0f9 c393e1 9460be 5e368c 321c57',
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'f0fff0 d3f4da 96d7ad 4e987e 285a5b'),
        /* He has borrowed the other coat: green, with trousers of rose. */
        stilts: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '2d0f32 fce4ea da9eae 944f76 582451',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'f9d0d7 de8fa2 af5b79 763255 3f1b3b',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f7f3ff e1d9f7 bbade2 8173b8 4b407f 2b2351',
            'fffdf0 ffe9c4 f0bf90 b87a78 6c4474', 'f0fff0 d3f4da 96d7ad 4e987e 285a5b'),
        /* The nib is silver; the inks stay what they are, for they are the rule of this world. */
        pen: from(
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f3f5fe d8dded acb4ce 727a9f 3f466d 232748'),
        /* Their gloves and faces by moonlight; the colors of their clothes are the rule. */
        partners: from(
            'fffdf2 f6e8cc dcc49a a8845c 6c4c44', 'eef8ff d9ecfc a0ccf4 5f8bd2 364f9b'),
        /* A handle of green glass on a silver plate. */
        stamp: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '221240 f8e3fc cb9ce6 8150ad 46286f',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a', 'f3f5fe d8dded acb4ce 727a9f 3f466d 232748',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'a7e6dc 5bb4b3 318090 1c4f6a 122b43'),
        /* It has read itself blue, and the books are bound in other cloth. */
        worm: from(
            '141644 c8f0ff 6fb4f0 3464b8 1f3278', '151d23 d2f0e0 7ebaa2 516c61 2c3a40',
            'e8ffa0 a8d850 5c9838 2c5430', 'ebf7ff a3cdf4 5d89d1 31468f',
            'fffdf2 f6e8cc dcc49a a8845c 6c4c44', 'fff4e4 fce6d0 edbe9a b67d68 744752',
            'ffd0c0 ff8070 d83a4c 8c1c48 4c1038', 'cbe493 8bb25c 558141 2f5232 192d28',
            'd8fff4 7fe0d4 3a9cb0 24608c 1c3464', 'ffecf0 edc5cf bf7d97 88466f 54224e',
            '7cb840 10281c', '88a9dd 172144',
            'dcb894 c49874 a87c64 805850 543c48', 'acbee4 87a1d4 6587b2 4b6288 364164',
            '6ca83c 588f38 4c8436 447838 3a6a34 346030', '539beb 4382d2 3b76cb 396bb8 395e9f 37548f'),
        /* A copper can with a silver rose. */
        can: from(
            '502820 985020 fff6c0 ffd45c e09830', '222e67 4160ab ebf7ff beddf8 7eaae2',
            'e8fff4 94d8c0 4c9c94 285c70 182c4c', 'fff4e4 efc19e bb816a 764952 3b233f'),
        /* A house of slate, and the snail itself the color of plums. */
        snail: from(
            'ffe8b8 e0ac68 a86c40 683c34 38202c', 'e7eaf7 adb5cf 71799e 3e466c 202546',
            'f0ffc0 b8e060 5ca83c 2c6c3c 183c34', 'fff0ff e8c6f7 b581d8 7849a6 43266c',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'fef4d0 efc571 c4893e 855230 492c26'),
        /* They open golden, on stems of violet. */
        trio: from(
            'f0ffc0 b8e060 5ca83c 2c6c3c 183c34', 'f8f4ff d7cdf3 9d8dcf 62569d 382e63',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'fef4d0 efc571 c4893e 855230 492c26',
            'ffe8b8 e0ac68 a86c40 683c34 38202c', 'd3f1e1 87c1a9 5a8272 394b4b 1f2930',
            '0c1c20', '1a162f'),
        /* Dressed for autumn: a green coat and a straw hat with a blue band. */
        crow: from(
            '283478 c8d8ff 7c94f0 4458b8 141a44', '24402d c9e28f 7aa550 3e6a39 11211d',
            '502820 985020 fff6c0 ffd45c e09830', '39303a 706154 faf5e4 e5d8bb b7a485',
            '643844 ffe4c0 dca070 a0644c 361e34', '3c4268 e4e8f5 a4acc8 697196 202445',
            'ffe8b8 e0ac68 a86c40 683c34 38202c', 'fde4e8 e9a2b2 b45f7c 733154 3e1a3b',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'eaf6fe a5cff5 6b97d8 3e5ba6 222f68'),
        /* Silver arms and candles of beeswax; the flames burn blue. */
        candles: from(
            '502820 985020 fff6c0 ffd45c e09830', '222e67 4160ab ebf7ff beddf8 7eaae2',
            'fffbe8 f4e0b4 d0a878 94685c 543c4c', 'fff8d8 f9e0a3 dba655 9c6635 5f3a2a',
            'f0f0ff b8bcd8 7c80a8 4c4c78 28284c', 'ffecf0 e4b0be b36e8d 793a66 451b43'),
        /* A cage of jade, lined with violet. */
        lift: from(
            '283478 c8d8ff 7c94f0 4458b8 141a44', '5c2653 f2cfd7 c7869e 8d4a72 311035',
            '502820 985020 fff6c0 ffd45c e09830', '173741 316d69 e4fbe7 ade6bc 6ab691',
            '643844 ffe4c0 dca070 a0644c 361e34', '3c4268 e4e8f5 a4acc8 697196 202445',
            'fffbe8 f4e0b4 d0a878 94685c 543c4c', 'f8f4ff e6def8 b5a7df 7668af 453a76',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'fef4d0 efc571 c4893e 855230 492c26'),
        /* One wire of copper, one of sea green. */
        slinky: from(
            '283478 c8d8ff 7c94f0 4458b8 141a44', '2f3d42 b4e2cc 67a58e 4c655d 171f25',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'fff3e2 efc19e c3886d 835156 462a43'),
        /* Pipes of brass on a case of painted blue. */
        organ: from(
            '502820 985020 fff6c0 ffd45c e09830', '2b3154 596188 f2f4fe d3d8ea 9ea6c3',
            '643844 ffe4c0 dca070 a0644c 361e34', '2d4185 d7ebfc 84b0e5 4d72bb 1a2251',
            'c8d4e8 8494b8 4c5880 262c50', 'f5ce7d c3883e 7e4e2e 422825',
            'fff0fa ffb4e0 f060b4 a42c80 541c54', 'dafbf4 87d9cd 48a3a7 24657e 15364f'),
        /* Sandstone while it sits, and rose once it wakes. */
        gargoyle: from(
            '123448 206878 e8fff8 98f0d8 48b0a8', '4d2142 954466 fff0f2 fad7dd da899e',
            '502820 985020 fff6c0 ffd45c e09830', '222e67 4160ab ebf7ff beddf8 7eaae2',
            'f0f0ff b8bcd8 7c80a8 4c4c78 28284c', 'f7f1de cdbc9d 92816a 5b4e4a 302934'),
        /* Bronze blades, handles of sea green. */
        scissors: from(
            '381444 ffe0f4 f490c8 b84898 6c2870', '10253d c4f2e9 67beba 2f7c8d 1a4863',
            '502820 985020 fff6c0 ffd45c e09830', '342b5e 6659a1 f7f3ff ddd4f5 ad9ed9',
            'c8d4e8 8494b8 4c5880 262c50', 'f5ce7d c3883e 7e4e2e 422825'),
        /* Green velvet, golden pins. */
        cushion: from(
            '123448 206878 e8fff8 98f0d8 48b0a8', '4d2142 954466 fff0f2 fad7dd da899e',
            '381444 ffe0f4 f490c8 b84898 6c2870', '152723 ddf0b2 97bc64 527e40 2b4c31',
            'c8d4e8 8494b8 4c5880 262c50', 'f5ce7d c3883e 7e4e2e 422825',
            'f0ffc0 b8e060 5ca83c 2c6c3c 183c34', 'f8f4ff d7cdf3 9d8dcf 62569d 382e63'),
        /* Blue cloth, copper teeth. */
        zipper: from(
            '381444 ffe0f4 f490c8 b84898 6c2870', '181f4d d8ecfc 87b3e7 4d72bb 2d4084',
            '502820 985020 fff6c0 ffd45c e09830', '173741 316d69 e4fbe7 ade6bc 6ab691',
            'c8d4e8 8494b8 4c5880 262c50', 'f5cca9 c1866c 7b4c54 3f2641'),
        /* Rose thread on ebony. */
        spool: from(
            '123448 206878 e8fff8 98f0d8 48b0a8', '4d2142 954466 fff0f2 fad7dd da899e',
            '643844 ffe4c0 dca070 a0644c 361e34', '3c4268 e4e8f5 a4acc8 697196 202445',
            'c8d4e8 8494b8 4c5880 262c50', 'f5ce7d c3883e 7e4e2e 422825'),
        /* A brass lamp with a cool, blue light. */
        spot: from(
            '606898 e8ecff a0a8d0 383c68 1e1e40', '945f33 fcecbe d7a04f 5a3729 301d1d',
            'fffff0 fff0a0 ffd060 d08840 703c30', 'eef8ff e1f1fd b9daf7 6e9ada 30468d'),
        /* Sailcloth, with green cord. */
        bags: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0e1f34 a1e4d9 4da7aa 276c83 18415b',
            '382830 684838 ffe8c0 d8b080 a07850', '262a4c 454d74 e7eaf7 aeb6d0 767ea2',
            '606898 e8ecff a0a8d0 383c68 1e1e40', '945f33 fcecbe d7a04f 5a3729 301d1d'),
        /* Carved of cherry, dressed in moss and gold. */
        puppet: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '12221e c8e18d 7ca651 436f3a 26442e',
            '403844 807060 f0ecc8 c8b890', '503146 9b655f fce8d2 e2af8d',
            'ffe0b8 d89c68 985c44 5c3440 301c30', 'fcdde2 e093a6 a35070 652b4d 361736',
            'e0fff8 80e8d8 38a4a8 205c78 142c4c', 'fff8d8 f5d285 c58a3e 7a4b2e 3d2524',
            'fffff0 fff0a0 ffd060 d08840 703c30', 'f8f4ff f2edfd dbd1f4 9f8fd0 4c4180',
            'f0ac68', 'e6a9b8'),
        /* The small bosses of the later worlds. */
        /* A night heron of a pelican: blue, with a violet bag. */
        pelican: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f9fafe d5e6fe 96bbe3 537c9e 0f3d55',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'f8f1fe d9c1fd a68de6 6253a7 262159',
            'fff8c8 ffd46c e09038 905028 401c24', 'fcf5f7 fdccdf dd87b7 90467b 42163d',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef8f2 f7c69a b98662 79472b 35170c',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fffaa9 decb6a a98a24 6e5102 332000',
            'ffc8b0 f07860 c04050 781c48 340e30', '78e4ea 39aba8 017b72 004a40 00231a',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'c48d83 814d4b 5b2e31 391b20 1b090f'),
        /* Peppermint with plum patches. */
        giraffe: from(
            'fff8c8 ffd46c e09038 905028 401c24', 'd8fff6 9ee8d1 6caf94 306c4d 0a2e17',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'fde0f2 ce9cc5 8c638d 573660 271730',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'eefefe c5ecea 9abfb9 5d7f77 233e36',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9e5 ebcc81 b18b44 724b06 311a00',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fdf2e6 fdbf86 d28b57 934c21 4b1903'),
        /* A green raincoat, and the three in it are gray. */
        meerkats: from(
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'a1fccb 6dbb85 3c7c43 194a06 0d1e00',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'e2e7fd 9eabcc 60718e 2f445c 111f2b',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f9fbfe d2e6ff a3bacf 627b8d 243c48',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'c38e7c 804e44 5b2e2b 3a1b1c 1b0a0c',
            'ffc8b0 f07860 c04050 781c48 340e30', 'f3d172 c09437 946405 5e3900 301700',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf5f3 ffceca e8868d 9c4356 4a1227'),
        /* A blue one, for the other pool. */
        flamingo: from(
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'eef4fd a2d0fd 4ca3dd 02668d 002d3d',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffdd0 f2e5a8 cab67b 8f743e 4f3400',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde6e0 fc9285 b55254 7b1c2f 360716',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'ac8fc2 675283 41345f 24203e 0d0d1e',
            'fff8c8 ffd46c e09038 905028 401c24', 'fcf5f7 fdccdf dd87b7 90467b 42163d'),
        /* A copper bucket. Its tenant is violet. */
        bucket: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fdf8f4 fec398 c48159 824123 3a1409',
            'ffc8b0 f07860 c04050 781c48 340e30', 'e7c9ff b188e7 7a5db9 463189 1b1646',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'eefefe bdeeec 92c0ba 558077 1b3f35'),
        /* A pink judge on a dark chair. */
        heron: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff7f9 febed2 c8789d 803b66 36122e',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffaf4 feddd6 e0a8bc 8c6d95 35355a',
            'fff8c8 ffd46c e09038 905028 401c24', 'dbfdff 7febe7 45b2a7 006d5e 002e23',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'ac8fc2 675283 41345f 24203e 0d0d1e',
            'ffc8b0 f07860 c04050 781c48 340e30', 'c4d3fe 719aed 366eb8 034374 001f35',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'c1f0f9 85b4b8 4b7878 1c4946 09211e'),
        /* Rose gold, and something with blueberries. */
        whisk: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef8f6 fdc1b4 c0807a 7c4244 35161a',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fbfafe e6e1fd b4b1f1 6e73ae 2b3664',
            'ffc8b0 f07860 c04050 781c48 340e30', '78e4ea 39aba8 017b72 004a40 00231a',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'bf8ca3 7a4e68 532f4a 321c31 160b18'),
        /* The rare blue one, in a green boat. */
        lobster: from(
            'ffc8b0 f07860 c04050 781c48 340e30', 'c1d4fd 629cf1 1e70bb 01446d 002031',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'eefef5 bff0cc 99c19a 618058 2b3e1a',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fee8cf e7a05c a85e21 6d2e00 330c00',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'fedff3 ca9ec1 896589 54385c 25182d',
            'fff8c8 ffd46c e09038 905028 401c24', 'fcf5f7 fdccdf dd87b7 90467b 42163d'),
        /* The good service: plum, jade and gold. */
        dishes: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fcfafd ebdfff bdafe7 7872a6 35345f',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffeb9e d2aa40 946a00 5b3a00 291500',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fdf4f6 feb6d3 c773a2 833b70 3c1438',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'c9ffef 82ddbb 5aab83 236c41 05310f',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fdf6f4 febdaf d46e66 923139 450c19',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'effcfe a8d8dc 6b9999 2e5b57 0a2320',
            'ffc8b0 f07860 c04050 781c48 340e30', 'a1e593 77a951 58780b 3b4602 1e1f00'),
        /* A dark easel, and a red evening behind a blue pear. */
        easel: from(
            'ffe4c0 d8a070 98644c 5c3840 281828', 'e6e6fc a2a9d9 626f9b 2f4268 101e32',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fefaf8 feded1 ddac9f 9a6d65 542f2e',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde6e0 fc9285 b55254 7b1c2f 360716',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'f5f8fd aad0fd 4691cf 075881 002536',
            'fff8c8 ffd46c e09038 905028 401c24', 'fff3fa fec9f3 c790c8 7c5088 351d43',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef9eb e9cc93 ae8b58 714b1c 311a03',
            'ffc8b0 f07860 c04050 781c48 340e30', '74e9c3 41ae81 147d4b 004c1c 022401'),
        /* A brass tube with the last of the green in it. */
        tube: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef9ee f1c98c b58852 774915 341801',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', '91fed0 5cbd89 287e45 034b0c 081e00',
            'fff8c8 ffd46c e09038 905028 401c24', 'f9f5fd e3d2ff aa98dc 615898 24224b',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fdf9fb fedbef cfaec6 8b6f88 463249'),
        /* A yellow bowl. None of the fruit is ripe any more. */
        fruit: from(
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fdec8b c9ad4d 8f6c02 583c00 271500',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fdf6f4 fdbdb4 d96a6b 952c3f 47081d',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'b5f3fe 4bb9c3 0c7b7c 014844 011e1a',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf4fa fec9f4 ca8dcb 7f4e8c 371c46',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'c4f3d8 8db598 58785a 304829 16200e',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f7fbfd c0ebfc 92beca 537f86 153f42'),
        /* Navy, with a yellow snowflake. */
        mittens: from(
            'ffc8b0 f07860 c04050 781c48 340e30', 'c4d3fe 719aed 366eb8 034374 001f35',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffbe5 f9e49f d1b473 957235 513200'),
        /* The black sheep of the family, in a red sweater. */
        sheep: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fbfafe e6e1fe b4b3de 71759c 2f3756',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fef4f3 feb9b5 db6b75 982f4a 490923',
            'fff8c8 ffd46c e09038 905028 401c24', 'e6fafe 95e7ee 5dafaf 0e6c67 022d28',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'b49573 755538 53341e 351e12 190b06',
            'ffc8b0 f07860 c04050 781c48 340e30', 'e5d574 b59936 8a6907 583c00 2c1900'),
        /* A blue-gray cat. The wool is green. */
        cat: from(
            'fff8c8 ffd46c e09038 905028 401c24', 'f4f7fd c3dbff 86a5c7 426480 0f2a39',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'd2ffda 93dd8f 72aa55 466901 232d00',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffaee f8e2b8 ceb38d 907352 4e331a',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'fedff3 ca9ec1 896589 54385c 25182d'),
        /* It has gone violet, to match nothing. */
        chameleon: from(
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fbf6fe e0c0fd 9e7cd2 5c4496 231a4b',
            'fff8c8 ffd46c e09038 905028 401c24', 'dbfdff 7febe7 45b2a7 006d5e 002e23',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'd3ebfe 85b2cb 47778a 114857 032127',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fef797 e1cc60 ba9826 7a5a06 3a2500',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde6e0 fc9285 b55254 7b1c2f 360716'),
        /* Pistachio, blueberry and a layer nobody can name. */
        cake: from(
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'd2ffda a2d99e 7ca768 4b6825 232d00',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fafafe e1e3fd aab4ec 6577a8 24385f',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'fde4db f58e78 b35049 791b27 360712',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fdf4f6 fdb6d3 cb70a4 873872 3e1139',
            'fff8c8 ffd46c e09038 905028 401c24', 'fef5eb fed1aa de9056 984b19 4b1600',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9e8 e6cc9b aa8c60 6d4d26 2f1b07',
            'ffc8b0 f07860 c04050 781c48 340e30', 'c0d4fe 679ceb 2870b6 04446c 002032',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'bf8f86 7c504d 573033 361c21 190a0f'),
        /* A mustard jacket with a green tie. */
        chair: from(
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffeab1 d5a94e 996700 5e3800 2b1300',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff7fc ebc4e3 a786a7 644a6a 271b2e',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'b2f3fe 72b7bd 357b7b 064b47 02221e',
            'ffc8b0 f07860 c04050 781c48 340e30', '7fe7c5 4dac83 257c4e 024c1d 052303',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f9fbfe d3e6fe 9dbbd5 5c7c92 1d3c4c',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf5f3 fdcec8 ed8483 a2404e 4e0e22'),
        /* A pink elephant. The mouse is green, and heavier than ever. */
        seesaw: from(
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffe4eb ea96ba a35983 682958 2b0e28',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'e8ffef a4ddab 6f9c68 3c5c25 172302',
            'ffc8b0 f07860 c04050 781c48 340e30', 'd0d0fe 8c95e7 5669b5 203e81 031d40',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffdd0 f2e5a8 cab67b 8f743e 4f3400',
            'fff8c8 ffd46c e09038 905028 401c24', 'e5fbff 7ee9f3 41b2b3 0e6c67 002d28',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fff2e4 fcbf88 cd8d5f 8e4e29 491c08'),
        /* A gold car and a violet car. It was still nobody. */
        bumpers: from(
            'ffc8b0 f07860 c04050 781c48 340e30', 'eed368 bd9626 8f6705 5a3b04 2e1800',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fae4ff d19aef 885eb1 4f2f7f 1d123a',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'f2f9fe 8cd6fe 3996b8 095b6e 00262d',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fefaf8 feddd6 e3a9a3 a06a6a 572c32',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef8f2 edc8a8 af896f 704a36 301a11',
            '8c98cc 4c5890 303864 1e2046 0c0c24', '72a492 386450 1e422d 142818 071107',
            'fff8c8 ffd46c e09038 905028 401c24', 'dbfdff 7febe7 45b2a7 006d5e 002e23'),
        /* Blue ducks on a green rail. */
        ducks: from(
            'fff8c8 ffd46c e09038 905028 401c24', 'f3f7fd bcddfd 53aae4 06688f 012b3a',
            'ffc8b0 f07860 c04050 781c48 340e30', '85e7be 55ac7d 317c48 0b4c11 0a2300',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fff6f1 febea4 d37156 923329 460c10',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fdf9fc ffdaf7 ceadce 8a6f91 44324f',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef9eb e9cc93 ae8b58 714b1c 311a03'),
        /* Brass and burgundy. It takes the same coins. */
        turnstile: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef9ee f1c98c b58852 774915 341801',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffe5e3 f79397 b05464 75213d 320a1c',
            'fff8c8 ffd46c e09038 905028 401c24', 'd7fff6 8bebcf 5ab290 196e48 012e14',
            'ffc8b0 f07860 c04050 781c48 340e30', 'ccd1fd 8497e7 4e6bb4 143f80 001e3d',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fff6ed fec088 ca7836 8a3c00 421300',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'bb8cab 764f6f 4f3050 2f1d34 140b19'),
        /* Matcha, to go, with a violet tie. */
        runner: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'edfff2 c8eecc a1bf9c 687e5a 303d1d',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'c5f6ab 95b669 657824 414604 201e00',
            'ffc8b0 f07860 c04050 781c48 340e30', 'e7c9ff b188e7 7a5db9 463189 1b1646',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'c88c77 854c40 5f2c28 3c191b 1d090c',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'effcfe a8d8dc 6b9999 2e5b57 0a2320'),
        /* A gray bear in a red hammock. */
        hammock: from(
            'ffe4c0 d8a070 98644c 5c3840 281828', 'e0e8fe 98acd2 597293 274461 0c1f2d',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fdf6f5 ffbcb8 d46d76 903148 440c22',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'ffe893 caa647 916701 593902 281500',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f1fdff bdedf1 90c0c0 53807c 183f39',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fef2e4 f8c18f c98f66 8a5130 461e0d',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'b78fa8 72516c 4c324d 2e1e32 130c18'),
        /* A pink cloud at sundown. The boots are blue. */
        cloudlet: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef8fa febcdd ba7ea5 74426b 2f162f',
            'fff8c8 ffd46c e09038 905028 401c24', 'f4f7fd c3dbff 66a6ea 01659e 002a40',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fff5ba e4ca74 ba9743 7f5800 3d2400',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'ac8fc2 675283 41345f 24203e 0d0d1e',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fee7ce e3a264 a4612b 6c2f02 320e02',
            'ffc8b0 f07860 c04050 781c48 340e30', '89e6c6 57ab86 307b51 054c1e 082306'),
        /* A blue rooster on a copper arrow. */
        rooster: from(
            'ffc8b0 f07860 c04050 781c48 340e30', 'c4d3fe 719aed 366eb8 034374 001f35',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fff6de f1c46a b9842b 7a4b00 391c00',
            'fff8c8 ffd46c e09038 905028 401c24', 'fff5f0 fdcfc1 e78877 9e4442 4c121a',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'ebfffd b6f0e6 8cc2b3 518170 19402e'),
        /* Dark wood, and flowers from another garden. */
        press: from(
            'ffe4c0 d8a070 98644c 5c3840 281828', 'dce9fe 91aed1 537491 20465e 08202b',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'e3f7fe 73daef 39aab6 046a6e 012f2e',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'ffe5c8 e29b57 a55c1e 6b2d00 330c00',
            'fff8c8 ffd46c e09038 905028 401c24', 'fef4fa fec9f3 cd8bcf 814c90 381a48',
            'ffc8b0 f07860 c04050 781c48 340e30', 'd8cefd 9b90ea 6465b9 303987 0d1a44',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9e5 ebcc81 b18b44 724b06 311a00',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'dcfff9 8fdbc9 529983 195e44 042816',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fefaf8 feded1 ddac9f 9a6d65 542f2e'),
        /* One in green with red hair. The other one still has the idea. */
        twins: from(
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', '94fcd9 5dbc92 267d4f 024a1c 041f03',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fef9fb ffdaef d3acc8 8e6e8c 48314c',
            'fff8c8 ffd46c e09038 905028 401c24', 'fef5f2 fecfc4 f28178 a63c45 510a1d',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffe9bb d3a864 976727 603704 2d1200',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fbf7af dccc7e b2994e 7a5a00 3a2501'),
        /* A copper whale. The stars are green. */
        whale: from(
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffe6d9 e89d7f a65d4a 6f2b23 310e0e',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fcfafd ebdfff bcb1dc 78749b 353656',
            'fff8c8 ffd46c e09038 905028 401c24', 'dcffeb 9bebb3 70b174 3a6c2b 172d00'),
        /* A mint horse with a red saddle and a blue mane. */
        rocker: from(
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'c9ffef 8bdbbd 62a986 2c6b44 0b3012',
            'fff8c8 ffd46c e09038 905028 401c24', 'f4f6fc c7dafe 73a4e6 25649c 012a43',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde6e2 fc918d b5515b 7a1c37 350719',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'f2e2ff b6a3d3 766a97 433d67 1b1b32',
            'ffc8b0 f07860 c04050 781c48 340e30', 'f3d172 c09437 946405 5e3900 301700'),
        /* It is autumn, and it has been trimmed for that. */
        poodle: from(
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fff6f1 febf9e d1724e 913420 460d0b',
            'ffc8b0 f07860 c04050 781c48 340e30', 'bcd5ff 6d9ed8 3672a3 014567 01202f',
            '8c98cc 4c5890 303864 1e2046 0c0c24', '72a492 386450 1e422d 142818 071107',
            'fff8c8 ffd46c e09038 905028 401c24', 'dbfdff 7febe7 45b2a7 006d5e 002e23'),
        /* The green one, from the kitchen. */
        phone: from(
            'ffc8b0 f07860 c04050 781c48 340e30', '85e7be 55ac7d 317c48 0b4c11 0a2300',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fffaf4 fddfc5 e1ac87 a16b4f 5a2c1a',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'b48dbc 6e507e 47325c 291e3c 100c1e'),
        /* A red box. All the letters are blue. */
        mailbox: from(
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fdf5f2 ffb9b0 d66f6f 943443 470c1f',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f8fbfe d3e6fe 92bce1 4f7d9c 093d53',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'daf9ff 87d8e0 56a8a9 0a6b66 022f29',
            'fff8c8 ffd46c e09038 905028 401c24', 'f8f5fe dbd4fd 9e9be0 575b9a 1c244c',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'c4f3d8 8db598 58785a 304829 16200e',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'a69977 69593b 4a381e 2f2111 160d05',
            'ffc8b0 f07860 c04050 781c48 340e30', 'dfd86c b09b27 866a00 553d00 2a1a01',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fef7ef f4c398 b4815d 78462a 381a0d'),
        /* Pink, with something violet in the glass. */
        level: from(
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf5f6 feccdb e086b0 934676 431539',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'f9f6fe d5c4fe 8f82cc 4f4a8f 1b1e46',
            '8c98cc 4c5890 303864 1e2046 0c0c24', '6aa691 2f654e 17432a 102915 061105'),
        /* Black wood and green sand. */
        hourglass: from(
            'ffe4c0 d8a070 98644c 5c3840 281828', 'eae5fe aaa6d7 6a6d9a 384068 151d32',
            'fff8c8 ffd46c e09038 905028 401c24', 'dcffeb 9bebb3 70b174 3a6c2b 172d00',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fee4ef d79fc0 926286 5a3358 241327'),
        /* A green sofa. The movers have changed shirts. */
        sofa: from(
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'cdffe3 94dba9 6ea972 3d6a30 192f01',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fee7ce e3a264 a4612b 6c2f02 320e02',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fdf5fe e7bdfe a07dc5 5f468a 251b44',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fefaf8 feddd6 e3a9a3 a06a6a 572c32',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'd7eafe 84b0d4 457693 08485f 00212b',
            'ffc8b0 f07860 c04050 781c48 340e30', 'ecd373 bb9736 906600 5b3a01 2f1800',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf4f7 feccdf e184b8 94437e 43143f',
            '8c98cc 4c5890 303864 1e2046 0c0c24', '6ca3ad 2a6468 064243 032927 01120f'),
        /* A blue hive. The bees are used to it. */
        skep: from(
            'fff8c8 ffd46c e09038 905028 401c24', 'f1f7fe b7defe 5eaad7 00688a 012b37',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef8f2 f7c69a b98662 79472b 35170c',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'c08aad 794d72 512e52 311c36 150b1b',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'b7f5de 80b79c 4b7a5d 234a2b 10220e',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fdf79f e0cc6b b79836 7a5a00 3a2501',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'fee3da f0917c ae534d 762129 340a13',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'dbfffc 82ddce 439a87 015f48 022819',
            'ffc8b0 f07860 c04050 781c48 340e30', 'ddccfe a28ee8 6b63b8 383786 131944'),
        /* A dark goat in a violet hat. */
        goat: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fafafe e1e3fd adb5df 6a779d 293956',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'fee2db e8968b a75a5a 712b35 36101a',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf4fe edcefe b891e1 6e529e 2b1e50',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fef9eb edcb8b b18a50 744a0f 331900',
            'ffc8b0 f07860 c04050 781c48 340e30', '7fe7c5 4dac83 257c4e 024c1d 052303',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'bf8ca3 7a4e68 532f4a 321c31 160b18',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fafdb2 d9cf77 a08b32 675001 2f1f00',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'e4f7ff 81d8f0 4ba8b8 0e6971 002f30'),
        /* A rust-red shell, and the chapel is blue. */
        tortoise: from(
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fff4f0 febba6 d17464 913937 461017',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fef8df e8c97f ac863f 724b05 351c00',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f8fbfe d1e7fd 8ebddf 4b7e9a 033e51',
            'ffc8b0 f07860 c04050 781c48 340e30', '89e6c6 57ab86 307b51 054c1e 082306',
            'fff8c8 ffd46c e09038 905028 401c24', 'fdf4fa fec9f4 ca8dcb 7f4e8c 371c46',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'ac8fc2 675283 41345f 24203e 0d0d1e',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fbec94 c7ad58 8e6c09 573c02 271600'),
        /* A pink mop and a yellow bucket. */
        mop: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fef9fb fedbeb dfa7ca 98698f 4f2c4f',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffeba0 cfab4d 936a07 5a3a01 281500',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'd3ebfe 85b2cb 47778a 114857 032127',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'e7fef7 a7dac5 6e9a83 365b42 122314',
            'ffc8b0 f07860 c04050 781c48 340e30', 'ddccfe a28ee8 6b63b8 383786 131944'),
        /* Last year's: the wire is violet, the bulbs are not agreed. */
        lights: from(
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'faf6fd dac2fd 9482c5 544a89 1f1e42',
            'fff8c8 ffd46c e09038 905028 401c24', 'dbfef1 84edbe 57b47e 1c6f34 032f01',
            'ffc8b0 f07860 c04050 781c48 340e30', 'bdd5fe 5d9ee9 1472b3 044567 00202f',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde6e2 fc918d b5515b 7a1c37 350719',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fef4cc ecc76a c29438 835600 3e2301',
            '8c98cc 4c5890 303864 1e2046 0c0c24', '62a4b0 1b656b 034243 002927 00120f'),
        /* A blue iron on a rose cover. */
        ironing: from(
            'ffc8b0 f07860 c04050 781c48 340e30', 'c0d4fe 679ceb 2870b6 04446c 002032',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fff4f6 fdb6d3 c276a0 803e6e 3a1536',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9ec e9cb9c ad8b62 6f4c28 301a09',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'edfff7 bfefd7 97c1a5 5d8063 263f24',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'c98b7b 854b44 5f2c2c 3c191d 1d090d',
            'fff8c8 ffd46c e09038 905028 401c24', 'f9fca8 e7dc7a b8a13e 785d01 352401'),
        /* Four poses in other colors. It does not like those either. */
        strip: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f7fbfd c0ebfc 92beca 537f86 153f42',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fdf5f2 fdbbac d1736b 91383e 46101b',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'cdffe3 94dba9 6ea972 3d6a30 192f01',
            'fff8c8 ffd46c e09038 905028 401c24', 'f6f6ff d4d6fe 919de8 485da0 11264f',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'ffe895 c7a653 906807 593900 291400',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fde5eb ef93bb a75684 6c255a 2d0d29',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'f3f8fe 9cd3ff 4794bf 065a76 002631',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'f8e0fd bda1ce 7d6893 493b64 1f1a31',
            'ffc8b0 f07860 c04050 781c48 340e30', '7de6d8 44ab97 0c7c62 054b34 002311',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'b49573 755538 53341e 351e12 190b06'),
        /* A yellow projector, from the seventies. */
        slides: from(
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9e5 ebcc81 b18b44 724b06 311a00',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'ca8a80 864b49 5f2b30 3c1920 1c090f',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fee3fa d59bdc 8e5fa0 553070 211233',
            'ffc8b0 f07860 c04050 781c48 340e30', '7fe7c5 4dac83 257c4e 024c1d 052303',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f1fdff bdedf1 90c0c0 53807c 183f39',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fff4ef ffbb9f d0755d 903a30 461013',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'eef4fe a6cfff 64a1d5 166590 022d3f',
            'fff8c8 ffd46c e09038 905028 401c24', 'e1ffdb b7e794 8dad56 586705 282901',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', '90fbf4 51bbac 0c7d69 044937 011e12'),
        /* Lacquer red and gold. Someone else is in there. */
        screen: from(
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'fde3dd f68d80 b34f51 791b2f 360716',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'f6f6fe c4c6fd 7f8acc 40538e 112345',
            'fff8c8 ffd46c e09038 905028 401c24', 'd8fff3 90ebc9 61b28a 256d43 052e0e',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'ebf5fd 88d5fe 4aa6c8 0a687d 022e35',
            'ffc8b0 f07860 c04050 781c48 340e30', '8ce7ad 5fab6c 3f7b35 264a02 152100',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'ffe8c3 dba55d 9e641f 643501 2f1100',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'fde0f2 ce9cc5 8c638d 573660 271730',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'eefefe bdeeec 92c0ba 558077 1b3f35'),
        /* Red shoes with green laces. */
        taps: from(
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'e47d6d 9c3b3b 711928 480c1d 23030e',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'f9fafe d8e5fd 9eb9de 5c7b9a 1c3c52',
            'ffc8b0 f07860 c04050 781c48 340e30', '84e8b4 56ac73 347c3d 164c00 102200',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'fff9e5 ebcc81 b18b44 724b06 311a00'),
        /* A green frame. They have also changed sides about that. */
        tandem: from(
            'ffc8b0 f07860 c04050 781c48 340e30', '7be8bc 4bad7a 277d44 034d0c 092300',
            'f0ffb8 a8dc70 509c58 245c50 0e2434', 'fdf6f4 fdbeaa d46f5e 923232 460c15',
            'f0e4ff b89cf0 7c5cc0 483080 1c1040', 'ffe7a8 d0a448 956508 5c3700 2b1300',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'b78bc0 704e82 493060 2a1e3f 100c1f',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'effcfe 9fd9df 619a9b 225c58 042420',
            'fff8c8 ffd46c e09038 905028 401c24', 'f4f6fc c7dafe 73a4e6 25649c 012a43',
            'd8fff0 78dcc4 349c9c 1c5c74 0e2440', 'fef4f8 fdb5e0 c075ae 7d3d7a 38153d',
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fefaf7 fdded2 e2aa9b a06a62 582c2c',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'd2ecff 7db2d0 3e788e 044958 012127',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fbf7af dccc7e b2994e 7a5a00 3a2501'),
        /* A dark card. Both of them are in mourning, for the other. */
        royal: from(
            'fffaf0 f6e2c0 d8b088 9c6c64 4c3044', 'fbfafe e3e2fe b0b4e5 6c76a2 2a385b',
            'ffc8b0 f07860 c04050 781c48 340e30', '6ee4f8 1fabb6 117a7b 054946 01221e',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'd88568 934434 6a2320 441317 21050a',
            'fff8c8 ffd46c e09038 905028 401c24', 'fef4f8 fdcbe8 d689c3 894986 3d1843',
            'd0f0ff 78b4f0 4070c0 283c80 121638', 'fdec8b c9ad4d 8f6c02 583c00 271500',
            'f4faff c4d0e4 8490b4 485080 1a1c3e', 'eafeed aedbab 789a69 445a27 1b2204',
            'ffe4c0 d8a070 98644c 5c3840 281828', 'dde9fd 8caed7 4d7497 174663 03202e'),
        /* The night crew has a red one. */
        clapper: from(
            'fffaf0 f0d8b0 c89468 7c4c48 2c1828', 'f0fff8 b0e8d8 60a8a4 38606c 14202c',
            'a8bcec 6478c0 42509c 2a3068 14163c', 'f0b0a0 c06858 8c3c4c 582444 200c20'),
        /* Green wood, and silver instead of brass. */
        gramophone: from(
            'fff4c0 f8c858 c88830 7c4c2c 30181c', 'e8f4ff 98c8f0 5c84c8 3c4c88 181c3c',
            'f0b080 b86440 843c38 54243c 240f24', 'c8e8a0 78a858 48743c 2c4c3c 101c1c'),
        /* The same hats, from another show. */
        hats: from(
            'f0d0a0 b88450 805038 50303c 201424', 'c8d0e8 8088b0 545880 383858 141424',
            'ff9cb0 e04c70 a42c60 641c50 280c2c', 'ffe0a0 e8a048 b06430 703c34 2c141c',
            'a0f0e0 40b8b0 247c8c 1c4c68 0c1c34', 'e0b0ff 9c60d0 683c9c 44286c 1c1034',
            'fff4c0 f8c858 c88830 7c4c2c 30181c', 'e8f4ff 98c8f0 5c84c8 3c4c88 181c3c',
            'f0b080 b86440 843c38 54243c 240f24', 'c8e8a0 78a858 48743c 2c4c3c 101c1c'),
        /* End of the late ones. */
        /* A house of blue spruce with a red-breasted bird. */
        cuckoo: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0d212a aae5ba 5aa986 316d69 1d434a',
            'ffe0b8 d89c68 985c44 5c3440 301c30', 'e0e4f2 a0a8c5 61698f 373e63 1c2040',
            'e0fff8 80e8d8 38a4a8 205c78 142c4c', 'fff4e4 f6cfaf c3886d 764952 3b233f',
            'fffff0 fff0a0 ffd060 d08840 703c30', 'fffdf0 f6efda e2d5b8 a9967a 544847'),
        /* Yellow, for the rain, with a white seam. */
        umbrella: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '151b44 badbf8 6f9bda 4261ac 283978',
            'e0fff8 80e8d8 38a4a8 205c78 142c4c', 'fff8d8 f5d285 c58a3e 7a4b2e 3d2524',
            'ffe0b8 d89c68 985c44 5c3440 301c30', 'f9dee4 d598aa 9b557b 642a59 38143a'),
        /* Copper covers, and the guest is made of lime. */
        cloche: from(
            '403844 807060 f0ecc8 c8b890', '3c3269 7668af eee8fb bfb2e5',
            'd0dcf0 8c9cc4 505c90 282c58', 'f7d5b7 cb8f70 835156 412742',
            'fff0fa ffa8dc f060b8 a83088 50185c', 'ecfacb aece74 77a24e 416d3a 1e362b',
            'fffff0 fff0a0 ffd060 d08840 703c30', 'eef8ff e1f1fd b9daf7 6e9ada 30468d'),
        /* Carry the One. A crab of raspberry in a green pot; an anteater in lilac with a works of verdigris; a violet moose with antlers of mint; and a rhinoceros in crimson. */
        k5a: from(
            'fff0c0 ffb868 f07c40 b04038 401430', 'feebfc ffa9f7 df75d7 9d4197 3d143b',
            'fff8e0 ffdca0 f0a868 b06850 401c30', 'fff6fa fed6e7 fb99c8 af6288 431a2f',
            'e8f8ff 8cc8f0 4080c0 284c88 101c44', 'ebf9ed 92cf9e 318d4d 005a25 002609',
            'ffe0a8 f09058 b04838 5c2030 280c20', 'd8e4ff 80a7fd 3e64c3 1c3268 091533',
            'ffe0b0 d89858 985838 583028 241420', 'a2f2f6 16b7be 097479 004246 001d1f',
            'fffad0 ffd460 d08c30 7c4c28 301820', 'ecfbff 83e7ff 16a9c4 006071 00232b',
            'c8a8ff 7c58d0 4c3498 2c1c60 100a2c', 'ff9e86 ce3604 8a1c00 580600 2a0100',
            'ffb8c8 f04870 b02058 681444 280828', '79dbda 1c9696 026868 023e3f 001a1a',
            'd0dcf0 8c9cc0 4c5884 181c3c', 'e9d9c4 b39872 755420 301a00'),
        coins: from(
            'fff0d8 e8b890 b87870 744868 2c1838', 'f4f0fe ccb8f3 937eba 604d80 28193e',
            'fff8c8 ffd46c e09038 905028 401c24', 'd7fff3 4cf2ce 13b699 056d5b 002e24',
            '8c98cc 4c5890 303864 1e2046 0c0c24', 'cd8887 8f4547 63292b 441316 230506',
            'ffc8b0 f07860 c04050 781c48 340e30', 'b4d8fe 369ffe 0370c1 004279 001e41',
            'fff0f4 ffb8cc e87898 9c3c70 421844', 'fff1e7 fbbf8e e3841e 914e00 442000'),
        offbyone: from(
            'eef0a8 acb850 688040 3a5040 181c2c', 'e9eaff aba8fc 7471b5 494962 1c1b2d',
            'fff4d0 f0cc90 c08c60 74504c 2c2030', 'cafefa 7de2db 3da6a0 2f615e 092927',
            'ffc8b0 f07860 c04050 781c48 340e30', 'e3d499 b79901 816c08 4e4002 261c00',
            'fff8c8 ffd46c e09038 905028 401c24', 'eff8ff b3dfff 23abf5 016698 002a42'),
        wireframe: from(
            '5870d0 3848a0 243078 161c50 6cfff0', 'ca4966 981e41 71082b 4b0119 fce2e5',
            '9cfff0 30d8d0 1880a0 104870', 'ffebc4 eebb46 947115 594100',
            'ffd0f0 ff70c8 c03890 681c60 ffb0e8', 'a0eaee 25b5bc 187b80 004447 3cdde5'),
        /* The family in its winter coats. */
        dolls: from(
            '123848 206858 f0ffb0 a8e870 48b068', '222f68 3d59a4 eef8ff b9daf7 739fdc',
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0e1f34 a1e4d9 4da7aa 276c83 18415b',
            'e0fff8 80e8d8 38a4a8 205c78 142c4c', 'fff0ff ebccf8 b480d8 6d409d 361e5c',
            'fffff0 fff0a0 ffd060 d08840 703c30', 'fff0f2 feeaed f8cbd3 d47f96 773356',
            'fff0fa ffa8dc f060b8 a83088 50185c', 'fff3e2 e9b996 c3886d 885458 422842',
            'ffe0b8 d89c68 985c44 5c3440 301c30', 'dfe4f3 9fa7c5 62698c 373d61 1c203e'),
        /* Plums for gums, and the teeth are gold. */
        teeth: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0e1f34 a1e4d9 4da7aa 276c83 18415b',
            '403844 807060 fffff0 f0ecc8 c8b890', '533228 9c6635 fff8d8 fbe9b8 e2b15f',
            'fff0fa ffa8dc f060b8 a83088 50185c', 'fff0ff ddb4f2 b581d8 7b4ca9 3e2366',
            'fff0a0 ffd060 d08840 703c30', 'eceffa d0d6e8 8f97b7 41486f'),
        /* Half green, half ivory, and what is in it is blue. */
        pill: from(
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0d212a aae5ba 5aa986 316d69 1d434a',
            '403844 807060 fffff0 f0ecc8 c8b890', '503146 9b655f fff4e4 fce8d2 e2af8d',
            'fff0a0 ffd060 d08840 703c30', 'e1f1fd b9daf7 6e9ada 30468d'),
        /* Peppermint, in a golden wrapper. */
        gum: from(
            'fff0fa ffa8dc f060b8 a83088 50185c', 'e3fae6 8fd1a8 57a584 306b67 163540',
            'd0dcf0 8c9cc4 505c90 282c58', 'f7d892 cc9040 855230 442925',
            'e0fff8 80e8d8 38a4a8 205c78 142c4c', 'ffecf0 f1ced6 c4839b 81406b 451b43',
            'ffe8c0 d8b080 a07850 684838 382830', 'eee7ff beafe2 8576b6 514588 2e2650'),
        /* Scales of rose quartz. */
        tail: from(
            '123848 206858 f0ffb0 a8e870 48b068', '532345 934265 fff0f2 f8cbd3 d7849a',
            '341034 ffc8e0 f06ca8 b03078 6c1c58', '0e1f34 a1e4d9 4da7aa 276c83 18415b'),
        /* Mint cake under blue icing, tied with a golden bow. */
        b10: from(
            '164850 d8fff4 58c8b8 28807c 0c2430', '532f7f fff0ff d2a6eb 915dbb 29164b',
            'fff2c8 f0bc58 c87840 7c4030 40202c', 'dff9e3 90d2a9 4f997e 275859 132d39',
            'ffd8e0 ff7898 c03c68 701c48', 'f9e0a3 d29948 976133 573528',
            'fffaf0 ffe4d8 f0b4bc b87094 6c3c68', 'eef8ff d9ecfc 9bc7f2 5b87cf 324891',
            '380c28 2c1430 ffe4c0 ffa878 e06850 a03c4c 5c2040 280c24', '2b190c 0f1a40 e5e5ff c1b4f2 977ed4 664ab7 3e2672 1b0d37'),
        /* The other pot, for visitors: cream and moss, with violet handles, and a guest in slate blue. */
        k2a: from(
            'e4f8ec 94d0d0 4890b0 2c5c8c 1c3860 122040', 'f5f8b0 bdcd81 77904b 3f6324 144110 00280d',
            'f0b068 e08c54 cc6450 a84460 5c2c58', 'f1a2ea cb88d5 a46dbd 7f53a4 4d2c79',
            'ffc8a0 e87858 b04050 682848', 'dccbfe a388e9 6b58b4 3e3186',
            'fbdce0 dca4bc a87098 74487c 482e5c 2c1c40', 'b4ecff 71bddf 4688b0 265c87 163a63 132342',
            'fff4b8 f8c858 b87838 64403c', 'ebf4fe bdd0e9 78879f 3f4960'),
        /* One of them brass, the other sea green. */
        k2c: from(
            'ffd0b8 f8705c c43848 701c3c 2c0c20', 'f7d68e ca8e3f 966033 553428 231416',
            'd8f0ff 70b0f8 3c6cc8 243c80 0c1434', 'd4f5db 70bb95 3a7a6f 1e464c 0a1a22',
            'c8d0e0 8088a8 484c70 1c1c34', 'd5caf2 8f80c4 504586 1f193e',
            'fff6c8 ffd976 f0a63c b8681c 74381a 43201a fffdf0 ffe9c4 f0bf90 b87a78 6c4474 2c1c40', 'fff1f5 ffd1dc ef9eb1 c0578e 7a2b57 49153a fffcef e6efd5 aad1b2 63938b 385665 122437'),
        /* Autumn has come to the churchyard. */
        verger: from(
            '484858 f0e8d8 b8b0a8 7c7880 20203a', '30458c d8ecfc 89b5e8 5279c2 181e4c',
            'c8e878 7cb848 42803a 1f5034 0e2c26', 'f7d6b8 d49b7a 9a645e 623c4c 341f39',
            'ffe0d8 ff8a90 d03c68 701c50', 'eae3fa b2a4dd 796bb1 3f366e',
            'fff8d0 ffcc58 e08030 7c3428', 'e9fcea a4e1b6 58a785 235154',
            'e0fff8 6ad8d0 2888a0 1c3c68', 'ffecf0 e8bbc6 ad6788 5e2755',
            '5c4c6c 3c3454 241f3c 14122a', '425753 2d3b41 1b242b 141c22'),
        /* The night line: a blue-washed station under a violet cap, in yellow boots. */
        stationmaster: from(
            'f8ecd0 f0dcb4 e0c09c a87c74 644c64 342844', 'dbf0fd c0e3fd a6c9ea 6d89aa 405575 222d46',
            'ffc49c ec7858 b44458 743054 3c1c40', 'd5c9fd 9e8bec 6b5dba 453b93 23205c',
            'c8f4dc 68c0ac 34848c 20546c 142c44', 'fee8ba dda752 a96b18 784105 4a1d00',
            'ffb8a0 f0584c b43048 682040', '70ddb1 139e81 0d6f63 004340',
            'e8a070 b46c50 784444 482c40', '9fafde 707daa 47507a 2d3355',
            'dca488 cc9480', '8db5d2 81a5c4'),
        /* Painted over the summer: blue walls, a green roof, a rose-colored door. */
        neighbor: from(
            '482850 ffe8e0 f8b8b0 d07c90 884c74', '233069 deeffd a0ccf4 6a96d7 3f5da8',
            'c8a8f0 8c64c0 5c3c90 38225c 1c1034', '88c2aa 597f70 3d514f 243037 141c22',
            'c8fff0 58c8a8 28887c 184c54', 'fff0f2 e9a2b2 b5607d 6f2f52',
            'fff4ec d8c0d4 9478a0', 'fbf6e6 d5c5a7 917f6a',
            'fff8d8 ffe08c f0a850 a05c40', 'fff4e4 fadec4 e0ac8a 96605d',
            'c8f0a0 78c068 38805c 1c4840', 'f4dbfb cb9ee7 8f5cbb 522f7e',
            '281438 0c2838 4c3860 543038 102830 ff9ab8 ffd0dc f07c98 b04470 6c2454 341030 2c1c40', '121a3c 3e172e 4b3e2e 52312e 30184d edac00 ffd76f d7921c 935e26 58381c 291b0a 272032'),
        /* The summer wardrobe. */
        coats: from(
            '101410 d0d090 8c9050 545c38 2c3428', '1d0c21 f6bec8 c8718a 8d3d61 4e2243',
            '121020 282444 a89cc8 6c6098 443c6c', '141c22 1f2a31 71af97 536e63 354648',
            'ffb088 cc6848 883c3c 4c2030 200c18', '9ac6f1 5a85cd 364f9b 1f2a60 0d112a',
            'ff9a80 c04050 701c40 2c0c20', '7cc39c 38786e 1c4249 0a1a22',
            'fff4c0 f0c050 a87030 5c3820', 'f1f3fd bfc6dd 727a9f 383e63',
            'e8e0ff a89cd0 6c609c 3c3464', 'fae0c7 d19776 8f5a5a 503146'),
        /* The night warden in blue cloth. The flame burns green, as it does over copper. */
        k3a: from(
            'f0c8d8 b87ca8 7c5088 503868 302448 1a142c', '8bdefe 4598c0 1a6692 014574 0b2b4f 0a1731',
            'fff8c8 f8cc5c b8783c 6c4038 38242c', 'f1f7fe c0d3ec 77889f 404c62 232a39',
            'ffeca8 f0b84c c07c3c 7c4c38', 'ffe6f3 f8a8e3 b774b5 794385',
            'fff4a8 ffc850 f08040', 'dbff9a 89e58c 0bb483',
            'c8e8a0 7cb87c 447c68', 'fdd6b7 e19975 a75e4b',
            'ffe0e0 ff9cac d8607c 8c3858', 'e7e5fe b5b0fe 817ed6 4c4c9e'),
        /* A smock of moss, and silver at the brush. The five paints stay. */
        k3b: from(
            '986428 fff4b8 e8b450', '656d93 f0f2fc b4bcd5',
            'bcc6d6 acb6c8 9ca6ba 8a96ac 78849c 66728c 525e78 3c4660', 'b1d076 9ec169 8bb25c 77a24e 638f46 517d3f 3c6838 2c4e31',
            'e4c4a4 d8b494 c8a084 b48c74 9c7464 805c54 643c40', 'efc19d e3b08d d49b7a c2876c a76f63 8a5659 623c4c',
            '5c3420 fff8e8 e0d0b8 a89080 6c5450 b8e0e8 78a8bc 3c6880 1c3448 262c48 161830', '343c60 fff7ee e3cbd3 ac8b9d 6c4f70 f4d4a8 c99759 84592e 462b1a 4b1b3b 28102c'),
        /* A tailcoat of wine on lacquered silver and jade china. */
        k3c: from(
            '262848 8c90b8 484c78 12142c', '451a43 c17f99 783966 250c2a',
            '405274 b8c8e0 a4b4d0 90a2c0 7c8eae 687a9c 54668a', '415653 9cd2ba 85bfa7 6ead95 629884 5a8272 516c61',
            '506890 dce8f8 98b0d0', '34716b caf1d2 73bd96',
            'c0cad8 aeb8c8 9ca6b8 8892a6 747e94 606a82 4a546c', 'd7c8aa c7b596 b6a384 a28f76 8c7b66 776757 5e514c',
            'ecd0b4 e0c0a4 d0ac92 bc9680 a47e6c 88645a 6c4448', 'f5cdab ecbd9a dda786 cc9070 b17866 935e5c 6c424f',
            'c8d2de b4c0d2 9eacc4 8694b2 6c7a9c 525e82', '8be2bd 75d0b0 5cbca1 3da48f 0c897a 006b62',
            '7888c0 586aa8 44548e 344072 262e58', 'cd7061 ac5150 923945 79233b 5a1832',
            'f0d080 d0a050 94683c', 'c0d6ed 99a9c2 667189')
    };
});
