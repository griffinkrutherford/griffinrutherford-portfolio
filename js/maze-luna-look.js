/*
 * Draws Luna in aMAZEment: her helmet where a power-up lies, Luna on her feet, and the coins on their way to the runner.
 * The rules are in maze-luna.js, her pictures in luna-sprites.js. Everything is painted once and then only placed.
 */
window.createMazeLunaLook = function (kit, skin) {
    'use strict';
    const {sprite, core, still, pixels} = kit;
    const {INKS, HELMET, TROT, UP, DOWN, SIT} = window.LunaSprites, {DX, DY} = core, TILE = pixels.TILE, FLIGHT = 0.28;
    const paint = frames => frames.map(rows => sprite(rows, INKS)), flip = frames => frames.map(rows => rows.map(row => [...row].reverse().join('')));
    const right = paint(TROT), left = paint(flip(TROT)), up = paint(UP), down = paint(DOWN), sit = paint(SIT), ways = [up, left, down, right];
    const woof = sprite(['K.K..K', 'WK.WK.', '.WK.WK', 'WK.WK.', 'K.K..K'], INKS), coins = Array.from({length: 12}, () => ({x: 0, y: 0, t: 9})), at = {x: 0, y: 0};
    let next = 0, last = 0;
    skin.fruit.luna = sprite(HELMET, INKS);
    return {
        saw(event, maze) {
            if (event.type !== 'luna-coin' || still.matches) return;
            const coin = coins[next = (next + 1) % coins.length];
            coin.x = event.t % maze.W; coin.y = (event.t / maze.W) | 0; coin.t = 0;
        },
        draw(ctx, game, time, place) {
            const passed = Math.min(0.05, Math.max(0, time - last)), {luna, pac, maze} = game, W = maze.W; last = time;
            for (const coin of coins) {
                if (coin.t >= FLIGHT) continue;
                const k = (coin.t += passed) / FLIGHT, px = pac.t % W + DX[pac.d] * pac.p, py = ((pac.t / W) | 0) + DY[pac.d] * pac.p;
                if (k >= 1 || Math.abs(px - coin.x) > W / 2) { coin.t = FLIGHT; continue; }
                const x = Math.round((coin.x + (px - coin.x) * k + 0.5) * TILE), y = Math.round((coin.y + (py - coin.y) * k + 0.5) * TILE - 8 * Math.sin(k * Math.PI));
                ctx.fillStyle = INKS.K; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.fillStyle = INKS.F; ctx.fillRect(x - 1, y - 1, 2, 2);
            }
            if (!luna?.on || game.state === 'dying' || game.state === 'over') return;
            at.x = luna.t % W + DX[luna.d] * luna.p; at.y = ((luna.t / W) | 0) + DY[luna.d] * luna.p;
            const beat = still.matches ? 0 : Math.floor(time * (luna.bye > 0 || !luna.moving ? 4 : 10)) & 1;
            place((luna.bye > 0 || !luna.moving ? sit : ways[luna.d])[beat], at, luna.bye > 0 || !luna.moving ? 1 : 0, -2);
            if (luna.carries >= 0) { const x = Math.round((at.x + 0.5) * TILE), y = Math.round((at.y + 0.5) * TILE) - 14; ctx.fillStyle = INKS.K; ctx.fillRect(x - 4, y - 3, 8, 6); ctx.fillRect(x - 3, y - 4, 6, 8); ctx.fillStyle = INKS.L; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillRect(x - 2, y - 3, 4, 6); }
            if (luna.bark > 0) place(woof, at, luna.d === 1 ? -11 : 11, -7);
        }
    };
};
