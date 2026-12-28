/*
 * Worlds whose pictures and bosses come later than the game: their files are fetched while the world before them is played.
 * What is behind the glass comes later than the game: its files are fetched when somebody is about to go there.
 * ready(world) says whether a world can be drawn; fetch(world) brings its files and joins them; a failed one may be asked for again after three seconds.
 */
(function () {
    'use strict';
    const FILES = {x2: ['skies', 'glass', 'void', 'look', 'shots', 'collide', 'collide-look', 'attacks', 'void-look', 'void-acts', 'glitch', 'glitch-look', 'after', 'tunnels', 'tunnels-look', 'shell-mask', 'shell-cast', 'shell-look', 'x2-shell', 'x2-shell-look', 'gaze', 'hole', 'end', 'end-look', 'bosses'], k1: ['enemies', 'skies', 'bosses', 'look'], k2: ['enemies', 'skies', 'bosses', 'look'], k3a: ['zoo-art', 'zoo'], k3b: ['paint-art', 'paint'], k3c: ['side-art', 'side'], k4: ['enemies', 'skies', 'bosses', 'look'], k5: ['enemies', 'skies', 'bosses', 'look']}, JOIN = {x2: 'ShooterX2', k1: 'ShooterK1', k2: 'ShooterK2', k4: 'ShooterK4', k5: 'ShooterK5'};
    const src = document.currentScript.src, base = src.replace(/shooter-packs\.js.*$/, ''), tag = src.includes('?') ? src.slice(src.indexOf('?')) : '';
    const packs = new Map(), of = world => world === 'xl' ? 'x2' : FILES[world] ? world : FILES[world.slice(0, 2)] ? world.slice(0, 2) : ''; // some come one world at a time; xl is a second place of the last boss
    const fileOf = (pack, part) => /^((x2-)?shell|gaze$)/.test(part) ? `shooter-${part}.js` : `shooter-${pack.slice(0, 2)}-${part}.js`; // the Shell has files under a name of its own
    const script = path => new Promise((done, fail) => { const el = document.createElement('script'); el.src = `${base}${path}${tag}`; el.async = false; el.onload = done; el.onerror = () => { el.remove(); fail(new Error(`Could not load ${path}`)); }; document.head.append(el); });
    function join(pack) {
        const name = JOIN[pack]; if (!name) return; // K3's files join by themselves
        if (pack === 'x2') { window.ShooterBosses.joinBehind(window.ShooterX2Bosses); return; }
        const enemies = window[`${name}Enemies`];
        window.ShooterEnemies.join(enemies); window.ShooterArt.join(enemies); window.ShooterAttacksLook.join(enemies); window.ShooterBosses.join(window[`${name}Bosses`]);
    }
    /* Before a second try: the shapes of its shots that were drawn the first time go, for every file runs again. */
    function forget(pack) { const {shapes} = window.ShooterBullets; for (const name of [...shapes.keys()]) if (name.startsWith(`${pack} `)) shapes.delete(name); }
    window.ShooterPacks = {
        FILES, join, fileOf,
        ready: world => !of(world) || packs.get(of(world)) === true,
        fetch(world) {
            const pack = of(world); if (!pack || packs.get(pack) === true) return Promise.resolve();
            if (!packs.has(pack)) packs.set(pack, Promise.all(FILES[pack].map(part => script(fileOf(pack, part)))).then(() => { join(pack); packs.set(pack, true); }, error => { setTimeout(() => { forget(pack); packs.delete(pack); }, 3000); throw error; }));
            return packs.get(pack);
        }
    };
})();
