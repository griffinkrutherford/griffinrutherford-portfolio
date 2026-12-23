/* Explosions and trails of the shooter. STUB by PF3. PF4 replaces this file. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterEffects = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function create() {
        const MAX = 160, x = new Float32Array(MAX), y = new Float32Array(MAX), vx = new Float32Array(MAX), vy = new Float32Array(MAX), life = new Float32Array(MAX), ink = new Array(MAX).fill('#fff');
        let next = 0;
        const burst = (e, count, speed, colour) => {
            for (let i = 0; i < count; i++) {
                const a = i / count * 6.283 + next, v = speed * (0.4 + (next % 7) / 10);
                x[next] = e.x; y[next] = e.y; vx[next] = Math.cos(a) * v; vy[next] = Math.sin(a) * v; life[next] = 0.25 + (next % 5) * 0.07; ink[next] = i % 3 ? colour : '#fff';
                next = (next + 1) % MAX;
            }
        };
        return {
            event(e) {
                if (e.type === 'kill') burst(e, e.role === 'heavy' || e.role === 'captor' ? 14 : 9, 60, '#ffd93d');
                if (e.type === 'playerHit' || e.type === 'bossPart') burst(e, 24, 80, '#ff5c7a');
                if (e.type === 'bossDown') burst(e, 70, 120, '#ffd93d');
                if (e.type === 'item' || e.type === 'capsule') burst(e, 8, 40, '#7dffb0');
            },
            step(dt) { for (let i = 0; i < MAX; i++) if (life[i] > 0) { life[i] -= dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt; } },
            draw(ctx) { for (let i = 0; i < MAX; i++) if (life[i] > 0) { ctx.fillStyle = ink[i]; const s = life[i] > 0.2 ? 2 : 1; ctx.fillRect(x[i] | 0, y[i] | 0, s, s); } },
            clear() { life.fill(0); }
        };
    }
    return {create};
});
