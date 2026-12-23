/* The bosses of the shooter. STUB by PF3: eight simple ones that show the interface. PF4 replaces this file. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterBosses = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const DOWN = Math.PI / 2;
    const fan = {id: 'fan', tell: 0.8, length: 2.2, rest: 0.8, step(t, dt, api) { if (api.every(t, dt, 0.7)) for (let i = -2; i <= 2; i++) api.shoot(0, 20, DOWN + i * 0.32, 65); }};
    const aimed = {id: 'aimed', tell: 0.6, length: 2, rest: 0.8, step(t, dt, api) { if (api.every(t, dt, 0.5)) api.shoot(0, 20, api.aim(0, 20), 80); }};
    const beam = {id: 'beam', tell: 0.6, length: 2, rest: 0.8, step(t, dt, api) { if (api.every(t, dt, 9)) { api.beam(-24, 14, 0.9, 0.8); api.beam(24, 14, 0.9, 0.8); } }};
    const make = (id, name, hp) => ({
        id, name, line: 'A placeholder.', w: 76, h: 44, enter: 2.5,
        move(t, phase, out) { out.x = 90 + 36 * Math.sin(t * (0.5 + phase * 0.15)); out.y = 62 + 6 * Math.sin(t * 1.1); },
        phases: [[fan, aimed], [beam, fan, aimed]].map(attacks => ({
            hp, attacks,
            parts: [{id: 'eye', x: 0, y: 12, w: 22, h: 16, weak: true}, {id: 'left', x: -28, y: 4, w: 18, h: 22, hp: 14}, {id: 'right', x: 28, y: 4, w: 18, h: 22, hp: 14}, {id: 'shell', x: 0, y: -10, w: 74, h: 16}]
        })),
        draw(ctx, boss) {
            const x = Math.round(boss.x), y = Math.round(boss.y);
            for (const part of boss.parts) {
                if (!part.alive) continue;
                ctx.fillStyle = '#07040f'; ctx.fillRect(x + part.x - part.w / 2 - 1, y + part.y - part.h / 2 - 1, part.w + 2, part.h + 2);
                ctx.fillStyle = part.id === 'eye' ? boss.hurt > 0.3 ? '#fff' : boss.attack.state === 'tell' ? '#ffd93d' : '#ff5c7a' : part.id === 'shell' ? '#6d5aa8' : '#8f7ad8';
                ctx.fillRect(x + part.x - part.w / 2, y + part.y - part.h / 2, part.w, part.h);
            }
        }
    });
    const list = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'final'].map((id, i) => make(id, `Keeper ${i + 1}`, 60 + i * 8));
    return {BOSSES: Object.fromEntries(list.map(b => [b.id, b]))};
});
