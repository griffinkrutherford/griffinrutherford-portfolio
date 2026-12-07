/* Meteor Munch: Byte's scorecard.
 * Remembers the player's games, compares each score with Byte's regression line
 * (ŷ = 61.46 + 2.64x, fitted to the Statistics lesson's 12 players), and draws the
 * residual as a square, just like the lesson does.
 * Exposes window.MunchScorecard: practiceRounds, predict, recordGame, render, resetHistory.
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'meteor-munch-history';
    var MAX_HISTORY = 200;
    var INTERCEPT = 61.46;
    var SLOPE = 2.64;
    var DATA_MAX_X = 11;
    var PLAYERS = [
        [0, 62], [1, 68], [2, 60], [3, 72], [4, 70], [5, 78],
        [6, 74], [7, 84], [8, 82], [9, 80], [10, 90], [11, 92]
    ];
    var COLORS = { green: '#64f4ac', gold: '#ffd166', blue: '#49a7ff', pink: '#ff908d', text: '#d7eadc', muted: '#8fae9a' };
    var MINUS = '−';

    var memoryHistory = [];

    // ---------- storage ----------
    function cleanEntry(entry) {
        if (!entry || typeof entry !== 'object') return null;
        var score = Number(entry.score);
        var rounds = Number(entry.practiceRounds);
        if (!isFinite(score) || !isFinite(rounds) || rounds < 0) return null;
        return { score: score, practiceRounds: Math.floor(rounds), t: Number(entry.t) || 0 };
    }

    function cleanList(list) {
        if (!Array.isArray(list)) return [];
        var out = [];
        for (var i = 0; i < list.length; i++) {
            var entry = cleanEntry(list[i]);
            if (entry) out.push(entry);
        }
        return out.slice(-MAX_HISTORY);
    }

    function loadHistory() {
        var raw = null;
        var readable = false;
        try {
            raw = window.localStorage.getItem(STORAGE_KEY);
            readable = true;
        } catch (error) {
            readable = false;
        }
        if (!readable) return memoryHistory.slice();
        if (raw === null) {
            // Storage works but holds nothing; trust it unless memory caught games while it was failing.
            return memoryHistory.slice();
        }
        try {
            var parsed = cleanList(JSON.parse(raw));
            memoryHistory = parsed.slice();
            return parsed;
        } catch (error) {
            return memoryHistory.slice();
        }
    }

    function saveHistory(list) {
        memoryHistory = cleanList(list);
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryHistory));
        } catch (error) {
            // Storage blocked or full: the in-memory copy keeps this session working.
        }
    }

    function resetHistory() {
        memoryHistory = [];
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            // Ignore: memory is already cleared.
        }
    }

    // ---------- statistics ----------
    function predict(x) {
        var n = Number(x);
        if (!isFinite(n)) n = 0;
        return INTERCEPT + SLOPE * n;
    }

    function practiceRounds() {
        var history = loadHistory();
        if (!history.length) return 0;
        var last = history[history.length - 1].practiceRounds + 1;
        return Math.max(history.length, last);
    }

    function recordGame(score) {
        var value = Number(score);
        if (!isFinite(value)) value = 0;
        var history = loadHistory();
        var rounds = history.length ? Math.max(history.length, history[history.length - 1].practiceRounds + 1) : 0;
        var predicted = predict(rounds);
        history.push({ score: value, practiceRounds: rounds, t: Date.now() });
        saveHistory(history);
        return {
            score: value,
            practiceRounds: rounds,
            predicted: predicted,
            residual: value - predicted,
            extrapolating: rounds > DATA_MAX_X,
            history: memoryHistory.slice()
        };
    }

    function leastSquares(points) {
        if (!points || points.length < 3) return null;
        var n = points.length, sx = 0, sy = 0;
        for (var i = 0; i < n; i++) { sx += points[i].practiceRounds; sy += points[i].score; }
        var mx = sx / n, my = sy / n, sxx = 0, sxy = 0;
        for (var j = 0; j < n; j++) {
            var dx = points[j].practiceRounds - mx;
            sxx += dx * dx;
            sxy += dx * (points[j].score - my);
        }
        if (sxx <= 0) return null;
        var b = sxy / sxx;
        return { a: my - b * mx, b: b };
    }

    // ---------- formatting ----------
    function fmt(n, digits) {
        var d = digits === undefined ? 1 : digits;
        var text = Math.abs(n).toFixed(d);
        if (Number(text) === 0) return (0).toFixed(d);
        return (n < 0 ? MINUS : '') + text;
    }

    function fmtScore(n) {
        return Math.round(n) === n ? String(n).replace('-', MINUS) : fmt(n, 1);
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // ---------- styles ----------
    var STYLE_ID = 'munch-scorecard-style';
    var CSS = [
        '.munch-scorecard{box-sizing:border-box;width:100%;max-width:420px;margin:0 auto;padding:12px 14px 10px;border:1px solid rgba(100,244,172,.55);border-radius:10px;background:rgba(10,23,17,.92);color:#d7eadc;font:15px/1.45 "STIX Two Text",Georgia,serif;text-align:left;box-shadow:0 0 18px rgba(100,244,172,.15)}',
        '.munch-scorecard *{box-sizing:border-box}',
        '.munch-scorecard .munch-scorecard-title{margin:0 0 6px;color:#64f4ac;font:bold 12px/1.3 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase}',
        '.munch-scorecard .munch-scorecard-line{margin:0 0 8px}',
        '.munch-scorecard .munch-scorecard-line strong{color:#ffd166;font-weight:bold}',
        '.munch-scorecard .munch-scorecard-pos{color:#49a7ff}',
        '.munch-scorecard .munch-scorecard-neg{color:#ff908d}',
        '.munch-scorecard .munch-scorecard-note{margin:0 0 8px;padding:7px 9px;border:1px dashed #ffd166;border-radius:6px;background:rgba(255,209,102,.08);color:#ffd166;font-size:14px}',
        '.munch-scorecard canvas{display:block;width:100%;max-width:360px;height:auto;margin:2px auto 6px;border-radius:6px;background:#07110c}',
        '.munch-scorecard .munch-scorecard-key{margin:0 0 6px;color:#8fae9a;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;text-align:center}',
        '.munch-scorecard .munch-scorecard-key span{display:inline-block;white-space:nowrap;margin:0 6px}.munch-scorecard .munch-scorecard-key b{font-weight:bold}',
        '.munch-scorecard .munch-scorecard-lsrl{margin:0 0 6px;color:#49a7ff;font-size:14px}',
        '.munch-scorecard .munch-scorecard-reset{display:inline-block;margin:2px 0 0;padding:4px 2px;border:0;background:none;color:#8fae9a;font:12px/1.3 ui-monospace,Menlo,Consolas,monospace;text-decoration:underline;cursor:pointer}',
        '.munch-scorecard .munch-scorecard-reset:hover,.munch-scorecard .munch-scorecard-reset:focus-visible{color:#64f4ac}',
        '.munch-scorecard .munch-scorecard-reset:focus-visible{outline:2px solid #ffd166;outline-offset:2px}',
        '@media (max-width:420px){.munch-scorecard{padding:10px 10px 8px;font-size:14px}.munch-scorecard .munch-scorecard-note,.munch-scorecard .munch-scorecard-lsrl{font-size:13px}}'
    ].join('\n');

    function injectStyle() {
        try {
            if (document.getElementById(STYLE_ID)) return;
            var style = document.createElement('style');
            style.id = STYLE_ID;
            style.textContent = CSS;
            (document.head || document.documentElement).appendChild(style);
        } catch (error) { /* styles are optional */ }
    }

    // ---------- chart ----------
    function niceStep(range, targetTicks) {
        var raw = range / Math.max(1, targetTicks);
        var power = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
        var steps = [1, 2, 5, 10];
        for (var i = 0; i < steps.length; i++) if (steps[i] * power >= raw) return steps[i] * power;
        return 10 * power;
    }

    function drawChart(canvas, result, history) {
        var W = 360, H = 220;
        var dpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        var ctx = canvas.getContext && canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var left = 44, right = W - 12, top = 12, bottom = H - 36;
        var newest = result && isFinite(result.score) && isFinite(result.practiceRounds) ? result : null;

        // Axis ranges from all the data in view.
        var maxX = DATA_MAX_X;
        var ys = [];
        PLAYERS.forEach(function (p) { ys.push(p[1]); });
        history.forEach(function (g) { maxX = Math.max(maxX, g.practiceRounds); ys.push(g.score); });
        if (newest) { maxX = Math.max(maxX, newest.practiceRounds); ys.push(newest.score); }
        maxX = Math.ceil(maxX + 1);
        ys.push(predict(0), predict(maxX));
        var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
        var yStep = niceStep(Math.max(10, maxY - minY), 5);
        minY = Math.floor((minY - yStep * 0.3) / yStep) * yStep;
        maxY = Math.ceil((maxY + yStep * 0.3) / yStep) * yStep;
        if (minY < 0 && Math.min.apply(null, ys) >= 0) minY = 0;
        var xStep = niceStep(maxX, 6);
        if (xStep < 1) xStep = 1;

        var sx = function (x) { return left + (x / maxX) * (right - left); };
        var yScale = (bottom - top) / (maxY - minY);
        var sy = function (y) { return bottom - (y - minY) * yScale; };

        ctx.fillStyle = '#07110c';
        ctx.fillRect(0, 0, W, H);

        // Extrapolation zone: beyond Byte's 0–11 data.
        if (maxX > DATA_MAX_X) {
            var zx = sx(DATA_MAX_X);
            ctx.fillStyle = 'rgba(255,209,102,0.07)';
            ctx.fillRect(zx, top, right - zx, bottom - top);
            ctx.strokeStyle = 'rgba(255,209,102,0.35)';
            ctx.setLineDash([2, 3]);
            ctx.beginPath(); ctx.moveTo(zx, top); ctx.lineTo(zx, bottom); ctx.stroke();
            ctx.setLineDash([]);
            if (right - zx > 60) {
                ctx.fillStyle = 'rgba(255,209,102,0.75)';
                ctx.font = '10px ui-monospace, Menlo, monospace';
                ctx.textAlign = 'right';
                ctx.fillText('extrapolation', right - 4, top + 11);
            }
        }

        // Grid, ticks and axis labels.
        ctx.font = '10px ui-monospace, Menlo, monospace';
        ctx.lineWidth = 1;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (var y = minY; y <= maxY + 1e-9; y += yStep) {
            ctx.strokeStyle = 'rgba(100,244,172,0.1)';
            ctx.beginPath(); ctx.moveTo(left, sy(y)); ctx.lineTo(right, sy(y)); ctx.stroke();
            ctx.fillStyle = COLORS.muted;
            ctx.fillText(String(Math.round(y)), left - 5, sy(y));
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (var x = 0; x <= maxX + 1e-9; x += xStep) {
            ctx.fillStyle = COLORS.muted;
            ctx.fillText(String(x), sx(x), bottom + 4);
        }
        ctx.strokeStyle = 'rgba(100,244,172,0.6)';
        ctx.beginPath(); ctx.moveTo(left, top); ctx.lineTo(left, bottom); ctx.lineTo(right, bottom); ctx.stroke();
        ctx.fillStyle = COLORS.text;
        ctx.font = '11px ui-monospace, Menlo, monospace';
        ctx.fillText('Practice rounds', (left + right) / 2, bottom + 19);
        ctx.save();
        ctx.translate(11, (top + bottom) / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.textBaseline = 'middle';
        ctx.fillText('Score', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.beginPath(); ctx.rect(left, top, right - left, bottom - top); ctx.clip();

        // Newest residual: segment plus a true square (same pixels per point both ways).
        if (newest) {
            var px = sx(newest.practiceRounds);
            var pyActual = sy(newest.score);
            var pyPred = sy(newest.predicted);
            var side = Math.abs(newest.score - newest.predicted) * yScale;
            var color = newest.score >= newest.predicted ? COLORS.blue : COLORS.pink;
            if (side > 0.5) {
                var squareLeft = px + side > right ? px - side : px;
                var squareTop = Math.min(pyActual, pyPred);
                ctx.fillStyle = color === COLORS.blue ? 'rgba(73,167,255,0.2)' : 'rgba(255,144,141,0.2)';
                ctx.fillRect(squareLeft, squareTop, side, side);
                ctx.strokeStyle = color;
                ctx.globalAlpha = 0.6;
                ctx.lineWidth = 1;
                ctx.strokeRect(squareLeft, squareTop, side, side);
                ctx.globalAlpha = 1;
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.moveTo(px, pyPred); ctx.lineTo(px, pyActual); ctx.stroke();
        }

        // Original 12 players: faint green.
        ctx.fillStyle = 'rgba(100,244,172,0.45)';
        PLAYERS.forEach(function (p) {
            ctx.beginPath(); ctx.arc(sx(p[0]), sy(p[1]), 3, 0, Math.PI * 2); ctx.fill();
        });

        // Byte's line: dashed gold, solid-ish inside the data and fainter in the extrapolated zone.
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = COLORS.gold;
        ctx.beginPath(); ctx.moveTo(sx(0), sy(predict(0))); ctx.lineTo(sx(DATA_MAX_X), sy(predict(DATA_MAX_X))); ctx.stroke();
        if (maxX > DATA_MAX_X) {
            ctx.setLineDash([2, 5]);
            ctx.strokeStyle = 'rgba(255,209,102,0.55)';
            ctx.beginPath(); ctx.moveTo(sx(DATA_MAX_X), sy(predict(DATA_MAX_X))); ctx.lineTo(sx(maxX), sy(predict(maxX))); ctx.stroke();
        }
        ctx.setLineDash([]);

        // The player's own least-squares line.
        var own = leastSquares(history);
        if (own) {
            ctx.strokeStyle = 'rgba(73,167,255,0.8)';
            ctx.lineWidth = 1.25;
            ctx.beginPath(); ctx.moveTo(sx(0), sy(own.a)); ctx.lineTo(sx(maxX), sy(own.a + own.b * maxX)); ctx.stroke();
        }

        // The player's games: bright blue, newest ringed.
        history.forEach(function (g) {
            ctx.fillStyle = COLORS.blue;
            ctx.beginPath(); ctx.arc(sx(g.practiceRounds), sy(g.score), 3.5, 0, Math.PI * 2); ctx.fill();
        });
        if (newest) {
            ctx.fillStyle = COLORS.blue;
            ctx.beginPath(); ctx.arc(sx(newest.practiceRounds), sy(newest.score), 4.5, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(sx(newest.practiceRounds), sy(newest.score), 6.5, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
    }

    // ---------- render ----------
    function describe(result) {
        var x = result.practiceRounds;
        var predicted = result.predicted;
        var residual = result.score - predicted;
        var shown = Number(Math.abs(residual).toFixed(1));
        var p = el('p', 'munch-scorecard-line');
        p.appendChild(document.createTextNode('Byte predicted 61.46 + 2.64 × ' + x + ' ≈ '));
        p.appendChild(el('strong', '', fmt(predicted, 1)));
        p.appendChild(document.createTextNode('. You scored '));
        p.appendChild(el('strong', '', fmtScore(result.score)));
        if (shown === 0) {
            p.appendChild(document.createTextNode(', so your residual is '));
            p.appendChild(el('span', 'munch-scorecard-pos', '0.0'));
            p.appendChild(document.createTextNode(': you matched Byte’s prediction almost exactly.'));
        } else if (residual > 0) {
            p.appendChild(document.createTextNode(', so your residual is '));
            p.appendChild(el('span', 'munch-scorecard-pos', '+' + fmt(residual, 1)));
            p.appendChild(document.createTextNode(': you beat Byte’s prediction by ' + shown.toFixed(1) + ' points.'));
        } else {
            p.appendChild(document.createTextNode(', so your residual is '));
            p.appendChild(el('span', 'munch-scorecard-neg', fmt(residual, 1)));
            p.appendChild(document.createTextNode(': you scored ' + shown.toFixed(1) + ' points below Byte’s prediction.'));
        }
        return p;
    }

    function normalizeResult(result) {
        if (!result || typeof result !== 'object') return null;
        var score = Number(result.score);
        var rounds = Number(result.practiceRounds);
        if (!isFinite(score) || !isFinite(rounds) || rounds < 0) return null;
        rounds = Math.floor(rounds);
        var predicted = isFinite(Number(result.predicted)) ? Number(result.predicted) : predict(rounds);
        return { score: score, practiceRounds: rounds, predicted: predicted, residual: score - predicted, extrapolating: rounds > DATA_MAX_X };
    }

    function build(container, result, notice) {
        injectStyle();
        while (container.firstChild) container.removeChild(container.firstChild);
        var root = el('div', 'munch-scorecard');
        root.appendChild(el('p', 'munch-scorecard-title', 'Byte’s scorecard'));

        var history = loadHistory();
        var current = normalizeResult(result);
        if (current && result && Array.isArray(result.history) && !history.length && !notice) history = cleanList(result.history);

        if (notice) {
            root.appendChild(el('p', 'munch-scorecard-line', notice));
            current = null;
        } else if (current) {
            root.appendChild(describe(current));
            if (current.extrapolating) {
                root.appendChild(el('p', 'munch-scorecard-note',
                    'Careful: Byte’s data only covered 0–11 practice rounds, and this was your round ' + current.practiceRounds +
                    '. Predicting this far out is extrapolation, so don’t trust Byte’s line here.'));
            }
        } else {
            root.appendChild(el('p', 'munch-scorecard-line', 'Play a game and Byte will predict your score from your practice rounds.'));
        }

        var canvas = el('canvas');
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Scatterplot of practice rounds versus score with Byte’s regression line' +
            (current ? ' and your newest residual drawn as a square.' : '.'));
        canvas.style.aspectRatio = '360 / 220';
        root.appendChild(canvas);
        try { drawChart(canvas, current, history); } catch (error) { /* keep the text even if drawing fails */ }

        var key = el('p', 'munch-scorecard-key');
        key.innerHTML = '<span><b style="color:#64f4ac">●</b> Byte’s 12 players</span> ' +
            '<span><b style="color:#ffd166">- -</b> Byte’s line</span> ' +
            '<span><b style="color:#49a7ff">●</b> your games</span>';
        root.appendChild(key);

        var own = leastSquares(history);
        if (own) {
            root.appendChild(el('p', 'munch-scorecard-lsrl',
                'Your own LSRL: ŷ = ' + fmt(own.a, 2) + (own.b < 0 ? ' − ' : ' + ') + Math.abs(own.b).toFixed(2) + 'x (thin blue line, from your ' + history.length + ' games)'));
        }

        var reset = el('button', 'munch-scorecard-reset', 'Reset my practice rounds');
        reset.type = 'button';
        reset.addEventListener('click', function () {
            resetHistory();
            build(container, null, 'Practice rounds reset. Your next game counts as round 0, so Byte will predict 61.46 + 2.64 × 0 ≈ 61.5.');
            var again = container.querySelector('.munch-scorecard-reset');
            if (again) try { again.focus(); } catch (error) { /* ignore */ }
        });
        root.appendChild(reset);
        container.appendChild(root);
    }

    function render(container, result) {
        try {
            if (!container || typeof container.appendChild !== 'function') return;
            build(container, result, null);
        } catch (error) {
            try {
                container.textContent = 'Byte lost the scorecard this time.';
            } catch (ignored) { /* nothing left to do */ }
        }
    }

    window.MunchScorecard = {
        practiceRounds: practiceRounds,
        predict: predict,
        recordGame: recordGame,
        render: render,
        resetHistory: resetHistory
    };
})();
