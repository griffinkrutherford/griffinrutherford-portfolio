/*
 * The mini bosses of worlds 4 to 8, written like those in maze-minis.js. Each one is beaten with what its own world does:
 * belts that turn round, rings, gates that take turns, walls that breathe, and doors with somebody behind them.
 */
(function (root, make) {
    const node = typeof module === 'object' && module.exports, made = make(node ? require('./pacman-core.js') : root.PacmanCore, node ? require('./maze-minis.js') : root.MazeMinis);
    if (node) module.exports = made; else Object.assign(root.MazeMinis, made);
})(typeof self !== 'undefined' ? self : this, function (core, minis) {
    'use strict';
    const {far, who, near, spots, lane, knock, mini, farthest} = minis.tools;
    const flee = (game, ok) => [farthest(game, who(game).t, ok)], tiles = (maze, ok) => { const out = []; for (let t = 0; t < maze.N; t++) if (maze.floor[t] && ok(t)) out.push(t); return out; };
    const up = g => g.stun <= 0 && g.daze <= 0;
    /* Caught with its guard down: it shakes itself, and goes on a little faster. */
    const snap = (game, g, faster = 0.05) => { Object.assign(g, {daze: 0, hold: 0.8, stun: 1.8}); g.boost += faster; game.hurtMini(g.t); };
    /* Coins on every tile that had one, for whoever lives on them. */
    const refill = game => { const {maze} = game; for (let t = 0; t < maze.N; t++) if (maze.pellets[t] && !game.pellets[t] && t !== game.pac.t) { game.pellets[t] = maze.pellets[t]; game.left++; } };
    const steps = (game, t) => [0, 1, 2, 3].map(d => game.maze.next[t * 4 + d]).filter(n => n >= 0);

    return {
        /* 6-1. No brakes. It stands on whatever belt it is on, and when that turns round under it, lunch is over. */
        lunch: {
            hp: 4,
            kind: mini({key: 'lunch', name: 'Lunch Cart', nick: 'Lunch Cart', speed: 0.94}),
            stage: {
                marks: spots(6, (maze, t) => lane(maze, t) && !maze.belt[t]), placed(game) { game.den = {flip: game.beltFlip}; },
                /* A lever. It springs back by itself, but not at once. */
                onMark(game, mark) { if (mark.on) return; mark.on = true; mark.left = 3; game.beltFlip = !game.beltFlip; game.emit('belts'); game.emit('lever', {t: mark.t}); },
                tick(game) {
                    const g = who(game), {den, maze} = game; if (den.flip === game.beltFlip) return;
                    den.flip = game.beltFlip; if (!up(g) || !maze.belt[g.t] && !maze.belt[maze.open[g.t * 4 + g.d]]) return;
                    knock(game, g, 2.2); g.boost += 0.05; game.emit('tipped', {t: g.t});
                },
                goals: game => { const free = game.marks.filter(m => !m.on && far(game, m.t, who(game).t) > 3).map(m => m.t); return free.length ? free : flee(game); }
            }
        },
        /* 6-2. It takes nothing but exact change. Fourteen coins in one go and it has to count them. */
        change: {
            hp: 4,
            kind: mini({key: 'change', name: 'Exact Change', nick: 'Exact Change', speed: 0.95}),
            stage: {
                need: 14, placed(game) { game.den = {coins: 0}; },
                tick(game) {
                    const g = who(game), {den} = game;
                    if (g.daze > 0) { if (near(game, g)) { snap(game, g); game.chain = 0; } return; }
                    den.coins = Math.min(game.stage.need, game.chain); if (game.left < 14) refill(game);
                    if (up(g) && game.chain >= game.stage.need) { game.daze(g, 5); game.emit('jammed', {t: g.t}); refill(game); }
                },
                tame: (game, g) => g.daze > 0.5,
                goals(game) { const g = who(game); return g.daze > 0.4 ? [g.t] : tiles(game.maze, t => game.pellets[t] === 1); }
            }
        },
        /* 6-3. Wants to see you clock in. Three clocks, one after the other, and it owes you a break. */
        punch: {
            hp: 3,
            kind: mini({key: 'punch', name: 'Punch Clock', nick: 'Punch Clock', speed: 0.94}),
            stage: {
                marks: spots(7, lane), placed(game) { game.den = {run: 0, left: 0}; for (const m of game.marks) m.on = false; game.stage.light(game); },
                light(game) { const {marks, den, pac} = game, open = marks.filter(m => !m.on && far(game, m.t, pac.t) > 5 && far(game, m.t, pac.t) < 18 && far(game, m.t, who(game).t) > 4), next = (open.length ? open : marks)[(game.rnd() * (open.length || marks.length)) | 0]; for (const m of marks) m.on = false; next.on = true; next.left = 1e9; den.left = 9; },
                onMark(game, mark) {
                    if (!mark.on) return; const {den} = game, g = who(game); den.run++; game.emit('punched', {n: den.run, t: mark.t});
                    if (den.run >= 3) { den.run = 0; knock(game, g, 2.4); g.boost += 0.05; } if (game.state === 'play') game.stage.light(game);
                },
                tick(game, dt) { const {den} = game; if ((den.left -= dt) <= 0) { if (den.run) game.emit('late', {t: game.marks.find(m => m.on).t}); den.run = 0; game.stage.light(game); } },
                goals: game => game.marks.filter(m => m.on).map(m => m.t)
            }
        },
        /* 10-1. Follows you anywhere. A ring you have just used is still open, but no longer all the way. */
        rover: {
            hp: 3,
            kind: mini({
                key: 'rover', name: 'Rover', nick: 'Rover', speed: 0.96,
                step(game, g) { const {den, maze} = game; if (den.warm <= 0 || !up(g) || maze.portal[g.t] < 0 || g.t !== den.ring && maze.portal[g.t] !== den.ring) return; den.warm = 0; knock(game, g, 2.4); g.boost += 0.05; game.emit('wedged', {t: g.t}); }
            }),
            stage: {
                placed(game) { game.den = {warm: 0, ring: -1}; },
                arrived(game) { const {maze, pac, den} = game; if (maze.portal[pac.t] < 0) return; den.warm = 3.4; den.ring = pac.t; },
                tick(game, dt) { game.den.warm = Math.max(0, game.den.warm - dt); },
                goals(game) { const {maze, den} = game, g = who(game); return den.warm > 0 || g.stun > 0 || far(game, game.pac.t, g.t) > 13 ? flee(game, t => maze.portal[t] < 0) : tiles(maze, t => maze.portal[t] >= 0 && far(game, t, g.t) > 2); }
            }
        },
        /* 10-2. It comes down where you are, a moment later. Dust holds it; it never looks where it lands. */
        lander: {
            hp: 4,
            kind: mini({
                key: 'lander', name: 'Small Step', nick: 'Small Step', speed: 0.6,
                think(game, g, dt) {
                    const {maze, pac} = game;
                    if (g.hop) {
                        const {hop} = g; hop.left -= dt; g.hold = 0.1; g.stun = 0.1;
                        if (!hop.fixed) { hop.to = pac.t; if (game.marks.some(m => m.t === pac.t)) { hop.fixed = true; game.emit('dusty', {t: pac.t}); } else if (hop.left < 0.75) hop.fixed = true; }
                        if (hop.left > 0) return;
                        g.t = hop.to; g.p = 0; g.hop = null; g.hold = 0; g.stun = 0; g.clock = 2.2; g.d = [0, 1, 2, 3].find(d => maze.next[g.t * 4 + d] >= 0) ?? 0;
                        if (game.marks.some(m => m.t === g.t)) { knock(game, g, 2.4); game.emit('bogged', {t: g.t}); } else game.emit('touchdown', {t: g.t});
                        return;
                    }
                    g.clock -= dt;
                },
                spot(game, g) { if (g.clock > 0 || !up(g) || game.maze.portal[g.t] >= 0) return false; g.hop = {from: g.t, to: game.pac.t, left: 2, seconds: 2, fixed: false}; g.stun = 0.1; g.hold = 0.1; game.emit('liftoff', {t: g.t}); return true; }
            }),
            stage: {
                marks: spots(5), placed(game) { game.den = {}; for (const g of game.ghosts) g.hop = null; who(game).clock = 2.5; },
                goals(game) { const g = who(game); return g.hop && !g.hop.fixed || !g.hop && g.clock < 1 && up(g) ? game.marks.map(m => m.t) : g.hop ? tiles(game.maze, t => far(game, t, g.hop.to) > 4) : flee(game); },
                blocked: (game, from, to, time) => { const {hop} = who(game); return !!hop && hop.fixed && hop.to === to && Math.abs(hop.left - time) < 0.5; }
            }
        },
        /* 10-3. Three pegs hold it down. Pull them all before the first one finds its hole again. */
        balloon: {
            hp: 3,
            kind: mini({key: 'balloon', name: 'Weather Balloon', nick: 'Weather Balloon', speed: 0.92}),
            stage: {
                hold: 15, marks: spots(3, lane), placed(game) { game.den = {}; for (const m of game.marks) m.on = false; },
                onMark(game, mark) {
                    if (mark.on) return; mark.on = true; mark.left = game.stage.hold; game.emit('peg', {t: mark.t}); if (!game.marks.every(m => m.on)) return;
                    for (const m of game.marks) { m.on = false; m.left = 0; } const g = who(game); knock(game, g, 2.4); g.boost += 0.06; game.emit('adrift', {t: g.t});
                },
                goals: game => game.marks.filter(m => !m.on).map(m => m.t)
            }
        },
        /* 21-1. On duty: when the gates blink it runs to the nearest one and calls the hour, and a bird that sings sees nothing. */
        cuckoo: {
            hp: 3,
            kind: mini({
                key: 'cuckoo', name: 'Cuckoo', nick: 'Cuckoo', speed: 0.95,
                target: (maze, tile, pac) => maze.call >= 0 ? maze.call : pac,
                think(game, g) { const {den} = game; g.boost = den.due > 0 && den.sings <= 0 ? 1.5 : 1 + den.cross; if (den.sings > 0) g.hold = 0.05; }
            }),
            stage: {
                hour(game, t) { for (const one of game.maze.variants) one.call = t; },
                placed(game) { game.den = {due: 0, sings: 0, cross: 0, warned: false}; game.stage.hour(game, -1); },
                tick(game, dt) {
                    const {den, maze} = game, g = who(game);
                    if (game.gateWarned && !den.warned && up(g)) { den.due = 5; const shut = (game.gate + 1) % maze.variants.length + 1, doors = tiles(maze, t => maze.gate[t] > 0 && maze.gate[t] !== shut); game.stage.hour(game, doors.reduce((a, b) => far(game, g.t, b) < far(game, g.t, a) ? b : a, doors[0])); game.emit('on-duty', {t: g.t}); }
                    den.warned = game.gateWarned;
                    if (den.due > 0 && den.sings <= 0) { den.due -= dt; if (far(game, g.t, maze.call) <= 1) { den.sings = 4.2; den.due = 0; game.emit('calls', {t: g.t}); } else if (den.due <= 0) game.stage.hour(game, -1); }
                    if (den.sings > 0) {
                        den.sings -= dt;
                        if (near(game, g)) { den.sings = 0; den.cross += 0.05; game.stage.hour(game, -1); knock(game, g, 1.6); return; }
                        if (den.sings <= 0) game.stage.hour(game, -1);
                    }
                },
                bump: game => game.den.sings > 0, tame: game => game.den.sings > 0.5,
                goals(game) { const g = who(game), {den, maze} = game; if (den.sings > 0.5) return [g.t]; const by = den.due > 0 ? maze.call : -1; return by >= 0 ? tiles(maze, t => far(game, t, by) >= 4 && far(game, t, by) <= 6) : flee(game, t => far(game, t, g.t) < 12); }
            }
        },
        /* 21-2. Wound up far too tight. Along a straight street it cannot be stopped, not even by itself. */
        spring: {
            hp: 3,
            kind: mini({
                key: 'spring', name: 'Mainspring', nick: 'Mainspring', speed: 0.88,
                spot(game, g) { const d = game.sight(g.t, game.pac.t, 11); if (d < 0 || !up(g) || (g.clock || 0) > game.time) return false; Object.assign(g, {d, run: true, boost: 2.1, hold: 0.7, turn: false}); g.clock = game.time + 3; game.emit('coiled', {t: g.t}); return true; },
                crash(game, g) { if (game.gate >= 0) { game.daze(g, 3.6); game.emit('unwinds', {t: g.t}); } }
            }),
            stage: {
                placed(game) { game.den = {}; who(game).clock = 0; },
                tick(game) { const g = who(game); if (g.daze > 0 && near(game, g)) { snap(game, g, 0); g.clock = game.time + 3.5; } },
                tame: (game, g) => g.daze > 0.4,
                goals(game) { const g = who(game); return g.daze > 0.3 ? [g.t] : flee(game, t => far(game, t, g.t) < 13); }
            }
        },
        /* 21-3. Fast asleep, and it has very good ears. Coins ring. Whoever comes without a sound finds the button. */
        snooze: {
            hp: 3,
            kind: mini({key: 'snooze', name: 'Five More Minutes', nick: 'Five More Minutes', speed: 1.04, think(game, g) { if (game.den.awake <= 0 && g.p === 0) g.hold = 0.05; }}),
            stage: {
                ears: 5, placed(game) { game.den = {awake: 0}; },
                ate(game, t) { const {den} = game, g = who(game); if (g.stun > 0 || far(game, t, g.t) > game.stage.ears) return; if (den.awake <= 0) { game.emit('rings', {t: g.t}); g.hold = 0.7; } den.awake = 3.4; },
                tick(game, dt) { const {den} = game, g = who(game); if (den.awake > 0 && (den.awake -= dt) <= 0) game.emit('snores', {t: g.t}); if (den.awake <= 0 && up(g) && near(game, g)) { knock(game, g, 1.4); den.awake = 3; g.boost += 0.03; } },
                bump: game => game.den.awake <= 0, tame: game => game.den.awake <= 0,
                /* The pilot goes round whatever rings, and where there is no way round it, it makes one. */
                goals(game) { const g = who(game), {den, maze} = game; if (den.awake > 0) return flee(game); return [g.t]; }
            }
        },
        /* 22-1. Hit it with yourself. The wall that has swallowed you does the throwing. */
        pillow: {
            hp: 3,
            kind: mini({key: 'pillow', name: 'Pillow Fight', nick: 'Pillow Fight', speed: 0.9}),
            stage: {
                placed(game) { game.den = {flight: 0}; },
                /* Here the throw carries a little farther. */
                tick(game, dt) { const {den} = game; if (game.swallowed) den.flight = 0.5; else if (den.flight > 0) { den.flight -= dt; game.gulp = Math.max(game.gulp, 0.6); } },
                bump(game, g) { if (game.gulp <= 0) return false; if (up(g)) { knock(game, g, 1.8); g.boost += 0.05; game.emit('feathers', {t: g.t}); } return true; },
                tame: game => game.gulp > 0.25,
                goals(game) {
                    const {maze} = game, g = who(game); if (game.gulp > 0 && up(g)) return [g.t];
                    const next = (game.gate + 1) % maze.variants.length + 1, mouths = tiles(maze, t => maze.gate[t] === next); if (g.stun > 0.5) return flee(game);
                    return game.gateLeft < 1.3 ? mouths : tiles(maze, t => !maze.gate[t] && far(game, t, g.t) > 3 && mouths.some(m => far(game, t, m) <= 2));
                }
            }
        },
        /* 22-2. Full to the brim. Every corner costs it a little, and on a long straight it fills up again. */
        glass: {
            hp: 3,
            kind: mini({
                key: 'glass', name: 'Glass of Water', nick: 'Glass of Water', speed: 0.98,
                step(game, g) {
                    const {den} = game; if (!up(g)) return;
                    if (den.d !== g.d) { den.d = g.d; den.straight = 0; den.full--; den.drops.unshift(g.t); den.drops.length = Math.min(den.drops.length, 7); game.emit('spill', {t: g.t}); }
                    else if (++den.straight >= 6) { den.straight = 0; den.full = Math.min(8, den.full + 1); }
                    if (den.full <= 0) { den.full = 8; knock(game, g, 2.4); g.boost += 0.05; game.emit('empty', {t: g.t}); }
                }
            }),
            stage: { placed(game) { game.den = {full: 8, straight: 0, d: -1, drops: []}; }, goals: game => flee(game, t => far(game, t, who(game).t) < 14) }
        },
        /* 22-3. It loses its place, a page at a time. Four pages, and nobody knows how it ends. */
        story: {
            hp: 3,
            kind: mini({
                key: 'story', name: 'Bedtime Story', nick: 'Bedtime Story', speed: 0.95,
                step(game, g) {
                    const {den, maze} = game; if (!up(g)) return;
                    const old = den.pages.findIndex(p => p.t === g.t && game.time - p.at > 1.5); if (old >= 0) { den.pages.splice(old, 1); game.emit('bookmark', {t: g.t}); return; }
                    if (++den.steps >= 6 && den.pages.length < 4 && maze.portal[g.t] < 0) { den.steps = 0; den.pages.push({t: g.t, at: game.time}); game.emit('page', {t: g.t}); }
                }
            }),
            stage: {
                need: 4, placed(game) { game.den = {pages: [], steps: 3, got: 0}; },
                arrived(game) {
                    const {den, pac} = game, k = den.pages.findIndex(p => p.t === pac.t); if (k < 0) return;
                    den.pages.splice(k, 1); den.got++; game.emit('read', {t: pac.t, n: den.got}); if (den.got < game.stage.need) return;
                    den.got = 0; den.pages.length = 0; const g = who(game); knock(game, g, 2.4); g.boost += 0.05;
                },
                goals: game => { const g = who(game).t, pages = game.den.pages.map(p => p.t).filter(t => far(game, t, g) > 2); return pages.length ? pages : flee(game, t => far(game, t, g) < 14); }
            }
        },
        /* 23-1. Whenever you use a door it has to be there first and lie down flat. It says so on its back. */
        doormat: {
            hp: 3,
            kind: mini({key: 'doormat', name: 'Doormat', nick: 'Doormat', speed: 0.95, think(game, g) { if (game.den.flat > 0) g.hold = 0.05; }}),
            stage: {
                placed(game) { game.den = {flat: 0, rest: 0}; },
                arrived(game) {
                    const {maze, pac, den} = game, g = who(game), out = maze.portal[pac.t]; if (out < 0 || den.rest > 0 || !up(g)) return;
                    const front = steps(game, out)[0]; if (!(front >= 0)) return; // before the door you went in by
                    Object.assign(g, {t: front, p: 0, run: false, turn: false}); den.flat = 5; den.rest = 7; game.emit('welcome', {t: front});
                },
                tick(game, dt) { const {den} = game, g = who(game); den.rest -= dt; if (den.flat <= 0) return; den.flat -= dt; if (near(game, g)) { den.flat = 0; knock(game, g, 1.8); g.boost += 0.05; game.emit('trodden', {t: g.t}); } },
                bump: game => game.den.flat > 0, tame: game => game.den.flat > 0.4,
                goals(game) { const {maze, den} = game, g = who(game); return den.flat > 0.8 ? [g.t] : den.rest > 0 || g.stun > 0 ? flee(game, t => maze.portal[t] < 0) : tiles(maze, t => maze.portal[t] >= 0); }
            }
        },
        /* 23-2. The music plays, and stops. Be at a chair by then, or it sits down. */
        chairs: {
            hp: 3,
            kind: mini({key: 'chairs', name: 'Musical Chair', nick: 'Musical Chair', speed: 0.93}),
            stage: {
                reach: 2, marks: spots(4, lane), placed(game) { game.den = {left: 7, warned: false}; },
                tick(game, dt) {
                    const {den, pac} = game, g = who(game); den.left -= dt; if (!den.warned && den.left < 2) { den.warned = true; game.emit('last-bars', {t: g.t}); } if (den.left > 0) return;
                    den.left = 6 + game.rnd() * 2; den.warned = false; const seat = game.marks.find(m => far(game, m.t, pac.t) <= game.stage.reach);
                    if (seat) { for (const m of game.marks) m.on = m === seat; seat.left = 1.6; knock(game, g, 2.2); } else { game.emit('no-seat', {t: g.t}); g.boost = Math.min(1.12, g.boost + 0.03); }
                },
                goals(game) { const g = who(game), {den} = game; return den.left > 3.4 ? flee(game, t => game.marks.some(m => far(game, m.t, t) < 6)) : game.marks.filter(m => far(game, m.t, g.t) > 2).map(m => m.t); }
            }
        },
        /* 13-1. Covered in magnets from places it has never been. Plus, always: a minus in the wall does not let go of it. */
        fridge: {
            hp: 3,
            kind: mini({
                key: 'fridge', name: 'Fridge Door', nick: 'Fridge Door', speed: 0.98, pole: 1,
                step(game, g) { if (!up(g) || g.flee > 0) return; const m = game.maze.magnets.find(one => one.t === g.t && one.sign !== g.pole); if (!m || game.den.last === m.t) return; game.den.last = m.t; knock(game, g, 2.4); g.temper = (g.temper || 1) + 0.05; game.emit('fridge-stuck', {t: g.t}); }
            }),
            stage: {
                placed(game) { game.den = {last: -1}; },
                goals(game) { const {maze, den} = game, g = who(game); if (g.stun > 0.4) return flee(game); const ends = maze.magnets.filter(m => m.sign < 0 && m.t !== den.last && far(game, m.t, g.t) > 2).map(m => m.t); return ends.length ? ends : flee(game); }
            }
        },
        /* 13-2. It always turns to the side you are not on. Change sides under its nose, and every drawer flies open. */
        filings: {
            hp: 4,
            kind: mini({
                key: 'filings', name: 'Iron Filings', nick: 'Iron Filings', speed: 0.95, pole: -1,
                think(game, g, dt) {
                    const {den} = game; if (g.pole !== game.pole) { den.turn = 2.2; den.was = game.pole; return; }
                    if (den.was !== game.pole && up(g) && far(game, g.t, game.pac.t) <= game.stage.close) { den.was = game.pole; g.pole = -game.pole; knock(game, g, 2.2); g.temper = (g.temper || 1) + 0.04; game.emit('drawers', {t: g.t}); return; }
                    den.was = game.pole; if ((den.turn -= dt) <= 0) { g.pole = -game.pole; game.emit('pole-flip', {i: g.i, t: g.t}); }
                }
            }),
            stage: {
                close: 5, placed(game) { game.den = {turn: 2.2, was: game.pole}; }, tick(game) { if (game.left < 90) refill(game); },
                /* The pilot looks for the nearest coin of the other sign as long as it is followed closely. */
                goals(game) { const {maze, pac} = game, g = who(game), near = far(game, g.t, pac.t); if (g.stun > 0 || g.pole === game.pole) return flee(game, t => far(game, t, g.t) < 13); const other = tiles(maze, t => (game.pellets[t] && maze.sign[t] === -game.pole || maze.glue[t] === -game.pole) && far(game, t, g.t) > 2); return near > 9 && other.length ? tiles(maze, t => far(game, t, g.t) === 6) : other.length ? other : flee(game); }
            }
        },
        /* 13-3. Pure wool, straight out of the dryer. Change sides again and again, and it crackles. */
        sweater: {
            hp: 4,
            kind: mini({key: 'sweater', name: 'Wool Sweater', nick: 'Wool Sweater', speed: 0.94, pole: 0}),
            stage: {
                need: 6, time: 9, placed(game) { game.den = {was: game.pole, rubs: []}; },
                tick(game) {
                    const {den, stage} = game, g = who(game); if (game.left < 60) refill(game); while (den.rubs.length && game.time - den.rubs[0] > stage.time) den.rubs.shift();
                    if (den.was === game.pole) return; den.was = game.pole; if (!up(g)) return; den.rubs.push(game.time); game.emit('static', {n: den.rubs.length, t: g.t});
                    if (den.rubs.length >= stage.need) { den.rubs.length = 0; knock(game, g, 2.2); g.temper = (g.temper || 1) + 0.05; game.emit('crackle', {t: g.t}); }
                },
                goals(game) { const {maze} = game, g = who(game); return g.stun > 0 ? flee(game) : tiles(maze, t => (game.pellets[t] && maze.sign[t] === -game.pole || maze.glue[t] === -game.pole) && far(game, t, g.t) > 2); }
            }
        },
        /* 14-1. It has come to look at the snow and holds on to nothing but its camera. A long way down is too far. */
        tourist: {
            hp: 3, far: 4,
            kind: mini({key: 'tourist', name: 'Day Tripper', nick: 'Day Tripper', speed: 0.93}),
            stage: {
                fall: 4, placed(game) { game.den = {from: -1}; },
                tick(game) {
                    const g = who(game), {den} = game;
                    if (g.tumble) { if (den.from < 0) den.from = g.t; return; } if (den.from < 0) return;
                    const fell = far(game, den.from, g.t); den.from = -1; if (g.state !== 'hunt' || fell < game.stage.fall) return;
                    knock(game, g, 2.4); g.boost = Math.min(1.2, 1 + 0.05 * (3 - game.mini.hp)); game.emit('smile', {t: g.t});
                },
                goals(game) { const g = who(game), {globe} = game, near = t => far(game, t, g.t) > 3; return globe.left > 3 && g.stun <= 0 ? tiles(game.maze, t => game.pellets[t] === 2 && near(t)).concat(flee(game)) : flee(game); }
            }
        },
        /* 14-2. The other eight had a year off. Open a box, run, and what you trail behind you is a string of lights. */
        understudy: {
            hp: 4,
            kind: mini({
                key: 'understudy', name: 'Understudy', nick: 'Understudy', speed: 0.96,
                step(game, g) { const {den} = game, k = den.lights.findIndex(one => one.t === g.t); if (k < 0 || !up(g)) return; den.lights.length = 0; den.left = 0; knock(game, g, 2.4); g.boost += 0.04; game.emit('tangled', {t: g.t}); }
            }),
            stage: {
                marks: spots(5, lane), placed(game) { game.den = {left: 0, lights: []}; for (const m of game.marks) m.on = false; },
                onMark(game, mark) { if (mark.on || game.den.left > 0) return; mark.on = true; mark.left = 14; game.den.left = 9; game.den.wait = 2; game.emit('unpacked', {t: mark.t}); },
                arrived(game) { const {den, pac, maze} = game; if (den.left <= 0 || maze.portal[pac.t] >= 0) return; if (den.wait-- > 0) return; den.left--; if (!den.lights.some(one => one.t === pac.t)) { den.lights.push({t: pac.t, left: 7}); game.emit('light-up', {t: pac.t}); } },
                tick(game, dt) { const {den} = game; for (let k = den.lights.length; k--;) if ((den.lights[k].left -= dt) <= 0) den.lights.splice(k, 1); },
                goals(game) { const {den} = game, g = who(game); if (den.left > 0 || den.lights.length || g.stun > 0) return flee(game, t => far(game, t, g.t) < 13); return game.marks.filter(m => !m.on && far(game, m.t, g.t) > 2).map(m => m.t); }
            }
        },
        /* 14-3. It has cleared this street four times today. Then somebody shakes it, and everything comes down on the one with the shovel. */
        shovel: {
            hp: 3,
            kind: mini({key: 'shovel', name: 'Snow Shovel', nick: 'Snow Shovel', speed: 0.94}),
            stage: {
                need: 3, placed(game) { game.den = {since: 0, at: -1, load: 0}; },
                tick(game) {
                    const g = who(game), {den, globe, maze} = game, shaken = globe.since < den.since; den.since = globe.since;
                    if (shaken && den.at >= 0 && g.stun <= 0) {
                        let hits = 0; for (let k = 0; k < globe.moves; k++) for (let t = globe.from[k], n = 0; t >= 0 && n < 30; t = maze.next[t * 4 + globe.down], n++) { if (t === den.at) { hits++; break; } if (t === globe.to[k]) break; }
                        if (hits) { den.load += hits; game.emit('snowed', {t: den.at, n: den.load}); }
                        if (den.load >= game.stage.need) { den.load = 0; g.tumble = false; knock(game, g, 2.4); g.boost += 0.05; game.emit('buried', {t: den.at, n: hits}); }
                    }
                    den.at = g.t; if (game.left < 80) refill(game);
                },
                goals(game) { const g = who(game), {globe} = game; return globe.left > 3 && g.stun <= 0 && far(game, g.t, game.pac.t) > 4 ? tiles(game.maze, t => game.pellets[t] === 2) : flee(game, t => far(game, t, g.t) < 14); }
            }
        },
        /* 23-3. Somebody rang. It never arrives if somebody rings again. */
        butler: {
            hp: 3,
            kind: mini({
                key: 'butler', name: 'Butler', nick: 'Butler', speed: 0.97, target: (maze, tile, pac) => maze.rung >= 0 ? maze.rung : pac,
                step(game, g) { const {maze, den} = game; if (maze.rung !== g.t || g.stun > 0) return; maze.rung = -1; den.turns = 0; g.hold = 0.6; game.emit('you-rang', {t: g.t}); }
            }),
            stage: {
                need: 3, marks: spots(6, lane), placed(game) { game.den = {turns: 0}; game.maze.rung = -1; },
                onMark(game, mark) {
                    const {maze, den} = game, g = who(game); if (mark.on || maze.rung === mark.t || g.stun > 0) return; mark.on = true; mark.left = 2; maze.rung = mark.t; den.turns++; game.emit('rung', {t: mark.t, n: den.turns});
                    if (den.turns >= game.stage.need) { den.turns = 0; maze.rung = -1; knock(game, g, 2.4); g.boost += 0.05; game.emit('worn-out', {t: g.t}); }
                },
                goals(game) { const {maze} = game, g = who(game); if (g.stun > 0.4) return flee(game); const free = game.marks.filter(m => !m.on && m.t !== maze.rung && far(game, m.t, g.t) > 2).map(m => m.t); return free.length ? free : flee(game); }
            }
        }
    };
});
