/*
 * The player's ship in Kaleidovoid: one hull, and wings, guns and an engine for each power-up and mixture. Pure data.
 * The hull (CORE) never changes, so the nose and the cockpit stay where they are and the ship is always the same one.
 * A form is written as its left half beside the hull, last column first to touch it: [the row it starts in, its rows, its engine].
 * 1, 2, 3 are the inks of that power-up: light, middle, dark. g is a muzzle, which lights up. The other letters are the ship's own glass.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterHullArt = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const CORE = ['..W', '..W', '.LC', '.LC', 'LLC', 'LSC', 'LSS', 'LSS', 'LSV', 'SSV', 'SDV', 'SDS', 'DDS'];
    const PLAIN = [6, '...A|...A|A...|L.AL|LLAL|LLLS|LLSS|LSSD|LSD.|SD..', 'jet'];
    const FORMS = {
        prism: [2, '.....g|.....W|....WL|....AL|...WOL|...AYL|..WOGS|..AYCS|.WOGVS|.AYCVS|WOGCVD|WWWWWW', 'twin'],
        halo: [-1, '...GGG|..GW..|.GW...|GW....|G.....|G.....|G...LL|GW.LLS|GWLLSS|.GWSSD|..GWWD|...GGG', 'jet'],
        echo: [2, '.....g|.....L|V...LL|V..LLS|VVLLSS|CVVSSD|C.VVDD|CC.VVD|.CC.VV|..CC..|...C..', 'twin'],
        slow: [3, '..VVVV..|.VLLLLV.|VLWWLLVL|VLWLLLVS|VLLLLVVS|VVLLVVDD|.VVVVD..|...L....|...S....|..VVV...', 'drop'],
        lantern: [2, '..2...|.2.2..|22222.|21112L|21W12L|21112S|22222S|..2.LS|..LLSD|.LLSDD|.SD...', 'soft'],
        comet: [1, '.....g|.....1|....1L|....1L|...12S|...12S|..122D|..123D|.122.3|.123..|122...|123...|12....|13....|3.....', 'long'],
        bloom: [1, '..11..|.1221.|12221.|122321|.12232|..1132|..11LS|.122SS|12223D|12232D|.123..|..1...', 'petal'],
        tide: [0, '..111...|.12221..|12..122.|1.....12|.....122|....1223|..112233|.1222333|1222333.|123333..|.33.....', 'drop'],

        'prism+halo': [0, '....WWWW|..WWAAKC|.WAAAKCC|WAAAKCCK|WYYKCCKV|WYYYKKVV|WYYKGGKV|.WYKGGKS|..WWGGKS|....WWWD', 'twin'],
        'prism+echo': [-1, '....1....|...121...|.1.121.1.|121121121|.1223221.|..32W23LS|.1223221S|121121121|.1.121.1D|...121...|....1....', 'twin'],
        'prism+slow': [3, '...1111|.111111|1111111|WWWWWWL|2222222|.......|2222222|.33333D|.......|..3333.|...33..', 'soft'],
        'prism+lantern': [-2, '...1...|..1W1..|...12..|....2..|.....2.|1.....L|W1...LL|12..LLS|..22LSS|.....SD|.1..2D.|1W12...|.1.....', 'soft'],
        'prism+comet': [-1, 'g........|A..g.....|A..O..g..|A..O..G..|A..O..G..|A..O..G.L|A..O..G.S|WLLWLLWLS|LSSLSSLSS|SDDSDDSDD|D..D..D..', 'long'],
        'prism+bloom': [0, '...1111..|.1122221.|.12.2..21|1222112.2|12.1WW122|12.1WW12S|1222112.S|.12.2..2D|.1122223D|...3333..', 'petal'],
        'prism+tide': [-1, '1..1..1..|2.1..1..1|2.2.1..1.|.22.2.1.1|..2222.2.|3..22222L|.33..222S|...3322SS|.....33DD', 'twin'],
        'halo+echo': [-1, '1111.....|.2.......|.2.......|1L1......|LCL....LL|LSLWWWWLS|SDSLSSSSS|3.3...SDD|.2.......|3333.....', 'jet'],
        'halo+slow': [5, '..11111111|1111.....L|...222222L|.222....SS|....33333D|..333..DDD|.....33...', 'drop'],
        'halo+lantern': [0, '.11.....|1221....|122211..|12YY221.|12YK2222|.12Y2222|..12222S|..1332SS|.12233SD|1233..D.|.33.....', 'soft'],
        'halo+comet': [-2, '1...1....|.1..1..1.|.12.2.12.|..122222.|111222221|...2333LL|.1122..LS|1..222LSS|..12322SD|.1..2..1.|1...1....', 'long'],
        'halo+bloom': [-2, '...1.1...|.1..2..1.|...2.2...|1.2.1.2.1|..212112.|122.1W122|..211122L|1.2.2.2LS|...2.2.SD|.1..2..1.|...1.1...', 'petal'],
        'halo+tide': [1, '1.11.11.|11111111|1222222.|12KK222L|12KK22LL|1222222S|1222223S|3333333D|.C.C.C..|C.C.C...', 'drop'],
        'echo+slow': [1, '.....g|....1L|...1.1|..1.12|.1.123|1.12.L|.12.LS|12.2SS|2.2.SD|.2..D.|2.....', 'twin'],
        'echo+lantern': [3, '...11111|.112222L|12222222|122222LL|.KKKK2LS|12222KSS|.1222.SD|..333.D.|...3....|..3.....', 'soft'],
        'echo+comet': [0, '1111.....|122221...|.3322221.|...33222L|.....322L|...3322LS|.33222.SS|1222..SDD|111......', 'long'],
        'echo+bloom': [-3, '..1......|.1W1.....|..12.....|...2.1...|...21W1..|....212..|.....2..L|..1..2.LL|.1W122LLS|..12.2LSS|...2222SD|..1...SD.|.1W1.....|..1......', 'petal'],
        'echo+tide': [6, '..11111LL|.1222222L|12223333S|122.....S|122.....D|122......|122...1..|.122.12..|..22222..|...333...', 'drop'],
        'slow+lantern': [1, '..WWWW..|...SS...|..LLLL..|.L2DDDL.|LDDW2DLL|LDD2DDLL|L2DDDWLS|LDDW2DLS|.LDDDL.S|..SSSS.D', 'soft'],
        'slow+comet': [-1, '...11....|..1121..1|.112211.1|.1122211L|112222211|122223221|122333222|.23333323|.33.333.3|..3..33..|.....3...', 'long'],
        'slow+bloom': [-1, '...1.....|1..1..1..|.1.2.1...|..121....|1122211.L|..121..LS|.1.2.1LSS|1..1..2SD|...12.2D.|....232..|......3..', 'petal'],
        'slow+tide': [4, '.........|LLLLLLLLL|SSSSSSSSS|.1...1..D|.1...1..D|121.121..|1W21W21..|.23..23..', 'drop'],
        'lantern+comet': [-3, '..g....|..W....|..W....|..L....|..L....|..L...L|WWWWWWL|.22222L|.23232S|.22222S|.23232S|WWWWWWD|..2....|.2.....|..2....', 'long'],
        'lantern+bloom': [0, '..111...|.12221..|1222221.|12WWW21L|12WKW22L|1.222.LS|.11.12LS|1WW212SS|1WK2123D|.111.33.', 'petal'],
        'lantern+tide': [0, '..1111...|.11......|11.......|12......L|12.....LL|12....LLS|122..2LSS|.122222SD|..1333.D.', 'soft'],
        'comet+bloom': [1, '...LLS...|..LSKSS..|.LSSSSKSL|.SKSSSSDL|.SSSKSDDS|2.SSSSD.S|12.DDD.SD|.12.2..D.|1.12.2...|.1..1....', 'long'],
        'comet+tide': [1, '..111111.|.11111111|1111..111|11.....22|1...22222|...222222|..2222233|.2222233S|22223333D|3333333DD|.333333..', 'drop'],
        'bloom+tide': [-3, '..1......|.121.....|.1221....|.12221...|.12W221..|.122W221L|..122W2LL|...1222LS|....223SS|.....33SD|..11..DD.|.1221....|..33.....', 'petal']
    };
    /* Engines: what burns, from the middle outward, row by row for each length of the flame. */
    const ENGINES = {
        jet: ['..O|..Y', '..O|..O|..Y', '..O|..O|..O|..Y'], twin: ['.O.|.Y.', '.O.|.O.|.Y.', '.O.|.O.|.O.|.Y.'], soft: ['.2W|..2', '.2W|.21|..2', '.2W|.2W|.21|..2'],
        long: ['.1W|..1', '.1W|..1|..2|..2', '.1W|.1W|..1|..2|..2|..3'], drop: ['..1|.2.', '..1|.2.|..2', '.1W|..2|.2.|..3|.3.'], petal: ['.1.|..2', '.12|2..|..2', '.12|2.1|.1.|2.2|..3']
    };
    return {CORE, PLAIN, FORMS, ENGINES};
});
