/*
 * Level codes for both arcade games. Level select opens with the first three worlds; every later level has a code that opens
 * everything up to and including itself. A counted run shows the code of each level it reaches.
 * A place that no list names has a word of its own (x2), which opens nothing else.
 * The words are stored turned by 13 letters, only so that a glance at this file does not give them away.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ArcadeCodes = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const WORDS = {
        maze: {'4-1': 'GVZRPNEQ', '4-2': 'YHAPUOBK', '4-3': 'UNEQUNG', '5-1': 'ZBBACVR', '5-2': 'BARUBC', '5-3': 'FHAOYBPX', '6-1': 'PBTJURRY', '6-2': 'ZNVAFCEVAT', '6-3': 'YNFGPNYY', '7-1': 'JNEZZVYX', '7-2': 'FABBMR', '7-3': 'AVTUGYVTUG', '8-1': 'JRYPBZRZNG', '8-2': 'PBYQFGBIR', '8-3': 'FCNERXRL', '9-1': 'QVNYGBAR', '9-2': 'CYRNFRUBYQ', '9-3': 'JUBVFGUVF'},
        shooter: {'4-1': 'TERRAUBHFR', '4-2': 'GJBSYBJREF', '4-2+': 'ZNTABYVN', '4-B': 'VEVF', '5-1': 'FGNVEJRYY', '5-2': 'HCVFQBJA', '5-2+': 'JNYYSYBJRE', '5-3': 'ZBFNVP', '5-B': 'FGRRCYR', '6-1': 'ZVEEBERQ', '6-2': 'YRSGUNAQ', '6-2+': 'CVAUBYR', '6-B': 'FGVGPURF', '7-1': 'ARTNGVIR', '7-2': 'RZCGLSYBBE', '7-B': 'PHEGNVA', '7-F': 'JNXRHC', '8-1': 'QBBEORYY', '8-2': 'UNYYJNL', '8-3': 'RZCGLPUNVE', '8-B': 'UBHFRTHRFG', '9-1': 'NCCRGVMRE', '9-2': 'GUEBNG', '9-3': 'FRPBAQF', '9-B': 'NSGREJBEQ', '10-1': 'TENLFPNYR', '10-2': 'ERJVAQ', '10-3': 'GJBFGRC', '10-F': 'GRFGPNEQ'},
        x2: {x2: 'CNCREGHOR'}
    };
    const turn = word => word.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 52) % 26 + 65));
    const plain = text => String(text).toUpperCase().replace(/[^A-Z0-9]/g, '');

    /* `levels` are the ids in playing order. A level without a code is always open. */
    function create({game, levels, storage = () => window.localStorage}) {
        const words = WORDS[game], key = `arcadeCodes.${game}`;
        let reached = -1;
        try { reached = levels.indexOf(storage().getItem(key)); } catch (error) { /* blocked: the visit keeps it */ }
        return {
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
    function form(onCode) {
        const box = document.createElement('form'), label = document.createElement('label'), input = document.createElement('input'), go = document.createElement('button'), note = document.createElement('p');
        box.className = 'arcade-code'; label.textContent = 'Level code'; go.type = 'submit'; go.className = 'glass-btn'; go.textContent = 'Unlock'; note.setAttribute('role', 'status');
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
    return {create, form};
});
