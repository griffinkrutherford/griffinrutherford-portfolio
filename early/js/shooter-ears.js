/*
 * Listens to a game of Kaleidovoid and plays the shots, the warnings and the attacks. It only looks at the game and changes nothing in it.
 * The sounds are recipes (shooter-pews.js, shooter-attack-sounds.js), made ahead of time in slices of BUDGET ms a frame and then played from
 * memory: a shot costs three small nodes, however rich it sounds, and no frame waits for one. What is not made yet is left out, never late.
 *
 *   const ears = ShooterEars.create(context, output, {key, from, hit, way})   key(): home note of the music (MIDI). from: the one this replaces
 *        hit(boss, attack, x): true if this hit is a recording that has just been started. way(boss, attack): a way out of its own for its warning, or null
 *   ears.hear(game)       every frame while the game is played. ears.hear(null) when it is not: everything long stops
 *   ears.takes(type)      an event of the game: true if its sound is made here. Loud events also push the shots back for a moment
 *   ears.play(name, how)  for the sound board. Names: shot:<power> wing:<fighter> act:<fighter> piece:<look> warn:/hit:<boss>:<attack>:<seconds> whine: beam: small: ...
 *
 * Who is heard when much happens at once, strongest first: a hit on the ship and dialogue (js/shooter-music.js), warnings, lasers, big attacks,
 * the own ship, the ships at its side, small enemy shots. Every group has a number of voices, all together ALL; a new sound ends an old one of
 * the same or a weaker group. Follow-up shots are softer than the first, and no sound is heard twice in a row.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./arcade-synth.js'), require('./shooter-pews.js'), require('./shooter-attack-sounds.js'), require('./shooter-powers.js')); else root.ShooterEars = make(root.ArcadeSynth, root.ShooterPews, root.ShooterAttackSounds, root.ShooterPowers);
})(typeof self !== 'undefined' ? self : this, function (Synth, Pews, Attacks, Powers) {
    'use strict';

    const BUDGET = 2, ALL = 16, OUT = 2.2, KEEP = 220, WIDE = 0.65, REST = 0.45; // ms a frame for making sounds, voices at once, how loud all of it is beside the music (measured in tests/shooter-sounds.browser.cjs), sounds kept, how far to the side, and the pause after which a shot is a first one again
    /* rank: who may push whom out. voices, and how loud (dB). */
    const GROUPS = {
        warn: {rank: 5, voices: 2, level: -1}, beam: {rank: 4, voices: 2, level: -2}, big: {rank: 3, voices: 4, level: -4},
        own: {rank: 2, voices: 4, level: -3}, mate: {rank: 1, voices: 3, level: -12}, small: {rank: 0, voices: 2, level: -13}
    };
    /* Events that must be heard: how far the ship's shots and the enemies step back (dB), and for how long. */
    const LOUD = {playerHit: [-12, 0.7], over: [-12, 1.5], boss: [-7, 1.6], bossPhase: [-7, 0.9], bossDown: [-7, 1.6], bossPart: [-4, 0.5], murmur: [-7, 1.2], say: [-6, 0.6], note: [-6, 0.8], capture: [-7, 0.9], miniDown: [-6, 0.8]};
    /* The least time between two of the same kind. */
    const GAPS = {curtain: 0.11, spiral: 0.13, aimed: 0.12, row: 0.16, ring: 0.2, voice: 0.18, bomb: 0.22, dash: 0.25, summon: 0.2, laser: 0.2, collide: 0.15, small: 0.1, piece: 0.16, act: 0.2, dive: 0.9, rock: 0.8, shell: 0.06, call: 1.4};
    const OFF = 0, DIVE = 5, SNARE = 6, FALL = 7, CALL = 0.5, PULL = 2.6, SOFT = 0.012, WHINE = 1.2, BEAM = 2.4, GOLD = 1.6, LAYER = 0.9, VOID_BEAM = 1.05; // seconds: how long a captor calls and pulls, how a voice is ended without a click, and the one whine and the one beam that are cut to every length
    const dB = v => 10 ** (v / 20), clock = () => typeof performance === 'undefined' ? Date.now() : performance.now();
    const tidy = seconds => Math.max(0.1, Math.round(seconds * 20) / 20);

    /* What a name stands for: its layers for one variant, how many variants there are, how finely it is made. */
    function recipe(name, spec) {
        const [what, a, b, c] = name.split(':'), seconds = +(c || b);
        switch (what) {
            case 'shot': return {n: Pews.VARIANTS * 2, rate: 32000, make: (home, v) => Pews.pew(a, {home, v: v % Pews.VARIANTS, soft: v >= Pews.VARIANTS, spec})};
            case 'wing': case 'act': return {n: what === 'act' ? 3 : 4, rate: 32000, make: (home, v) => Pews.wing(a, {home, v, act: what === 'act'})};
            case 'piece': return {n: 4, rate: 32000, make: (home, v) => Pews.piece(a, {home, v})};
            case 'body': case 'shell': return {n: what === 'shell' ? Pews.VARIANTS : 3, rate: 32000, make: (home, v) => Pews[what]({home, v})};
            case 'warn': return {n: 1, rate: 24000, make: home => Attacks.warn(spec, {home, length: seconds})};
            case 'hit': return {n: Attacks.HITS, rate: 24000, make: (home, v) => Attacks.hit(spec, {home, v})};
            case 'whine': case 'beam': return {n: 1, rate: 24000, make: home => Attacks[what](a, {home, length: seconds})};
            case 'small': return {n: Attacks.HITS, rate: 24000, make: (home, v) => Attacks.common('small', a, {home, v})};
            default: return {n: 1, rate: 24000, make: home => Attacks.common(what, a, {home, length: seconds || 0})}; // rock, call, pull
        }
    }

    function create(context, output, {key = () => 60, from = null, hit = null, way = null} = {}) {
        const guard = context.createDynamicsCompressor(), exit = context.createGain(), groups = {}, stats = {played: 0, dropped: 0, missed: 0, most: 0, late: new Set(), names: new Set()};
        guard.threshold.value = -10; guard.ratio.value = 6; guard.attack.value = 0.002; guard.release.value = 0.12; guard.knee.value = 6; guard.connect(exit).connect(output); exit.gain.value = OUT;
        for (const [name, {level}] of Object.entries(GROUPS)) { const gain = context.createGain(); gain.gain.value = dB(level); gain.connect(guard); groups[name] = {...GROUPS[name], gain, full: dB(level), live: []}; }
        const sounds = from ? from.leave() : new Map(), queue = [], last = {}, recent = {}, now = () => context.currentTime;

        /* ---------- Making them ahead of time ---------- */

        const tone = () => { const k = key(); return Number.isFinite(k) ? k : 60; }, homeOf = k => 440 * 2 ** ((61 + ((Math.round(k) - 61) % 12 + 12) % 12 - 69) / 12);
        /* Asks for a sound, first of all if it is `soon`. In a new key it is made again, and the old one bent until then. */
        function want(name, spec = null, soon = false) {
            let sound = sounds.get(name), k = Math.round(tone()); if (sound) { sounds.delete(name); sounds.set(name, sound); } else sounds.set(name, sound = {...recipe(name, spec), takes: [], key: null});
            if (sound.key !== null && (sound.key - k) % 12 === 0) return sound;
            sound.key = k; const order = Array.from({length: sound.n}, (_, v) => ({sound, v, k, job: null}));
            for (let i = queue.length - 1; i >= 0; i--) if (queue[i].sound === sound) queue.splice(i, 1);
            if (soon) queue.unshift(...order); else queue.push(...order);
            for (const old of sounds.keys()) { if (sounds.size <= KEEP) break; if (old !== name) sounds.delete(old); }
            return sound;
        }
        function work(ms = BUDGET) {
            const until = clock() + ms;
            while (queue.length) {
                const one = queue[0], {sound, v, k} = one; one.job = one.job || Synth.job(sound.make(homeOf(k), v), {rate: sound.rate, seed: v + 1});
                if (one.job.step()) { const {data, rate} = one.job, buffer = context.createBuffer(1, data.length, rate); buffer.copyToChannel(data, 0); sound.takes[v] = {buffer, k}; queue.splice(queue.indexOf(one), 1); }
                if (clock() >= until) return false;
            }
            return true;
        }

        /* ---------- Playing them ---------- */

        const every = (what, seconds) => { const t = now(); if (t - (recent[what] ?? -9) < seconds) return false; recent[what] = t; return true; };
        const living = () => { const t = now(); let n = 0; for (const name in groups) { const g = groups[name]; if (g.live.length) g.live = g.live.filter(v => v.end > t); n += g.live.length; } return n; };
        function end(voice, seconds = SOFT) {
            const t = now(); if (voice.end <= t) return; voice.end = t;
            voice.level.gain.cancelScheduledValues(t); voice.level.gain.setValueAtTime(voice.gain, t); voice.level.gain.linearRampToValueAtTime(0, t + seconds); try { voice.source.stop(t + seconds + 0.01); } catch (over) { /* it had ended by itself */ }
        }
        /* pick: this variant; among: [from, to) of them. end: it begins so long before its end; until: then it fades. Returns the voice, or null. */
        function play(name, group, {x = 90, gain = 1, pick = -1, among = null, cents = 12, end: left = 0, until = 0, room = 0, to = null} = {}) {
            const sound = sounds.get(name), g = groups[group]; if (!sound) { stats.missed++; stats.late.add(name); return null; }
            let v = pick; if (v < 0) { const [a, b] = among || [0, sound.n], n = b - a; v = n > 1 ? a + (((last[name] ?? a) - a + 1 + (Math.random() * (n - 1) | 0)) % n) : a; }
            let take = sound.takes[v]; if (!take) { take = sound.takes.find(Boolean); v = sound.takes.indexOf(take); } if (!take) { stats.missed++; stats.late.add(name); return null; }
            last[name] = v;
            const t = now(), all = living();
            if (g.live.length >= (room || g.voices)) { if (group === 'small') { stats.dropped++; return null; } end(g.live.shift()); }
            else if (all >= ALL) { const weak = Object.values(groups).filter(o => o.rank <= g.rank && o.live.length).sort((a, b) => a.rank - b.rank)[0]; if (!weak) { stats.dropped++; return null; } end(weak.live.shift()); }
            const source = context.createBufferSource(), level = context.createGain(), apart = tone() - take.k, bent = apart - 12 * Math.round(apart / 12), rate = 2 ** ((bent + (Math.random() * 2 - 1) * cents / 100) / 12);
            source.buffer = take.buffer; source.playbackRate.value = rate; level.gain.value = gain; source.connect(level);
            const side = context.createStereoPanner ? context.createStereoPanner() : null; if (side) { side.pan.value = Math.max(-1, Math.min(1, ((Number.isFinite(x) ? x : 90) - 90) / 90)) * WIDE; level.connect(side); } if (to) { const out = context.createGain(); out.gain.value = g.full; (side || level).connect(out).connect(to); } else (side || level).connect(g.gain);
            source.onended = () => { level.disconnect(); side?.disconnect(); };
            const long = take.buffer.duration / rate, skip = left && left < long ? long - left : 0, wait = left > long ? left - long : 0; source.start(t + wait, skip * rate);
            if (skip) { level.gain.setValueAtTime(0, t); level.gain.linearRampToValueAtTime(gain, t + 0.02); }
            if (until && until < long) { level.gain.setValueAtTime(gain, t + until); level.gain.linearRampToValueAtTime(0, t + until + 0.25); source.stop(t + until + 0.27); }
            const voice = {source, level, gain, end: t + wait + Math.min(long - skip, until ? until + 0.27 : 99)}; g.live.push(voice); stats.played++; stats.names.add(name); stats.most = Math.max(stats.most, living());
            return voice;
        }
        /* Steps back for something more important, and returns by itself. */
        function duck(names, by, seconds) {
            const t = now(); for (const name of names) { const {gain, full} = groups[name], g = groups[name]; if (g.until > t + seconds && g.depth <= by) continue; g.until = t + seconds; g.depth = by; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(full * dB(by), t, 0.012); gain.gain.setTargetAtTime(full, t + seconds, 0.12); }
        }

        /* ---------- Watching the game ---------- */

        let game = null, fired = -1, heat = 0, shotAt = -9, shots = 0, tune = 0, frame = 0, stage = '', asked = '', heardAt = -9, warning = null, attack = '', state = '', layer = null, called = null;
        const on = {bullets: [], shots: []}, ages = {bullets: [], shots: []}, foes = [], rays = [], acts = [];
        const cry = (boss, a, id) => Attacks.find(boss.def.id, id, game.stage?.world, a?.sound), worldOf = () => Attacks.WORLDS[game.stage?.world] || 'canvas';
        const materialOf = boss => cry(boss, null, '').material;

        function forget() { fired = game ? game.firedAt : -1; due.length = 0; calls = (game?.boss?.wake?.called ?? 0) - 1; attack = state = ''; on.bullets.length = on.shots.length = foes.length = 0; for (const ray of rays) if (ray?.voice) end(ray.voice, 0.05); rays.length = 0; if (warning) end(warning, 0.05); warning = null; if (game) look(true); }
        /* What is new in a pool since the last frame. The first look only learns what is there. */
        function look(quiet) {
            const fresh = {n: 0, x: 0, boss: 0, bossX: 0, piece: ''}, boss = game.boss, firing = boss?.on && (boss.signs || boss.attack?.state === 'fire') && !(boss.dying > 0);
            game.bullets.forEach((b, i) => {
                const is = b.on && (!on.bullets[i] || b.t < ages.bullets[i]) && b.t < 0.1; on.bullets[i] = b.on; ages.bullets[i] = b.t; if (!is || quiet) return;
                if (firing && (boss.def.guest || !(b.from && b.from !== boss.attack.id))) { fresh.boss++; fresh.bossX += b.x; } else { fresh.n++; fresh.x += b.x; }
            });
            game.shots.forEach((s, i) => { const is = s.on && s.loose && (!on.shots[i] || s.life < ages.shots[i]); on.shots[i] = s.on; ages.shots[i] = s.life; if (is && !quiet && Pews.PIECES[s.p?.look] && s.p !== game.power?.spec) { fresh.piece = s.p.look; fresh.pieceX = s.x; } });
            return fresh;
        }

        /* What may be needed in the next seconds: these shots, those of an item on its way down, and all that this boss can do. */
        function prepare() {
            const {power, ship, boss} = game, id = power?.id || 'plain', side = [...new Set([...kindsAtSide(), ...(game.strays || []).filter(s => s.on).map(s => s.kind || 'own')])] /* also those on their way to the wing: they shoot at once */, items = game.items.filter(i => i.on && Powers.POWERS[i.kind]).map(i => i.kind);
            const sign = `${id} ${side} ${items} ${boss?.on ? `${boss.def.id} ${(boss.attacks || []).map(a => a.id)}` : ''} ${game.stage?.id} ${Math.round(tone())}`; if (sign === asked) return; asked = sign;
            want('shot:plain', null, true); want(`shot:${id}`, power?.spec, true); want('body'); want('wing:own'); // a second ship of one's own can come back at any moment
            for (const kind of side) { want(`wing:${kind}`); want(`act:${kind}`); }
            if (boss?.on) {
                const material = materialOf(boss); want('shell');
                if (boss.signs) for (const id of Object.keys(boss.def.signs)) { const spec = cry(boss, null, id); want(`warn:${boss.def.id}:${id}:${tidy(boss.lead)}`, spec); want(`hit:${boss.def.id}:${id}`, spec); } else
                for (const list of [...boss.def.phases.map(p => p.attacks), boss.attacks || []]) for (const a of list) { const spec = cry(boss, a, a.id); if (spec.family !== 'collide') for (const seconds of boss.def.tells?.(a.id, game.level) || [a.tell]) want(`warn:${boss.def.id}:${a.id}:${tidy(seconds)}`, spec); want(`hit:${boss.def.id}:${a.id}`, spec); if (spec.family === 'laser') { want(`whine:${material}:${WHINE}`); want(`beam:${material}:${BEAM}`); } }
            }
            if (boss?.on && Attacks.CALLED[boss.def.id]) for (const [id, [material, family, , seconds]] of Object.entries(Attacks.CALLED[boss.def.id])) { const who = boss.def.id, spec = Attacks.find(who, id); want(`warn:${who}:${id}:${seconds}`, spec); if (family === 'laser') want(`beam:${material}:${VOID_BEAM}`); else want(`hit:${who}:${id}`, spec); }
            if (boss?.on && boss.tuned && !boss.own) for (const id of Attacks.LAYERS) want(`warn:${boss.def.id}:${id}:${LAYER}`, Attacks.find(boss.def.id, id, game.stage?.world));
            if (boss?.on && boss.def.guest) for (const g of boss.def.guests) { const spec = Attacks.find(g.boss, g.attack); want(`warn:${g.boss}:${g.attack}:${tidy(boss.def.lead(game))}`, spec); want(`hit:${g.boss}:${g.attack}`, spec); }
            if (boss?.on && boss.def.gold) want(`warn:${boss.def.id}:gold:${GOLD}`, {material: materialOf(boss), family: 'collide', step: 0});
            const world = worldOf(); want(`small:${world}`); want(`warn:dive:${world}:0.7`, {material: world, family: 'dash', step: 0}); want(`hit:dive:${world}`, {material: world, family: 'dash', step: 0});
            if (!boss?.on) { want(`call:${world}:${CALL}`); want(`pull:${world}:${PULL}`); want(`rock:${world}`); }
            for (const kind of items) { if (kind === power?.a || kind === power?.b) continue; const base = power?.b || power?.a; const next = base ? Powers.mixOf(base, kind) : kind; want(`shot:${next}`, Powers.MIXTURES[next] || Powers.POWERS[next]); }
            for (const {look} of [power?.spec?.burst?.piece, power?.spec?.shed?.piece, power?.spec?.pulse?.piece, power?.spec?.burst?.piece?.seed?.piece].filter(Boolean)) if (Pews.PIECES[look]) want(`piece:${look}`);
        }
        const kindsAtSide = () => { const n = (game.ship.ships || 1) - 1, kinds = []; for (let i = 0; i < n; i++) kinds.push(game.wings?.[i] || 'own'); return kinds; };

        function own() {
            if (game.hull) return; // that ship has a recording of its own (js/shooter-music.js)
            const {ship} = game, t = now(), first = t - shotAt > REST, soft = !first, id = game.power?.id || 'plain', n = Pews.VARIANTS, ships = ship.ships || 1; shotAt = t; shots++;
            heat = first ? 0 : Math.min(1, heat + 0.25); const strong = ((game.beat % 1) + 1) % 1 < 0.2 ? 1.15 : 1, gain = first ? 1 : (0.78 - 0.22 * heat) * strong;
            const name = sounds.get(`shot:${id}`)?.takes.length ? `shot:${id}` : 'shot:plain', voice = play(name, 'own', {x: ship.x, gain: gain * (1 - 0.07 * (ships - 1)) * (ship.hue === 1 ? 0.94 : 1), among: soft ? [n, 2 * n] : [0, n]});
            if (voice) tune = last[name] % n;
            if (ships > 1 && sounds.get('body')?.takes.length) play('body', 'own', {x: ship.x, gain: gain * (ships > 2 ? 0.5 : 0.36)});
            const side = kindsAtSide(); side.forEach((kind, i) => { if (first || (shots + i) % 2) play(`wing:${kind}`, 'mate', {x: ship.x + (i ? 1 : -1) * 34, gain: first ? 1 : 0.7}); });
        }
        function traits() {
            game.acts?.forEach((t, i) => { const was = acts[i]; acts[i] = t; if (was === undefined || t === was || t < 0) return; const kind = kindsAtSide()[i]; if (kind && every('act', GAPS.act)) play(`act:${kind}`, 'mate', {x: game.ship.x + (i ? 34 : -34), gain: 1.5}); });
        }
        function bossAttacks(fresh) {
            const {boss} = game; if (boss.def?.guest) return guests(fresh); const a = boss.attack, was = state, plan = (boss.attacks || boss.def?.phases[boss.phase]?.attacks)?.find(p => p.id === a.id), id = `${boss.phase} ${a.id}`, live = boss.on && !(boss.dying > 0) && !(boss.entering > 0) && !(boss.ease > 0) && plan;
            state = live ? a.state : ''; const begins = live && state === 'tell' && (was !== 'tell' || attack !== id); attack = id;
            if (warning && state !== 'tell') { if (was === 'tell' && state !== 'fire') end(warning, 0.05); warning = null; }
            if (boss.signs) { signs(fresh); return; }
            if (!live) { layer = null; return; } if (boss.layer !== layer) { layer = boss.layer; if (layer) play(`warn:${boss.def.id}:${layer.id}:${LAYER}`, 'big', {x: boss.x, cents: 0}); }
            const spec = cry(boss, plan, a.id);
            const told = boss.def.tells?.(a.id, game.level), call = boss.def.calls?.(game) || null, marked = call && call !== called; called = call;
            if (begins && a.t < 0.12 && spec.family !== 'collide') { const length = tidy(told ? boss.wake.told ? boss.wake.lasts : told[boss.wake.seen?.[a.id] ? 1 : 0] : plan.tell); warning = play(`warn:${boss.def.id}:${a.id}:${length}`, 'warn', {x: boss.x, cents: 0, to: way?.(boss.def.id, a.id)}); duck(['own', 'mate', 'small'], -4, Math.min(length, 0.7)); }
            if (marked) play(`warn:${boss.def.id}:${a.id}:${tidy(told[1])}`, 'big', {x: boss.x, cents: 0, gain: 0.8}); // it has marked the next places
            if (fresh.boss && !marked && every(`hit ${a.id}`, GAPS[spec.family]) && !hit?.(boss.def.id, a.id, fresh.bossX / fresh.boss)) play(`hit:${boss.def.id}:${a.id}`, 'big', {x: fresh.bossX / fresh.boss, gain: Math.min(1, 0.55 + 0.12 * Math.sqrt(fresh.boss)) * (GAPS[spec.family] < 0.14 ? 0.7 : 1)});
        }
        /* A small one says itself what comes next (signs): the call when the light gathers, and the sound of that attack when its shots are out. */
        let told = 0;
        function signs(fresh) {
            const {boss} = game, calls = boss.calls, news = calls !== told; told = calls; if (!boss.on || boss.dying > 0) return; const who = boss.def.id, id = boss.doing;
            if (news && calls && every(`call ${boss.called}`, GAPS.call)) { play(`warn:${who}:${boss.called}:${tidy(boss.lead)}`, 'warn', {x: boss.x, cents: 0}); duck(['own', 'mate', 'small'], -4, boss.lead); }
            if (fresh.boss && id) { const {family} = cry(boss, null, id); if (every(`hit ${id}`, GAPS[family])) play(`hit:${who}:${id}`, 'big', {x: fresh.bossX / fresh.boss, gain: Math.min(1, 0.55 + 0.12 * Math.sqrt(fresh.boss)) * (GAPS[family] < 0.14 ? 0.7 : 1)}); }
        }
        /* A boss that plays others: each is heard as itself, from the moment its first shots are drawn. */
        function guests(fresh) {
            const {boss} = game, show = boss.on && !(boss.dying > 0) && !(boss.entering > 0) && boss.def.guest(boss); if (!show) { attack = ''; return; }
            const {now: is, next, lead} = show, id = next ? `guest ${next.n}` : attack;
            if (id !== attack) { attack = id; play(`warn:${next.boss}:${next.attack}:${tidy(lead)}`, 'warn', {x: boss.x, cents: 0}); duck(['own', 'mate', 'small'], -4, Math.min(lead, 0.7)); }
            if (is && fresh.boss) { const {family} = Attacks.find(is.boss, is.attack); if (every(`hit ${is.attack}`, GAPS[family])) play(`hit:${is.boss}:${is.attack}`, 'big', {x: fresh.bossX / fresh.boss, gain: Math.min(1, 0.55 + 0.12 * Math.sqrt(fresh.boss)) * (GAPS[family] < 0.14 ? 0.7 : 1)}); }
        }
        /* Void, and those who look after its shell: each thing they do is announced with its own warning, which ends when it hurts, and then sounds itself. What is called off falls silent. */
        let calls = -1; const due = [];
        function voids() {
            const {boss} = game, who = boss?.def?.id, table = Attacks.CALLED[who], s = boss?.on && table && boss.wake;
            if (!s || boss.dying > 0 || s.end) { if (due.length) { for (const one of due) if (one.voice) end(one.voice, 0.1); due.length = 0; } return; }
            const t = now();
            for (const c of s.calls) if (c.n > calls) { calls = c.n; due.push({at: t + c.seconds, id: c.id, call: c, voice: play(`warn:${who}:${c.id}:${table[c.id][3]}`, 'warn', {x: boss.x, cents: 0, end: c.seconds, room: 4})}); }
            for (let i = due.length - 1; i >= 0; i--) if (due[i].call.off) { const [one] = due.splice(i, 1); if (one.voice) end(one.voice, 0.1); } else if (t >= due[i].at) {
                const [{id}] = due.splice(i, 1);
                if (table[id][1] === 'laser') play(`beam:${table[id][0]}:${VOID_BEAM}`, 'beam', {x: boss.x, cents: 0}); else play(`hit:${who}:${id}`, 'big', {x: boss.x});
            }
        }
        /* One sound for all the beams that begin together. It starts and ends with what is seen. */
        function beams() {
            if (!game.beams) return; let n = 0, x = 0, first = null; const lit = [];
            game.beams.forEach((b, i) => {
                const was = rays[i]; if (!b.on) { if (was?.voice && was.b > was.t) end(was.voice, 0.08); rays[i] = null; return; }
                if (!was || b.t < was.t) { rays[i] = {t: b.t, b: b.tell + b.hold - 0.05, lit: false}; n++; x += b.x; first = first || [b, i]; } else was.t = b.t;
                if (b.t > b.tell && !rays[i].lit) { rays[i].lit = true; lit.push([b, i]); }
            });
            const material = game.boss?.on ? materialOf(game.boss) : worldOf();
            if (first && first[0].t < 0.12) { const [b, i] = first; want(`whine:${material}:${WHINE}`); want(`beam:${material}:${BEAM}`); rays[i].voice = play(`whine:${material}:${WHINE}`, 'beam', {x: x / n, gain: 0.8, cents: 0, end: b.tell - b.t}); }
            if (lit.length) { const [b, i] = lit[0]; if (rays[i].voice) end(rays[i].voice, 0.02); rays[i].voice = play(`beam:${material}:${BEAM}`, 'beam', {x: lit.reduce((sum, [ray]) => sum + ray.x, 0) / lit.length, cents: 0, until: b.hold}); duck(['own', 'mate', 'small'], -4, Math.min(1, b.hold)); }
        }
        function others(fresh) {
            const world = worldOf();
            if (fresh.n && every('small', GAPS.small)) play(`small:${world}`, 'small', {x: fresh.x / fresh.n, gain: Math.min(1, 0.6 + 0.1 * fresh.n)});
            game.enemies.forEach((e, i) => {
                const was = foes[i] || (foes[i] = {state: OFF, t: 0, snare: 0, voice: null}), heavy = e.role === 'heavy' || e.role === 'captor';
                if (e.state === DIVE && e.role !== 'mote' && e.role !== 'dancer') {
                    if (was.state !== DIVE && e.t < 0.1) { was.dives = every('dive', GAPS.dive); if (was.dives) play(`warn:dive:${world}:0.7`, 'small', {x: e.x, gain: heavy ? 1 : 0.6}); }
                    else if (was.dives && was.t < 0.75 && e.t >= 0.75) { was.dives = false; play(`hit:dive:${world}`, 'small', {x: e.x, gain: heavy ? 1.2 : 0.7}); }
                }
                if (e.state === SNARE && !e.carry) {
                    if (e.snare >= 0.01 && was.snare < 0.01) was.voice = play(`call:${world}:${CALL}`, 'big', {x: e.x, gain: 0.7, cents: 0});
                    if (e.snare >= CALL && was.snare < CALL) was.voice = play(`pull:${world}:${PULL}`, 'beam', {x: e.x, gain: 0.8, cents: 0});
                } else if (was.voice) { end(was.voice, 0.1); was.voice = null; }
                if (e.state === FALL && e.role === 'rock' && was.state !== FALL && every('rock', GAPS.rock)) play(`rock:${world}`, 'small', {x: e.x});
                was.state = e.state; was.t = e.t; was.snare = e.state === SNARE ? e.snare : 0;
            });
        }

        function hear(g) {
            work(); if (!g || g.state === 'over' || g.state === 'ending' || g.state === 'done') { if (game) { game = null; forget(); } want('shot:plain'); return; }
            const t = now(), here = `${g.stage?.id} ${g.boss?.phase}`;
            if (g !== game || t - heardAt > 0.4) { game = g; asked = ''; forget(); acts.length = 0; } else if (here !== stage) { for (const ray of rays) if (ray?.voice) end(ray.voice, 0.05); }
            heardAt = t; stage = here; if (frame++ % 6 === 0) prepare();
            const fresh = look(false);
            if (g.firedAt !== fired) { fired = g.firedAt; own(); }
            traits(); if (g.boss) bossAttacks(fresh); voids(); beams(); others(fresh);
            if (fresh.piece && every('piece', GAPS.piece)) { if (want(`piece:${fresh.piece}`, null, true).takes.length) play(`piece:${fresh.piece}`, 'mate', {x: fresh.pieceX, gain: 0.8}); }
        }
        return {
            hear, play, want, work, stats, end,
            get idle() { return !queue.length; }, get voices() { return living(); },
            takes(type) {
                const loud = LOUD[type]; if (loud) duck(['own', 'mate', 'small', ...(type === 'playerHit' || type === 'over' ? ['big'] : [])], ...loud);
                if (!game) return false; if (type === 'gold') return !!play(`warn:${game.boss.def.id}:gold:${GOLD}`, 'warn', {x: 90, cents: 0});
                if (type === 'shot') return !game.hull && !!sounds.get('shot:plain')?.takes.length;
                if (type === 'deflect' && game.boss?.on && ['void', 'china'].includes(materialOf(game.boss)) && sounds.get('shell')?.takes.length) { if (every('shell', GAPS.shell)) play('shell', 'mate', {x: game.boss.x, gain: 1.3, pick: tune}); return true; }
                return false;
            },
            leave() { queue.length = 0; for (const sound of sounds.values()) if (sound.takes.filter(Boolean).length < sound.n) sound.key = null; game = null; return sounds; }
        };
    }
    return {create, GROUPS, LOUD, GAPS, ALL, recipe};
});
