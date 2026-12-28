/* Before the glass opens there is only dark that breathes. Everything else is the boss (shooter-x2-look.js). */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterX2Skies = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    return function skies({w, h, ramp, BAYER}) {
        function before() {
            const pal = new Uint32Array(256); ramp(pal, 0, 16, ['#030208', '#0c1020', '#1a2238'], .03);
            return {pal, paint(ix, t) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) ix[y * w + x] = Math.max(0, Math.min(15, Math.floor(Math.hypot(x - 90, y - 104) / 26 + Math.sin(t * .8) + BAYER[(y & 3) << 2 | x & 3] / 16))); }};
        }
        return {x2: before};
    };
});
