/*
 * Luna, the tutor of Lune Synth, drops by between games: on the level map, after a loss, after a boss, at the end.
 * A game calls ArcadeLuna.visit(host, game, place, options) once its own buttons are on the screen. The card goes in
 * last, never takes the focus and never covers anything. Portraits: tools/luna-portraits.py.
 */
(function (make) {
    'use strict';
    if (typeof module === 'object' && module.exports) module.exports = make(null);
    else window.ArcadeLuna = make(document.currentScript.src);
})(function (here) {
    'use strict';

    const LINES = {
        amazement: {
            map: [
                ['thinking', 'I keep looking at that question mark. I have three guesses.', '?'],
                ['thinking', 'Mazes are like hard problems. Walk the edges first.'],
                ['thinking', 'If I drew this one on paper, where would you start?'],
                ['curious', 'Take one you like. I like the ones that scare me a little.']
            ],
            lost: [
                ['encourage', 'That one was close. I go over things until they stick, too.'],
                ['curious', 'You found out where that corner goes. That counts.'],
                ['encourage', 'Shake it off, ears first. That is how I do it.'],
                ['curious', 'Did you see which way they turned? I think there is a pattern.'],
                ['encourage', 'A wrong turn is still a turn you know now.'],
                ['encourage', 'I would sit down too. For a minute. Then one more.'],
                ['curious', 'Which part was hard? Start there, while it is still fresh.']
            ],
            boss: [
                ['celebrate', 'You did it! I barked. Nobody heard me in the helmet.'],
                ['delighted', 'I had my paws over my eyes. Then I peeked. Well done!'],
                ['celebrate', 'Both paws up for that one!']
            ],
            ending: [
                ['delighted', 'You walked every street. I would like to hear all about it.'],
                ['celebrate', 'All the way home! My tail is hitting the suit.'],
                ['laughing', 'You know this town better than the people who live here.']
            ]
        },
        kaleidovoid: {
            map: [
                ['thinking', 'I have been to space. Not to wherever that is, though.', '?'],
                ['thinking', 'So many skies. Which one would you study first?'],
                ['thinking', 'Hm. Squares are fights. Diamonds, I think, are dances.'],
                ['curious', 'You may start anywhere on this map. I like that about it.']
            ],
            lost: [
                ['encourage', 'You flew well. The sky was just very full.'],
                ['curious', 'What got you, the first bullet or the one behind it?'],
                ['encourage', 'I have bumped my helmet on plenty. It gets easier.'],
                ['curious', 'They fly in the same way every time. I took notes.'],
                ['encourage', 'Breathe out. Small moves. You have this.'],
                ['encourage', 'Every try, you see a little more of it. I noticed.'],
                ['curious', 'That was a tricky one. Want to look at it again with me?']
            ],
            boss: [
                ['celebrate', 'It is gone! I am floating. More than usual.'],
                ['delighted', 'You watched first and then you knew. I love that part.'],
                ['celebrate', 'Paws up! That was some flying.']
            ],
            ending: [
                ['delighted', 'You came back! I left the porch light on.'],
                ['laughing', 'All that sky, and you flew through it. I am so proud.'],
                ['celebrate', 'What a trip! Tell me the strangest part.']
            ]
        }
    };
    /* One plain line about what she does the rest of the day. */
    const ABOUT = ['I\u2019m the tutor in Lune Synth, a learning app.', 'In Lune Synth you do the work, scan it in and get feedback that helps.', 'Lune Synth is a learning app, Pre-K through PhD.'];
    const SOON = 'Lune Synth is a learning app, coming soon to the App Store and Google Play.';
    const SITE = 'https://lunesynth.com/';

    const address = (game, place) => `${SITE}?utm_source=griffinrutherford.com&utm_medium=game&utm_campaign=${game}&utm_content=${place}`;

    /* A line for the moment, and never the one that was there a moment ago. A line marked '?' needs a question mark on the map. */
    const said = {};
    function pick(game, place, {mystery = true, random = Math.random} = {}) {
        const key = `${game} ${place}`, fresh = LINES[game][place].filter(line => line !== said[key] && (mystery || line[2] !== '?'));
        return said[key] = fresh[Math.floor(random() * fresh.length)];
    }

    /* ---------- The card ---------- */

    const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; };

    /* One pixel of hers is a whole number of the screen's. */
    let card = null, visits = 0;
    function size() {
        if (!card?.isConnected) return;
        const ratio = window.devicePixelRatio || 1, host = card.parentElement;
        const scale = by => card.style.setProperty('--luna-pixel', `${Math.max(1, Math.round(by * ratio)) / ratio}px`);
        scale(1); card.style.setProperty('--luna-small', card.style.getPropertyValue('--luna-pixel')); // the drawn menus keep her this size
        const room = host.clientWidth, over = () => card.scrollWidth > card.clientWidth + 1; // the letters are 1.3 to 2 pixels a dot, by the screen
        card.classList.toggle('is-narrow', room < 450); card.classList.toggle('is-slim', room < 270);
        for (const name of ['is-narrow', 'is-slim']) if (over()) card.classList.add(name);
        if (!card.classList.contains('may-grow') || room < 500) return;
        scale(2);
        const link = card.lastElementChild;
        if (host.scrollHeight > host.clientHeight + 1 || link.scrollWidth > link.clientWidth || over()) scale(1);
    }
    if (here) addEventListener('resize', size);

    /* Rest 0, blink 1, ear 2, wave 3, and how long. She stops when nobody can see her. */
    const LIFE = [[0, 500], [3, 280], [0, 280], [3, 280], [0, 1900], [1, 140], [0, 1200], [2, 160], [0, 160], [2, 160], [0, 2400], [1, 140], [0, 1600]];
    function live(face, at = 0) {
        if (!face.getClientRects().length || matchMedia('(prefers-reduced-motion: reduce)').matches) { face.dataset.frame = 0; return; }
        const [frame, time] = LIFE[at % LIFE.length];
        face.dataset.frame = frame; setTimeout(live, time, face, at + 1);
    }

    function link(game, place) {
        const a = el('a', 'luna-link');
        a.href = address(game, place); a.target = '_blank'; a.rel = 'noopener';
        a.tabIndex = 0; a.setAttribute('tabindex', '0'); // the games' own Tab loop looks for it
        a.append(el('b', '', 'Visit Lune Synth'), el('span', '', 'lunesynth.com'), el('span', 'visually-hidden', ' (opens in a new tab)'));
        return a;
    }

    /* place: map, lost, boss, ending, title, or nothing for a screen without her. options.grow: she may stand twice as large where there is room;
       options.columns: the host is a grid, and she fills the rest of its last row. */
    function visit(host, game, place, {grow = false, columns = 0} = {}) {
        host.querySelector('.luna-card')?.remove(); card = null;
        if (!place) return;
        const quiet = place === 'title', [mood, words] = quiet ? ['attentive'] : pick(game, place, {mystery: !!host.querySelector('.maze-world.is-locked, .kv-map > .is-locked')});
        card = el('aside', `luna-card is-${place}${grow ? ' may-grow' : ''}`);
        card.setAttribute('aria-label', 'Luna from Lune Synth');
        const face = el('span', 'luna-face'); face.dataset.mood = mood; face.setAttribute('aria-hidden', 'true');
        face.style.backgroundImage = `url("${new URL(`../images/arcade/luna-${mood}.png?v=1`, here).href}")`;
        card.append(face);
        if (!quiet) {
            card.append(el('p', 'luna-says', words), el('p', 'luna-about', place === 'ending' ? SOON : ABOUT[visits++ % ABOUT.length]));
        }
        if (columns) card.style.setProperty('--luna-span', columns - host.children.length % columns); // what is left of the row
        card.append(link(game, place)); host.append(card); size(); live(face);
    }

    return {visit, pick, address, LINES, ABOUT: [...ABOUT, SOON]};
});
