/*
 * The real sound of Kaleidovoid, rendered to numbers instead of a loudspeaker: an OfflineAudioContext, the real music, effects, shots and attacks,
 * while the pilot flies a stage. Nothing is ever audible. Serve the site, then: SITE_URL=http://127.0.0.1:8797/ node tests/shooter-sounds.browser.cjs
 *   STAGES=6-B,10-F   DIFFICULTY=abyss   SECONDS=40   OLD=1 leaves the new sounds out, to compare   OUT=folder also writes wav files
 */
const {chromium} = require('playwright'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = process.env.SITE_URL || 'http://127.0.0.1:8797/', stages = (process.env.STAGES || '6-B,7-F,10-F,5-2').split(','), difficulty = process.env.DIFFICULTY || 'abyss', seconds = +(process.env.SECONDS || 40), old = !!process.env.OLD, out = process.env.OUT;
const list = fs.readFileSync(path.join(__dirname, '../js/arcade.js'), 'utf8'), names = list.match(/const shooter = \[([^\]]*)\]/)[1].match(/[a-z0-9-]+/g).map(n => `js/shooter-${n}.js`);
const files = ['js/arcade-sound-list.js', 'js/arcade-treatments.js', 'js/arcade-takes.js', 'js/arcade-samples.js', 'js/arcade-menu.js', 'js/arcade-synth.js', 'js/luna-sprites.js', ...names].filter(f => fs.existsSync(path.join(__dirname, '..', f)));

