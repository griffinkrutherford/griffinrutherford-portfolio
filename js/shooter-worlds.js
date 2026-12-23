/* The seven worlds of the shooter. STUB by PF3: quiet star fields. PF4 replaces this file. */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterWorlds = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    const ROLES = [['Shallow Light', '#1a8cff', '#ff5fa8', 112], ['Pulse Garden', '#12b886', '#ffb01a', 120], ['Two-Tone Sea', '#0fb5c9', '#ff7a1a', 116], ['The Bent Fields', '#7a3cff', '#ff3d9a', 108], ['Living Wallpaper', '#d6336c', '#1ad1ff', 126], ['The Wrong Way Round', '#5f7a12', '#8a1aff', 100], ['Under Everything', '#8a0f3c', '#1a5f7a', 92]];
    const WORLDS = ROLES.map(([name, primary, secondary, bpm], i) => {
        const rgb = [1, 3, 5].map(k => parseInt(primary.slice(k, k + 2), 16));
        const base = `rgb(${rgb.map(v => Math.round(v * .12 + 4)).join()})`, star = `rgb(${rgb.map(v => Math.round(v * .32 + 20)).join()})`;
        return {
            id: `w${i + 1}`, name, line: 'A placeholder sky.', bpm,
            palette: {primary, secondary, hues: ['#4df3ff', '#ffb03a'], bullet: '#ff5c7a', dark: '#07040f'},
            music: `w${i + 1}`, bossMusic: `b${i + 1}`, looks: {},
            prepare() {},
            draw(ctx, t, intensity, view) {
                ctx.fillStyle = base; ctx.fillRect(0, 0, view.W, view.H);
                ctx.fillStyle = star;
                for (let k = 0; k < 60; k++) ctx.fillRect((k * 73 + 11 * i) % view.W, Math.floor((k * 131 + view.scroll * (0.3 + (k % 3) * 0.3)) % view.H), 1 + k % 2, 1 + k % 2);
            }
        };
    });
    return {WORLDS};
});
