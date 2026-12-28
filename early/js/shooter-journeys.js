/*
 * What is said between two worlds of Kaleidovoid, by whom, and in which voice. Every world has a half of its own here, and any two halves make
 * a flight, so the worlds may stand in any order (shooter-order.js) and nothing here has to change. A new world needs one entry in HALVES and one
 * in VOICES, and its wall and its thing in shooter-tunnels.js; tests/shooter-journey.test.cjs fails for a world without one.
 *     HALVES   k4c: {kind: 'screw', out: 'what one of them says as you leave', in: ['what one of them says as you come', 'what the crew answers', 'and back']}
 *     PAIRS    'w1>w2': ['tube', ['old', 'text'], ['crew', 'text'], ['new', 'text'], ['void', 'text']]     two that belong together have more to say
 * First the kind of tunnel: tube, hall, canyon, rip, screw or glass (KINDS in shooter-journey.js). flights() sees to it that none comes twice in a
 * row. 'tube back' runs back for a while, 'tube spat' throws the ship out too early; each is there once and stays a surprise.
 * old: a creature of the world behind; new: one of the world ahead; crew: whoever flies beside the ship, or the ship itself; void: the voice
 * from shooter-voice.js. Three to five lines, 12 to 20 seconds together. Nobody names a world, says what comes later or how much of it there is.
 * The void keeps quiet at first and speaks more often the deeper one gets; where two halves meet, flights() decides whether it does.
 * VOICES: a world's creature needs one under the world's id. material: the family of syllables (arcade-voices.js); pitch and range in semitones;
 * speed in letters a second; rhythm: even, ticks, drawl, hops, sighs, back. Two in one scene that would sound alike are moved apart by cast().
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-order.js'), require('./arcade-voices.js')); else root.ShooterJourneys = make(root.ShooterOrder, root.ArcadeVoices);
})(typeof self !== 'undefined' ? self : this, function (Order, Voices) {
    'use strict';
    const {ORDER} = Order, {min, max, floor} = Math;
    const PAIRS = {
        /* Everybody is kind, and one word off. */
        'w1>w2': ['tube', ['old', 'Going? The tide only just learned your name.'], ['crew', 'Hold on to something. Not to me.'], ['new', 'Tick. Somebody wind me. Tick. You will do.'], ['void', 'Mind the gap. It minds you.']],
        'w2>w3': ['screw', ['old', 'Take my key. I only ever turn left.'], ['new', 'Quiet, please. We are all reading you.'], ['crew', 'Is it a good part?'], ['new', 'You do not finish.']],
        'w3>w4': ['hall', ['old', 'I lost my page. You were on it.'], ['new', 'Mm. Five more minutes.'], ['crew', 'It has one eye open.'], ['new', 'That is how I sleep.']],
        'w4>w5': ['glass', ['old', 'Here. I kept one eye open for you.'], ['crew', 'What do I do with it?'], ['new', 'Mind the step. Mind the same step.'], ['new', 'Up is that way. And that way.']],
        /* It has been here before, and it is glad of the company. */
        'w5>w6': ['screw', ['old', 'I would wave, but I would go out.'], ['crew', 'Somebody has sewn this shut.'], ['new', 'Pull one thread. Go on. One.'], ['new', 'Thank you. Now I can wink.']],
        'w6>w7': ['rip', ['old', 'You have a loose end. No, do not look.'], ['new', 'We have met. You were facing the other way.'], ['crew', 'I was not.'], ['void', 'You were.']],
        'w7>w8': ['hall', ['crew', 'That was the end. I saw my name.'], ['void', 'Nobody reads the end.'], ['new', 'Sit down. You look like somebody who sits.'], ['crew', 'On you?']],
        'w8>w9': ['tube spat', ['old', 'You left me warm. Thank you.'], ['crew', 'Is this it? There is nothing here.'], ['void', 'Too soon. It has not chewed.'], ['new', 'There you are. Open wide. No, me.']],
        'w9>k3a': ['screw', ['old', 'You were delicious. Nearly.'], ['new', 'We close at six. It has been six for years.'], ['crew', 'Which side of the bars is this?'], ['new', 'The one with the better view.']],
        'k3a>k1a': ['canyon', ['old', 'Do you swim? I only brought the hat.'], ['new', 'No running. No splashing. No bottom.'], ['crew', 'No bottom?'], ['new', 'We gave up looking on Tuesday.']],
        'k1a>k2a': ['tube', ['old', 'You are all wrinkled. It suits you.'], ['crew', 'Something smells done.'], ['new', 'Not me! Not yet. How do I look?'], ['void', 'Lovely. Stay as you are.']],
        'k2a>k3b': ['glass', ['old', 'If they ask, I was never in the bowl.'], ['new', 'Stand still. You are nearly blue.'], ['crew', 'I was blue before.'], ['void', 'I wore blue once. They wanted it back.']],
        /* An evening of television, and nobody has to get up for it. */
        'k3b>w13': ['tube', ['old', 'You are smudged. No, I like it.'], ['new', 'Do stay tuned. You are on after the weather.'], ['crew', 'What is the weather?'], ['new', 'You. With sunny spells.']],
        'w13>k1b': ['glass', ['old', 'Good night! Leave the set warm for the next one.'], ['crew', 'There is wool in the aerial.'], ['new', 'So that is how they get the picture. We knit it.'], ['void', 'I watched all of it. Even the snow.']],
        /* It has lost things, and one of them may be you. */
        'k3b>k1b': ['hall', ['old', 'You are smudged. No, I like it.'], ['crew', 'There is wool in the engine.'], ['new', 'That is my cousin.'], ['void', 'Hold this end. I have the other.']],
        'k1b>w10': ['screw', ['old', 'It is cold out. Take my other half.'], ['new', 'Surprise! Oh. You saw us.'], ['crew', 'Whose birthday is it?'], ['void', 'I forgot. I have forgotten so many.']],
        'w10>k2c': ['tube back', ['old', 'One more slice for the road?'], ['new', 'Come in. This is the way out.'], ['old', 'One more slice for the road?'], ['crew', 'We did this part.'], ['new', 'Did you? Come in.']],
        'k2c>k4b': ['glass', ['old', 'Do not hug me near the umbrella.'], ['new', 'You are in my seat. We are all standing.'], ['crew', 'When does it leave?'], ['void', 'It left. You were so good about it.']],
        'k4b>k1c': ['hall', ['old', 'If it rains on you, that is from me.'], ['new', 'I am only good for one crossing.'], ['crew', 'Same here.'], ['void', 'I folded you myself. I think.']],
        'k4b>k3d': ['screw', ['old', 'We are late. Somebody has to do the sum.'], ['new', 'Did Lune Synth send you? You have not studied.'], ['crew', 'Is it hard?'], ['void', 'I was the part that did not come out even.']],
        'k3d>k1c': ['hall', ['old', 'Carry one for me. Any one.'], ['new', 'I was a page of sums. Look at me now.'], ['crew', 'You look like a boat.'], ['void', 'I folded you myself. I think.']],
        'k1c>k2b': ['canyon', ['old', 'I am soaked. It was worth it.'], ['new', 'Hold still. Somebody is cutting around you.'], ['crew', 'Around which of us?'], ['void', 'The piece in the middle is mine.']],
        'k2b>k4c': ['glass', ['old', 'Your sign is Careful. So is mine.'], ['new', 'Morning! Is it? You look well. Do you?'], ['crew', 'Fine, thank you. And you?'], ['void', 'Nobody ever asks me that.']],
        /* A counter that has reached its end, and does not mind. */
        'k2b>k5a': ['screw', ['old', 'Fold along the dotted line. No, not you.'], ['new', 'Welcome! You are visitor number 255.'], ['crew', 'And the one after me?'], ['new', 'Also the first.'], ['void', 'I was visitor nought.']],
        'k5a>k4c': ['glass', ['old', 'Take this one along. We had one too many.'], ['new', 'Lovely to meet you. Again. For the first time.'], ['crew', 'We have not met.'], ['new', 'Then we must do that, too.']],
        'k2b>k3e': ['tube', ['old', 'Your sign is Careful. So is mine.'], ['new', 'Move up. Everybody has to fit.'], ['crew', 'Who is everybody?'], ['void', 'All that was. I keep it folded.']],
        'k3e>k4c': ['screw', ['old', 'You are the last one out. Breathe in.'], ['new', 'Morning! Is it? You look well. Do you?'], ['crew', 'Fine, thank you. And you?'], ['void', 'Nobody ever asks me that.']],
        'k4c>k3c': ['hall', ['old', 'We must do this again. We will.'], ['crew', 'Everything is leaning.'], ['new', 'No. You are.'], ['void', 'I always thought it was me.']],
        /* It answers for everybody. */
        'k3c>k4a': ['canyon', ['old', 'You may go. I was about to sit there.'], ['new', 'Shh. The moss is on the last verse.'], ['crew', 'I do not know the words.'], ['void', 'There is only the one.']],
        'k4a>k4d': ['tube', ['old', 'Go in peace. Or in pieces.'], ['new', 'Nobody is in here. We checked. We are empty.'], ['crew', 'Then who said that?'], ['void', 'Leave a light on. I like to see you.']],
        'k4d>w11': ['hall', ['old', 'We only know the way in.'], ['new', 'Hold it. Hold it. You blinked.'], ['crew', 'I do not blink.'], ['void', 'I have every picture. I am in none of them.']],
        'w11>w12': ['glass', ['old', 'That one came out well. You are behind you.'], ['new', 'Which of you is talking?'], ['crew', 'Me.'], ['void', 'Me.'], ['new', 'Thank you both.']]
    };

    /* kind: the tunnel this world likes best. in: the creature, the crew, and then by turns. */
    const HALVES = {
        w1: {kind: 'tube', out: 'Going? The tide only just learned your name.', in: ['Shoes off, please. You are standing on the moon.', 'Which one?', 'The wet one.']},
        w2: {kind: 'screw', out: 'Take my key. I only ever turn left.', in: ['Tick. Somebody wind me. Tick. You will do.', 'Clockwise?', 'Surprise me.']},
        w3: {kind: 'hall', out: 'I lost my page. You were on it.', in: ['Quiet, please. We are all reading you.', 'Is it a good part?']},
        w4: {kind: 'glass', out: 'Here. I kept one eye open for you.', in: ['Mm. Five more minutes.', 'It has one eye open.', 'That is how I sleep.']},
        w5: {kind: 'glass', out: 'I would wave, but I would go out.', in: ['Mind the step. Mind the same step.', 'We are flying.', 'Then mind the ceiling.']},
        w6: {kind: 'screw', out: 'You have a loose end. No, do not look.', in: ['Pull one thread. Go on. One.', 'Somebody has sewn this shut.', 'Yes. Me. From inside.']},
        w7: {kind: 'canyon', out: 'I will leave my light on. It takes years to go out.', in: ['We have met. You were facing the other way.', 'I was not.']},
        w8: {kind: 'hall', out: 'You left me warm. Thank you.', in: ['Sit down. You look like somebody who sits.', 'On you?']},
        w9: {kind: 'tube', out: 'You were delicious. Nearly.', in: ['There you are. Open wide. No, me.', 'I only came to look.']},
        k3a: {kind: 'screw', out: 'I would come along, but I only packed the hat.', in: ['We close at six. It has been six for years.', 'Which side of the bars is this?', 'The one with the better view.']},
        k1a: {kind: 'canyon', out: 'You are all wrinkled. It suits you.', in: ['No running. No splashing. No bottom.', 'No bottom?']},
        k2a: {kind: 'tube', out: 'If they ask, I was never in the bowl.', in: ['Not me! Not yet. How do I look?', 'Sunny.', 'On which side?']},
        k3b: {kind: 'glass', out: 'You are smudged. No, I like it.', in: ['Stand still. You are nearly blue.', 'I was blue before.']},
        w13: {kind: 'tube', out: 'Good night! Leave the set warm for the next one.', in: ['Do stay tuned. You are on after the weather.', 'What is the weather?', 'You. With sunny spells.']},
        k1b: {kind: 'hall', out: 'It is cold out. Take my other half.', in: ['Mind the yarn. That is my cousin.', 'Which end?', 'The one that says hello.']},
        w10: {kind: 'screw', out: 'One more slice for the road?', in: ['Surprise! Oh. You saw us.', 'Whose birthday is it?', 'Whoever comes in next.']},
        k2c: {kind: 'tube', out: 'Hug me goodbye. Gently. Gently!', in: ['Come in. This is the way out.', 'Then I am leaving?', 'You have only just left!']},
        k4b: {kind: 'glass', out: 'You go ahead. We are all still queuing to wave.', in: ['You are in my seat. We are all standing.', 'When does it leave?']},
        k3d: {kind: 'screw', out: 'Carry one for me. Any one.', in: ['Did Lune Synth send you? You have not studied.', 'Is it hard?']},
        k1c: {kind: 'hall', out: 'I am soaked. It was worth it.', in: ['I was a shopping list. Look at me now.', 'You look like a boat.', 'With eggs.']},
        k2b: {kind: 'canyon', out: 'Your sign is Careful. So is mine.', in: ['Hold still. Somebody is cutting around you.', 'Around which of us?']},
        k3e: {kind: 'tube', out: 'You are the last one out. Breathe in.', in: ['Move up. Everybody has to fit.', 'Who is everybody?']},
        k5a: {kind: 'screw', out: 'Take this one along. We had one too many.', in: ['Welcome! You are visitor number 255.', 'And the one after me?', 'Also the first.']},
        k4c: {kind: 'screw', out: 'We must do this again. We will.', in: ['Morning! Is it? You look well. Do you?', 'Fine, thank you. And you?']},
        k3c: {kind: 'hall', out: 'You may go. I was about to sit there.', in: ['I am perfectly straight. You are leaning.', 'I lean when I fly.', 'So does the wall, I hear.']},
        k4a: {kind: 'canyon', out: 'Go in peace. Or in pieces.', in: ['Shh. The moss is on the last verse.', 'I do not know the words.', 'Nobody does. Hum.']},
        k4d: {kind: 'tube', out: 'Come back soon. We only know the way in.', in: ['Nobody is in here. We checked. We are empty.', 'Then who said that?']},
        w11: {kind: 'hall', out: 'That one came out well. You are behind you.', in: ['Hold it. Hold it. You blinked.', 'I do not blink.']},
        w12: {kind: 'glass', out: 'I stop here. One of me.', in: ['Which of you is talking?', 'This one.', 'Thank you both.']}
    };
    /* What the void says where two halves meet: at first it is only glad of the company, later it answers for everybody. */
    const VOID = [
        ['Do come through. I tidied a little.', 'I like the way you go around things.'],
        ['I had a door like that once. It was very kind to me.', 'I keep a chair for everyone. They are good chairs.', 'Was it always this way? I like it better this way.'],
        ['I know that voice. I think it is one of mine.', 'I tried that shape on. It was a little tight.', 'You always come from the front. That is so brave.', 'It is nice to be looked for.']
    ];
    const COMMON = ['tube', 'screw', 'hall', 'glass', 'canyon'];

    const v = (material, pitch, range, speed, rhythm) => ({material, pitch, range, speed, rhythm});
    const VOICES = {
        void: v('backward', -14, 2, 24, 'back'),
        w1: v('wet', 7, 5, 36, 'hops'), w2: v('spring', 4, 1, 32, 'ticks'), w3: v('paper', -3, 2, 30, 'even'), w4: v('breath', 5, 4, 24, 'sighs'), w5: v('wax', 0, 3, 28, 'drawl'),
        w6: v('string', 8, 7, 34, 'hops'), w7: v('hum', -4, 1, 26, 'drawl'), w8: v('wood', -5, 2, 26, 'sighs'), w9: v('bone', 2, 5, 34, 'ticks'),
        k3a: v('squeak', 6, 4, 34, 'even'), k1a: v('bubble', 0, 6, 32, 'hops'), k2a: v('shell', 9, 6, 38, 'hops'), k3b: v('squelch', 1, 3, 30, 'drawl'), k1b: v('wool', -2, 3, 30, 'even'),
        w10: v('kazoo', 7, 7, 38, 'hops'), k2c: v('rubber', 5, 8, 34, 'hops'), k4b: v('cloth', -1, 2, 32, 'ticks'), k1c: v('paper', 5, 5, 34, 'hops'), k2b: v('paper', -6, 2, 28, 'ticks'),
        k4c: v('leaves', 2, 6, 36, 'even'), k3c: v('purr', -7, 2, 24, 'drawl'), k3d: v('chalk', 3, 2, 32, 'ticks'), k3e: v('gravel', -10, 3, 26, 'sighs'), k4a: v('pipe', 4, 3, 26, 'sighs'), k4d: v('leather', -8, 2, 28, 'ticks'),
        w11: v('shutter', 0, 1, 32, 'ticks'), w12: v('glass', 10, 5, 34, 'even'), w13: v('aerial', -2, 4, 30, 'drawl'), k5a: v('chip', 6, 7, 38, 'ticks')
    };
    /* Who flies with the ship. Two that were fused take turns; a double is one of them, deeper. */
    const CREW = {
        own: v('radio', 0, 2, 34, 'even'), star: v('chime', 9, 6, 36, 'hops'), crab: v('claws', -1, 3, 34, 'ticks'), book: v('cover', -6, 2, 28, 'sighs'),
        moth: v('silk', 8, 5, 34, 'hops'), bell: v('bell', 4, 3, 28, 'drawl'), ring: v('hoop', 2, 7, 30, 'even')
    };
    function crewVoice(id) {
        const [a, b] = id.split('+'), one = CREW[a], two = b && CREW[b]; if (!two) return one || CREW.own;
        return a === b ? {...one, pitch: one.pitch - 5} : {material: [one.material, two.material], pitch: Math.round((one.pitch + two.pitch) / 2), range: Math.max(one.range, two.range), speed: Math.round((one.speed + two.speed) / 2), rhythm: two.rhythm};
    }
    const voiceOf = (speaker, crew = 'own') => speaker === 'crew' ? crewVoice(crew) : VOICES[speaker];

    /* All flights of an order, one after the other: {id, from, to, kind, trick, eye, lines: [{who, text, speaker}]}. eye: somebody looks through the
       wall in every fifth, on the right (1) or the left (-1). */
    const tables = new Map();
    function flights(order = ORDER) {
        const key = order.join(); if (tables.has(key)) return tables.get(key);
        const pairs = order.slice(1).map((to, i) => [order[i], to]), kindOf = i => pairs[i] && PAIRS[pairs[i].join('>')]?.[0].split(' ')[0], used = [0, 0, 0], list = []; let before = '', due = 0;
        pairs.forEach(([from, to], i) => {
            const own = PAIRS[`${from}>${to}`], deep = pairs.length > 1 ? i / (pairs.length - 1) : 0; due = max(-1, due + .2 + .7 * deep);
            let way, lines;
            if (own) { [way, ...lines] = own; if (way === before) way = other(from, to, before, kindOf(i + 1)); }
            else {
                way = other(from, to, before, kindOf(i + 1)); lines = halves(from, to);
                if (due >= 1) { const third = min(2, floor(deep * 3)), pool = VOID[third]; if (used[third] < pool.length) lines = [...lines.slice(0, 3), ['void', pool[used[third]++]]]; }
            }
            if (lines.some(([who]) => who === 'void')) due -= 1;
            const flight = entry(from, to, way, lines); if (i % 5 === 3 && !flight.trick) flight.eye = i & 1 ? 1 : -1; before = flight.kind; list.push(flight);
        });
        if (tables.size > 8) tables.clear(); tables.set(key, list); return list;
    }
    /* A tunnel that is neither the last one nor the next one. */
    const other = (from, to, ...not) => [HALVES[to]?.kind, HALVES[from]?.kind, ...COMMON].find(kind => kind && !not.includes(kind));
    const halves = (from, to) => [...(HALVES[from] ? [['old', HALVES[from].out]] : []), ...(HALVES[to]?.in || []).map((text, i) => [i & 1 ? 'crew' : 'new', text])];
    function entry(from, to, way, lines) {
        const [kind, trick = ''] = way.split(' ');
        return {id: `${from}>${to}`, from, to, kind, trick, lines: lines.map(([who, text]) => ({who, text, speaker: who === 'old' ? from : who === 'new' ? to : who}))};
    }
    /* The flight between two worlds: as the order has it, or, for two that are no neighbors, made of their halves. Null where a world has none. */
    function get(from, to, order = ORDER) {
        const known = flights(order).find(f => f.from === from && f.to === to), way = PAIRS[`${from}>${to}`], made = known || (way ? entry(from, to, way[0], way.slice(1)) : entry(from, to, other(from, to), halves(from, to)));
        return way || HALVES[from] && HALVES[to] ? made : null;
    }
    /* The voice for each line, for a crew of these fighters, who take turns. Whoever would sound like somebody before them speaks higher or lower. */
    function cast({lines}, crew = []) {
        const heard = Voices?.heard || (v => v), all = v => Array.isArray(v.material) ? [heard(v, 0), heard(v, 1)] : [heard(v)], alike = (a, b) => all(a).some(x => all(b).some(y => x.material === y.material && Math.abs(x.pitch - y.pitch) < 4)), there = new Map(); let nth = 0;
        return lines.map(({who, speaker}) => {
            const id = who === 'crew' && crew.length ? crew[nth++ % crew.length] : 'own', key = who === 'crew' ? `crew ${id}` : speaker; if (there.has(key)) return there.get(key);
            const plain = voiceOf(speaker, id), others = [...there.values()], voice = [0, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10].map(by => by ? {...plain, pitch: plain.pitch + by} : plain).find(v => !others.some(o => alike(o, v))) || plain;
            there.set(key, voice); return voice;
        });
    }
    return {PAIRS, HALVES, VOID, VOICES, CREW, voiceOf, flights, get, cast};
});
