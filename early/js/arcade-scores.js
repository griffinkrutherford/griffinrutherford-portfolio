/*
 * Top-ten boards for the arcade games on this site. Everything stays in this browser: no server, no requests.
 *
 *   const board = ArcadeScores.create({game: 'maze', legacyKey: 'mazeHighScore'});
 *   board.list()                 the rows, best first: {initials, score, level, difficulty, date}
 *   board.best()                 the highest score, or 0
 *   board.qualifies(score)       would this score make the ten?
 *   board.add({initials, score, level, difficulty})   saves it; returns its place from 1 to 10, or 0
 *   board.clear()                empties the board (ask the player first)
 *   board.initials()             the initials used last, or 'AAA'
 *
 *   ArcadeScores.table(board.list(), {place})         a ready-made <div> with the board (place is highlighted)
 *   ArcadeScores.entry({value, onSave})               three letters to pick with keys, touch or typing; Enter or Save calls
 *                                                     onSave(initials). Returns {element, focus(), value(), save()}
 * The looks are in css/arcade-scores.css.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeScores = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const VERSION = 1, SIZE = 10, LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-';
    const NOTE = 'Scores are kept on this device only, in this browser.';
    // A short list of three-letter initials nobody needs to see.
    const REFUSED = new Set(('ASS A55 AZZ BCH CNT COC COK CUM CUN DIC DIK DIX DYK FAG FAP FGT FUC FUK FUX FCK FKU GOK HOR JAP JEW JIZ KIK KKK KYS '
        + 'NAZ NGA NGR NIG N1G PIS POO PUS RAP SEX S3X SHT SLT SPK SUK TIT T1T TWT VAG WOP WTF XXX').split(' '));

    const clean = text => {
        const letters = [...String(text ?? '').toUpperCase()].filter(c => LETTERS.includes(c)).slice(0, 3).join('');
        return letters.padEnd(3, '-');
    };
    const allowed = initials => !REFUSED.has(clean(initials));
    const short = (text, length) => String(text ?? '').replace(/[^\w .+-]/g, '').slice(0, length);

    /* A row from storage may be damaged or edited by hand: keep what makes sense, drop the rest. */
    function check(row) {
        if (!row || typeof row !== 'object') return null;
        const score = Math.floor(Number(row.score));
        if (!Number.isFinite(score) || score <= 0 || score > 1e9) return null;
        const initials = clean(row.initials);
        return {
            initials: allowed(initials) ? initials : 'AAA', score, level: short(row.level, 8), difficulty: short(row.difficulty, 16),
            date: /^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date : '', ...(/^[a-z]{1,8}$/.test(row.ship || '') && {ship: row.ship}) // the ship, where it was not the usual one
        };
    }
    const sorted = rows => rows.map((row, i) => [row, i]).sort((a, b) => b[0].score - a[0].score || a[1] - b[1]).map(pair => pair[0]).slice(0, SIZE);

    function create({game, storage = () => window.localStorage, legacyKey = '', now = () => new Date()}) {
        const key = `arcadeScores.${game}`;
        let memory = null; // the board for this visit when storage is blocked
        const read = () => {
            let saved = null;
            try { saved = JSON.parse(storage().getItem(key)); } catch (error) { /* blocked or damaged */ }
            if (saved && saved.version === VERSION && Array.isArray(saved.rows)) {
                memory = {version: VERSION, rows: sorted(saved.rows.map(check).filter(Boolean)), initials: clean(saved.initials || 'AAA')};
            } else if (!memory) {
                memory = {version: VERSION, rows: [], initials: 'AAA'};
                // The single high score from before there was a board.
                try {
                    const old = check({initials: 'YOU', score: legacyKey && parseInt(storage().getItem(legacyKey), 10), difficulty: 'Normal'});
                    if (old) { memory.rows.push(old); write(); }
                } catch (error) { /* storage is blocked */ }
            }
            return memory;
        };
        const write = () => { try { storage().setItem(key, JSON.stringify(memory)); } catch (error) { /* full or blocked: the visit keeps it */ } };
        return {
            list: () => read().rows.map(row => ({...row})),
            best: () => read().rows[0]?.score || 0,
            initials: () => read().initials,
            qualifies(score) { const {rows} = read(); return score > 0 && (rows.length < SIZE || score > rows[rows.length - 1].score); },
            add(entry) {
                const day = now(), pad = n => String(n).padStart(2, '0');
                const row = check({date: `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`, ...entry});
                if (!row || !this.qualifies(row.score)) return 0;
                memory.rows = sorted([...memory.rows, row]); memory.initials = row.initials;
                write();
                return memory.rows.indexOf(row) + 1;
            },
            clear() {
                read(); memory.rows = []; write();
                if (legacyKey) try { storage().removeItem(legacyKey); } catch (error) { /* storage is blocked */ }
            }
        };
    }

    /* ---------- Pieces of page ---------- */

    const make = (tag, className, text) => {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (text !== undefined) el.textContent = text; // always text, never markup
        return el;
    };

    function table(rows, {place = 0, sign = () => null} = {}) { // sign(row): a small picture beside the initials
        const box = make('div', 'arcade-board'), grid = make('table'), head = make('tr');
        grid.append(make('caption', 'visually-hidden', 'High scores'));
        for (const name of ['Rank', 'Name', 'Score', 'Level', 'Mode', 'Date']) { const cell = make('th', '', name); cell.scope = 'col'; head.append(cell); }
        grid.append(make('thead'), make('tbody'));
        grid.tHead.append(head);
        const ends = ['1st', '2nd', '3rd'];
        for (let i = 0; i < SIZE; i++) {
            const row = rows[i], line = make('tr', !row ? 'is-empty' : i + 1 === place ? 'is-new' : '');
            const cells = row ? [row.initials, row.score.toLocaleString('en-US'), row.level || '-', row.difficulty || '-', row.date ? new Date(`${row.date}T12:00`).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : '-'] : ['---', '0', '-', '-', '-'];
            for (const text of [ends[i] || `${i + 1}th`, ...cells]) line.append(make('td', '', text));
            const mark = row && sign(row); if (mark) line.children[1].append(' ', mark);
            grid.tBodies[0].append(line);
        }
        box.append(grid, make('p', 'arcade-note', NOTE));
        return box;
    }

    function entry({value = 'AAA', onSave}) {
        const letters = [...clean(value)], element = make('div', 'arcade-entry'), slots = make('div', 'arcade-slots'), hint = make('p', 'arcade-hint');
        const HINT = 'Type or use the arrows, then press Enter.';
        let at = 0;
        slots.tabIndex = 0;
        slots.setAttribute('role', 'group');
        hint.setAttribute('role', 'status');
        hint.textContent = HINT;
        const columns = letters.map((letter, i) => {
            const column = make('div', 'arcade-slot'), up = make('button', 'arcade-step'), shown = make('span', 'arcade-letter'), down = make('button', 'arcade-step is-down');
            for (const [button, by, name] of [[up, 1, 'Next'], [down, -1, 'Previous']]) {
                button.type = 'button'; button.tabIndex = -1; button.setAttribute('aria-label', `${name} letter for initial ${i + 1}`);
                button.addEventListener('click', () => { at = i; turn(by); });
            }
            shown.addEventListener('click', () => { at = i; show(); });
            column.append(up, shown, down); slots.append(column);
            return {column, shown};
        });
        const save = make('button', 'glass-btn arcade-save', 'Save');
        save.type = 'button';
        function show() {
            columns.forEach(({column, shown}, i) => { shown.textContent = letters[i]; column.classList.toggle('is-active', i === at); });
            slots.setAttribute('aria-label', `Your initials: ${letters.join(' ')}. Changing letter ${at + 1}. Type letters, or use the arrow keys.`);
            hint.textContent = HINT;
        }
        function turn(by) { letters[at] = LETTERS[(LETTERS.indexOf(letters[at]) + by + LETTERS.length) % LETTERS.length]; show(); }
        function finish() {
            if (!allowed(letters.join(''))) { hint.textContent = 'Please pick other letters.'; return false; }
            onSave?.(letters.join(''));
            return true;
        }
        save.addEventListener('click', finish);
        element.addEventListener('keydown', event => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const key = event.key.toUpperCase(), onSlots = event.target === slots;
            if (key === 'ENTER' && (onSlots || event.target.classList.contains('arcade-step'))) finish();
            else if (key === 'ARROWUP') turn(1);
            else if (key === 'ARROWDOWN') turn(-1);
            else if (key === 'ARROWLEFT') { at = Math.max(0, at - 1); show(); }
            else if (key === 'ARROWRIGHT') { at = Math.min(2, at + 1); show(); }
            else if (key === 'BACKSPACE') { at = Math.max(0, at - 1); show(); }
            else if (key.length === 1 && LETTERS.includes(key)) { letters[at] = key; at = Math.min(2, at + 1); show(); }
            else return; // Escape, Tab and the rest belong to the game
            event.preventDefault(); event.stopPropagation();
        });
        element.append(slots, save, hint);
        show();
        return {element, focus: () => slots.focus({preventScroll: true}), value: () => letters.join(''), save: finish};
    }

    return {SIZE, NOTE, LETTERS, clean, allowed, create, table, entry};
});
