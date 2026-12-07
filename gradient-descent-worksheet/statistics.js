(function () {
    'use strict';

    const section = document.getElementById('statistics-worksheet');
    if (!section || !window.StatsCore) return;

    const core = window.StatsCore;
    const rows = core.PLAYERS;
    const scores = rows.map(row => row.score);
    const sampleMean = core.mean(scores);
    const bestLine = core.leastSquaresLine(rows);
    const xMean = core.mean(rows.map(row => row.practiceRounds));
    const flatAtMeanError = core.meanSquaredError(rows, sampleMean);
    const bestLineError = core.lineMeanSquaredError(rows, bestLine.intercept, bestLine.slope);
    const START_GUESS = 70;
    const get = id => document.getElementById(id);
    const format = (value, digits = 1) => Number(value).toFixed(digits).replace(/\.0+$/, '');
    const playerName = index => rows[index].name;
    const COLORS = { above: '#49a7ff', below: '#ff908d', dot: '#64f4ac', line: '#ffd166', text: '#d7eadc', grid: '#2c4734' };

    const guessState = { guess: START_GUESS };

    const meanState = {
        estimate: START_GUESS,
        steps: 0,
        seen: 0,
        sequence: 1,
        random: core.makeRandom(2026),
        history: [START_GUESS],
        selected: [],
        selectedMean: null,
        previousEstimate: null,
        lastRate: null,
        timer: null
    };

    const lineState = {
        intercept: START_GUESS,
        slope: 0,
        path: [{ intercept: START_GUESS, slope: 0 }],
        steps: 0,
        random: core.makeRandom(2048),
        selected: [],
        showReference: false,
        timer: null
    };

    function writeText(id, text) {
        get(id).textContent = text;
    }

    function styleChart(ctx, width, height) {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = '#09120c';
        ctx.fillRect(0, 0, width, height);
        ctx.lineWidth = 1;
        ctx.font = '15px STIX Two Text, Georgia, serif';
        ctx.textBaseline = 'middle';
    }

    function drawDotPlot() {
        const canvas = get('stats-dot-plot');
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const left = 55, right = canvas.width - 35, baseline = 125;
        const x = score => left + (score - 55) / 40 * (right - left);
        ctx.strokeStyle = '#a6c8b0';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(left, baseline); ctx.lineTo(right, baseline); ctx.stroke();
        for (const tick of [60, 70, 80, 90]) {
            ctx.fillStyle = COLORS.text;
            ctx.textAlign = 'center';
            ctx.fillText(String(tick), x(tick), baseline + 28);
        }
        for (const score of scores) {
            ctx.fillStyle = COLORS.dot;
            ctx.beginPath(); ctx.arc(x(score), baseline - 16, 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = COLORS.text;
        ctx.fillText('Arcade score (points)', canvas.width / 2, canvas.height - 18);
    }

    // A horizontal meter: how much square area the current guess or line leaves, versus the best possible.
    function drawAreaMeter(ctx, x, y, width, value, best, max, bestLabel) {
        const fraction = Math.min(1, value / max);
        ctx.fillStyle = '#13261a';
        ctx.fillRect(x, y, width, 14);
        ctx.fillStyle = 'rgba(255, 144, 141, 0.75)';
        ctx.fillRect(x, y, width * fraction, 14);
        const bestX = x + width * Math.min(1, best / max);
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bestX, y - 4); ctx.lineTo(bestX, y + 18); ctx.stroke();
        ctx.font = '13px STIX Two Text, Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = COLORS.text;
        ctx.fillText(`Average square area: ${format(value, 1)}`, x, y - 12);
        ctx.fillStyle = COLORS.line;
        ctx.textAlign = 'right';
        ctx.fillText(bestLabel, x + width, y - 12);
        ctx.font = '15px STIX Two Text, Georgia, serif';
    }

    // Scatterplot with a line, where every residual is drawn as a true square (same pixels per point on both sides).
    function drawResidualSquares(canvasId, intercept, slope, options) {
        const canvas = get(canvasId);
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const left = 62, right = canvas.width - 70, top = 62, bottom = canvas.height - 58;
        const low = 45, high = 105;
        const x = rounds => left + rounds / 11 * (right - left);
        const pxPerPoint = (bottom - top) / (high - low);
        const y = score => bottom - (score - low) * pxPerPoint;
        const predict = rounds => intercept + slope * rounds;
        const data = options.data || rows;

        ctx.strokeStyle = COLORS.grid;
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'right';
        for (const tick of [50, 60, 70, 80, 90, 100]) {
            ctx.beginPath(); ctx.moveTo(left, y(tick)); ctx.lineTo(right, y(tick)); ctx.stroke();
            ctx.fillText(String(tick), left - 8, y(tick));
        }
        ctx.textAlign = 'center';
        if (options.playerLabels) {
            ctx.font = '12px STIX Two Text, Georgia, serif';
            data.forEach(row => ctx.fillText(row.name, x(row.practiceRounds), bottom + 18));
            ctx.font = '15px STIX Two Text, Georgia, serif';
            ctx.textAlign = 'right';
            ctx.fillText('Players (in table order)', right, canvas.height - 14);
        } else {
            for (const tick of [0, 2, 4, 6, 8, 10]) {
                ctx.beginPath(); ctx.moveTo(x(tick), top); ctx.lineTo(x(tick), bottom); ctx.stroke();
                ctx.fillText(String(tick), x(tick), bottom + 18);
            }
            ctx.textAlign = 'right';
            ctx.fillText('Practice rounds', right, canvas.height - 14);
        }

        ctx.save();
        ctx.beginPath(); ctx.rect(left, top, right - left + 60, bottom - top); ctx.clip();
        for (const row of data) {
            const residual = row.score - predict(row.practiceRounds);
            const side = Math.abs(residual) * pxPerPoint;
            const px = x(row.practiceRounds);
            const squareLeft = px + side > right + 55 ? px - side : px;
            const yTop = Math.min(y(row.score), y(predict(row.practiceRounds)));
            const color = residual >= 0 ? COLORS.above : COLORS.below;
            ctx.globalAlpha = 0.2;
            ctx.fillStyle = color;
            ctx.fillRect(squareLeft, yTop, side, side);
            ctx.globalAlpha = 0.75;
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.2;
            ctx.strokeRect(squareLeft, yTop, side, side);
            ctx.globalAlpha = 1;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(px, y(row.score)); ctx.lineTo(px, y(predict(row.practiceRounds))); ctx.stroke();
        }
        if (options.showReference) {
            ctx.strokeStyle = COLORS.line;
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.moveTo(x(0), y(bestLine.intercept));
            ctx.lineTo(x(11), y(bestLine.intercept + bestLine.slope * 11));
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x(0) - 10, y(predict(-10 / (x(1) - x(0))))); ctx.lineTo(x(11) + 10, y(predict(11 + 10 / (x(1) - x(0))))); ctx.stroke();
        ctx.restore();

        for (const row of data) {
            ctx.fillStyle = options.dotColor || COLORS.dot;
            ctx.beginPath(); ctx.arc(x(row.practiceRounds), y(row.score), 6, 0, Math.PI * 2); ctx.fill();
        }

        const error = options.error;
        drawAreaMeter(ctx, left, 30, right - left, error, options.best, options.meterMax, options.bestLabel);
        ctx.textAlign = 'left';
        ctx.fillStyle = COLORS.above;
        ctx.fillText('■ score above the line', left, canvas.height - 14);
        ctx.fillStyle = COLORS.below;
        ctx.fillText('■ below the line', left + 175, canvas.height - 14);
    }

    // The blindfolded hiker from the Algebra II valley, drawn standing with feet at (x, y).
    function drawHiker(ctx, x, y, size = 1, shirt = COLORS.dot) {
        const line = (x1, y1, x2, y2, color, width) => {
            ctx.strokeStyle = color; ctx.lineWidth = width * size; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x + x1 * size, y - y1 * size); ctx.lineTo(x + x2 * size, y - y2 * size); ctx.stroke();
        };
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath(); ctx.ellipse(x, y, 12 * size, 4 * size, 0, 0, Math.PI * 2); ctx.fill();
        line(-4, 0, -2, 20, '#f5f5f5', 4);
        line(4, 0, 2, 20, '#f5f5f5', 4);
        ctx.fillStyle = shirt;
        ctx.beginPath();
        ctx.moveTo(x - 8 * size, y - 20 * size); ctx.lineTo(x + 8 * size, y - 20 * size);
        ctx.lineTo(x + 10 * size, y - 45 * size); ctx.lineTo(x - 10 * size, y - 45 * size);
        ctx.closePath(); ctx.fill();
        line(-8, 40, -14, 30, '#f5f5f5', 3);
        line(8, 40, 14, 30, '#f5f5f5', 3);
        line(0, 45, 0, 50, '#ffdbac', 4);
        ctx.fillStyle = '#ffdbac';
        ctx.beginPath(); ctx.arc(x, y - 58 * size, 9 * size, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#222'; ctx.lineWidth = 5 * size;
        ctx.beginPath(); ctx.moveTo(x - 10 * size, y - 59 * size); ctx.lineTo(x + 10 * size, y - 59 * size); ctx.stroke();
        ctx.restore();
    }
    window.drawStatsHiker = drawHiker;

    // An arrow hugging the curve from the hiker's feet toward downhill, or "flat!" at the bottom.
    function drawDownhillArrow(ctx, x, y, guess) {
        ctx.save();
        ctx.font = '14px STIX Two Text, Georgia, serif';
        ctx.fillStyle = COLORS.line;
        ctx.textAlign = 'center';
        const gap = sampleMean - guess;
        if (Math.abs(gap) < 0.6) {
            ctx.fillText('flat! this is the bottom', x(guess), y(core.meanSquaredError(rows, guess)) + 22);
            ctx.restore();
            return;
        }
        const direction = Math.sign(gap), length = Math.min(5, Math.abs(gap));
        const start = guess + direction * 1, end = guess + direction * (1 + length);
        ctx.strokeStyle = COLORS.line; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
            const g = start + (end - start) * i / 20, px = x(g), py = y(core.meanSquaredError(rows, g)) + 10;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        const tipX = x(end), tipY = y(core.meanSquaredError(rows, end)) + 10;
        const backX = x(end - direction * 0.8), backY = y(core.meanSquaredError(rows, end - direction * 0.8)) + 10;
        const angle = Math.atan2(tipY - backY, tipX - backX);
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - 11 * Math.cos(angle - 0.45), tipY - 11 * Math.sin(angle - 0.45));
        ctx.lineTo(tipX - 11 * Math.cos(angle + 0.45), tipY - 11 * Math.sin(angle + 0.45));
        ctx.closePath(); ctx.fill();
        ctx.fillText('feels downhill', (x(start) + tipX) / 2, Math.max(tipY, y(core.meanSquaredError(rows, start)) + 10) + 20);
        ctx.restore();
    }

    function drawParabola() {
        const canvas = get('stats-parabola-chart');
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const left = 65, right = canvas.width - 30, top = 30, bottom = canvas.height - 55;
        const low = 50, high = 100, maxLoss = 800;
        const x = g => left + (g - low) / (high - low) * (right - left);
        const y = loss => bottom - loss / maxLoss * (bottom - top);
        ctx.strokeStyle = COLORS.grid;
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'center';
        for (let tick = 50; tick <= 100; tick += 10) {
            ctx.beginPath(); ctx.moveTo(x(tick), top); ctx.lineTo(x(tick), bottom); ctx.stroke();
            ctx.fillText(String(tick), x(tick), bottom + 20);
        }
        ctx.textAlign = 'right';
        for (let tick = 0; tick <= maxLoss; tick += 200) {
            ctx.beginPath(); ctx.moveTo(left, y(tick)); ctx.lineTo(right, y(tick)); ctx.stroke();
            ctx.fillText(String(tick), left - 8, y(tick));
        }
        ctx.strokeStyle = COLORS.dot;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let g = low; g <= high; g += 0.5) {
            const px = x(g), py = y(core.meanSquaredError(rows, g));
            if (g === low) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const g = guessState.guess, loss = core.meanSquaredError(rows, g), slope = 2 * (g - sampleMean);
        ctx.save();
        ctx.beginPath(); ctx.rect(left, top, right - left, bottom - top); ctx.clip();
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x(g - 7), y(loss - 7 * slope));
        ctx.lineTo(x(g + 7), y(loss + 7 * slope));
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ff6c69';
        ctx.beginPath(); ctx.arc(x(g), y(loss), 6, 0, Math.PI * 2); ctx.fill();
        drawHiker(ctx, x(g), y(loss), 0.72);

        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'center';
        ctx.fillText('Byte’s guess g (points)', (left + right) / 2, canvas.height - 14);
        ctx.textAlign = 'left';
        ctx.fillText('Average squared residual', left, 14);
        ctx.fillStyle = COLORS.line;
        ctx.textAlign = 'right';
        ctx.fillText('Gold: slope of the curve at your guess', right, 14);
    }

    function renderGuess() {
        const g = guessState.guess;
        const residuals = scores.map(score => score - g);
        const totalArea = residuals.reduce((sum, r) => sum + r * r, 0);
        const averageArea = totalArea / rows.length;
        const averageResidual = core.mean(residuals);
        const curveSlope = 2 * (g - sampleMean);
        for (const id of ['stats-guess', 'stats-guess-2']) get(id).value = String(g);
        writeText('stats-guess-value', format(g, 1));
        writeText('stats-guess-2-value', format(g, 1));
        drawResidualSquares('stats-square-chart', g, 0, {
            playerLabels: true, error: averageArea, best: flatAtMeanError,
            meterMax: Math.max(core.meanSquaredError(rows, 50), core.meanSquaredError(rows, 100)),
            bestLabel: `Gold tick: smallest possible (${format(flatAtMeanError, 1)})`
        });
        writeText('stats-square-summary', `Guess ${format(g, 1)}: total square area ${format(totalArea, 0)} points², so the average square area is ${format(averageArea, 1)} points². Blue squares: Byte guessed too low. Pink squares: too high.`);
        const flat = Math.abs(curveSlope) < 0.5;
        writeText('stats-parabola-summary', `Guess ${format(g, 1)} → average squared residual ${format(averageArea, 1)}. Average residual: ${format(averageResidual, 2)}. Slope of the curve here: ${format(curveSlope, 1)} (that’s −2 × ${format(averageResidual, 2)}).${flat ? ' Flat: the residuals balance, and you’re at the bottom!' : curveSlope < 0 ? ' Sloping down to the right, so the bottom is to the right.' : ' Sloping up to the right, so the bottom is to the left.'}`);
        drawParabola();
    }

    function setGuess(value) {
        guessState.guess = Math.max(50, Math.min(100, value));
        renderGuess();
    }

    function drawMeanLoss() {
        const canvas = get('stats-loss-chart');
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const left = 65, right = canvas.width - 35, top = 35, bottom = canvas.height - 55;
        const low = 45, high = 105;
        const maxLoss = Math.ceil(Math.max(core.meanSquaredError(rows, low), core.meanSquaredError(rows, high)) / 100) * 100;
        const x = estimate => left + (estimate - low) / (high - low) * (right - left);
        const y = loss => bottom - loss / maxLoss * (bottom - top);
        ctx.strokeStyle = COLORS.grid;
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'center';
        for (const tick of [50, 60, 70, 80, 90, 100]) {
            const px = x(tick);
            ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, bottom); ctx.stroke();
            ctx.fillText(String(tick), px, bottom + 23);
        }
        ctx.textAlign = 'right';
        for (let tick = 0; tick <= maxLoss; tick += 200) {
            const py = y(tick);
            ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(right, py); ctx.stroke();
            ctx.fillText(String(tick), left - 9, py);
        }
        ctx.strokeStyle = COLORS.dot;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let value = low; value <= high; value += 0.5) {
            const px = x(value), py = y(core.meanSquaredError(rows, value));
            if (value === low) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.strokeStyle = COLORS.line;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath(); ctx.moveTo(x(sampleMean), top); ctx.lineTo(x(sampleMean), bottom); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = COLORS.above;
        ctx.lineWidth = 2;
        ctx.beginPath();
        meanState.history.forEach((estimate, index) => {
            const px = x(estimate), py = y(core.meanSquaredError(rows, estimate));
            if (index === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke();
        const px = x(meanState.estimate), py = y(core.meanSquaredError(rows, meanState.estimate));
        ctx.fillStyle = '#ff6c69';
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        drawDownhillArrow(ctx, x, y, meanState.estimate);
        drawHiker(ctx, px, py, 0.72);
        ctx.fillStyle = COLORS.text;
        ctx.textAlign = 'center';
        ctx.fillText('Byte’s guess (points)', canvas.width / 2, canvas.height - 16);
        ctx.textAlign = 'left';
        ctx.fillText('Average squared residual', left, 16);
        ctx.fillStyle = COLORS.line;
        ctx.textAlign = 'right';
        ctx.fillText('Dashed: the mean (bottom)', right, 16);
    }

    function renderMean() {
        section.querySelectorAll('[data-stats-row]').forEach(row => {
            row.classList.toggle('stats-selected', meanState.selected.includes(Number(row.dataset.statsRow)));
        });
        const error = core.meanSquaredError(rows, meanState.estimate);
        writeText('stats-mean-summary', `Byte's guess: ${format(meanState.estimate, 2)} points · Mean (the bottom): ${format(sampleMean)} · Average squared residual: ${format(error, 1)} · Steps: ${meanState.steps} · Scorecards looked at: ${meanState.seen}.`);
        if (meanState.selected.length) {
            const selectedNames = meanState.selected.map(playerName).join(', ');
            writeText('stats-selected', `Byte picked: ${selectedNames}. Their average: ${format(meanState.selectedMean, 2)}. Update: ${format(meanState.previousEstimate, 2)} + ${format(meanState.lastRate, 2)} × (${format(meanState.selectedMean, 2)} − ${format(meanState.previousEstimate, 2)}) = ${format(meanState.estimate, 2)}.`);
        } else {
            writeText('stats-selected', `Random sequence ${meanState.sequence}. Take a step to see which players were selected.`);
        }
        drawMeanLoss();
    }

    function pauseMean() {
        if (meanState.timer) clearInterval(meanState.timer);
        meanState.timer = null;
        writeText('stats-auto-run', 'Run steps');
    }

    function stepMean() {
        const batchSize = Number(get('stats-batch-size').value);
        const rate = Number(get('stats-step-size').value);
        const selected = core.sampleIndices(rows.length, batchSize, meanState.random);
        const result = core.meanUpdate(meanState.estimate, rows, selected, rate);
        meanState.previousEstimate = meanState.estimate;
        meanState.lastRate = rate;
        meanState.estimate = result.estimate;
        meanState.selectedMean = result.batchMean;
        meanState.selected = selected;
        meanState.steps++;
        meanState.seen += selected.length;
        meanState.history.push(meanState.estimate);
        renderMean();
    }

    function resetMean() {
        pauseMean();
        meanState.estimate = START_GUESS;
        meanState.steps = 0;
        meanState.seen = 0;
        meanState.history = [START_GUESS];
        meanState.selected = [];
        meanState.selectedMean = null;
        meanState.previousEstimate = null;
        meanState.lastRate = null;
        meanState.random = core.makeRandom(2025 + meanState.sequence);
        renderMean();
    }

    const lineHeight = line => line.intercept + line.slope * xMean;

    // Two parabola slices through the line-error bowl: vary height (slope fixed) and vary slope (height fixed).
    function drawSlices() {
        const canvas = get('stats-slice-chart');
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const height = lineHeight(lineState), slope = lineState.slope;
        const lossAt = (c, b) => core.lineMeanSquaredError(rows, c - b * xMean, b);
        const maxLoss = 800, gap = 40, panelWidth = (canvas.width - 70 - gap) / 2;
        const panels = [
            { left: 55, title: `Slide the height (slope held at ${format(slope, 2)})`, low: 50, high: 100, ticks: [50, 60, 70, 80, 90, 100], axis: 'Height (score at 5.5 rounds)',
              color: '#61c7ff', fn: c => lossAt(c, slope), current: height, vertex: sampleMean, ghost: c => lossAt(c, 0) },
            { left: 55 + panelWidth + gap, title: `Slide the slope (height held at ${format(height, 1)})`, low: -2, high: 8, ticks: [-2, 0, 2, 4, 6, 8], axis: 'Slope (points per round)',
              color: '#ff8c9f', fn: b => lossAt(height, b), current: slope, vertex: bestLine.slope }
        ];
        const top = 40, bottom = canvas.height - 55;
        const y = loss => bottom - Math.min(loss, maxLoss) / maxLoss * (bottom - top);
        for (const panel of panels) {
            const right = panel.left + panelWidth;
            const x = v => panel.left + (v - panel.low) / (panel.high - panel.low) * panelWidth;
            ctx.strokeStyle = COLORS.grid;
            ctx.lineWidth = 1;
            ctx.strokeRect(panel.left, top, panelWidth, bottom - top);
            ctx.fillStyle = COLORS.text;
            ctx.textAlign = 'center';
            ctx.font = '13px STIX Two Text, Georgia, serif';
            for (const tick of panel.ticks) ctx.fillText(String(tick), x(tick), bottom + 15);
            ctx.fillText(panel.axis, panel.left + panelWidth / 2, bottom + 36);
            ctx.font = '14px STIX Two Text, Georgia, serif';
            ctx.fillText(panel.title, panel.left + panelWidth / 2, top - 18);
            ctx.save();
            ctx.beginPath(); ctx.rect(panel.left, top, panelWidth, bottom - top); ctx.clip();
            const trace = (fn, color, width, dash) => {
                ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
                ctx.beginPath();
                for (let i = 0; i <= 120; i++) {
                    const v = panel.low + (panel.high - panel.low) * i / 120;
                    if (i === 0) ctx.moveTo(x(v), y(fn(v))); else ctx.lineTo(x(v), y(fn(v)));
                }
                ctx.stroke(); ctx.setLineDash([]);
            };
            if (panel.ghost) trace(panel.ghost, 'rgba(215, 234, 220, 0.45)', 1.5, [5, 5]);
            trace(panel.fn, panel.color, 3, []);
            ctx.fillStyle = COLORS.line;
            ctx.beginPath(); ctx.arc(x(panel.vertex), y(panel.fn(panel.vertex)), 5, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
            ctx.fillStyle = '#ff6c69';
            ctx.beginPath(); ctx.arc(x(Math.max(panel.low, Math.min(panel.high, panel.current))), y(panel.fn(panel.current)), 7, 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = '15px STIX Two Text, Georgia, serif';
    }

    // Close-up of the height slice: Question 3's parabola (slope 0) versus the slice at the current slope.
    // The drop between their bottoms, as a fraction of 95.3, is r² when the slope is the LSRL's.
    function drawR2() {
        const canvas = get('stats-r2-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        styleChart(ctx, canvas.width, canvas.height);
        const left = 70, right = canvas.width - 190, top = 30, bottom = canvas.height - 50;
        const low = 64, high = 88, maxLoss = 130;
        const x = c => left + (c - low) / (high - low) * (right - left);
        const y = loss => bottom - Math.min(loss, maxLoss + 20) / maxLoss * (bottom - top);
        const lossAt = (c, b) => core.lineMeanSquaredError(rows, c - b * xMean, b);
        const slope = lineState.slope, currentBottom = lossAt(sampleMean, slope);
        ctx.strokeStyle = COLORS.grid; ctx.fillStyle = COLORS.text; ctx.textAlign = 'right';
        for (let tick = 0; tick <= 120; tick += 20) {
            ctx.beginPath(); ctx.moveTo(left, y(tick)); ctx.lineTo(right, y(tick)); ctx.stroke();
            ctx.fillText(String(tick), left - 8, y(tick));
        }
        ctx.textAlign = 'center';
        for (let tick = 64; tick <= 88; tick += 4) ctx.fillText(String(tick), x(tick), bottom + 18);
        ctx.fillText('Line height (score at 5.5 rounds)', (left + right) / 2, canvas.height - 10);
        ctx.save(); ctx.beginPath(); ctx.rect(left, top - 10, right - left, bottom - top + 10); ctx.clip();
        const trace = (b, color, width, dash) => {
            ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); ctx.beginPath();
            for (let i = 0; i <= 160; i++) { const c = low + (high - low) * i / 160; if (i === 0) ctx.moveTo(x(c), y(lossAt(c, b))); else ctx.lineTo(x(c), y(lossAt(c, b))); }
            ctx.stroke(); ctx.setLineDash([]);
        };
        trace(0, 'rgba(215, 234, 220, 0.6)', 2, [6, 5]);
        trace(slope, '#61c7ff', 3, []);
        ctx.restore();
        // Reference levels: Question 3's bottom and the bowl's bottom.
        for (const [level, color, text] of [[flatAtMeanError, 'rgba(215, 234, 220, 0.8)', `Q3 parabola’s bottom: ${format(flatAtMeanError, 1)}`], [bestLineError, COLORS.line, `Bowl’s bottom (LSRL): ${format(bestLineError, 1)}`]]) {
            ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
            ctx.beginPath(); ctx.moveTo(left, y(level)); ctx.lineTo(right + 8, y(level)); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.font = '13px STIX Two Text, Georgia, serif';
            ctx.fillText(text, right + 12, y(level));
        }
        // Bracket: how far your slope has dropped below Question 3's bottom.
        const bracketX = x(sampleMean) + 2;
        if (currentBottom < flatAtMeanError - 0.5) {
            ctx.strokeStyle = '#ff908d'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(bracketX, y(flatAtMeanError)); ctx.lineTo(bracketX, y(Math.min(currentBottom, maxLoss))); ctx.stroke();
            ctx.fillStyle = '#ff908d'; ctx.textAlign = 'left'; ctx.font = '700 14px STIX Two Text, Georgia, serif';
            ctx.fillText(`drop = ${format(flatAtMeanError - currentBottom, 1)}`, bracketX + 8, (y(flatAtMeanError) + y(Math.min(currentBottom, maxLoss))) / 2);
        }
        if (currentBottom <= maxLoss) {
            ctx.fillStyle = '#61c7ff';
            ctx.beginPath(); ctx.arc(x(sampleMean), y(currentBottom), 6, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = '#ff908d'; ctx.textAlign = 'center'; ctx.font = '700 14px STIX Two Text, Georgia, serif';
            ctx.fillText(`↑ your slice’s bottom (${format(currentBottom, 0)}) is above this view`, (left + right) / 2, y(60));
        }
        ctx.font = '15px STIX Two Text, Georgia, serif'; ctx.textAlign = 'left';
        ctx.fillStyle = COLORS.text; ctx.fillText('Average squared residual', left, 12);
        ctx.fillStyle = '#61c7ff'; ctx.textAlign = 'right';
        ctx.fillText(`Solid: your slope (${slope.toFixed(2)}) · Dashed: slope 0`, right, 12);
        const fraction = (flatAtMeanError - currentBottom) / flatAtMeanError;
        const atBest = Math.abs(slope - bestLine.slope) < 0.03;
        writeText('stats-r2-summary', fraction >= 0
            ? `With slope ${slope.toFixed(2)}, the slice’s bottom is ${format(currentBottom, 1)}. That’s ${format(flatAtMeanError - currentBottom, 1)} below Question 3’s bottom: ${format(fraction * 100, 0)}% of the way from 95.3 down to 0.${atBest ? ' You’re at the LSRL, so this is r² ≈ 0.87!' : ` At the LSRL’s slope (${bestLine.slope.toFixed(2)}) it would be ${format((1 - bestLineError / flatAtMeanError) * 100, 0)}% = r².`}`
            : `With slope ${slope.toFixed(2)}, the slice’s bottom is ${format(currentBottom, 1)}, which is higher than Question 3’s bottom (95.3). This slope makes things worse than ignoring practice entirely!`);
    }

    function drawTrainPanel() {
        if (!get('stats-train-chart')) return;
        const error = core.lineMeanSquaredError(rows, lineState.intercept, lineState.slope);
        drawResidualSquares('stats-train-chart', lineState.intercept, lineState.slope, {
            playerLabels: false, error, best: bestLineError, meterMax: 400, bestLabel: `Gold: LSRL (${format(bestLineError, 1)})`
        });
        const sign = lineState.slope < 0 ? '−' : '+';
        writeText('stats-train-summary', `Step ${lineState.steps}: ŷ = ${format(lineState.intercept, 2)} ${sign} ${Math.abs(lineState.slope).toFixed(2)}x · average square area ${format(error, 1)}. Same line as Question 5.`);
    }

    // Testing: new crowds from the same made-up arcade (LSRL pattern plus random noise); Byte's line stays fixed.
    const testState = { trial: 0, random: core.makeRandom(4242), crowd: null, history: [] };
    function gaussian(random) {
        const u = Math.max(1e-9, random()), v = random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }
    function newCrowd() {
        return Array.from({ length: 12 }, () => {
            const practiceRounds = Math.floor(testState.random() * 12);
            const score = Math.round(bestLine.intercept + bestLine.slope * practiceRounds + 3.8 * gaussian(testState.random));
            return { name: '', practiceRounds, score };
        });
    }
    function testScore(crowd) {
        const testError = core.lineMeanSquaredError(crowd, bestLine.intercept, bestLine.slope);
        const spread = core.meanSquaredError(crowd, core.mean(crowd.map(row => row.score)));
        return { testError, spread, r2: 1 - testError / spread };
    }
    function renderTest() {
        if (!get('stats-test-chart')) return;
        const trainingR2 = 1 - bestLineError / flatAtMeanError;
        const crowd = testState.crowd || rows;
        const { testError } = testState.crowd ? testScore(crowd) : { testError: bestLineError };
        drawResidualSquares('stats-test-chart', bestLine.intercept, bestLine.slope, {
            data: crowd, dotColor: testState.crowd ? '#ffd166' : undefined, playerLabels: false, error: testError, best: bestLineError, meterMax: 400,
            bestLabel: `Gold tick: training players (${format(bestLineError, 1)})`
        });
        if (!testState.crowd) {
            writeText('stats-test-summary', `Showing Byte’s line on its own 12 training players: r² = ${trainingR2.toFixed(2)}. Make your prediction, then invite a new crowd to test it.`);
        } else {
            const latest = testState.history[testState.history.length - 1];
            writeText('stats-test-summary', `New crowd ${testState.trial}: test r² = ${latest.toFixed(2)} (training r² = ${trainingR2.toFixed(2)}). Average square area on the new crowd: ${format(testError, 1)}, versus ${format(bestLineError, 1)} on the training players.${latest < 0 ? ' Negative! The line predicted this crowd worse than just guessing their average.' : ''}`);
        }
        const list = get('stats-test-history');
        list.replaceChildren(...testState.history.slice(-8).map((r2, index, shown) => {
            const item = document.createElement('li');
            item.value = testState.history.length - shown.length + index + 1;
            const gap = Number(r2.toFixed(2)) - Number(trainingR2.toFixed(2));
            item.textContent = `Crowd ${item.value}: test r² = ${r2.toFixed(2)} ${gap < 0 ? '(lower than training)' : gap > 0 ? '(higher than training)' : '(same as training)'}`;
            return item;
        }));
    }

    function syncLineControls() {
        get('stats-height').value = String(Math.max(50, Math.min(100, lineHeight(lineState))));
        get('stats-slope').value = String(Math.max(-2, Math.min(8, lineState.slope)));
        writeText('stats-height-value', format(lineHeight(lineState), 1));
        writeText('stats-slope-value', lineState.slope.toFixed(2));
    }

    function renderLine() {
        syncLineControls();
        const error = core.lineMeanSquaredError(rows, lineState.intercept, lineState.slope);
        drawResidualSquares('stats-regression-chart', lineState.intercept, lineState.slope, {
            playerLabels: false, showReference: lineState.showReference, error, best: bestLineError,
            meterMax: 400, bestLabel: `Gold tick: the LSRL (${format(bestLineError, 1)})`
        });
        const removed = 1 - error / flatAtMeanError;
        const comparison = removed >= 0
            ? `${format(removed * 100, 0)}% less square area than the flat line at the mean`
            : `${format(-removed * 100, 0)}% more square area than the flat line at the mean`;
        const selected = lineState.selected.length ? ` Last step used ${lineState.selected.map(playerName).join(', ')}.` : '';
        const sign = lineState.slope < 0 ? '−' : '+';
        writeText('stats-line-summary', `Byte’s line: ŷ = ${format(lineState.intercept, 2)} ${sign} ${Math.abs(lineState.slope).toFixed(2)}x. Average square area: ${format(error, 1)} (${comparison}). Fitting steps: ${lineState.steps}.${selected}`);
        drawSlices();
        drawR2();
        drawTrainPanel();
    }

    function pauseLine() {
        if (lineState.timer) clearInterval(lineState.timer);
        lineState.timer = null;
        writeText('stats-line-run', 'Fit 30 steps');
    }

    function stepLine() {
        const batchSize = Number(get('stats-line-batch').value);
        const selected = core.sampleIndices(rows.length, batchSize, lineState.random);
        const nextLine = core.lineUpdate(lineState, rows, selected, 0.3);
        lineState.intercept = nextLine.intercept;
        lineState.slope = nextLine.slope;
        lineState.selected = selected;
        lineState.steps++;
        lineState.path.push({ intercept: lineState.intercept, slope: lineState.slope });
        renderLine();
    }

    function resetLine() {
        pauseLine();
        lineState.intercept = START_GUESS;
        lineState.slope = 0;
        lineState.steps = 0;
        lineState.path = [{ intercept: START_GUESS, slope: 0 }];
        lineState.selected = [];
        lineState.random = core.makeRandom(2048);
        renderLine();
    }

    const checks = {
        mean: { answer: sampleMean, hint: 'Add the 12 scores, then divide by 12.' },
        median: { answer: 76, hint: 'Sort the 12 scores, then average the 6th and 7th values.' },
        residual: { answer: 12, hint: 'Actual − predicted: 82 − 70.' },
        msr: { answer: core.meanSquaredError(rows, 70), tolerance: 0.2, hint: 'Square each score minus 70, add the 12 squares, then divide by 12. The summary under the picture shows the total.' },
        vertex: { answer: 76, hint: 'Here a = 1 and b = −152. Compute −b ÷ (2a).' },
        step: { answer: 73, hint: 'Find one quarter of the gap between 70 and 82, then add it to 70.' },
        predict: { answer: 77.3, tolerance: 0.1, hint: 'Plug x = 6 into ŷ = 61.46 + 2.64x.' },
        rsq: { answer: 0.874, tolerance: 0.01, hint: 'Square r = 0.935, or compute 1 − 12.1 ÷ 95.3. Enter a decimal.' },
        gizmo: { answer: -3.3, tolerance: 0.1, hint: 'Residual = actual − predicted: 74 minus your prediction for 6 rounds.' },
        extrap: { answer: 140.7, tolerance: 0.2, hint: 'Plug x = 30 into ŷ = 61.46 + 2.64x.' }
    };

    function checkAnswer(name) {
        const input = get(`stats-answer-${name}`);
        const feedback = get(`stats-feedback-${name}`);
        const value = Number(input.value);
        if (input.value.trim() === '' || !Number.isFinite(value)) {
            feedback.textContent = 'Enter a number first.';
            feedback.dataset.result = 'incorrect';
        } else if (Math.abs(value - checks[name].answer) <= (checks[name].tolerance ?? 0.05) + 1e-9) {
            feedback.textContent = 'That’s right. Open the explanation to see why.';
            feedback.dataset.result = 'correct';
        } else {
            feedback.textContent = `Not quite. ${checks[name].hint}`;
            feedback.dataset.result = 'incorrect';
        }
    }

    section.querySelectorAll('[data-stats-check]').forEach(button => {
        button.addEventListener('click', () => checkAnswer(button.dataset.statsCheck));
    });
    for (const name of Object.keys(checks)) {
        get(`stats-answer-${name}`).addEventListener('keydown', event => {
            if (event.key === 'Enter') checkAnswer(name);
        });
    }

    for (const id of ['stats-guess', 'stats-guess-2']) {
        get(id).addEventListener('input', () => setGuess(Number(get(id).value)));
    }

    get('stats-step-once').addEventListener('click', () => { pauseMean(); stepMean(); });
    get('stats-auto-run').addEventListener('click', () => {
        if (meanState.timer) { pauseMean(); return; }
        writeText('stats-auto-run', 'Pause steps');
        let remaining = 24;
        meanState.timer = setInterval(() => {
            stepMean();
            if (--remaining === 0) pauseMean();
        }, 500);
    });
    get('stats-reset').addEventListener('click', resetMean);
    get('stats-new-sequence').addEventListener('click', () => { meanState.sequence++; resetMean(); });

    for (const id of ['stats-height', 'stats-slope']) {
        get(id).addEventListener('input', () => {
            pauseLine();
            const height = Number(get('stats-height').value);
            lineState.slope = Number(get('stats-slope').value);
            lineState.intercept = height - lineState.slope * xMean;
            lineState.selected = [];
            lineState.steps = 0;
            lineState.path = [{ intercept: lineState.intercept, slope: lineState.slope }];
            renderLine();
        });
    }
    get('stats-line-step').addEventListener('click', () => { pauseLine(); stepLine(); });
    get('stats-line-run').addEventListener('click', () => {
        if (lineState.timer) { pauseLine(); return; }
        writeText('stats-line-run', 'Pause fitting');
        let remaining = 30;
        lineState.timer = setInterval(() => {
            stepLine();
            if (--remaining === 0) pauseLine();
        }, 150);
    });
    get('stats-line-reset').addEventListener('click', resetLine);
    get('stats-line-reference').addEventListener('click', () => {
        lineState.showReference = !lineState.showReference;
        get('stats-line-reference').setAttribute('aria-pressed', String(lineState.showReference));
        writeText('stats-line-reference', lineState.showReference ? 'Hide LSRL' : 'Show LSRL');
        renderLine();
    });

    get('stats-train-step')?.addEventListener('click', () => get('stats-line-step').click());
    get('stats-train-run')?.addEventListener('click', () => get('stats-line-run').click());
    get('stats-train-reset')?.addEventListener('click', resetLine);
    get('stats-test-new')?.addEventListener('click', () => {
        testState.trial++;
        testState.crowd = newCrowd();
        testState.history.push(testScore(testState.crowd).r2);
        renderTest();
    });
    get('stats-test-reset')?.addEventListener('click', () => {
        testState.trial = 0; testState.crowd = null; testState.history = []; testState.random = core.makeRandom(4242);
        renderTest();
    });

    window.pauseStatisticsWorksheet = () => { pauseMean(); pauseLine(); };
    window.getStatisticsLine = () => ({ intercept: lineState.intercept, slope: lineState.slope, steps: lineState.steps, path: lineState.path.map(point => ({ ...point })) });
    window.renderStatisticsWorksheet = () => { drawDotPlot(); renderGuess(); renderMean(); renderLine(); renderTest(); };
    window.renderStatisticsWorksheet();
})();

// Secret: typing "munch" while the Statistics lesson is open launches Meteor Munch.
(() => {
    const secret = 'munch';
    let typed = '';
    document.addEventListener('keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
        const target = event.target;
        if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) { typed = ''; return; }
        const section = document.getElementById('statistics-worksheet');
        const visible = document.body.classList.contains('statistics-mode') || (section && !section.hidden);
        if (!visible) { typed = ''; return; }
        typed = (typed + event.key.toLowerCase()).slice(-secret.length);
        if (typed === secret) {
            typed = '';
            window.location.href = new URL('meteor-munch/', document.baseURI).href;
        }
    });
})();
