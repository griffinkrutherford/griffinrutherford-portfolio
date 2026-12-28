/*
 * A second set of colors for every boss of Kaleidovoid, worn on the highest difficulty only. Nothing but colors: shapes, attacks,
 * times and warnings are the same. Each set was picked by hand for its boss, from another material or another time of day.
 *   {id: {color: the color in its place}}
 * A color that is not named here stays as it is: outlines, the light before an attack, the blink when a shot lands.
 * shooter-bosses.js paints with them (wear). The small bosses and the later worlds are in shooter-second-more.js. Those behind the glass keep theirs beside their own pictures.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-second-more.js')); else root.ShooterSecond = make(root.ShooterSecondMore);
})(typeof self !== 'undefined' ? self : this, function (more) {
    'use strict';
    /* Two lists of the same length, color for color. */
    const from = (...pairs) => { const o = {}; for (let i = 0; i < pairs.length; i += 2) { const a = pairs[i].split(' '), b = pairs[i + 1].split(' '); a.forEach((c, n) => { o[`#${c}`] = `#${b[n]}`; }); } return o; };
    const sets = {
        /* Another coast, by red light: she is green as a rock pool, later coral, the sea she carries is violet, and the moon is a cold one with something golden in it. */
        b1: from(
            'e8b88c d8a27a c88e6c b47a60 8c5458 3c2040', '94d176 5ac350 3eb051 379960 296f58 122f2d',
            '8cb8dc 78a4d0 6490c0 507ab0 40569a 1c1c4c', 'eba18e e48680 da6a73 cb4b67 9b3459 391628',
            'a08848 8c7644 7a643e 685440 4c3e3a 2c2230', 'd96679 cd4a6d b63665 973161 6e274f 3e1831',
            '58a498 44908c 357878 2c6468 224c56 142440', 'b2951f a57e22 916622 7f5222 653d1e 361e12',
            '3c8ca8 307a9c 286c94 1f5480 183a64 0a1430', 'ad66c5 9a54c0 8847bd 66389f 442977 181030',
            'c4d0e4 a8b8d8 94a8cc 7c90bc 485890 1c2450', '9addbc 68ca9f 46bb90 3ea083 296557 132c28',
            'fffef0 fff4c8 fce4a0 e8bc80 b07c70 4c3048', 'fbfefe ebf5fb d9e7f5 aec5e7 6b87ce 29356d',
            'f0fffc b0fcf0 6ce4e4 34acc4 24709c 143460', 'fdfee4 f7f0a8 ecd069 ce9421 945e1e 4e2c13',
            'f4b8d0 e898bc d880b0 b8649c 74407c 2c1840', 'efc440 e6a328 dc8922 bf6b26 834220 371a10'),
        /* The account book: pale green ledger paper, bound in violet with silver corners, and the bird that keeps it is sea-gray and wine. Blue stays blue and red stays red, for they are the rule of its world. */
        b3: from(
            'fffdf2 f6e8cc dcc49a a8845c', 'f9fefa ccf2db 91d5b5 529780',
            'eedfc4 e0ceac ccb48c 947050', 'cae8d1 b1d9c1 8ec2aa 4d8170',
            'ffb4a8 d86068 a03850 6c2444 401838 200c24', 'cdbef8 8f73ea 5f3dda 3e259f 271b5f 140f2e',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7f9fc dae3f2 aab9de 6b7ec1 3d4888 202342',
            'ece4d8 d4c8c8 b8aebc 9a90ae 746c94 302850', 'cfeaed a6d2dc 84b9ce 629bbf 4475a3 1e2f46',
            'c0b8f0 8478c4 584c94 382c68 201844 100a28', 'f0acbd dd4e7e a12156 64163d 3b0e28 1d0716',
            'a8a0cc 6c608c 443860 2c2044 1c122e 0e081c', 'c1a07e 8b5b43 5c342c 3d1d1d 251215 12090c'),
        /* Moonflowers. They open blue and close violet, on a sleeper of silver moss, and the heart is amber. */
        b4: from(
            '8c9c64 788854 687c54 5a6e52 485a4e 1c2434', '7798c5 6781bc 6272b8 5b61b3 4f4ba0 251f41',
            'f0dcb0 dcc09a c4a482 a08474 6c5864 30263c', 'e5ddce d8bfb8 c99faa b177a2 794d84 2e263f',
            'd8c8c8 b8a8b4 9c8ca0 7c6c8c 544c6c 28203c', 'e6c973 d6a543 c08533 9c6731 70472a 342016',
            'f8e09c ecc470 d8a850 b88444 84583c 3c2430', 'fad9e4 f2b9d2 e797c2 d668ad a43587 461b3f',
            'c49c7c a07860 805c50 60464a 3e2e3c 1c1424', '7daac0 5385ae 446693 374c7a 273158 13152d',
            'ffe0c0 f4a878 cc7050 944848 5c3044 2c1830', 'cbebeb 7ec5ce 4193ac 316480 22405b 132032',
            'f0a8dc e27cc6 dc64b8 cc54a8 ac4094 581c68', '7bc6fc 50a4f5 4a91ee 457ee7 3362dc 1b3081',
            'f0b470 e08c54 dc7848 c8624a ac4c50 582048', 'eea5fd d87af6 c66dee ad58e3 9041d4 462171',
            'b4d87c 84b850 5c9c44 34743c 1e4c38 0c2428', 'a3d7bd 5bba96 409c83 2d7268 1d4b49 0e2426',
            'fff8b0 fff088 ffe468 f8d458 a85c30 582c30', 'fff4e1 fdebd6 fae0ca f6cfba be4c24 632519'),
        /* Malachite, with a violet lamp and brass bones; it draws in amber on rose paper, and its ink is red. The corner that can be hit still shines gold. */
        b5: from(
            'f4d090 e4b470 d09a58 b07c48 784c34 301a20', 'ade0c7 79ccab 45b795 399583 24605a 0e2424',
            'd8e0f0 b4c0dc 94a4c8 7484b0 485484 1a2040', 'eae0b7 d6be7e c59e56 aa7c3f 724f2d 2f1f14',
            'f8a888 e47c64 cc5c50 a84448 6c2c40 281226', 'd3adee b684e1 9c64d5 8045c6 512d85 1f1434',
            'a4c4fc 88acf0 6c90e0 5074c8 344f9c 0e1840', 'f4ba31 eb9b18 d27d1a b3621d 82421b 2d150b',
            '8cb0e8 7098d8 5880c4 446aac 2c4478 10183c', 'e29ab4 d57aa4 c65a96 ae4087 6f2c5e 2b1227',
            'c8a8ff 9c74ec 7448cc 50309c 301c64 140a30', 'f8a27e ed5a34 be2a17 8b1917 551116 23090d',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7fafc d7e4f0 a4bbdb 6281bf 374b84 1d2343'),
        /* The late service: sea-green gowns, candles of rose wax, and five other coats under them. The mint and the pink of the pages stay: they are the rule. */
        b6: from(
            'fbe6ff d8b0f4 a878d8 7450ac 48327c 241a4c', 'd9f2e6 72d1ab 329e7e 226f5f 154742 0b2727',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'fef7fb f8daeb eba3d1 d24daa 84266e 3f1538',
            'fffaf0 f4e4cc d8b8a0 a88484 6c5064 34243c', 'fbfbf0 e1ebbc a4cb6a 649b3f 39622e 192f19',
            'd8dcff 9ca0ec 6c6cc4 484894 2c2c64 161638', 'efdacf d69784 c05343 8d322f 5b1e22 2f1015',
            'dcdce8 a4a0bc 6c6488 403858 201830', 'eedbb2 ce9a46 8b602c 52371e 261a10',
            'f0faff b8d0e8 80a0cc 5470a8 344878 1a2448', 'fef7f4 f3c2b5 e38379 cc3b3d 832935 411923',
            'fffdf0 f8e8c8 e0bc98 b0847c 745468 3c2a48', 'fdfcfe ede7f6 c9bce5 9783cb 624ead 322b58',
            'fff0d0 fcc890 e09058 a85c44 6c343c 381830', 'e3f5f8 aed8ea 6ea9d6 3871bc 284380 182048',
            'f4f8c0 c8d484 90a85c 5c7850 384c48 1c2838', 'fcf1f3 eec2cd d987a5 bd437c 762e57 3f1b33',
            'ffe8b0 d8a868 a07048 6c4840 443040 22182c', 'd6efeb 5ac0ba 348689 245860 1a3a44 0e1e26',
            'ffe4ec fca4c0 d86494 983c74 5c2458 2c1034', 'f9ebb3 eab541 c17c1c 8c4f19 5c2e14 2f150c',
            '9c94b4 6c6084 483c60 302444 1e142e 120a1e', '65a0bd 396b8c 254560 182b41 0f192a 080e19'),
        /* It has been out all day: the hull carries the last of a sunset instead of a night, and the pilot is a brown goose in a green scarf. */
        b7: from(
            '8c86e4 564eb4 4840a2 3a328a 262060 120d30', 'cb8000 974406 91290d 7f1211 53101e 240914',
            'd8ac84 a87c60 8c6450 6c4c44 4c3440 261a2c', '7ec1b6 449190 3a767f 2f5969 243e51 141f2f',
            'c4d4e8 8498b8 6478a0 4c5c88 343c68 1c1e40', 'f1d150 c28e18 a56b1c 88501e 60331a 351a12',
            'f0c098 d88c64 a85c48 7c4040 50283c 2c1428', '94d7c0 41b098 2d7d75 205a5b 163a3f 0c1f25',
            '6a6ca6 585a92 4e5088 44467c 383a6c 2a285a', '8b6c2e 785a2b 6e4f2b 634529 543926 3e2a1e',
            'f0f0ff d8dcf4 b8bce0 8c90c0 50488c 282050', 'f6f1e4 e9dcc2 d5ba93 b88b56 6a4b2f 342419',
            'fffbe0 f4e4a8 d8b878 a07c5c 645044 33252c', 'f5fbfd d0e8f2 97c2de 4f86c1 355489 1e2846',
            'fff0a0 ffc048 f08830 b45030 702c34 38142c', 'f2ecfa d4c4ef ae96e1 7859ce 452f95 21194b',
            'f4b0d8 e878b4 d86098 a84084 642064 301038', '12ddbb 12b0a3 149999 13727b 0e434e 092129',
            'f4ffff a8f4fc 5cc8e8 3484b8 24508c 142858', 'f9fef8 bbf6bd 23d74d 1b904e 145b41 0c302a',
            'f8d8a8 c88c60 8c5848 5c3840 382434 1c1220', 'f7d4da e3788f bb2c52 79203c 4d172b 270d18',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7f9fc dae3ef a9bada 6a7fbf 3b488a 1e2247',
            'b03a80 8ceeff 4a3fb8', '1f7a74 ffe08c b0482c'),
        /* The winter room: sea-green plush on pale birch, a tan dog with violet ears, a rose lamp. The cushion stays the warmest thing in it. */
        b8: from(
            'e4a0b4 d48ca4 c47894 a86080 743c60 2c1430', '6fc1b1 4ab1a5 409c9a 368187 25565f 0e2026',
            'e8b478 d09860 b47c4c 94603c 623a30 28141c', 'b0bfd4 93a4c5 7787b6 5c68a7 3c4070 18182d',
            'fffdf4 f4eeea dcd8e4 b4b4d0 7c7ca8 2c2c50', 'fefdfa f6eee2 ead7c1 d5af8f ae724a 412b1f',
            'f4a874 dc885c c06c4c 985040 643438 2c1420', 'c1b2de ab92d0 9772c2 814baf 583172 26142f',
            'fff2c0 fce09c f0c47c d8a060 985c40 3c2020', 'fdeef5 f9dae8 f1bcd1 e394b0 bc3b62 441a24',
            'f07880 d8606c b84860 903450 602040 28101c', 'bf9822 ab7f21 92661e 754c1a 503013 241409',
            'f0f8ff d4e4f4 b8cce8 94a8d0 6070a0 282c54', 'fcf5fc f1dcf2 e1bfe6 c797d3 9a55b3 3f254c',
            'fff8c8 ffe894 ffd060 f0a848 a86038 442420', 'fff5ec fee4d3 facdb6 f3a386 cf401c 54180f',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7fafc d7e4f0 a4bbdb 6281bf 374b84 1d2343',
            'fffaf0 f8ecd8 e8d4bc c8ac9c 907078 3c2838', 'f8fbfc e6eff4 cad9e6 9db4cf 5a7aaa 242e43',
            'd8909c f0b4b0 c05a34 ff8a3c', '88a88c b8d0a8 3c78a8 58b4f0'),
        /* A parrot from the woods: green, with a pink crest, on straw-yellow bellows. What shines between the folds is cold. */
        b9: from(
            'fffef4 f4ece8 d4c8dc a294bc 6c5c90 2e2250', 'fcfefc d8f5e0 89deae 34ae79 24715a 102f2a',
            'fffcd0 ffe070 fcae44 d86c3c 883848 401c38', 'fff8fa fdd8e5 f7a6c8 e8539d 981d65 4a1338',
            'd0c8ec 8c80b4 5c4c80 3c2c5c 261a40 140c28', 'e7c89e c47336 854228 59251d 3b1515 1e0b0f',
            'ffc8c0 f06c74 b83458 7c204c 48163c 200a20', 'b0daf9 5199ec 1f5fd7 1c3b9f 17206a 0d0d34',
            'fff0d8 f0c0a8 c07c90 7c4878 482c5c 201438', 'f9f2d3 e4c869 b28a26 73551d 493415 24190c',
            'fff4c0 ffd870 f89c48 b05048 501c3c', 'e2f7fe b6e3f9 72b9ec 246fbb 152f54',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7f9fc dae3ef a9bada 6a7fbf 3b488a 1e2247'),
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
            'c8503c', '297daf'),
        /* At dusk: the one in the room is amber, the one in the glass is ice, and the frame has gone silver. What they share stays warm. */
        b12: from(
            'c8f4dc 9ce0c4 74c8b0 509c94 2c5c68 102834', 'f7e9c8 edce9a e2af74 cd7c37 7f4725 391e13',
            'fffdf4 f4f0e0 dcdcd0 acb8bc 688090 203040', 'fefcfd f8edf4 edd4e6 d8a7ce b05fa8 422442',
            'f0a8cc d888bc b86cac 8c4c90 542c68 241438', '8bc5e2 68a8d6 4b8ac9 3665a6 253c6a 131b33',
            'ffe8f4 f4d0e4 dcacd0 b080b4 745088 2c1c44', 'dbf3ef b2e3e0 77c7ca 479ca9 346574 16262e',
            'f0b068 dc9450 c07840 985838 5c3434 281820', 'f0a9bb e687a5 da5f8e bb326f 6f214a 321124',
            '7cc0f0 5ca4dc 4488c4 30689c 204468 101c34', 'd0abea b88bdf 9e6cd3 7d48c3 502f85 211639',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7f9fc d9e3f0 a8badc 687fc2 3b488c 1e2247'),
        /* The night shift: plum feathers, a lime bill, a teal pouch, and a yellow and white ring. */
        bk1a: from(
            'f0fff4 d4ece4 b0d0d0 86acb8 506c8c 1c2c48', 'fcfbfd ede3f2 d6c3e2 b79bcf 8056ae 34244b',
            'ffd890 f8bc68 e89c4c c47840 7c4438 301c24', 'd2e699 aed462 85bc38 659831 395c20 16260e',
            'ffc8a0 f4a884 e48c74 c86c68 884458 34182c', 'a0dfd0 66cbba 3fb4aa 359494 266267 0f2529',
            'f08878 dc6460 c04850 983448 5c2440 280f20', 'c4a116 aa8417 916a18 745016 4d3211 221508',
            'fff4e4 f0e0d0 dcc8bc b8a0a0 786478 2c2038', 'f1f6f9 d7e4ed bbcedf 8da8c7 4e6b97 1d2536',
            'fff0b8 ffd490 ffb078 f08468 a84860 401c34', 'fcecf4 f5d0e6 ecafda de83cc ad34a0 431643',
            'f4f8ff ccd8ec a0b0d0 7484ac 444c78 181c3c', 'fcf7f1 ebd4b9 d5a77b b87441 6e452b 2c1b13'),
        /* The winter page: a plum roof with snow on it beside a sea-green one, a grey cat, a violet frog in a red coat. */
        bk1c: from(
            'fff4d8 fce4bc f0cc9c d8a87c 94684c 38202c', 'faf3f5 f4e3e8 e9cad5 d7a3ba af5282 3c1d2f',
            'ffb088 f09070 d8705c b45454 743c4c 2c1428', 'd9b7e0 c699d3 af79c6 9458b7 653a86 241633',
            'c4dce8 a4c0d8 84a0c4 6480ac 40547c 181c3c', 'bee0d4 8dc8b9 54ad9e 438a84 2c5c5c 112123',
            '94b8e0 7498cc 5878b4 445c98 2c3c70 101838', '57c7b0 39a698 2f8580 266769 1b4549 0c1d20',
            'fffaf0 f4e8dc e4d0c8 c4a8b0 84688c 2c1c40', 'f9fbfc e4eaf3 cbd4e7 a3afd2 616eae 1f223a',
            'c4e88c 9ccc70 74ac5c 50884c 30584c 102430', 'c7e0ec 9cc3db 72a3c8 4a7fb1 345275 182231',
            '443060 382850 2c2044 201838 18102c 0c0818', '4f3326 452920 3c1f1a 311514 240e10 130709',
            'f0c088 d8a068 b87c50 905c44 583840 24141c', 'b9cbd5 95afc1 6e8dab 506a8e 33415d 141825',
            'ffe0a0 ffc878 f4a85c d08048 844840 341a24', 'dfe4ec ccd1e0 b1b7d0 8b91b9 515587 202035',
            'fff8e8 ffe8d0 f8ccb8 dc9c9c 94607c 38203c', 'fbf9eb f4eccd e6d4a2 cba85b 8b6b33 332716',
            'd4f49c b0e07c 88c468 609c5c 386050 142830', 'efe5f6 dccbed c2aae0 9e80ce 6445a8 291f47',
            'fff0a0 ffdc70 f0bc48 c89038 805438 30201c', 'fbebe9 f7d8d6 eeb6b5 dd8084 aa333f 40151d',
            'fff8c8 ffe88c ffd050 f0a03c a85c34 40201c', 'fef4fa fbe1f1 f5c9e7 e798d2 bf36a1 45173d',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'fcf9f5 f2dfcf e0af91 c5683c 7a3c26 3d1c14'),
        /* Cut from the summer chart: wine-red sky, green mane, a dark hide with pale horn, a violet claw and an orange fish. */
        k2b: from(
            '7c9ce8 6484d8 5070c4 405cac 2c3c80 10163c', 'db849a d06386 c54375 a73568 71254c 2d0f21',
            'fffaf0 f8ecd8 ecd8c0 d0b4a4 907484 301c3c', 'fcfaf4 f4edd9 e8dabb d2b688 9c7543 2e2216',
            'ffb478 f49860 e07c54 bc5c50 743c50 2c1428', '9fd37a 6fc251 4cab3f 358938 24582d 0e2014',
            'fff0dc f4dcc4 e4c4ac c4a090 806474 2c1c34', 'f1f2f7 dedfed c8c8e1 a7a3ce 6e62aa 251e38',
            'ffe0a0 ecc078 d09c5c a47448 64443c 28181c', 'd4e7eb acccd7 80acc2 5183a7 334e69 141d29',
            'f8a090 e87c78 d05c68 a84460 64305c 281230', 'cfa9e2 b889d6 9e6bc8 814cb9 52337c 201632',
            'b4f0dc 88dccc 60c0bc 4498a4 2c6078 102440', 'f8e0c4 f1c49c e6a272 d5713b 914424 3b1b11',
            'fffbe0 fff0a8 ffd868 f0ac44 a86838 40241c', 'f1fdfb d4f6f3 a3e8e8 61c8d1 318192 152f37',
            'fffbd0 ffe07c b8702c 74401f 3c1c1c', 'f7f9fc d9e3f0 687fc2 3b488c 1e2247'),
        /* By red light: a pale green camera with blue bellows and a rust-red cloth, everything metal gone silver. The mole is the same mole. */
        b11: from(
            'f8d0a0 e4ac78 cc8c5c a86c4c 6c4040 2c1824', 'cbdcbe 99c28c 60ab5c 45894e 2a5537 102219',
            'd8788c c0607c a44c6c 843c60 542850 241230', '5c9bc9 4283be 3a6ba6 32548c 243761 12192f',
            '8c90d8 7478c4 5c60ac 484c90 303468 141638', 'db7d55 d15a3b b63e2f 972d2a 682025 2f1015',
            'f4b48c e09478 c4746c 985464 5c3454 28142c', 'd6c25d c2a437 a48634 7f652d 513f1f 221a0f',
            'd8bcc4 bca0b0 a0889c 806c88 504468 1c1834', 'd4c0a5 c1a282 b18764 96694d 624334 261914',
            'ffd8cc fcb8b0 ec949c c8708c 844c70 341c38', 'f8d8e8 f0b9d8 e493c6 d263b1 9c3484 3c1736',
            'f0fcff c4e8f4 94ccdc 68a0c0 3c5c88 141c38', 'fefaed f8e0ac edbb6b d88723 844e1b 2c190b',
            '6c6c94 58587c 484868 383854 28283c 101020', '965a96 7a4a7e 643d6a 4d3055 37223e 170e1b',
            'fff8ec f8ecdc e4d0c4 c0a4a8 806880 2c2038', 'f5fafb e5f0f3 c1d7e2 8eafc7 4e7397 1c2634',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f8f9fb dce2ee aeb9d8 717ebb 424788 212145'),
        /* The other pair of needles: a plum jumper with mint and lemon in it. What lives inside has turned blue with cold. */
        bk1b: from(
            'a8c0f0 90acec 7c98dc 6480c4 3c4c88 141a40', 'deb1de d19ad4 c383ca b065bd 723781 2a1531',
            'fff4dc f4e4cc e4d0bc c8aca4 846c84 2c2040', 'ecf8f2 d0ece0 aeddcc 71c1a9 3a7f6f 142a26',
            'f8a490 e88478 d46c6c b05464 68345c 281230', 'dbb61f c49a21 af8423 926a21 5d4118 25190b',
            'ffe098 f4c870 dcaa58 b88448 6c4840 2c1a24', 'cbe9eb a9d6de 7fbccc 4b97b6 2d556b 13212b',
            'dcb8dc c49cd0 a884bc 886ca0 503c70 1c1438', 'a5c8e1 86aed3 6c94c6 5178b6 32456f 141a2a',
            'fffbf0 fcecd4 ecd0b4 d0a898 8c687c 30203c', 'f8fcfd e4f0f6 c0d8e9 92b4d7 4774b2 1b263e',
            'd4f0e4 a4d8cc 78b8b8 54909c 345468 142434', 'f7e6e0 edc5bc df9c94 cd6a65 8c3133 3c171a',
            '50345c 40284c 301c3c 24142e 180c22 0c0614', '642b48 4f223a 3a192c 2b1221 1c0c16 0f060c',
            'fffbd0 ffe07c f0ac44 b8702c 74401f 3c1c1c', 'f7f9fc d9e3f0 a8badc 687fc2 3b488c 1e2247'),
        ...more
    };
    sets.static = sets.xl; // the one behind the glass was copied from him, and wears what he wears
    return sets;
});
