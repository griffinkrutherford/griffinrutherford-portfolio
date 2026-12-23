/*
 * The false ending. The credits of Kaleidovoid roll, and nobody has taken the ship away. Letters can be shot off.
 * Somewhere past the bosses the list begins to go wrong, and at its end something is still on.
 * run(steps) moves it, draw() paints it over the game's own picture; `done` when it is over.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-letters.js')); else root.ShooterCredits = make(root.ShooterLetters);
})(typeof self !== 'undefined' ? self : this, function (letters) {
    'use strict';
    const W = 180, H = 270, SPEED = 30, GOLD = '#ffd93d', WHITE = '#ffffff', GREY = '#b8b0cc', WRONG = '#ff9ab0';
    /* The first bosses by name, then the same places again, asked of someone else. */
    function script(bosses) {
        const lines = [], add = (text, colour = WHITE, size = 1, gap = 13) => lines.push({text, colour, size, gap, gone: new Uint8Array(text.length), y: 0});
        add('KALEIDOVOID', GOLD, 2, 40); add('WITH', GREY);
        bosses.forEach(b => add(b.toUpperCase().replace(/[^A-Z0-9 .,?!'-]/g, ''), WHITE, 1, 15));
        add('', WHITE, 1, 14); add('THE SHIP', GREY); add('YOU', WHITE, 1, 30); add('THE SKY', GREY); add('SEVEN OF THEM', WHITE, 1, 30); add('THE EIGHTH', GREY); add('NOT FOUND', WRONG, 1, 30);
        add('SET', GREY); add('LEFT ON', WRONG, 1, 26); add('LEFT ON', WRONG, 1, 20); add('WHO', GREY); add('IS STILL FLYING', WRONG, 1, 26); add('THE END', GOLD, 2, 34); add('THE EN', GOLD, 2, 24); add('THE', GOLD, 2, 24); add('THEY ARE HOME', WRONG, 1, 0);
        let y = H + 8; for (const l of lines) { l.y = y; y += l.gap; }
        return {lines, end: y};
    }
    function create(bosses, {calm = false} = {}) {
        const {lines, end} = script(bosses); let t = 0, up = 0;
        return {
            lines, get done() { return up >= end - 100 && t > end / SPEED + 1; }, get wrong() { return Math.max(0, Math.min(1, (up - end * 0.55) / 90)); },
            /* Shots that meet a letter knock it out. Returns how many went. */
            run(dt, shots) {
                t += dt; const stop = end - 100, near = Math.max(0.3, Math.min(1, (stop - up) / 60)); up = Math.min(stop, up + SPEED * near * dt); let hits = 0;
                for (const s of shots) {
                    if (!s.on) continue;
                    for (const l of lines) {
                        if (Math.abs(l.y - up - s.y) > 4 * l.size) continue;
                        const i = Math.floor((s.x - (W - letters.wide(l.text, l.size)) / 2 + l.size / 2) / (6 * l.size));
                        if (i < 0 || i >= l.text.length || l.gone[i] || l.text[i] === ' ') continue;
                        l.gone[i] = 1; s.on = false; hits++; break;
                    }
                }
                return hits;
            },
            draw(ctx) {
                const {wrong} = this; ctx.globalAlpha = 0.5; ctx.fillStyle = '#07040f'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
                for (let n = 0; n < lines.length; n++) {
                    const l = lines[n], y = l.y - up; if (y < -10 || y > H + 10) continue;
                    letters.write(ctx, l.text, W / 2, y, l.colour, {size: l.size, skip: i => l.gone[i] === 1, dy: i => calm || !wrong ? 0 : wrong * 2 * Math.sin(t * 2 + i * 0.9 + n)});
                }
            }
        };
    }
    return {create};
});
