/*
 * What the rules of worlds 10 to 12 look like on the screen: the balloon and its string, the second ship and the line
 * between the two, and the row of dots that shows how fast the world is going. Made for this site.
 */
(function () {
    'use strict';
    const K = '#07040f';
    /* A balloon with two ears, in three sizes: pleased with itself while it is full, worried when it is not, and limp. */
    const ROUND = [
        ['...KKK......KKK.....', '..KLLBK....KLBBK....', '..KLBBK....KBBDK....', '...KBBKKKKKKBDK.....', '....KLLLLLLBBBK.....', '...KLLWWLLBBBBBK....', '..KLLWWLLBBBBBBBK...', '..KLLWLLBBBBBBBBK...', '.KLLLBKKKBBBBKKKBK..', '.KLLBKBBBBBBBBBBKBK.', '.KLBBBWKKBBBWKKBBDK.', '.KLBBBWKKBBBWKKBBDK.', '.KLBBBBBBBCCBBBBBDK.', '.KLCCCBBBCCCCBBCCDK.', '.KLCCCBBBBDDBBBCCDK.', '..KBBBBKBBBBBKBBDK..', '..KDBBBBKKKKKBBBDK..', '...KDBBBBWWBBBBDK...', '....KDDBBBBBBDDK....', '.....KKDDBBDDKK.....', '.......KKDDKK.......', '........KDDK........', '.......KDDDDK.......'],
        ['..KK......KK....', '.KLBK....KBDK...', '.KLBK...KBKKDK..', '..KLKKKKKK.KK...', '..KLLWLBBBBK....', '.KLLWLBBBBBBK...', '.KLLBKBBBKBBK...', 'KLBKKBBBBBKKBDK.', 'KLBBWKBBBWKBBDK.', 'KLBBBBBCCBBBBDK.', 'KLCCBBBCCBBCCDK.', '.KBBBKKKKKBBDK..', '.KDBKBBBBBKDDK..', '..KDDBBBBDDK....', '...KKDDDDKK.....', '.....KDDK.......', '....KDDDDK......'],
        ['.KK.........', 'KLBKK.KKKK..', 'KBKLBKLBBDK.', '.KKLBBBBBDK.', '.KLKKBKKBDK.', '.KLBBCCBBDK.', '.KDBKKKBDKK.', '..KDBCCDK...', '...KKDDK....', '....KKK.....']
    ], INK = {K, L: '#ffd0b0', W: '#ffffff', B: '#ff6a5c', D: '#b03450', C: '#ffa890'};
    let art = null;
    function baked() {
        if (art) return art;
        return art = ROUND.map(rows => { const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const x = c.getContext('2d'); rows.forEach((row, j) => [...row].forEach((k, i) => { if (k === '.') return; x.fillStyle = INK[k]; x.fillRect(i, j, 1, 1); })); return c; });
    }
    function balloon(ctx, g, calm) {
        const b = g.balloon, {ship} = g; if (ship.dead > 0 || g.state === 'over') return;
        const x0 = ship.x, y0 = ship.y - 8, pictures = baked(), picture = pictures[b.limp ? 2 : b.air > .62 ? 0 : 1], bottom = b.y + picture.height / 2 - 1, slack = b.limp ? 9 : 2;
        for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? '#fff2d8' : K; for (let k = 0; k <= 22; k++) { const f = k / 22, x = Math.round(x0 + (b.x - x0) * f + Math.sin(f * Math.PI) * slack), y = Math.round(y0 + (bottom - y0) * f); if (pass) ctx.fillRect(x, y, 1, 2); else ctx.fillRect(x - 1, y - 1, 3, 4); } }
        const shake = calm ? 0 : Math.round(Math.sin(b.hit * 14) * 2 * b.hit); ctx.drawImage(picture, Math.round(b.x - picture.width / 2 + shake), Math.round(b.y - picture.height / 2));
    }
    /* The line: dots that run toward the ships, and close up when the two are one. */
    function line(ctx, g, time, calm) {
        const x = Math.round(g.mid), go = calm ? 0 : Math.floor(time * 14) % 12; ctx.fillStyle = g.one ? '#e4e0ff' : '#6c66a0';
        for (let y = go - 12; y < 270; y += g.one ? 6 : 12) ctx.fillRect(x, y, 1, 4);
    }
    function tempo(ctx, g) {
        if (g.ship.dead > 0) return; const lit = Math.min(5, Math.max(1, Math.ceil((g.haste - .1) * 5))), x = Math.round(g.ship.x), y = Math.min(264, Math.round(g.ship.y) + 15);
        ctx.fillStyle = K; ctx.fillRect(x - 15, y - 1, 31, 5); for (let i = 0; i < 5; i++) { ctx.fillStyle = i < lit ? lit < 2 ? '#8ff0ff' : '#ffd93d' : '#4a4266'; ctx.fillRect(x - 13 + i * 6, y, 3, 3); }
    }
    window.ShooterDeepLook = {
        under(ctx, g, time, calm) { if (g.rules.double && g.state !== 'over') line(ctx, g, time, calm); },
        over(ctx, g, calm) { if (g.rules.tether) balloon(ctx, g, calm); if (g.rules.still && g.state === 'play') tempo(ctx, g); },
        /* Bullets that hang in the air get a tail that says where they are going. */
        tails(ctx, g) { if (!g.rules.still || g.haste > .4) return; ctx.fillStyle = '#ffd9b8'; for (const b of g.bullets) if (b.on) for (let k = 2; k < 5; k++) ctx.fillRect(Math.round(b.x + b.vx * k * .035), Math.round(b.y + b.vy * k * .035), 1, 1); }
    };
})();
