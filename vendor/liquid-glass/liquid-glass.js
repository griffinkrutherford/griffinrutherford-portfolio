/*!
 * Liquid Glass, SVG engine. Copyright (c) 2026 Archis Vaze, MIT license (see LICENSE).
 * https://github.com/archisvaze/liquid-glass, by way of the Coherascent Labs liquid-glass-cards.js.
 * The optics are the library's own. What was changed is listed in README.md.
 */
(function () {
    'use strict';

    const SURFACE_FNS = {
        convex_squircle: x => Math.pow(1 - Math.pow(1 - x, 4), 0.25),
        convex_circle: x => Math.sqrt(1 - (1 - x) * (1 - x)),
        concave: x => 1 - Math.sqrt(1 - (1 - x) * (1 - x)),
        lip: x => {
            const convex = Math.pow(1 - Math.pow(1 - Math.min(x * 2, 1), 4), 0.25);
            const concave = 1 - Math.sqrt(1 - (1 - x) * (1 - x)) + 0.1;
            const t = 6 * x ** 5 - 15 * x ** 4 + 10 * x ** 3;
            return convex * (1 - t) + concave * t;
        }
    };
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

    /* How far a ray moves sideways at each point of the bezel (Snell's law). */
    function calculateRefractionProfile(glassThickness, bezelWidth, heightFn, ior, samples = 128) {
        const eta = 1 / ior, profile = new Float64Array(samples);
        function refract(nx, ny) {
            const k = 1 - eta * eta * (1 - ny * ny);
            if (k < 0) return null;
            const sq = Math.sqrt(k);
            return [-(eta * ny + sq) * nx, eta - (eta * ny + sq) * ny];
        }
        for (let i = 0; i < samples; i++) {
            const x = i / samples, y = heightFn(x), dx = 0.0001;
            const deriv = (heightFn(x + dx) - y) / dx, mag = Math.sqrt(deriv * deriv + 1);
            const ref = refract(-deriv / mag, -1 / mag);
            profile[i] = ref ? ref[0] * ((y * bezelWidth + glassThickness) / ref[1]) : 0;
        }
        return profile;
    }

    /* Calls paint(index, cos, sin, fromSide, coverage) for every pixel in the bezel of a rounded square. */
    function eachEdgePixel(size, r, bezel, paint) {
        const middle = size - r * 2, inner = Math.max(r - bezel, 0) ** 2, outer = (r + 1) ** 2;
        for (let y1 = 0; y1 < size; y1++) for (let x1 = 0; x1 < size; x1++) {
            const x = x1 < r ? x1 - r : x1 >= size - r ? x1 - r - middle : 0;
            const y = y1 < r ? y1 - r : y1 >= size - r ? y1 - r - middle : 0;
            const dSq = x * x + y * y;
            if (dSq > outer || dSq < inner || dSq === 0) continue;
            const dist = Math.sqrt(dSq), coverage = dSq < r * r ? 1 : 1 - (dist - r);
            if (coverage > 0) paint((y1 * size + x1) * 4, x / dist, y / dist, r - dist, coverage);
        }
    }
    function tile(size, fill, paint) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d'), image = ctx.createImageData(size, size);
        for (let i = 0; i < image.data.length; i += 4) image.data.set(fill, i);
        paint(image.data);
        ctx.putImageData(image, 0, 0);
        return canvas;
    }
    /* Red and green hold the horizontal and vertical shift; 128 means none. */
    const displacementTile = (r, bezel, profile, maxDisp) => tile(r * 2 + 2, [128, 128, 0, 255], data =>
        eachEdgePixel(r * 2 + 2, r, bezel, (i, cos, sin, fromSide, op) => {
            const disp = profile[Math.min(((fromSide / bezel) * profile.length) | 0, profile.length - 1)] || 0;
            data[i] = (128 + (-cos * disp) / maxDisp * 127 * op + 0.5) | 0;
            data[i + 1] = (128 + (-sin * disp) / maxDisp * 127 * op + 0.5) | 0;
        }));
    const specularTile = (r, bezel, angle) => tile(r * 2 + 2, [0, 0, 0, 0], data =>
        eachEdgePixel(r * 2 + 2, r, bezel, (i, cos, sin, fromSide, op) => {
            const dot = Math.abs(cos * Math.cos(angle) - sin * Math.sin(angle));
            const coeff = dot * Math.sqrt(Math.max(0, 1 - (1 - fromSide) ** 2)), col = (255 * coeff) | 0;
            data[i] = data[i + 1] = data[i + 2] = col;
            data[i + 3] = (col * coeff * op) | 0;
        }));

    /* The corners as they are, the edges stretched to the size of the surface. */
    function stretch(source, w, h, r) {
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        const from = [[0, r], [r, 2], [r + 2, r]], across = [[0, r], [r, w - 2 * r], [w - r, r]], down = [[0, r], [r, h - 2 * r], [h - r, r]];
        for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
            ctx.drawImage(source, from[col][0], from[row][0], from[col][1], from[row][1], across[col][0], down[row][0], across[col][1], down[row][1]);
        }
        return new Promise(resolve => canvas.toBlob(blob => resolve(blob ? URL.createObjectURL(blob) : ''), 'image/png'));
    }

    const tiles = new Map();
    /* Resolves to {markup, urls} for a <filter> that fits a surface of this size, or null when it is too small for a bezel. */
    async function createFilter(id, {width, height, radius, blur = 0.3, ior = 3, surface = 'convex_squircle', specularOpacity = 0.5, specularSaturation = 4}) {
        const minDim = Math.min(width, height), r = Math.min(Math.round(radius), Math.floor(minDim / 2) - 1);
        const bezel = Math.min(clamp(Math.round(minDim * 0.3), 2, 60), r - 1, minDim / 2 - 1), thickness = clamp(Math.round(minDim * 0.4), 10, 200);
        if (r < 2 || bezel < 2) return null;
        const key = [r, bezel, thickness, ior, surface].join();
        if (!tiles.has(key)) {
            const profile = calculateRefractionProfile(thickness, bezel, SURFACE_FNS[surface], ior), maxDisp = Math.max(...profile.map(Math.abs)) || 1;
            tiles.set(key, {maxDisp, shift: displacementTile(r, bezel, profile, maxDisp), shine: specularTile(r, bezel * 2.5, Math.PI / 3)});
        }
        const {maxDisp, shift, shine} = tiles.get(key);
        const urls = await Promise.all([stretch(shift, width, height, r), stretch(shine, width, height, r)]);
        const image = (url, result) => `<feImage href="${url}" x="0" y="0" width="${width}" height="${height}" result="${result}"/>`;
        return {urls, markup: `<filter id="${id}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="blurred_source"/>
            ${image(urls[0], 'disp_map')}
            <feDisplacementMap in="blurred_source" in2="disp_map" scale="${maxDisp}" xChannelSelector="R" yChannelSelector="G" result="displaced"/>
            <feColorMatrix in="displaced" type="saturate" values="${specularSaturation}" result="displaced_sat"/>
            ${image(urls[1], 'spec_layer')}
            <feComposite in="displaced_sat" in2="spec_layer" operator="in" result="spec_masked"/>
            <feComponentTransfer in="spec_layer" result="spec_faded"><feFuncA type="linear" slope="${specularOpacity}"/></feComponentTransfer>
            <feBlend in="spec_masked" in2="displaced" mode="normal" result="with_sat"/>
            <feBlend in="spec_faded" in2="with_sat" mode="normal"/></filter>`};
    }

    window.LiquidGlass = {createFilter, calculateRefractionProfile, SURFACE_FNS};
})();
