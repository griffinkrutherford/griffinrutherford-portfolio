/*
 * What is behind the glass comes later than the game: its files are fetched when somebody is about to go there.
 * ready(world) says whether a world can be drawn; fetch(world) brings its files and joins them; a failed one may be asked for again after three seconds.
 */
(function () {
    'use strict';
    const FILES = {x2: ['pixels', 'bullets', 'bullet-families', 'voice', 'host', 'x2-skies', 'x2-glass', 'x2-void', 'x2-look', 'x2-shots', 'x2-collide', 'x2-collide-look', 'x2-attacks', 'x2-void-look', 'x2-void-acts', 'x2-glitch', 'x2-glitch-look', 'x2-after', 'shell-mask', 'shell-cast', 'shell-look', 'x2-shell', 'x2-shell-look', 'x2-bosses']};
    const src = document.currentScript.src, base = src.replace(/shooter-packs\.js.*$/, ''), tag = src.includes('?') ? src.slice(src.indexOf('?')) : '';
    const packs = new Map();
    const script = path => new Promise((done, fail) => { const el = document.createElement('script'); el.src = `${base}${path}${tag}`; el.async = false; el.onload = done; el.onerror = () => { el.remove(); fail(new Error(`Could not load ${path}`)); }; document.head.append(el); });
    window.ShooterPacks = {
        FILES,
        ready: world => !FILES[world] || packs.get(world) === true,
        fetch(world) {
            if (this.ready(world)) return Promise.resolve();
            if (!packs.has(world)) packs.set(world, Promise.all(FILES[world].map(part => script(`shooter-${part}.js`))).then(() => { window.ShooterBosses.join(window.ShooterX2Bosses); packs.set(world, true); }, error => { setTimeout(() => packs.delete(world), 3000); throw error; }));
            return packs.get(world);
        }
    };
})();
