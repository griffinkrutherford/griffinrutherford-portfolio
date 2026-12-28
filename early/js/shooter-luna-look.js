/* Draws Luna and her moonbeam in Kaleidovoid. The rules are in shooter-luna.js, her pictures in luna-sprites.js. Everything is painted once and then only placed. */
window.ShooterLunaLook = {
    create(makeCanvas) {
        'use strict';
        const {INKS, HELMET, ROCKET, WAVE} = window.LunaSprites, {BEAM, FULL} = window.ShooterLuna;
        const paint = (rows, inks = INKS) => {
            const c = makeCanvas(rows[0].length, rows.length), to = c.getContext('2d');
            rows.forEach((row, y) => [...row].forEach((key, x) => { if (key !== '.') { to.fillStyle = inks[key]; to.fillRect(x, y, 1, 1); } }));
            return c;
        };
        const helmet = paint(HELMET), rocket = ROCKET.map(rows => paint(rows)), wave = WAVE.map(rows => paint(rows)), moonbeam = beam();
        /* A crescent with a train of moonlight, thinning out in whole pixels. */
        function beam() {
            const c = makeCanvas(25, 34), to = c.getContext('2d');
            for (let y = 0; y < 34; y++) for (let x = 0; x < 25; x++) {
                const dx = x - 12, high = Math.hypot(dx, y - 13), low = Math.hypot(dx * .92, y - 20);
                if (high < 12.5 && low > 11.5) { to.fillStyle = high > 11.3 ? '#07040f' : y < 5 ? '#ffffff' : '#fff2b8'; to.fillRect(x, y, 1, 1); }
                else if (y > 9 && low < 12 && (x + y * 2) % 4 < (y < 16 ? 2 : 1) && (y < 24 || x % 2)) { to.fillStyle = y < 18 ? '#d8ecff' : '#8fb4f0'; to.fillRect(x, y, 1, 1); }
            }
            return c;
        }
        const stamp = (ctx, picture, x, y) => ctx.drawImage(picture, Math.round(x - picture.width / 2), Math.round(y - picture.height / 2));
        return {
            helmet: {plain: [helmet], lit: [helmet], hue: [[helmet], [helmet]], fps: 1},
            draw(ctx, g, time, calm) {
                for (const s of g.shots) if (s.on && s.p === BEAM) stamp(ctx, moonbeam, s.x, s.y + 8);
                const {luna} = g;
                if (!luna.on) return;
                const beat = calm ? 0 : Math.floor(time * 5) & 1, x = Math.round(luna.x + luna.lean * 2), y = Math.round(luna.y);
                stamp(ctx, (luna.bye > 0 || luna.happy > 0 ? wave : rocket)[beat], x, y);
                if (luna.bye > 0) return;
                for (let i = 0; i < luna.caught; i++) { ctx.fillStyle = '#07040f'; ctx.fillRect(x - FULL * 2 + i * 4, y + 11, 4, 4); ctx.fillStyle = '#fff2b8'; ctx.fillRect(x - FULL * 2 + 1 + i * 4, y + 12, 2, 2); } // what is in the helmet
                if (luna.clink > 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 6, y - 11, 1, 3); ctx.fillRect(x - 7, y - 10, 3, 1); }
                if (luna.left < 3) { ctx.fillStyle = '#9fdcff'; for (let i = 0; i < Math.ceil(luna.left); i++) ctx.fillRect(x - 4 + i * 4, y - 13, 2, 1); } // soon she has to go
            }
        };
    }
};
