/*
 * Meteor Munch: core game.
 * Original agar-style growth + Asteroids-style flight. Dependency-free canvas game.
 * Talks to window.MunchAudio (audio.js) and window.MunchScorecard (scorecard.js) through guarded calls.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- constants
  var WW = 3000, WH = 2000;            // world size (torus)
  var DT = 1 / 60;                     // fixed timestep
  var ROUND_SECONDS = 60;
  var EAT_RATIO = 0.85;                // eat things with radius < 0.85 * your radius
  var BYTE_START_MASS = 100;
  var BYTE_MIN_MASS = 30;              // below this: munched
  var FIRE_MIN_MASS = 55;
  var SHOT_COST = 0.5;
  var SNACK_TARGET = 320;
  var SNACK_MASS = 3;
  var RIVAL_GAIN = 0.8;                // fraction of eaten mass absorbed
  var LUMA_SCORE = 92;

  var C = { green: '#64f4ac', gold: '#ffd166', blue: '#49a7ff', pink: '#ff908d', dark: '#07110c' };
  var SNACK_COLORS = [C.gold, C.green, C.blue, C.pink, '#c9a2ff'];

  // size 0 small, 1 medium, 2 large
  var AST = [
    { r: 15, gain: 10, pts: 3, eatSize: 0.3 },
    { r: 27, gain: 22, pts: 6, eatSize: 0.55 },
    { r: 46, gain: 48, pts: 12, eatSize: 0.85 }
  ];

  // The twelve players from the lesson (name, challenge score, neon color)
  var PLAYERS = [
    ['Astro', 62, '#ff4fd8'], ['Bloop', 68, '#36e2ff'], ['Comet', 60, '#ff9f1c'],
    ['Doodle', 72, '#a98bff'], ['Echo', 70, '#f4ff52'], ['Fizz', 78, '#ff4d6d'],
    ['Gizmo', 74, '#5b84ff'], ['Hex', 84, '#b6ff3b'], ['Iggy', 82, '#ff9bd2'],
    ['Jinx', 80, '#2ef2c4'], ['Koko', 90, '#ff7849'], ['Luma', 92, '#e4e4ff']
  ];

  var reducedMotion = false;
  try {
    var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotion = rmq.matches;
    if (rmq.addEventListener) rmq.addEventListener('change', function (e) { reducedMotion = e.matches; });
  } catch (e) { /* ignore */ }

  // ---------------------------------------------------------------- helpers
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function radiusOf(mass) { return 3 * Math.sqrt(mass); }
  function wrapX(x) { x %= WW; return x < 0 ? x + WW : x; }
  function wrapY(y) { y %= WH; return y < 0 ? y + WH : y; }
  function dX(dx) { if (dx > WW / 2) return dx - WW; if (dx < -WW / 2) return dx + WW; return dx; }
  function dY(dy) { if (dy > WH / 2) return dy - WH; if (dy < -WH / 2) return dy + WH; return dy; }
  function angleDiff(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }

  function audio(name) {
    return function () {
      if (world && world.silent) return;
      try {
        var a = window.MunchAudio;
        if (a && typeof a[name] === 'function') return a[name].apply(a, arguments);
      } catch (e) { /* audio must never break the game */ }
    };
  }
  function scorecard() { return window.MunchScorecard || null; }

  // ---------------------------------------------------------------- world
  var world = null;

  function createWorld(silent) {
    var w = {
      silent: !!silent,
      time: 0,
      timeLeft: ROUND_SECONDS,
      active: false,        // a round is running (Byte in play)
      over: null,           // 'time' | 'munched' once finished
      score: 0,
      stats: { snacks: 0, small: 0, medium: 0, large: 0, rivals: 0, shots: 0, hits: 0 },
      byte: null,
      rivals: [],
      snacks: [],
      asteroids: [],
      pellets: [],
      particles: [],
      popups: [],
      shake: 0
    };
    world = w;
    var i;
    for (i = 0; i < SNACK_TARGET; i++) w.snacks.push(makeSnack(rand(0, WW), rand(0, WH), true));
    for (i = 0; i < 7; i++) w.asteroids.push(makeAsteroid(2, rand(0, WW), rand(0, WH)));
    for (i = 0; i < 9; i++) w.asteroids.push(makeAsteroid(1, rand(0, WW), rand(0, WH)));
    for (i = 0; i < 14; i++) w.asteroids.push(makeAsteroid(0, rand(0, WW), rand(0, WH)));
    PLAYERS.forEach(function (p, idx) {
      var startMass = 44 + (p[1] - 60) * 4.4; // Comet 44 ... Luma ~185
      var rv = {
        kind: 'rival', name: p[0], challenge: p[1], color: p[2], idx: idx,
        x: rand(0, WW), y: rand(0, WH), vx: 0, vy: 0,
        mass: startMass, r: radiusOf(startMass), alive: true, respawnAt: 0,
        dir: rand(0, Math.PI * 2), wander: rand(0, Math.PI * 2), think: rand(0, 0.3),
        aggro: rand(0.3, 0.8), urgency: 1, huntTime: 0, huntRest: rand(0, 5), munch: 0, spawnFade: 1
      };
      w.rivals.push(rv);
    });
    return w;
  }

  function makeSnack(x, y, instant) {
    return { x: x, y: y, c: SNACK_COLORS[(Math.random() * SNACK_COLORS.length) | 0], phase: rand(0, 6.28), r: 5, fade: instant ? 1 : 0 };
  }

  function makeAsteroid(size, x, y, vx, vy) {
    var n = size === 2 ? 12 : size === 1 ? 10 : 8;
    var shape = [];
    for (var i = 0; i < n; i++) shape.push(rand(0.72, 1.12));
    var ang = rand(0, Math.PI * 2), sp = rand(18, 55) * (size === 0 ? 1.4 : 1);
    return {
      size: size, r: AST[size].r, x: wrapX(x), y: wrapY(y),
      vx: vx !== undefined ? vx : Math.cos(ang) * sp, vy: vy !== undefined ? vy : Math.sin(ang) * sp,
      rot: rand(0, 6.28), spin: rand(-0.6, 0.6), shape: shape, dead: false
    };
  }

  function makeByte() {
    // spawn away from big rivals
    var best = null, bestScore = -1;
    for (var t = 0; t < 30; t++) {
      var x = rand(0, WW), y = rand(0, WH), nearest = 1e9;
      world.rivals.forEach(function (rv) {
        if (!rv.alive || rv.mass < BYTE_START_MASS) return;
        var d = Math.hypot(dX(rv.x - x), dY(rv.y - y));
        if (d < nearest) nearest = d;
      });
      world.asteroids.forEach(function (a) {
        if (a.size < 1) return;
        var d = Math.hypot(dX(a.x - x), dY(a.y - y)) * 3;
        if (d < nearest) nearest = d;
      });
      if (nearest > bestScore) { bestScore = nearest; best = { x: x, y: y }; }
    }
    return {
      kind: 'byte', name: 'Byte', color: C.green,
      x: best.x, y: best.y, vx: 0, vy: 0, angle: -Math.PI / 2,
      mass: BYTE_START_MASS, r: radiusOf(BYTE_START_MASS), alive: true,
      invuln: 2.0, munch: 0, thrust: 0, fireCd: 0, hurtFlash: 0
    };
  }

  // ---------------------------------------------------------------- round control
  function beginRound(w) {
    w.byte = makeByte();
    w.active = true;
    w.over = null;
    w.timeLeft = ROUND_SECONDS;
    w.score = 0;
    w.pellets.length = 0;
    w.popups.length = 0;
    // push any rival that starts right on top of Byte a bit away
    w.rivals.forEach(function (rv) {
      var d = Math.hypot(dX(rv.x - w.byte.x), dY(rv.y - w.byte.y));
      if (d < 420) { rv.x = wrapX(w.byte.x + WW / 2 + rand(-300, 300)); rv.y = wrapY(w.byte.y + WH / 2 + rand(-200, 200)); }
    });
  }

  function finish(w, reason) {
    if (!w.active) return;
    w.active = false;
    w.over = reason;
    if (reason === 'munched' && w.byte) {
      w.byte.alive = false;
      burst(w.byte.x, w.byte.y, C.green, 60, 320);
      burst(w.byte.x, w.byte.y, C.gold, 30, 220);
      w.shake = Math.max(w.shake, 16);
    }
  }

  function addScore(w, pts, x, y, color) {
    if (!w.active || pts <= 0) return;
    w.score += Math.round(pts);
    if (!w.silent) w.popups.push({ x: x, y: y, text: '+' + Math.round(pts), life: 1, color: color || C.gold });
  }

  // ---------------------------------------------------------------- effects
  function burst(x, y, color, count, speed) {
    var w = world;
    if (w.silent) return;
    if (reducedMotion) count = Math.ceil(count / 3);
    for (var i = 0; i < count; i++) {
      if (w.particles.length > 500) w.particles.shift();
      var a = rand(0, Math.PI * 2), s = rand(0.2, 1) * speed;
      w.particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.4, 0.9), max: 0.9, color: color });
    }
  }

  // ---------------------------------------------------------------- update
  function byteSpeedFactor(mass) { return Math.pow(BYTE_START_MASS / mass, 0.33); }

  function updateByte(w, dt, input) {
    var b = w.byte;
    if (!b || !b.alive) return;
    var turn = 4.4;
    var thrust = 0;
    if (input.aim !== null && input.aim !== undefined) {
      var diff = angleDiff(b.angle, input.aim);
      var maxTurn = turn * 1.5 * dt;
      b.angle += clamp(diff, -maxTurn, maxTurn);
      thrust = clamp(input.aimThrust || 0, 0, 1) * (Math.abs(diff) < 1.6 ? 1 : 0.35);
    } else {
      b.angle += ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * turn * dt;
    }
    if (input.thrust) thrust = 1;
    b.thrust = thrust;
    var f = byteSpeedFactor(b.mass);
    var accel = 620 * f;
    b.vx += Math.cos(b.angle) * accel * thrust * dt;
    b.vy += Math.sin(b.angle) * accel * thrust * dt;
    var drag = Math.exp(-0.75 * dt);
    b.vx *= drag; b.vy *= drag;
    var maxSp = 430 * f, sp = Math.hypot(b.vx, b.vy);
    if (sp > maxSp) { b.vx *= maxSp / sp; b.vy *= maxSp / sp; }
    b.x = wrapX(b.x + b.vx * dt);
    b.y = wrapY(b.y + b.vy * dt);
    if (b.invuln > 0) b.invuln -= dt;
    if (b.munch > 0) b.munch -= dt;
    if (b.hurtFlash > 0) b.hurtFlash -= dt;
    b.fireCd -= dt;

    if (thrust > 0 && !w.silent && Math.random() < 0.6 * thrust) {
      var back = b.angle + Math.PI + rand(-0.35, 0.35), s = rand(80, 200);
      w.particles.push({ x: b.x - Math.cos(b.angle) * b.r, y: b.y - Math.sin(b.angle) * b.r,
        vx: b.vx * 0.3 + Math.cos(back) * s, vy: b.vy * 0.3 + Math.sin(back) * s, life: 0.35, max: 0.35, color: Math.random() < 0.5 ? C.gold : C.pink });
    }

    if (input.fire && b.fireCd <= 0 && b.mass - SHOT_COST >= FIRE_MIN_MASS) {
      b.fireCd = 0.22;
      b.mass -= SHOT_COST;
      b.r = radiusOf(b.mass);
      var ca = Math.cos(b.angle), sa = Math.sin(b.angle);
      w.pellets.push({ x: wrapX(b.x + ca * (b.r + 4)), y: wrapY(b.y + sa * (b.r + 4)), vx: b.vx + ca * 820, vy: b.vy + sa * 820, life: 0.7 });
      b.vx -= ca * 6; b.vy -= sa * 6;
      w.stats.shots++;
      audio('shoot')();
    }
  }

  function rivalSpeed(mass) { return 265 * Math.pow(BYTE_START_MASS / mass, 0.33); }

  function rivalThink(w, rv) {
    var fx = 0, fy = 0, best = null, bestVal = 0;
    var b = w.byte, i, o, dx, dy, d;
    var others = w.rivals;
    // threats and prey among blobs
    var consider = function (o) {
      if (o === rv || !o.alive) return;
      dx = dX(o.x - rv.x); dy = dY(o.y - rv.y); d = Math.hypot(dx, dy) || 1;
      if (rv.r < EAT_RATIO * o.r) {
        var range = 240 + o.r * 2;
        if (d < range) { var wgt = (1 - d / range) * 2.2; fx -= dx / d * wgt; fy -= dy / d * wgt; }
      } else if (o.r < EAT_RATIO * rv.r && d < 380 + rv.r) {
        var val = o.mass * (o.kind === 'byte' ? rv.aggro : 0.8) / (d + 60);
        // rivals hunt Byte in short bursts, then lose interest for a while
        if (o.kind === 'byte' && (o.invuln > 0 || rv.huntRest > 0 || w.timeLeft > ROUND_SECONDS - 8 || d > 230 + rv.r)) val = 0;
        if (val > bestVal) { bestVal = val; best = o; }
      }
    };
    for (i = 0; i < others.length; i++) consider(others[i]);
    if (b && b.alive && w.active) consider(b);
    // asteroids: avoid big, seek edible
    for (i = 0; i < w.asteroids.length; i++) {
      o = w.asteroids[i];
      dx = dX(o.x - rv.x); dy = dY(o.y - rv.y); d = Math.hypot(dx, dy) || 1;
      if (o.r >= EAT_RATIO * rv.r) {
        var rr = rv.r + o.r + 70;
        if (d < rr) { var aw = (1 - d / rr) * 2.5; fx -= dx / d * aw; fy -= dy / d * aw; }
      } else if (d < 320) {
        var av = AST[o.size].gain / (d + 60);
        if (av > bestVal) { bestVal = av; best = o; }
      }
    }
    // snacks
    for (i = 0; i < w.snacks.length; i++) {
      o = w.snacks[i];
      dx = dX(o.x - rv.x); if (dx > 300 || dx < -300) continue;
      dy = dY(o.y - rv.y); if (dy > 300 || dy < -300) continue;
      d = Math.hypot(dx, dy);
      var sv = SNACK_MASS * 1.4 / (d + 60);
      if (sv > bestVal) { bestVal = sv; best = o; }
    }
    if (best && best.kind === 'byte') {
      rv.huntTime += 0.18;
      if (rv.huntTime > 1.8) { rv.huntTime = 0; rv.huntRest = rand(5, 9); }
    } else rv.huntTime = Math.max(0, rv.huntTime - 0.1);
    var fm = Math.hypot(fx, fy);
    if (fm > 0.25) {
      var sx = 0, sy = 0;
      if (best) { sx = dX(best.x - rv.x); sy = dY(best.y - rv.y); var sm = Math.hypot(sx, sy) || 1; sx /= sm; sy /= sm; }
      rv.dir = Math.atan2(fy / fm + sy * 0.25, fx / fm + sx * 0.25);
      rv.urgency = 1.05;
    } else if (best) {
      rv.dir = Math.atan2(dY(best.y - rv.y), dX(best.x - rv.x));
      rv.urgency = best.kind ? 1 : 0.85;
    } else {
      rv.wander += rand(-0.7, 0.7);
      rv.dir = rv.wander;
      rv.urgency = 0.6;
    }
  }

  function respawnRival(w, rv) {
    var m = rand(35, 75), x, y, tries = 0;
    do {
      x = rand(0, WW); y = rand(0, WH); tries++;
    } while (w.byte && tries < 20 && Math.hypot(dX(x - w.byte.x), dY(y - w.byte.y)) < 800);
    rv.x = x; rv.y = y; rv.vx = 0; rv.vy = 0; rv.mass = m; rv.r = radiusOf(m);
    rv.alive = true; rv.spawnFade = 0; rv.aggro = rand(0.3, 0.8); rv.huntTime = 0; rv.huntRest = 3;
  }

  function updateRivals(w, dt) {
    for (var i = 0; i < w.rivals.length; i++) {
      var rv = w.rivals[i];
      if (!rv.alive) { if (w.time >= rv.respawnAt) respawnRival(w, rv); continue; }
      rv.think -= dt;
      if (rv.think <= 0) { rv.think = rand(0.12, 0.25); rivalThink(w, rv); }
      var sp = rivalSpeed(rv.mass) * rv.urgency;
      var k = Math.min(1, dt * 2.4);
      rv.vx += (Math.cos(rv.dir) * sp - rv.vx) * k;
      rv.vy += (Math.sin(rv.dir) * sp - rv.vy) * k;
      rv.x = wrapX(rv.x + rv.vx * dt);
      rv.y = wrapY(rv.y + rv.vy * dt);
      if (rv.mass > 190) { rv.mass -= (rv.mass - 190) * 0.03 * dt; rv.r = radiusOf(rv.mass); }
      if (rv.munch > 0) rv.munch -= dt;
      if (rv.huntRest > 0) rv.huntRest -= dt;
      if (rv.spawnFade < 1) rv.spawnFade = Math.min(1, rv.spawnFade + dt * 1.5);
    }
  }

  function updateAsteroids(w, dt) {
    var i, a;
    for (i = 0; i < w.asteroids.length; i++) {
      a = w.asteroids[i];
      a.x = wrapX(a.x + a.vx * dt);
      a.y = wrapY(a.y + a.vy * dt);
      a.rot += a.spin * dt;
    }
    // keep the belt stocked: spawn new large rocks away from Byte
    w.astTimer = (w.astTimer || 0) - dt;
    if (w.astTimer <= 0) {
      w.astTimer = 1.5;
      var large = 0, total = w.asteroids.length;
      for (i = 0; i < total; i++) if (w.asteroids[i].size === 2) large++;
      if (large < 6 || total < 24) {
        var x, y, tries = 0;
        do { x = rand(0, WW); y = rand(0, WH); tries++; }
        while (w.byte && tries < 20 && Math.hypot(dX(x - w.byte.x), dY(y - w.byte.y)) < 900);
        w.asteroids.push(makeAsteroid(large < 6 ? 2 : (Math.random() < 0.5 ? 1 : 0), x, y));
      }
    }
  }

  function crack(w, a, hitVx, hitVy) {
    a.dead = true;
    burst(a.x, a.y, '#dfe9ff', a.size === 2 ? 22 : 14, 200);
    audio('crack')();
    if (a.size > 0) {
      var ns = a.size - 1;
      var hm = Math.hypot(hitVx, hitVy) || 1;
      var px = -hitVy / hm, py = hitVx / hm; // perpendicular to the shot
      for (var s = -1; s <= 1; s += 2) {
        var spread = rand(60, 110);
        var child = makeAsteroid(ns, a.x + px * s * a.r * 0.45, a.y + py * s * a.r * 0.45,
          a.vx * 0.6 + px * s * spread + hitVx / hm * 25, a.vy * 0.6 + py * s * spread + hitVy / hm * 25);
        w.asteroids.push(child);
      }
    } else {
      // a small rock shatters into crumbs (space snacks)
      for (var c = 0; c < 3; c++) {
        var sn = makeSnack(wrapX(a.x + rand(-14, 14)), wrapY(a.y + rand(-14, 14)), true);
        w.snacks.push(sn);
      }
    }
  }

  function updatePellets(w, dt) {
    for (var i = w.pellets.length - 1; i >= 0; i--) {
      var p = w.pellets[i];
      p.x = wrapX(p.x + p.vx * dt);
      p.y = wrapY(p.y + p.vy * dt);
      p.life -= dt;
      var hit = false, j;
      for (j = 0; j < w.asteroids.length && !hit; j++) {
        var a = w.asteroids[j];
        if (a.dead) continue;
        var dx = dX(a.x - p.x), dy = dY(a.y - p.y);
        if (dx * dx + dy * dy < (a.r * 0.95 + 3) * (a.r * 0.95 + 3)) {
          hit = true; w.stats.hits++;
          crack(w, a, p.vx, p.vy);
        }
      }
      for (j = 0; j < w.rivals.length && !hit; j++) {
        var rv = w.rivals[j];
        if (!rv.alive) continue;
        var ex = dX(rv.x - p.x), ey = dY(rv.y - p.y);
        if (ex * ex + ey * ey < (rv.r + 3) * (rv.r + 3)) {
          hit = true;
          var pm = Math.hypot(p.vx, p.vy) || 1, push = 140 * Math.min(2, BYTE_START_MASS / rv.mass);
          rv.vx += p.vx / pm * push; rv.vy += p.vy / pm * push;
          burst(p.x, p.y, rv.color, 6, 120);
        }
      }
      if (hit || p.life <= 0) w.pellets.splice(i, 1);
    }
    if (w.asteroids.some(function (a) { return a.dead; })) w.asteroids = w.asteroids.filter(function (a) { return !a.dead; });
  }

  function rivalPoints(mass) { return Math.max(3, Math.round(mass / 10)); }

  function eatBy(w, eater, thing, kind) {
    // eater gains mass; Byte also scores
    var isByte = eater.kind === 'byte';
    var gain, pts, size, color;
    if (kind === 'snack') { gain = isByte ? SNACK_MASS : SNACK_MASS * 0.5; pts = 1; size = 0.1; color = thing.c; }
    else if (kind === 'ast') { gain = AST[thing.size].gain; pts = AST[thing.size].pts; size = AST[thing.size].eatSize; color = '#dfe9ff'; }
    else { gain = thing.mass * RIVAL_GAIN; pts = rivalPoints(thing.mass); size = 1; color = thing.color; }
    eater.mass = Math.min(1600, eater.mass + gain);
    eater.r = radiusOf(eater.mass);
    eater.munch = 0.22;
    if (isByte) {
      addScore(w, pts, eater.x + rand(-0.4, 0.4) * eater.r, eater.y - eater.r - 12, kind === 'snack' ? C.gold : (kind === 'rival' ? thing.color : C.green));
      if (kind === 'snack') w.stats.snacks++;
      else if (kind === 'ast') w.stats[['small', 'medium', 'large'][thing.size]]++;
      else w.stats.rivals++;
      if (kind === 'rival') audio('chomp')(); else audio('eat')(size);
      if (kind !== 'snack') burst(thing.x, thing.y, color, kind === 'rival' ? 36 : 12, kind === 'rival' ? 260 : 160);
      else if (!w.silent && Math.random() < 0.5) burst(thing.x, thing.y, color, 3, 90);
    } else if (kind !== 'snack') {
      burst(thing.x, thing.y, color, kind === 'rival' ? 24 : 8, 180);
    }
  }

  function collisions(w) {
    var b = w.byte, i, j, s, dx, dy, d;
    var byteIn = b && b.alive && w.active;
    // snacks
    for (i = w.snacks.length - 1; i >= 0; i--) {
      s = w.snacks[i];
      var eaten = false;
      if (byteIn) {
        dx = dX(s.x - b.x); dy = dY(s.y - b.y);
        if (dx * dx + dy * dy < (b.r + s.r) * (b.r + s.r)) { eatBy(w, b, s, 'snack'); eaten = true; }
      }
      if (!eaten) {
        for (j = 0; j < w.rivals.length; j++) {
          var rv = w.rivals[j];
          if (!rv.alive) continue;
          dx = dX(s.x - rv.x); if (dx > rv.r + 6 || dx < -rv.r - 6) continue;
          dy = dY(s.y - rv.y);
          if (dx * dx + dy * dy < (rv.r + s.r) * (rv.r + s.r)) { eatBy(w, rv, s, 'snack'); eaten = true; break; }
        }
      }
      if (eaten) w.snacks.splice(i, 1);
    }
    // asteroids vs Byte and rivals
    for (i = 0; i < w.asteroids.length; i++) {
      var a = w.asteroids[i];
      if (a.dead) continue;
      if (byteIn) {
        dx = dX(a.x - b.x); dy = dY(a.y - b.y); d = Math.hypot(dx, dy);
        if (a.r < EAT_RATIO * b.r) {
          if (d < b.r + a.r * 0.2) { eatBy(w, b, a, 'ast'); a.dead = true; continue; }
        } else if (d < b.r * 0.9 + a.r * 0.82 && b.invuln <= 0) {
          hurtByte(w, a, dx, dy, d);
        }
      }
      for (j = 0; j < w.rivals.length; j++) {
        var r2 = w.rivals[j];
        if (!r2.alive) continue;
        dx = dX(a.x - r2.x); dy = dY(a.y - r2.y); d = Math.hypot(dx, dy) || 1;
        if (a.r < EAT_RATIO * r2.r) {
          if (d < r2.r + a.r * 0.2) { eatBy(w, r2, a, 'ast'); a.dead = true; break; }
        } else if (d < r2.r + a.r * 0.8) {
          // rivals bounce off rocks they can't eat
          var push = (r2.r + a.r * 0.8 - d);
          r2.x = wrapX(r2.x - dx / d * push); r2.y = wrapY(r2.y - dy / d * push);
          r2.vx -= dx / d * 60; r2.vy -= dy / d * 60;
        }
      }
    }
    if (w.asteroids.some(function (a) { return a.dead; })) w.asteroids = w.asteroids.filter(function (a) { return !a.dead; });

    // blob vs blob
    var blobs = w.rivals.filter(function (r) { return r.alive; });
    if (byteIn) blobs.push(b);
    for (i = 0; i < blobs.length; i++) {
      for (j = i + 1; j < blobs.length; j++) {
        var p = blobs[i], q = blobs[j];
        if (!p.alive || !q.alive) continue;
        dx = dX(q.x - p.x); dy = dY(q.y - p.y); d = Math.hypot(dx, dy);
        var big = p.r >= q.r ? p : q, small = big === p ? q : p;
        if (small.r < EAT_RATIO * big.r && d < big.r - small.r * (small.kind === 'byte' ? 0.5 : 0.25)) {
          if (small.kind === 'byte') {
            if (small.invuln > 0) continue;
            big.mass = Math.min(1600, big.mass + small.mass * RIVAL_GAIN); big.r = radiusOf(big.mass); big.munch = 0.3;
            audio('chomp')();
            w.stats.killer = big.name;
            finish(w, 'munched');
            return;
          }
          eatBy(w, big, small, 'rival');
          small.alive = false;
          small.respawnAt = w.time + rand(3, 5);
        }
      }
    }
  }

  function hurtByte(w, a, dx, dy, d) {
    var b = w.byte;
    d = d || 1;
    var lost = b.mass * 0.25;
    b.mass -= lost;
    b.r = radiusOf(b.mass);
    // knockback
    b.vx = -dx / d * 380 + a.vx * 0.5;
    b.vy = -dy / d * 380 + a.vy * 0.5;
    a.vx += dx / d * 40; a.vy += dy / d * 40;
    b.invuln = 1.6;
    b.hurtFlash = 0.4;
    if (!reducedMotion) w.shake = Math.max(w.shake, 12);
    burst(b.x, b.y, C.pink, 26, 260);
    // a little of the lost mass scatters as snacks
    for (var i = 0; i < 4; i++) {
      var ang = rand(0, 6.28);
      w.snacks.push(makeSnack(wrapX(b.x + Math.cos(ang) * (b.r + 30)), wrapY(b.y + Math.sin(ang) * (b.r + 30)), true));
    }
    audio('hurt')();
    w.stats.hurts = (w.stats.hurts || 0) + 1;
    if (b.mass < BYTE_MIN_MASS) { w.stats.killer = 'asteroid'; finish(w, 'munched'); }
  }

  function updateSnacks(w, dt) {
    for (var i = 0; i < w.snacks.length; i++) {
      var s = w.snacks[i];
      if (s.fade < 1) s.fade = Math.min(1, s.fade + dt * 2);
    }
    var deficit = SNACK_TARGET - w.snacks.length;
    // respawn a few per tick so density recovers smoothly
    var n = Math.min(deficit, 3);
    for (var k = 0; k < n; k++) w.snacks.push(makeSnack(rand(0, WW), rand(0, WH), false));
  }

  function updateFx(w, dt) {
    var i;
    for (i = w.particles.length - 1; i >= 0; i--) {
      var p = w.particles[i];
      p.life -= dt;
      if (p.life <= 0) { w.particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.97; p.vy *= 0.97;
    }
    for (i = w.popups.length - 1; i >= 0; i--) {
      var q = w.popups[i];
      q.life -= dt * 0.9;
      q.y -= 40 * dt;
      if (q.life <= 0) w.popups.splice(i, 1);
    }
    if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 40);
  }

  var NO_INPUT = { left: false, right: false, thrust: false, fire: false, aim: null, aimThrust: 0 };

  function step(w, dt, input) {
    w.time += dt;
    if (w.active) {
      w.timeLeft -= dt;
      if (w.timeLeft <= 0) { w.timeLeft = 0; finish(w, 'time'); }
    }
    if (w.active) updateByte(w, dt, input || NO_INPUT);
    else if (w.byte && w.byte.alive) {
      // drift to a stop after time runs out
      var b = w.byte; b.vx *= 0.96; b.vy *= 0.96; b.thrust = 0;
      b.x = wrapX(b.x + b.vx * dt); b.y = wrapY(b.y + b.vy * dt);
      if (b.munch > 0) b.munch -= dt;
    }
    updateRivals(w, dt);
    updateAsteroids(w, dt);
    updatePellets(w, dt);
    collisions(w);
    updateSnacks(w, dt);
    if (!w.silent) updateFx(w, dt);
  }

  // ================================================================ rendering
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var cw = 0, ch = 0, dpr = 1;
  var cam = { x: WW / 2, y: WH / 2, scale: 1 };
  var stars = [];
  (function makeStars() {
    for (var i = 0; i < 170; i++) {
      stars.push({ x: Math.random(), y: Math.random(), z: rand(0.05, 0.35), s: Math.random() < 0.15 ? 1.6 : 1, a: rand(0.25, 0.8) });
    }
  })();

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = window.innerWidth; ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    cam.scale = targetScale();
  }

  function baseScale() {
    var area = Math.sqrt(cw * ch);
    return 0.92 * Math.pow(area / 1012, 0.45);
  }
  function targetScale() {
    var r = world && world.byte && world.byte.alive ? world.byte.r : 30;
    var s = baseScale() * Math.pow(30 / r, 0.45);
    // never show more than ~90% of the world, so nearest-copy wrap drawing is exact
    var minS = Math.max(cw / (WW * 0.88), ch / (WH * 0.88));
    return Math.max(s, minS);
  }

  function updateCamera(realDt) {
    var b = world.byte;
    var tx = cam.x, ty = cam.y;
    if (b) { tx = b.x + b.vx * 0.12; ty = b.y + b.vy * 0.12; }
    else if (world.rivals.length) {
      // attract mode: drift slowly
      tx = cam.x + 30 * realDt; ty = cam.y + 12 * realDt;
    }
    var k = 1 - Math.exp(-realDt * 6);
    cam.x = wrapX(cam.x + dX(tx - cam.x) * k);
    cam.y = wrapY(cam.y + dY(ty - cam.y) * k);
    var ts = targetScale();
    cam.scale += (ts - cam.scale) * (1 - Math.exp(-realDt * 2.2));
  }

  function toScreen(x, y) {
    return [cw / 2 + dX(x - cam.x) * cam.scale, ch / 2 + dY(y - cam.y) * cam.scale];
  }
  function onScreen(sx, sy, pad) {
    return sx > -pad && sx < cw + pad && sy > -pad && sy < ch + pad;
  }

  function drawBackground() {
    ctx.fillStyle = '#030806';
    ctx.fillRect(0, 0, cw, ch);
    var g = ctx.createRadialGradient(cw / 2, ch / 2, 0, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
    g.addColorStop(0, 'rgba(14, 40, 30, 0.55)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);

    // parallax stars (screen-space tiles)
    var tile = 900;
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var px = ((st.x * tile - cam.x * st.z * cam.scale) % tile + tile) % tile;
      var py = ((st.y * tile - cam.y * st.z * cam.scale) % tile + tile) % tile;
      ctx.fillStyle = 'rgba(220, 255, 235,' + st.a + ')';
      for (var ox = px; ox < cw; ox += tile) for (var oy = py; oy < ch; oy += tile) ctx.fillRect(ox, oy, st.s, st.s);
    }

    // world grid (100-unit cells; world size divides evenly so it tiles across the wrap)
    var step = 100, s = cam.scale;
    var halfW = cw / 2 / s, halfH = ch / 2 / s;
    var x0 = Math.floor((cam.x - halfW) / step) * step, x1 = cam.x + halfW;
    var y0 = Math.floor((cam.y - halfH) / step) * step, y1 = cam.y + halfH;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = x0; x <= x1; x += step) {
      if (((x % WW) + WW) % WW === 0) continue;
      var sx = Math.round(cw / 2 + (x - cam.x) * s) + 0.5;
      ctx.moveTo(sx, 0); ctx.lineTo(sx, ch);
    }
    for (var y = y0; y <= y1; y += step) {
      if (((y % WH) + WH) % WH === 0) continue;
      var sy = Math.round(ch / 2 + (y - cam.y) * s) + 0.5;
      ctx.moveTo(0, sy); ctx.lineTo(cw, sy);
    }
    ctx.strokeStyle = 'rgba(100, 244, 172, 0.055)';
    ctx.stroke();
    // wrap seams: a subtle dashed line where the world loops
    ctx.save();
    ctx.setLineDash([6, 10]);
    ctx.strokeStyle = 'rgba(73, 167, 255, 0.22)';
    ctx.beginPath();
    for (x = Math.ceil((cam.x - halfW) / WW) * WW; x <= x1; x += WW) {
      sx = Math.round(cw / 2 + (x - cam.x) * s) + 0.5; ctx.moveTo(sx, 0); ctx.lineTo(sx, ch);
    }
    for (y = Math.ceil((cam.y - halfH) / WH) * WH; y <= y1; y += WH) {
      sy = Math.round(ch / 2 + (y - cam.y) * s) + 0.5; ctx.moveTo(0, sy); ctx.lineTo(cw, sy);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawSnacks(t) {
    var s = cam.scale;
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < world.snacks.length; i++) {
      var sn = world.snacks[i];
      var p = toScreen(sn.x, sn.y);
      if (!onScreen(p[0], p[1], 20)) continue;
      var pulse = 0.75 + 0.25 * Math.sin(t * 3 + sn.phase);
      var rr = Math.max(1.6, sn.r * s);
      ctx.globalAlpha = 0.22 * sn.fade * pulse;
      ctx.fillStyle = sn.c;
      ctx.beginPath(); ctx.arc(p[0], p[1], rr * 2.3, 0, 6.283); ctx.fill();
      ctx.globalAlpha = sn.fade;
      ctx.beginPath(); ctx.arc(p[0], p[1], rr * 0.75, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawAsteroids() {
    var b = world.byte, s = cam.scale;
    var canJudge = b && b.alive && world.active;
    ctx.lineJoin = 'round';
    for (var i = 0; i < world.asteroids.length; i++) {
      var a = world.asteroids[i];
      var p = toScreen(a.x, a.y);
      var rr = a.r * s;
      if (!onScreen(p[0], p[1], rr * 1.2 + 4)) continue;
      var edible = canJudge && a.r < EAT_RATIO * b.r;
      var col = !canJudge ? '#cfdcff' : edible ? C.green : C.pink;
      ctx.beginPath();
      var n = a.shape.length;
      for (var k = 0; k < n; k++) {
        var ang = a.rot + k / n * Math.PI * 2, m = a.shape[k] * rr;
        var x = p[0] + Math.cos(ang) * m, y = p[1] + Math.sin(ang) * m;
        if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(3, 10, 8, 0.75)';
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  function drawPellets() {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = C.gold;
    ctx.lineCap = 'round';
    for (var i = 0; i < world.pellets.length; i++) {
      var pl = world.pellets[i];
      var p = toScreen(pl.x, pl.y);
      if (!onScreen(p[0], p[1], 20)) continue;
      var sp = Math.hypot(pl.vx, pl.vy) || 1;
      var len = 14 * Math.max(0.6, cam.scale);
      ctx.globalAlpha = 0.35; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - pl.vx / sp * len, p[1] - pl.vy / sp * len); ctx.stroke();
      ctx.globalAlpha = 1; ctx.lineWidth = 2.2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawRival(rv, t) {
    var p = toScreen(rv.x, rv.y), s = cam.scale, rr = rv.r * s;
    if (!onScreen(p[0], p[1], rr + 40)) return;
    var b = world.byte, judge = b && b.alive && world.active;
    ctx.globalAlpha = rv.spawnFade;
    // body
    var wob = rv.munch > 0 ? 1 + Math.sin(rv.munch * 40) * 0.04 : 1;
    ctx.beginPath(); ctx.arc(p[0], p[1], rr * wob, 0, 6.283);
    var g = ctx.createRadialGradient(p[0], p[1], rr * 0.2, p[0], p[1], rr);
    g.addColorStop(0, hexA(rv.color, 0.05));
    g.addColorStop(1, hexA(rv.color, 0.28));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = rv.color;
    ctx.globalAlpha = rv.spawnFade * 0.3; ctx.lineWidth = 6; ctx.stroke();
    ctx.globalAlpha = rv.spawnFade; ctx.lineWidth = 2; ctx.stroke();
    // danger ring for blobs that could eat Byte
    if (judge && b.r < EAT_RATIO * rv.r) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -t * 20;
      ctx.strokeStyle = C.pink;
      ctx.globalAlpha = rv.spawnFade * (0.55 + 0.3 * Math.sin(t * 6));
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(p[0], p[1], rr + 6, 0, 6.283); ctx.stroke();
      ctx.restore();
    }
    // eyes looking where it is heading
    var hx = Math.cos(rv.dir), hy = Math.sin(rv.dir);
    var er = Math.max(1.5, rr * 0.11);
    ctx.fillStyle = rv.color;
    ctx.globalAlpha = rv.spawnFade * 0.9;
    ctx.beginPath();
    ctx.arc(p[0] - rr * 0.28 + hx * rr * 0.12, p[1] - rr * 0.3 + hy * rr * 0.1, er, 0, 6.283);
    ctx.arc(p[0] + rr * 0.28 + hx * rr * 0.12, p[1] - rr * 0.3 + hy * rr * 0.1, er, 0, 6.283);
    ctx.fill();
    // label
    var fs = clamp(rr * 0.36, 10, 20);
    ctx.font = '700 ' + fs.toFixed(1) + 'px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = rv.spawnFade;
    var ly = rr > 22 ? p[1] + rr * 0.18 : p[1] + rr + fs * 0.9;
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,8,6,0.85)';
    ctx.strokeText(rv.name, p[0], ly);
    ctx.fillStyle = '#f4fff8';
    ctx.fillText(rv.name, p[0], ly);
    ctx.globalAlpha = 1;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawByte(t) {
    var b = world.byte;
    if (!b || !b.alive) return;
    var p = toScreen(b.x, b.y), rr = b.r * cam.scale;
    if (b.invuln > 0 && world.active && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
    var ca = Math.cos(b.angle), sa = Math.sin(b.angle);

    // thruster flame (behind)
    if (b.thrust > 0) {
      var fl = rr * (0.55 + 0.35 * Math.random()) * (0.5 + 0.5 * b.thrust);
      var bx = p[0] - ca * rr * 0.98, by = p[1] - sa * rr * 0.98;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(bx - sa * rr * 0.28, by + ca * rr * 0.28);
      ctx.lineTo(bx - ca * fl, by - sa * fl);
      ctx.lineTo(bx + sa * rr * 0.28, by - ca * rr * 0.28);
      ctx.fillStyle = 'rgba(255, 144, 141, 0.55)'; ctx.fill();
      ctx.strokeStyle = C.gold; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }

    // nose chevron in the facing direction
    var nx = p[0] + ca * rr * 1.18, ny = p[1] + sa * rr * 1.18;
    ctx.beginPath();
    ctx.moveTo(nx + ca * rr * 0.22, ny + sa * rr * 0.22);
    ctx.lineTo(nx - sa * rr * 0.2, ny + ca * rr * 0.2);
    ctx.lineTo(nx + sa * rr * 0.2, ny - ca * rr * 0.2);
    ctx.closePath();
    ctx.fillStyle = C.gold; ctx.fill();

    // face
    var side = rr * 1.56, x = p[0] - side / 2, y = p[1] - side / 2;
    ctx.save();
    ctx.shadowColor = b.hurtFlash > 0 ? C.pink : C.green;
    ctx.shadowBlur = Math.min(26, 8 + rr * 0.4);
    roundRect(x, y, side, side, side * 0.27);
    ctx.fillStyle = b.hurtFlash > 0 ? '#ffb3ae' : C.green;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    roundRect(x + 2, y + 2, side - 4, side - 4, side * 0.24);
    ctx.stroke();

    // eyes glance toward heading
    var eye = side * 0.17, gx = ca * side * 0.05, gy = sa * side * 0.05;
    ctx.fillStyle = C.dark;
    ctx.fillRect(p[0] - side * 0.26 - eye / 2 + gx, p[1] - side * 0.14 - eye / 2 + gy, eye, eye);
    ctx.fillRect(p[0] + side * 0.26 - eye / 2 + gx, p[1] - side * 0.14 - eye / 2 + gy, eye, eye);
    // mouth: a line, or open when munching
    var mw = side * 0.42, my = p[1] + side * 0.2;
    if (b.munch > 0) {
      var open = Math.sin(b.munch / 0.22 * Math.PI) * side * 0.2 + side * 0.04;
      roundRect(p[0] - mw / 2, my - open / 2, mw, open, Math.min(open / 2, side * 0.06));
      ctx.fill();
    } else {
      ctx.fillRect(p[0] - mw / 2, my - side * 0.035, mw, side * 0.07);
    }
    ctx.globalAlpha = 1;
  }

  function drawParticles() {
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.5;
    var s = cam.scale;
    for (var i = 0; i < world.particles.length; i++) {
      var q = world.particles[i];
      var p = toScreen(q.x, q.y);
      if (!onScreen(p[0], p[1], 10)) continue;
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
      ctx.strokeStyle = q.color;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(p[0] - q.vx * 0.03 * s, p[1] - q.vy * 0.03 * s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawPopups() {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var i = 0; i < world.popups.length; i++) {
      var q = world.popups[i];
      var p = toScreen(q.x, q.y);
      var big = q.text.length > 2;
      ctx.font = '800 ' + (big ? 20 : 15) + 'px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
      ctx.globalAlpha = clamp(q.life * 1.6, 0, 1);
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,8,6,0.8)';
      ctx.strokeText(q.text, p[0], p[1]);
      ctx.fillStyle = q.color;
      ctx.fillText(q.text, p[0], p[1]);
    }
    ctx.globalAlpha = 1;
  }

  function minimapRect() {
    var touch = document.body.classList.contains('touch');
    var w = cw < 560 ? 108 : 150, h = w * WH / WW;
    if (touch) return { x: cw - w - 12, y: hudBottom() + 10, w: w, h: h };
    return { x: cw - w - 14, y: ch - h - 14, w: w, h: h };
  }

  var hudBottomCache = 120;
  function hudBottom() { return hudBottomCache; }

  function drawMinimap() {
    if (!world.active && !world.over) return;
    var m = minimapRect();
    ctx.fillStyle = 'rgba(3, 10, 7, 0.65)';
    ctx.fillRect(m.x, m.y, m.w, m.h);
    ctx.strokeStyle = 'rgba(100, 244, 172, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(m.x + 0.5, m.y + 0.5, m.w - 1, m.h - 1);
    var sx = m.w / WW, sy = m.h / WH;
    var i;
    ctx.fillStyle = 'rgba(207, 220, 255, 0.35)';
    for (i = 0; i < world.asteroids.length; i++) {
      var a = world.asteroids[i];
      if (a.size < 1) continue;
      ctx.fillRect(m.x + a.x * sx - 1, m.y + a.y * sy - 1, 2, 2);
    }
    for (i = 0; i < world.rivals.length; i++) {
      var rv = world.rivals[i];
      if (!rv.alive) continue;
      ctx.fillStyle = rv.color;
      ctx.beginPath();
      ctx.arc(m.x + rv.x * sx, m.y + rv.y * sy, clamp(rv.r * sx * 1.6, 1.5, 4), 0, 6.283);
      ctx.fill();
    }
    // view rectangle (may wrap; clip to map)
    var b = world.byte;
    ctx.save();
    ctx.beginPath(); ctx.rect(m.x, m.y, m.w, m.h); ctx.clip();
    var vw = cw / cam.scale * sx, vh = ch / cam.scale * sy;
    ctx.strokeStyle = 'rgba(232, 255, 242, 0.35)';
    for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) {
      ctx.strokeRect(m.x + cam.x * sx - vw / 2 + ox * m.w, m.y + cam.y * sy - vh / 2 + oy * m.h, vw, vh);
    }
    ctx.restore();
    if (b && b.alive) {
      ctx.fillStyle = C.green;
      ctx.fillRect(m.x + b.x * sx - 2.5, m.y + b.y * sy - 2.5, 5, 5);
    }
  }

  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function render(t, realDt) {
    updateCamera(realDt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var shx = 0, shy = 0;
    if (world.shake > 0 && !reducedMotion) { shx = rand(-1, 1) * world.shake; shy = rand(-1, 1) * world.shake; }
    drawBackground();
    ctx.save();
    ctx.translate(shx, shy);
    drawSnacks(t);
    drawAsteroids();
    drawPellets();
    var rs = world.rivals.filter(function (r) { return r.alive; }).sort(function (a, b) { return a.mass - b.mass; });
    var byteDrawn = false, b = world.byte;
    for (var i = 0; i < rs.length; i++) {
      if (!byteDrawn && b && b.mass <= rs[i].mass) { drawByte(t); byteDrawn = true; }
      drawRival(rs[i], t);
    }
    if (!byteDrawn) drawByte(t);
    drawParticles();
    drawPopups();
    ctx.restore();
    drawMinimap();
  }

  // ================================================================ HUD
  var el = {
    body: document.body,
    score: document.getElementById('hud-score'),
    goal: document.getElementById('hud-goal'),
    timer: document.getElementById('hud-timer'),
    timerWrap: document.getElementById('hud-timer-wrap'),
    lb: document.getElementById('leaderboard'),
    hud: document.getElementById('hud'),
    title: document.getElementById('title-screen'),
    pause: document.getElementById('pause-screen'),
    over: document.getElementById('gameover-screen'),
    prediction: document.getElementById('prediction'),
    start: document.getElementById('start-btn'),
    resume: document.getElementById('resume-btn'),
    again: document.getElementById('again-btn'),
    reason: document.getElementById('end-reason'),
    finalScore: document.getElementById('final-score'),
    finalNote: document.getElementById('final-note'),
    card: document.getElementById('result-card'),
    mute: document.getElementById('mute-btn'),
    fire: document.getElementById('fire-btn'),
    stickZone: document.getElementById('stick-zone'),
    stickBase: document.getElementById('stick-base'),
    stickKnob: document.getElementById('stick-knob'),
    live: document.getElementById('live')
  };

  var lastHud = { score: -1, time: -1, goal: '', lbAt: 0 };

  function updateHud(now) {
    var w = world;
    if (w.score !== lastHud.score) {
      el.score.textContent = w.score;
      lastHud.score = w.score;
      var goal = w.score >= LUMA_SCORE ? 'You beat Luma’s 92!' : 'Beat Luma’s 92!';
      if (goal !== lastHud.goal) {
        el.goal.textContent = goal;
        el.goal.classList.toggle('beaten', w.score >= LUMA_SCORE);
        lastHud.goal = goal;
      }
    }
    var tl = Math.ceil(w.timeLeft);
    if (tl !== lastHud.time) {
      el.timer.textContent = tl;
      el.timerWrap.classList.toggle('low', tl <= 10);
      lastHud.time = tl;
    }
    if (now - lastHud.lbAt > 250) {
      lastHud.lbAt = now;
      renderLeaderboard();
      hudBottomCache = el.hud.getBoundingClientRect().bottom;
    }
  }

  function renderLeaderboard() {
    var w = world;
    var list = w.rivals.filter(function (r) { return r.alive; });
    var b = w.byte;
    if (b && b.alive) list.push(b);
    list.sort(function (a, c) { return c.mass - a.mass; });
    var html = '';
    var myRank = b ? list.indexOf(b) : -1;
    var row = function (o, rank) {
      return '<li class="' + (o === b ? 'me' : '') + '"><span class="lb-rank">' + rank + '.</span>' +
        '<span><span class="lb-dot" style="background:' + o.color + '"></span>' + o.name + '</span>' +
        '<span class="lb-mass">' + Math.round(o.mass) + '</span></li>';
    };
    for (var i = 0; i < Math.min(5, list.length); i++) html += row(list[i], i + 1);
    if (myRank >= 5) html += '<li class="gap">&middot;&middot;&middot;</li>' + row(b, myRank + 1);
    el.lb.innerHTML = html;
  }

  // ================================================================ game state / screens
  var game = { state: 'title', overShownAt: 0, recorded: false, timeScale: 1 };

  function setBodyState(s) {
    el.body.classList.remove('title', 'playing', 'paused', 'over');
    el.body.classList.add(s);
  }

  function showOverlay(which) {
    el.title.hidden = which !== 'title';
    el.pause.hidden = which !== 'pause';
    el.over.hidden = which !== 'over';
  }

  function computePrediction() {
    var sc = scorecard(), n = 0, p;
    try { if (sc && typeof sc.practiceRounds === 'function') n = Number(sc.practiceRounds()) || 0; } catch (e) { n = 0; }
    try { p = sc && typeof sc.predict === 'function' ? Number(sc.predict(n)) : NaN; } catch (e) { p = NaN; }
    if (!isFinite(p)) p = 61.46 + 2.64 * n;
    return { n: n, p: p };
  }

  function showTitle() {
    game.state = 'title';
    setBodyState('title');
    var pr = computePrediction();
    el.prediction.textContent = 'Practice rounds so far: ' + pr.n + ' · Byte predicts you’ll score ≈ ' + pr.p.toFixed(1);
    showOverlay('title');
    try { el.start.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function startGame() {
    audio('unlock')();
    createWorld(false);
    beginRound(world);
    cam.x = world.byte.x; cam.y = world.byte.y; cam.scale = targetScale();
    game.state = 'playing';
    game.recorded = false;
    acc = 0;
    resetInput();
    lastHud.score = -1; lastHud.time = -1; lastHud.lbAt = 0;
    el.card.innerHTML = '';
    setBodyState('playing');
    showOverlay(null);
    try { canvas.focus && document.activeElement && document.activeElement.blur(); } catch (e) { /* ignore */ }
    audio('start')();
    announce('Round started. 60 seconds.');
  }

  function pauseGame() {
    if (game.state !== 'playing') return;
    game.state = 'paused';
    setBodyState('paused');
    resetInput();
    showOverlay('pause');
    try { el.resume.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function resumeGame() {
    if (game.state !== 'paused') return;
    game.state = 'playing';
    setBodyState('playing');
    showOverlay(null);
    lastFrame = performance.now();
    acc = 0;
    try { document.activeElement && document.activeElement.blur(); } catch (e) { /* ignore */ }
  }

  function endRound(reason) {
    if (game.state !== 'playing') return;
    game.state = 'over';
    resetInput();
    audio('gameOver')();
    var score = world.score;
    var result = null;
    if (!game.recorded) {
      game.recorded = true;
      var sc = scorecard();
      try { if (sc && typeof sc.recordGame === 'function') result = sc.recordGame(score); } catch (e) { result = null; }
    }
    var delay = reason === 'munched' ? 1100 : 700;
    setTimeout(function () {
      setBodyState('over');
      el.reason.textContent = reason === 'munched' ? 'MUNCHED!' : 'TIME!';
      el.reason.classList.toggle('munched', reason === 'munched');
      el.finalScore.textContent = score;
      el.finalNote.textContent = score >= LUMA_SCORE ? 'You beat Luma’s 92, the top score in the lesson!' :
        score >= 60 ? 'In the range of the lesson’s twelve players.' : '';
      el.card.innerHTML = '';
      var sc = scorecard();
      if (sc && typeof sc.render === 'function' && result) {
        try { sc.render(el.card, result); } catch (e) { /* card stays empty */ }
      }
      showOverlay('over');
      game.overShownAt = performance.now();
      try { el.again.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      announce((reason === 'munched' ? 'Munched! ' : 'Time! ') + 'You scored ' + score + ' points.');
    }, delay);
  }

  function announce(msg) { if (el.live) el.live.textContent = msg; }

  // ================================================================ input
  var input = { left: false, right: false, thrust: false, fire: false, aim: null, aimThrust: 0 };
  var keys = {};
  var touchFire = false;
  function resetInput() {
    keys = {};
    touchFire = false;
    input.left = input.right = input.thrust = input.fire = false;
    input.aim = null; input.aimThrust = 0;
    stickRelease();
  }
  function syncKeys() {
    input.left = !!(keys.ArrowLeft || keys.KeyA);
    input.right = !!(keys.ArrowRight || keys.KeyD);
    input.thrust = !!(keys.ArrowUp || keys.KeyW);
    input.fire = !!keys.Space || touchFire;
  }

  var unlocked = false;
  function unlockOnce() {
    if (unlocked) return;
    unlocked = true;
    audio('unlock')();
  }
  window.addEventListener('pointerdown', unlockOnce, { capture: true });
  window.addEventListener('keydown', unlockOnce, { capture: true });

  function isControl(t) {
    return t && t.closest && t.closest('button, a, input, select, textarea');
  }

  window.addEventListener('keydown', function (e) {
    var code = e.code;
    if (code === 'KeyM') { toggleMute(); e.preventDefault(); return; }
    if (game.state === 'title') {
      if ((code === 'Space' || code === 'Enter') && !isControl(e.target)) { e.preventDefault(); startGame(); }
      return;
    }
    if (game.state === 'over') {
      if ((code === 'Space' || code === 'Enter') && !isControl(e.target) && !e.repeat && performance.now() - game.overShownAt > 450) {
        e.preventDefault(); startGame();
      }
      return;
    }
    if (game.state === 'paused') {
      if (code === 'KeyP' || code === 'Escape') { e.preventDefault(); resumeGame(); }
      return;
    }
    if (game.state === 'playing') {
      if (code === 'KeyP' || code === 'Escape') { e.preventDefault(); pauseGame(); return; }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW'].indexOf(code) >= 0) {
        e.preventDefault();
        keys[code] = true;
        syncKeys();
      }
    }
  });
  window.addEventListener('keyup', function (e) {
    if (keys[e.code]) { keys[e.code] = false; syncKeys(); }
  });
  window.addEventListener('blur', function () { keys = {}; syncKeys(); });

  el.start.addEventListener('click', function () { startGame(); });
  el.again.addEventListener('click', function () { startGame(); });
  el.resume.addEventListener('click', function () { resumeGame(); });
  el.title.addEventListener('click', function (e) {
    // tapping anywhere on the title card inserts a coin (links/buttons keep their own behavior)
    if (game.state === 'title' && !isControl(e.target)) startGame();
  });

  // mute
  function refreshMute() {
    var muted = false;
    try { muted = !!(window.MunchAudio && window.MunchAudio.isMuted && window.MunchAudio.isMuted()); } catch (e) { muted = false; }
    el.mute.textContent = muted ? 'Sound: off' : 'Sound: on';
    el.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }
  function toggleMute() {
    var a = window.MunchAudio;
    try { if (a && a.setMuted && a.isMuted) a.setMuted(!a.isMuted()); } catch (e) { /* ignore */ }
    refreshMute();
  }
  el.mute.addEventListener('click', function (e) { toggleMute(); e.currentTarget.blur(); });
  refreshMute();

  // touch detection
  function markTouch() { el.body.classList.add('touch'); }
  try { if (window.matchMedia('(pointer: coarse)').matches) markTouch(); } catch (e) { /* ignore */ }
  window.addEventListener('touchstart', markTouch, { passive: true, once: true });

  // virtual joystick
  var stick = { id: null, cx: 0, cy: 0 };
  var STICK_R = 55;
  function stickRelease() {
    stick.id = null;
    input.aim = null; input.aimThrust = 0;
    if (el.stickKnob) el.stickKnob.style.transform = '';
    if (el.stickBase) {
      el.stickBase.classList.remove('active');
      el.stickBase.style.left = ''; el.stickBase.style.top = ''; el.stickBase.style.bottom = '';
    }
  }
  el.stickZone.addEventListener('pointerdown', function (e) {
    if (game.state !== 'playing' || stick.id !== null) return;
    e.preventDefault();
    stick.id = e.pointerId;
    try { el.stickZone.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    var zr = el.stickZone.getBoundingClientRect();
    stick.cx = e.clientX; stick.cy = e.clientY;
    el.stickBase.style.left = (e.clientX - zr.left - 60) + 'px';
    el.stickBase.style.top = (e.clientY - zr.top - 60) + 'px';
    el.stickBase.style.bottom = 'auto';
    el.stickBase.classList.add('active');
  });
  el.stickZone.addEventListener('pointermove', function (e) {
    if (e.pointerId !== stick.id) return;
    e.preventDefault();
    var dx = e.clientX - stick.cx, dy = e.clientY - stick.cy, len = Math.hypot(dx, dy);
    var k = len > STICK_R ? STICK_R / len : 1;
    el.stickKnob.style.transform = 'translate(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px)';
    if (len > 8) {
      input.aim = Math.atan2(dy, dx);
      input.aimThrust = clamp((len - 12) / (STICK_R - 12), 0, 1);
    } else {
      input.aimThrust = 0;
    }
  });
  function stickEnd(e) { if (e.pointerId === stick.id) stickRelease(); }
  el.stickZone.addEventListener('pointerup', stickEnd);
  el.stickZone.addEventListener('pointercancel', stickEnd);

  el.fire.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    touchFire = true; syncKeys();
    el.fire.classList.add('down');
    try { el.fire.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  function fireUp() { touchFire = false; syncKeys(); el.fire.classList.remove('down'); }
  el.fire.addEventListener('pointerup', fireUp);
  el.fire.addEventListener('pointercancel', fireUp);
  el.fire.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // stop page gestures (pinch, double-tap zoom, scroll) while playing
  ['touchmove', 'gesturestart'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (game.state === 'playing' || !(e.target.closest && e.target.closest('.panel'))) e.preventDefault();
    }, { passive: false });
  });
  canvas.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden && game.state === 'playing') pauseGame();
  });

  window.addEventListener('resize', resize);

  // ================================================================ main loop
  var acc = 0, lastFrame = performance.now();
  function frame(now) {
    var realDt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (game.state === 'playing' || game.state === 'over' || game.state === 'title') {
      acc += realDt * (game.state === 'playing' ? game.timeScale : 1);
      var steps = 0;
      while (acc >= DT && steps < 240) {
        step(world, DT, game.state === 'playing' ? input : NO_INPUT);
        acc -= DT; steps++;
        if (game.state === 'playing' && world.over) { endRound(world.over); break; }
      }
      if (steps >= 240) acc = 0;
    }
    render(now / 1000, realDt);
    if (game.state !== 'title') updateHud(now);
    requestAnimationFrame(frame);
  }

  // ================================================================ debug hooks
  // window.MeteorMunchDebug: used for automated calibration and testing.
  window.MeteorMunchDebug = {
    state: function () {
      var b = world.byte;
      return {
        screen: game.state, score: world.score, timeLeft: world.timeLeft, over: world.over,
        byte: b ? { x: b.x, y: b.y, vx: b.vx, vy: b.vy, angle: b.angle, mass: b.mass, r: b.r, alive: b.alive } : null,
        rivals: world.rivals.filter(function (r) { return r.alive; }).length,
        snacks: world.snacks.length, asteroids: world.asteroids.length, pellets: world.pellets.length,
        stats: JSON.parse(JSON.stringify(world.stats))
      };
    },
    world: function () { return world; },
    helpers: { dX: dX, dY: dY, EAT_RATIO: EAT_RATIO, AST: AST, angleDiff: angleDiff },
    start: function () { startGame(); },
    setTimeScale: function (s) { game.timeScale = Math.max(0.1, Math.min(20, Number(s) || 1)); },
    setTimeLeft: function (s) { if (world.active) world.timeLeft = s; },
    endRound: function (reason) { finish(world, reason === 'munched' ? 'munched' : 'time'); },
    /**
     * Run full rounds headlessly with a bot policy, without touching the visible game.
     * policy(world, input, helpers) mutates input each tick ({left,right,thrust,fire,aim,aimThrust}).
     */
    simulate: function (opts) {
      opts = opts || {};
      var runs = opts.runs || 1, results = [];
      var saved = world;
      try {
        for (var r = 0; r < runs; r++) {
          var w = createWorld(true);
          beginRound(w);
          var inp = { left: false, right: false, thrust: false, fire: false, aim: null, aimThrust: 0 };
          var guard = 0;
          while (w.active && guard++ < 60 * (ROUND_SECONDS + 5)) {
            if (opts.policy) opts.policy(w, inp, window.MeteorMunchDebug.helpers);
            step(w, DT, inp);
          }
          results.push({ score: w.score, reason: w.over, mass: Math.round(w.byte.mass), timeLeft: +w.timeLeft.toFixed(1), stats: w.stats });
        }
      } finally {
        world = saved;
      }
      return results;
    }
  };

  // ================================================================ boot
  createWorld(false);
  resize();
  showTitle();
  requestAnimationFrame(function (t) { lastFrame = t; frame(t); });
})();
