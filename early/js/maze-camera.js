/*
 * The near view of aMAZEment on an upright screen: the maze is larger than the screen and a camera follows the purse.
 * createMazeCamera(...) owns the map in the corner, the signs at the edge and where the maze lies; js/pacman.js owns the maze's
 * picture and says how large it is. Rules, speeds and scores know nothing of any of this.
 */
window.createMazeCamera = function (parts) {
    'use strict';
    const {ui, figures, colourOf, canvasOf} = parts;
    const TILE = 10, STEP = 3, PULL = 10, FACE = 14, PAST = '#dff1ff';
    const signs = ui.signs.getContext('2d'), map = ui.corner.querySelector('canvas'), paper = map.getContext('2d');
    /* The room on the screen, in CSS pixels: the maze's band runs from top to height - bottom. at: what the camera looks at, in tiles. */
    const room = {width: 0, height: 0, top: 0, bottom: 0, w: 0, h: 0, pixel: 1, ratio: 1}, at = {x: 0, y: 0}, pace = {x: 0, y: 0}, shown = {x: 0, y: 0};
    let on = false, last = 0, drawn = 0, plan = null, planFor = null, cell = 1, moved = 0;
    /* The signs of this frame, so that two at the same place stand side by side. */
    const stand = Array.from({length: 24}, () => ({x: 0, y: 0, half: 0})); let standing = 0;

    /* The street as folded paper; the plan itself is drawn like the ones on the level map. */
    function unfold(picture) {
        const c = canvasOf(picture.width + 6, picture.height + 6), p = c.getContext('2d');
        p.fillStyle = '#170c20'; p.fillRect(0, 0, c.width, c.height);
        p.fillStyle = '#e8d3a8'; p.fillRect(1, 1, c.width - 2, c.height - 2);
        p.drawImage(picture, 3, 3);
        p.fillStyle = 'rgba(232, 211, 168, .2)'; for (const k of [1, 2]) p.fillRect(Math.round(c.width * k / 3), 1, 1, c.height - 2); // the folds
        p.fillRect(1, c.height >> 1, c.width - 2, 1);
        p.fillStyle = '#170c20'; p.fillRect(c.width - 4, 1, 3, 1); p.fillRect(c.width - 3, 2, 2, 1); p.fillRect(c.width - 2, 3, 1, 1); // one dog-ear
        return c;
    }

    const clamp = (v, low, high) => v < low ? low : v > high ? high : v;
    /* The purse stands on the screen where it stands in the maze: at its left edge on the left, in its middle in the middle. So it is
       always in sight, and the picture moves far slower than it: walls that rush past flicker (tests/maze-flash.browser.cjs, NEAR=1). */
    function goal(across, stand) {
        const tile = TILE * room.pixel, span = across ? room.width : room.height - room.top - room.bottom, tiles = (across ? room.w : room.h) / tile, half = span / tile / 2;
        return tiles <= half * 2 ? tiles / 2 - .5 : half - .5 + clamp(stand / (tiles - 1), 0, 1) * (tiles - half * 2);
    }
    function settle() {
        const {width, height, top, bottom, w, h, pixel, ratio} = room, tile = TILE * pixel, band = height - top - bottom;
        const x = w <= width ? (width - w) / 2 : clamp(width / 2 - (at.x + .5) * tile, width - w, 0), y = h <= band ? top + (band - h) / 2 : clamp(top + band / 2 - (at.y + .5) * tile, height - bottom - h, top);
        const nx = Math.round(x * ratio) / ratio, ny = Math.round(y * ratio) / ratio;
        if (nx === shown.x && ny === shown.y) return;
        shown.x = nx; shown.y = ny;
        const move = `translate3d(${nx}px, ${ny}px, 0)`; ui.canvas.style.transform = move; ui.around.style.transform = move; ui.lines.style.transform = move;
    }

    /* A tag at the edge for someone out of sight: a face on a plate in their own color, with a point towards them. The nearer they
       are, the wider the plate's frame: from less than a tile to one and a quarter. Without a face only the point is left. One dot is one cell. */
    function sign(x, y, reach, tone, face) {
        const rim = reach < 5 ? 3 : reach < 9 ? 2 : 1, steps = face ? 4 : 3, half = FACE / 2 + 1 + rim, inset = (face ? half : 2) + steps + 1;
        const cx = room.width / cell / 2, top = room.top / cell, low = (room.height - 4) / cell, cy = (top + low) / 2, dx = x / cell - cx, dy = y / cell - cy;
        const kx = (cx - inset) / Math.max(1, Math.abs(dx)), ky = ((low - top) / 2 - inset) / Math.max(1, Math.abs(dy)), k = Math.min(kx, ky), side = kx < ky, way = Math.sign(side ? dx : dy);
        let px = Math.round(cx + dx * k), py = Math.round(cy + dy * k);
        if (face && standing < stand.length) {
            for (let i = 0; i < standing; i++) { const one = stand[i], need = one.half + half; if (Math.abs(one.x - px) < need && Math.abs(one.y - py) < need) { if (side) py = one.y + (one.y > cy ? -need : need); else px = one.x + (one.x > cx ? -need : need); } }
            const mine = stand[standing++]; mine.x = px; mine.y = py; mine.half = half;
        }
        const from = face ? half : 0;
        for (let ink = 0; ink < 2; ink++) { // the point, with a dark rim
            signs.fillStyle = ink ? tone : '#170c20';
            for (let i = 0; i < steps + (ink ? 0 : 1); i++) { const wide = (steps - i) * 2 + (ink ? 0 : 2), far = way * (from + i) - (way < 0 ? 1 : 0); if (side) signs.fillRect(px + far, py - wide / 2, 1, wide); else signs.fillRect(px - wide / 2, py + far, wide, 1); }
        }
        if (!face) return;
        signs.fillStyle = '#170c20'; signs.fillRect(px - half, py - half, half * 2, half * 2);
        signs.fillStyle = tone; signs.fillRect(px - half + 1, py - half + 1, (half - 1) * 2, (half - 1) * 2);
        if (reach >= 5) { signs.fillStyle = '#2c1b36'; signs.fillRect(px - FACE / 2, py - FACE / 2, FACE, FACE); } // close by, the whole plate is lit
        const w = Math.min(FACE, face.width), h = Math.min(FACE, face.height); signs.drawImage(face, (face.width - w) >> 1, 0, w, h, px - (w >> 1), py - (h >> 1), w, h);
    }
    const spot = {x: 0, y: 0};
    /* Where p lies on the screen, if that is outside of it. */
    function away(p, more = 0) {
        const tile = TILE * room.pixel; spot.x = shown.x + (p.x + .5) * tile; spot.y = shown.y + (p.y + .5) * tile;
        return spot.x < -more || spot.x > room.width + more || spot.y < room.top - more || spot.y > room.height + more;
    }
    const faint = (p, tone) => { if (away(p)) sign(spot.x, spot.y, 99, tone, null); };
    function drawSigns(game, maze, pac) {
        signs.clearRect(0, 0, ui.signs.width, ui.signs.height); standing = 0;
        if (game.state !== 'play') return;
        const tileOf = t => ({x: t % maze.W, y: t / maze.W | 0});
        let token = -1, best = 99;
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) { const d = Math.hypot(t % maze.W - pac.x, (t / maze.W | 0) - pac.y); if (d < best) { best = d; token = t; } }
        // Their colors are dimmed into the sign's own dark, not see-through.
        if (token >= 0) faint(tileOf(token), '#9c7633');
        faint(tileOf(maze.home), '#9b8c85');
        const prize = game.fruit || game.item; if (prize) faint(tileOf(prize.t), '#549e76');
        for (const self of game.selves || []) if (self.on && away(game.position(self), TILE * room.pixel * .3)) sign(spot.x, spot.y, 1, PAST, null);
        for (const g of game.ghosts) {
            if (g.state === 'gone' || g.state === 'eyes' || g.state === 'house' || g.asleep) continue;
            const p = game.position(g), reach = Math.hypot(p.x - pac.x, p.y - pac.y);
            if (!away(p, TILE * room.pixel * .3)) continue;
            const who = figures.of(g.kind.look); sign(spot.x, spot.y, reach, g.scared ? '#cfd6e6' : colourOf(g.kind).B, who ? g.scared ? who.foil(0)[2][0] : who.face : null);
        }
    }
    /* The map lies in the lower left or the lower right corner: not over Clasp, and rather over streets that are already empty. */
    function weigh(game, maze, pac, right) {
        const tile = TILE * room.pixel, w = ui.corner.offsetWidth + 10, h = ui.corner.offsetHeight + 10, left = right ? room.width - w : 0, top = room.height - h, x = shown.x + (pac.x + .5) * tile, y = shown.y + (pac.y + .5) * tile;
        if (x > left - 2.5 * tile && x < left + w + 2.5 * tile && y > top - 2.5 * tile) return 100;
        let coins = 0;
        for (let t = 0; t < maze.N; t++) if (game.pellets[t]) { const cx = shown.x + (t % maze.W + .5) * tile, cy = shown.y + ((t / maze.W | 0) + .5) * tile; if (cx > left && cx < left + w && cy > top) coins++; }
        return coins;
    }
    function clearTheWay(game, maze, pac, time) {
        ui.dialog.toggleAttribute('data-low', shown.y + (pac.y + .5) * TILE * room.pixel > room.height * .66); // then notes come at the top
        if (ui.corner.classList.contains('is-held')) return;
        const right = ui.corner.classList.contains('is-right'), here = weigh(game, maze, pac, right), there = weigh(game, maze, pac, !right);
        if (here >= 100 ? there < 100 : here - there >= 4 && time - moved > 3) { moved = time; ui.corner.classList.toggle('is-right', !right); ui.dialog.toggleAttribute('data-map-right', !right); window.Arcade?.pixels?.snap(ui.corner); }
    }
    function dot(p, size, colour) {
        const x = Math.round((p.x + .5) * STEP + 3 - size / 2), y = Math.round((p.y + .5) * STEP + 3 - size / 2);
        paper.fillStyle = '#0d0815'; paper.fillRect(x - 1, y - 1, size + 2, size + 2); paper.fillStyle = colour; paper.fillRect(x, y, size, size);
    }
    function drawMap(game, maze, pac) {
        paper.drawImage(plan, 0, 0);
        paper.fillStyle = '#e6d3c0'; for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 1) paper.fillRect((t % maze.W) * STEP + 4, (t / maze.W | 0) * STEP + 4, 1, 1);
        for (let t = 0; t < maze.N; t++) if (game.pellets[t] === 2) dot({x: t % maze.W, y: t / maze.W | 0}, 2, '#ffd35a');
        for (const g of game.ghosts) if (g.state !== 'gone' && g.state !== 'eyes') dot(game.position(g), 3, g.scared ? '#cfd6e6' : colourOf(g.kind).B);
        for (const self of game.selves || []) if (self.on) dot(game.position(self), 3, PAST);
        if (game.luna?.on) dot(game.position(game.luna), 3, '#f0a24a');
        dot(pac, 4, '#ea5545');
    }

    return {
        get on() { return on; },
        /* What is seen of the maze's picture, in its own pixels, for whoever watches over it (arcade-calm.js). */
        get part() { const {pixel, width, height, top} = room; return {left: Math.round(-shown.x / pixel), top: Math.round((top - shown.y) / pixel), wide: Math.round(width / pixel), high: Math.round((height - top) / pixel)}; },
        /* Whole device pixels for one pixel of the maze: about eleven tiles across the screen. */
        scale: (width, ratio) => Math.max(1, Math.round(width * ratio / 106)),
        /* The map of a maze; plan() draws it the first time. */
        chart(maze, draw) { if (planFor === maze) return; planFor = maze; plan = unfold(draw()); map.width = plan.width; map.height = plan.height; ui.corner.style.setProperty('--map-w', plan.width); ui.corner.style.setProperty('--map-h', plan.height); paper.drawImage(plan, 0, 0); },
        /* The maze lies at the stage's corner and is moved from there. */
        start(next, pac) {
            Object.assign(room, next); cell = Math.max(1, Math.round(TILE * room.pixel * room.ratio / (FACE + 4))) / room.ratio; on = true; drawn = moved = 0;
            const cols = Math.ceil(room.width / cell), rows = Math.ceil(room.height / cell);
            if (ui.signs.width !== cols || ui.signs.height !== rows) { ui.signs.width = cols; ui.signs.height = rows; ui.signs.style.width = `${cols * cell}px`; ui.signs.style.height = `${rows * cell}px`; }
            shown.x = shown.y = NaN; pace.x = pace.y = 0; at.x = goal(true, pac.x); at.y = goal(false, pac.y); last = 0; settle();
        },
        stop() { if (!on) return; on = false; for (const node of [ui.canvas, ui.around, ui.lines]) node.style.transform = ''; ui.corner.classList.remove('is-right'); ui.dialog.removeAttribute('data-map-right'); signs.clearRect(0, 0, ui.signs.width, ui.signs.height); },
        /* held: how far the picture is to be calmed. Then the camera takes its time. */
        frame(game, maze, pac, time, held = 0) {
            if (on) {
                const dt = last ? Math.min(.1, Math.max(0, time - last)) : 0; last = time;
                // It follows like a weight on a damped spring, so that no turn tugs at the picture. After a tunnel or a new start it cuts.
                const gx = goal(true, pac.x), gy = goal(false, pac.y);
                if (Math.hypot(gx - at.x, gy - at.y) > 2) { at.x = gx; at.y = gy; pace.x = pace.y = 0; }
                const pull = PULL * (1 - .7 * held);
                for (let left = dt; left > .0001; left -= 1 / 60) {
                    const t = Math.min(left, 1 / 60);
                    pace.x += (pull * pull * (gx - at.x) - 2 * pull * pace.x) * t; pace.y += (pull * pull * (gy - at.y) - 2 * pull * pace.y) * t;
                    at.x += pace.x * t; at.y += pace.y * t;
                }
                settle(); drawSigns(game, maze, pac);
            }
            if (plan && (time - drawn > .1 || time < drawn)) { drawn = time; drawMap(game, maze, pac); if (on) clearTheWay(game, maze, pac, time); }
        }
    };
};
