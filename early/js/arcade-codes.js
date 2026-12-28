/*
 * Level codes for both arcade games. Level select opens with the first three worlds; every later level has a code that opens
 * everything up to and including itself. A counted run shows the code of each level it reaches.
 * The ship codes of Kaleidovoid's hangar are a system of their own, made with the same tools: there the `levels` are numbers of ships.
 * The last fight of Kaleidovoid was once a secret with a word of its own (x2). Whoever wrote that down can still use it; it opens nothing else.
 * The words are stored turned by 13 letters, only so that a glance at this file does not give them away.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeCodes = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const WORDS = {
        maze: {'4-1': 'GVZRPNEQ', '4-2': 'YHAPUOBK', '4-3': 'UNEQUNG', '5-1': 'ZBBACVR', '5-2': 'BARUBC', '5-3': 'FHAOYBPX', '6-1': 'PBTJURRY', '6-2': 'ZNVAFCEVAT', '6-3': 'YNFGPNYY', '7-1': 'JNEZZVYX', '7-2': 'FABBMR', '7-3': 'AVTUGYVTUG', '8-1': 'JRYPBZRZNG', '8-2': 'PBYQFGBIR', '8-3': 'FCNERXRL', '9-1': 'QVNYGBAR', '9-2': 'CYRNFRUBYQ', '9-3': 'JUBVFGUVF',
            'm1a-1': 'BQQFBPX', 'm1a-2': 'JBBYRAF', 'm1a-3': 'FCVAPLPYR', 'm1b-1': 'OHPXRG', 'm1b-2': 'ONERSBBG', 'm1b-3': 'ONGUCYHT', 'm1c-1': 'CBFGPNEQ', 'm1c-2': 'FGNZCRQ', 'm1c-3': 'ABFRAQRE', 'm2a-1': 'IRYIRGEBCR', 'm2a-2': 'TVSGFUBC', 'm2a-3': 'QBAGGBHPU', 'm2b-1': 'JNGREVATPNA', 'm2b-2': 'FRPNGRHEF', 'm2b-3': 'PBZCBFG', 'm2c-1': 'ONAVFGRE', 'm2c-2': 'PERNXLFGRC', 'm2c-3': 'NGGVPXRL', 'm3a-1': 'TBVATHC', 'm3a-2': 'UBYQGURQBBE', 'm3a-3': 'ZRMMNAVAR', 'm3b-1': 'QBTRNE', 'm3b-2': 'CNCREPHG', 'm3b-3': 'HASBYQRQ', 'm3c-1': 'ABEGUCBYR', 'm3c-2': 'PBZCNFF', 'm3c-3': 'SEVQTRQBBE', 'm4a-1': 'FUNXRJRYY', 'm4a-2': 'ZVGGRAF', 'm4a-3': 'FBHIRAVE', 'm4b-1': 'FUBRYNPR', 'm4b-2': 'GBBGVTUG', 'm4b-3': 'FUBRUBEA', 'm4c-1': 'ZBHFRUBYR', 'm4c-2': 'OVTSBBG', 'm4c-3': 'SHAALZVEEBE', 'm5a-1': 'ABJFREIVAT', 'm5a-2': 'BYQZNTNMVAR', 'm5a-3': 'ARKGCYRNFR', 'm5b-1': 'FVYRAGYRGGRE', 'm5b-2': 'NYCUNORG', 'm5b-3': 'SHYYFGBC', 'm5c-1': 'OYHRCEVAG', 'm5c-2': 'JRGPRZRAG', 'm5c-3': 'FPNSSBYQ', 'm6a-1': 'BIRESYBJ', 'm6a-2': 'ERZNVAQRE', 'm6a-3': 'ONYNAPRQ'},
        shooter: {'4-1': 'TERRAUBHFR', '4-2': 'GJBSYBJREF', '4-2+': 'ZNTABYVN', '4-B': 'VEVF', '5-1': 'FGNVEJRYY', '5-2': 'HCVFQBJA', '5-2+': 'JNYYSYBJRE', '5-3': 'ZBFNVP', '5-B': 'FGRRCYR', '6-1': 'ZVEEBERQ', '6-2': 'YRSGUNAQ', '6-2+': 'CVAUBYR', '6-B': 'FGVGPURF', '7-1': 'ARTNGVIR', '7-2': 'RZCGLSYBBE', '7-B': 'PHEGNVA', '7-F': 'JNXRHC', '8-1': 'QBBEORYY', '8-2': 'UNYYJNL', '8-3': 'RZCGLPUNVE', '8-B': 'UBHFRTHRFG', '9-1': 'NCCRGVMRE', '9-2': 'GUEBNG', '9-3': 'FRPBAQF', '9-B': 'NSGREJBEQ', '10-1': 'CVANGN', '10-2': 'EVOOBA', '10-3': 'ZHFVPOBK', '10-B': 'HAJENCCRQ', '11-1': 'QNEXEBBZ', '11-2': 'FUHGGRE', '11-3': 'GEVCBQ', '11-B': 'FGVYYYVSR', '12-1': 'GJVAFUVC', '12-2': 'UNYSJNL', '12-3': 'QHRG', '12-B': 'YBBXVATTYNFF', '12-F': 'CRRCUBYR', '13-1': 'TENLFPNYR', '13-2': 'ERJVAQ', '13-3': 'GJBFGRC', '13-F': 'GRFGPNEQ',
            'k1a-1': 'ABQVIVAT', 'k1a-2': 'CYHTUBYR', 'k1a-3': 'FLAPUEB', 'k1a-B': 'YVSRTHNEQ',
            'k1b-1': 'PNFGBA', 'k1b-2': 'YBATFPNES', 'k1b-3': 'FJRNGREF', 'k1b-B': 'ZBGURNGRA',
            'k1c-1': 'HZOERYYN', 'k1c-2': 'BEVTNZV', 'k1c-3': 'CERFFRQ', 'k1c-B': 'QEVMMYR',
            'k2a-1': 'NCEBA', 'k2a-2': 'FBHCFCBBA', 'k2a-3': 'UBGCYNGR', 'k2a-B': 'FHAQNLEBNFG',
            'k2b-1': 'FPVFFBEF', 'k2b-2': 'QBGGBQBG', 'k2b-3': 'PHGNAQSBYQ', 'k2b-B': 'TYHRFGVPX',
            'k2c-1': 'GBSSRRNCCYR', 'k2c-2': 'OHZCREPNE', 'k2c-3': 'TBYQSVFU', 'k2c-B': 'UBEFRFUBR',
            'k5a-1': 'PURPXFHZ', 'k5a-2': 'CVKRYNGR', 'k5a-3': 'BQBZRGRE', 'k5a-B': 'UREZVGNTR',
            'k3a-1': 'SRRQVATGVZR', 'k3a-2': 'GHEAFGVYR', 'k3a-3': 'CRATHVAF', 'k3a-B': 'AVTUGXRL',
            'k3b-1': 'GHECRAGVAR', 'k3b-2': 'CEVZRE', 'k3b-3': 'CNYRGGR', 'k3b-B': 'INEAVFU',
            'k3c-1': 'NEZPUNVE', 'k3c-2': 'FBZREFNHYG', 'k3c-3': 'FCVEVGYRIRY', 'k3c-B': 'GRNGENL',
            'k4a-1': 'ULZAOBBX', 'k4a-2': 'YNQLOVEQ', 'k4a-3': 'PNAQYRFGVPX', 'k4a-B': 'ORYSEL',
            'k4b-1': 'CYNGSBEZ', 'k4b-2': 'OEVRSPNFR', 'k4b-3': 'FYRRCRE', 'k4b-B': 'YNFGGENVA',
            'k4c-1': 'CVPXRG', 'k4c-2': 'UBFRCVCR', 'k4c-3': 'YNJAZBJRE', 'k4c-B': 'ARGPHEGNVA',
            'k4d-1': 'GBEPUYVTUG', 'k4d-2': 'SHFROBK', 'k4d-3': 'PBNGUBBX', 'k4d-B': 'QHFGFURRG'},
        ships: {3: 'CNCREOBNG', 6: 'EBJVATPYHO', 10: 'SYBGVYYN', 15: 'ERTNGGN', 21: 'NEZNQN', 27: 'SHYYUNATNE'},
        x2: {x2: 'CNCREGHOR'}
    };
    /* Twice the last world of the shooter has moved: three worlds were put in before it (10 became 13), and then it went to the middle of the
       journey. What a visitor had saved moves along, once. Whoever had reached that world had everything open, and keeps it. */
    const MOVED = {shooter: {order: '26', ids: {'10-1': '13-1', '10-2': '13-2', '10-3': '13-3', '10-F': '13-F'}, was: '13', far: /^13-/, end: '12-B', beaten: '13-F', next: '12-F'}};
    function moveSaved(game, key, storage) {
        const moved = MOVED[game];
        try {
            const store = storage(), saved = store.getItem(key), of = store.getItem(`${key}.order`); if (!moved || of === moved.order) return;
            const under = (text, order) => order === moved.was ? text : text.replace(/(^|[,"])(\d+-\w)(?=$|[,"]|r\d)/g, (all, before, id) => before + (moved.ids[id] || id)); // a list of ids, or the table of high scores
            if (saved) {
                let text = under(saved, of);
                if (key === `arcadeCodes.${game}` && moved.far.test(text)) { const won = `${game}Cleared`; text = under(store.getItem(won) || '', store.getItem(`${won}.order`)).split(',').includes(moved.beaten) ? moved.next : moved.end; }
                store.setItem(key, text);
            }
            store.setItem(`${key}.order`, moved.order); // last: broken off before this, it does no harm to do it again
        } catch (error) { /* blocked: there is nothing saved */ }
    }
    const turn = word => word.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 52) % 26 + 65));
    const plain = text => String(text).toUpperCase().replace(/[^A-Z0-9]/g, '');

    /* Whose code is this? The name of a list of words, or nothing. */
    const owner = text => Object.keys(WORDS).find(name => Object.values(WORDS[name]).some(word => turn(word) === plain(text))) || '';

    /* `levels` are the ids in playing order. A level without a code is always open. */
    function create({game, levels, storage = () => window.localStorage}) {
        const words = WORDS[game], key = `arcadeCodes.${game}`;
        let reached = -1; moveSaved(game, key, storage);
        try { reached = levels.indexOf(storage().getItem(key)); } catch (error) { /* blocked: the visit keeps it */ }
        return {
            get reached() { return levels[reached] || ''; },
            isOpen: id => !words[id] || levels.indexOf(id) <= reached,
            code: id => words[id] ? turn(words[id]) : '',
            /* The level a code belongs to, now open with all before it; null for a wrong code. */
            enter(text) {
                const word = plain(text), id = word && levels.find(level => words[level] && turn(words[level]) === word);
                if (!id) return null;
                if (levels.indexOf(id) > reached) {
                    reached = levels.indexOf(id);
                    try { storage().setItem(key, id); } catch (error) { /* as above */ }
                }
                return id;
            }
        };
    }

    /* The box to type a code in. onCode returns a message for a wrong code, or nothing when it dealt with the code. */
    function form(onCode, name = 'Level code') {
        const box = document.createElement('form'), label = document.createElement('label'), input = document.createElement('input'), go = document.createElement('button'), note = document.createElement('p');
        box.className = 'arcade-code'; label.textContent = name; go.type = 'submit'; go.className = 'glass-btn'; go.textContent = 'Unlock'; note.setAttribute('role', 'status');
        Object.assign(input, {type: 'text', maxLength: 24, autocomplete: 'off', spellcheck: false}); input.setAttribute('autocapitalize', 'characters'); input.setAttribute('enterkeyhint', 'go');
        label.append(input); box.append(label, go, note);
        // Letters typed here are not game keys. Escape and Tab still belong to the dialog.
        input.addEventListener('keydown', event => { if (event.key !== 'Escape' && event.key !== 'Tab') event.stopPropagation(); });
        input.addEventListener('input', () => { note.textContent = ''; });
        box.addEventListener('submit', event => {
            event.preventDefault();
            const wrong = onCode(input.value);
            if (wrong) { note.textContent = wrong; input.select(); input.focus({preventScroll: true}); }
        });
        return {element: box, tell(text) { note.textContent = text; }};
    }
    /* Letters typed on a map without the box: the first one that has no job there goes into it, and with it the ones right before it, which steered but begin the same word.
       hear() is asked about every key; true when the box has taken it. */
    function listener() {
        const JOBS = 'wasdzjm'; let run = '', last = 0;
        return function hear(event, field) {
            const letter = event.key; if (!field || field === document.activeElement || event.repeat || event.ctrlKey || event.metaKey || event.altKey || !/^[a-z]$/i.test(letter)) { if (!event.repeat) run = ''; return false; }
            const now = performance.now(); if (now - last > 900) run = ''; last = now; run += letter;
            if (JOBS.includes(letter.toLowerCase())) return false;
            event.preventDefault(); field.focus({preventScroll: true}); field.value = run; run = ''; field.dispatchEvent(new Event('input', {bubbles: true})); return true;
        };
    }
    return {create, form, listener, owner, moveSaved};
});
