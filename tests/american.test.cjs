/* Everything a player reads or hears is spelled the American way. Names in the code and comments may be as they are. */
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), PARTS = /\/\/.*$|\/\*[^]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/gm;
const BRITISH = /neighbour|colour|\bgrey|favourite|behaviour|\bcentre|theatre|moustache|\bmould|practis|dialogue|catalogue|cheque|pyjama|programme|whilst|\w+(?:n|l|r|g|t|m)is(?:e|ed|ing)\b(?<!promise|promised|promising|surprise|surprised|surprising|otherwise|premise|premised|noise)|\bmetres?\b|jewell|travell|cancell|\blearnt|\bdreamt|\bspelt|storey|licence|defence|\bcosy|\bmum\b|armour|honour|harbour|odour|rumour|vapour|humour|flavour|labour|parlour/i;

test('visible words are American', () => {
    const files = fs.readdirSync(path.join(root, 'js')).filter(name => /^(arcade|maze|pacman|shooter)[\w-]*\.js$/.test(name)), wrong = [];
    assert.ok(files.length > 40);
    for (const name of files) for (const [part] of fs.readFileSync(path.join(root, 'js', name), 'utf8').matchAll(PARTS)) {
        if (/^\/[/*]/.test(part) || /^'[\w./-]+'$/.test(part) && /[./-]/.test(part.slice(1, -1).replace(/\.$/, ''))) continue; // comments and file names
        if (part.startsWith('`#version ')) continue; // a drawing program for the graphics card
        const words = part.replace(/\$\{[^}]*\}/g, ' ').replace(/var\(--[\w-]+\)/g, ' '); // names of style values
        if (BRITISH.test(words)) wrong.push(`${name}: ${words.slice(0, 120)}`);
    }
    assert.deepEqual(wrong, []);
    for (const page of ['index.html', 'secret.html']) { const words = fs.readFileSync(path.join(root, page), 'utf8').replace(/<(script|style)[^]*?<\/\1>|<!--[^]*?-->/g, ''); assert.doesNotMatch(words, /neighbour|colour|\bgrey\b|favourite/i, page); }
});