(async () => {
    const browser = await chromium.launch({args: ['--mute-audio']}), page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('**/quiet.html', r => r.fulfill({contentType: 'text/html', body: `<!doctype html><title>quiet</title>${files.map(f => `<script src="/${f}"></script>`).join('')}`})); await page.goto(new URL('quiet.html', root).href);
    const bad = [], check = (name, yes) => { if (!yes) bad.push(name); };
    for (const stage of stages) {
        const r = await page.evaluate(async ({stage, difficulty, seconds, old, wav}) => {
            const RATE = 44100, ctx = new OfflineAudioContext(4, seconds * RATE, RATE), all = ctx.createChannelMerger(4), way = first => { const level = ctx.createGain(), both = ctx.createChannelSplitter(2); level.gain.value = 0.2; level.channelCount = 2; level.channelCountMode = 'explicit'; level.connect(both); both.connect(all, 0, first); both.connect(all, 1, first + 1); return level; }; // as loud as in the game
            const level = way(0), apart = way(2), Ears = !old && window.ShooterEars && {create: (c, o, more) => ShooterEars.create(c, apart, more)}; all.connect(ctx.destination); ctx.destination.channelInterpretation = 'discrete'; // channels 3 and 4: only the shots and attacks
            const music = ShooterMusic.create(ctx, level, ArcadeSamples, null, Ears || null), data = {...ShooterStages, ...ShooterWorlds, ...ShooterBosses};
            const game = ShooterCore.createGame({data, difficulty, seed: 5, start: stage, practice: true, wings: ['star+crab', 'moth+bell']}), pilot = ShooterPilot.create({}); game.lives = 99;
            const world = ShooterWorlds.WORLDS.find(w => w.id === game.stage.world), cue = game.boss.last ? 'last' : game.stage.kind === 'boss' ? game.stage.final ? 'final' : world.bossMusic : world.music, file = ShooterMusic.loopOf(cue)?.file;
            music.cue(cue); for (let i = 0; i < 400 && !(music.samples.music.ready(file) && music.samples.effects.ready('hit') && music.samples.effects.ready('boom')); i++) await new Promise(f => setTimeout(f, 50));
            const kinds = ['prism', 'bloom', 'comet', 'tide', 'lantern', 'echo', 'slow', 'halo'], events = []; let next = 1, n = 0, longest = 0, work = 0, frames = 0;
            const frame = at => { ctx.suspend(at).then(() => {
                const begun = performance.now(); for (let i = 0; i < 2; i++) game.step(pilot.fly(game)); if (at > next && game.state === 'play') { next += 7; game.take(kinds[n++ % 8]); }
                const from = performance.now(); music.intensity(game.stage.intensity); for (let i = 0; i < game.eventCount; i++) { const e = game.events[i]; if (e.type === 'playerHit' || e.type === 'bossPhase') events.push([e.type, at]); music.sound(e.type, e.value, e.role); }
                game.drain(); music.sync(game.beat, game.bpm, true); music.hear?.(game); const took = performance.now() - from; longest = Math.max(longest, took); work += took; frames++;
                const later = at + 1 / 60; if (later < seconds - 0.05 && game.state !== 'over' && game.state !== 'done') frame(later); ctx.resume();
            }); };
            frame(1 / 60); const buffer = await ctx.startRendering(), rest = buffer.getChannelData(0).slice(), mine = buffer.getChannelData(2), l = rest.map((v, i) => v + mine[i]), r = buffer.getChannelData(1).map((v, i) => v + buffer.getChannelData(3)[i]);
            let peak = 0, step = 0, dead = 0, still = 0, wrong = 0; for (let i = 1; i < l.length; i++) { const a = Math.abs(l[i]), b = Math.abs(r[i]); if (!(a >= 0) || !(b >= 0)) wrong++; peak = Math.max(peak, a, b); step = Math.max(step, Math.abs(l[i] - l[i - 1])); if (a + b < 1e-6) { still++; dead = Math.max(dead, still); } else still = 0; }
            const loud = [], others = [], own = [], part = (d, s) => Synth(d.subarray(s * RATE | 0, (s + 0.4) * RATE | 0)); for (let s = 1; s < Math.min(seconds, game.time) - 0.5; s += 0.4) { loud.push(part(l, s)); others.push(part(rest, s)); own.push(part(mine, s)); } for (const list of [others, own]) list.sort((a, b) => a - b);
            function Synth(d) { return window.ArcadeSynth ? ArcadeSynth.loudness(d, RATE, 0.4) : 0; }
            loud.sort((a, b) => a - b); const bytes = wav ? Array.from(new Uint8Array(new Int16Array(l.length * 2).map((_, i) => (i & 1 ? r : l)[i >> 1] * 32767).buffer)) : null;
            const base64 = bytes && await new Promise(done => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob([new Uint8Array(bytes)])); });
            return {stage, cue, peak, step, dead: dead / RATE, wrong, median: loud[loud.length >> 1], top: loud.at(-2), low: loud[3], rest: others[others.length >> 1], mine: own[own.length >> 1], mineTop: own.at(-2), stats: music.ears && {...music.ears.stats, late: [...music.ears.stats.late]}, longest, mean: work / frames, state: game.state, time: game.time, events: events.length, base64};
        }, {stage, difficulty, seconds, old, wav: !!out});
        if (out) { const data = Buffer.from(r.base64, 'base64'), head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(2, 22); head.writeUInt32LE(44100, 24); head.writeUInt32LE(176400, 28); head.writeUInt16LE(4, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(data.length, 40); fs.writeFileSync(path.join(out, `${stage}${old ? '-old' : ''}.wav`), Buffer.concat([head, data])); }
        delete r.base64; console.log(JSON.stringify(r, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v));
        check(`${stage}: peak ${r.peak}`, r.peak < 0.9); check(`${stage}: numbers`, !r.wrong); check(`${stage}: a gap of ${r.dead} s`, r.dead < 0.25 || r.state !== 'play');
        if (!old) { check(`${stage}: ${r.stats.missed} sounds were not ready`, r.stats.missed <= 2); check(`${stage}: ${r.stats.most} voices`, r.stats.most <= 16); check(`${stage}: ${r.stats.played} sounds`, r.stats.played > 50); }
    }
    await browser.close(); assert.deepEqual(errors, []); assert.deepEqual(bad, []); console.log('ok');
})().catch(error => { console.error(error); process.exit(1); });
