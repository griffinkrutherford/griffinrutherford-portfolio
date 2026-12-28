/*
 * The words after each stage of Kaleidovoid. One voice says them all, from the first stage to the last, and it is never
 * explained; in the second half of the last fight its lines come back (BACK), and then one can guess who it was.
 * Edit freely: one short line a stage, up to about 34 letters. The real result stands beside it, in plain words (shooter.js).
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(require('./shooter-k1-stages.js'), require('./shooter-k2-stages.js'), require('./shooter-k5-stages.js'), require('./shooter-k3.js')); else root.ShooterVoice = make(root.ShooterK1Stages, root.ShooterK2Stages, root.ShooterK5Stages, root.ShooterK3);
})(typeof self !== 'undefined' ? self : this, function (k1, k2, k5, k3) {
    'use strict';

    const LINES = {
        /* Cheerful, and one word off. */
        '1-1': 'Well done, everyone.', '1-2': 'Lovely. Stay as you were.', '1-2+': 'So high up. Lovely.', '1-3': 'We all clapped.', '1-B': 'It is gone.',
        '2-1': 'Good. That was the first one.', '2-2': 'Right on time. It is late.', '2-2+': 'Not too tight, I hope.', '2-B': 'It is gone, too.',
        '3-1': 'A nice quiet evening for it.', '3-2': 'What a pair you all make.', '3-3': 'Leave it. I will tidy later.', '3-B': 'All gone. More after this.',
        /* It counts, it repeats itself, it remembers. It is very glad. */
        '4-1': 'That makes nine. Or four.', '4-2': 'You did this one last time, too.', '4-2+': 'Were you always this far away?', '4-B': 'It is gone. I counted.',
        '5-1': 'Well done, everyone. Well done.', '5-2': 'Do you like it here?', '5-2+': 'I kept your place. Which was it?', '5-3': 'We all clapped. Did you hear?', '5-B': 'Gone. I counted again.',
        '6-1': 'You waved. I saw you wave.', '6-2': 'I am so glad it is you.', '6-2+': 'You came back by the same hole.', '6-B': 'It was gone before you came.',
        '7-1': 'You are not tired. Are you?', '7-2': 'I clapped.', '7-B': 'Is it gone?', '7-F': 'All gone. You can go home. Can you?',
        /* It loses the ends of things. */
        '8-1': 'Good. You are still', '8-2': 'It is not late. It is not', '8-3': 'Who was sitting there? I was.', '8-B': 'It is not gone.',
        '9-1': 'What did I say? Lovely, I said.', '9-2': 'Stay as you were. Stay as', '9-3': 'Somebody clapped.', '9-B': 'Gone is only a word.',
        ...k1.LINES, ...k2.LINES, ...k5.LINES,
        /* It answers itself, and takes the player for itself. */
        '10-1': 'Is this mine? It is yours. Thank you.', '10-2': 'I remember being you.', '10-3': 'There was a chair for me.', '10-B': 'Nobody is gone. Sit down.',
        '11-1': 'Which one is me?', '11-2': 'I have not moved. Have I moved?', '11-3': 'When? Now. When?', '11-B': 'You are gone. No. There you are.',
        '12-1': 'We are doing so well, I', '12-2': 'I missed. You missed. I miss', '12-3': 'We both clapped. It was me.', '12-B': 'One of us is not gone.', '12-F': 'There. You found the middle.',
        'k4a-1': 'Sing up. I know this one.', 'k4a-2': 'I let it grow. Was that wrong?', 'k4a-3': 'I picked you some. They were me.', 'k4a-B': 'It is not gone. It is in flower.', 'k4b-1': 'You are early. You are late. Same.', 'k4b-2': 'I waved to you from every one of them.', 'k4b-3': 'Shh. One of them is dreaming you.', 'k4b-B': 'That was platform four of three.', 'k4c-1': 'How is your mother? How is mine?', 'k4c-2': 'We talked for years. Remember?', 'k4c-3': 'They wave at me too. I wave back.', 'k4c-B': 'Oh, and one more thing. Oh, and one.', 'k4d-1': 'Do you mind the dark? It minds you.', 'k4d-2': 'I counted the stairs. One was new.', 'k4d-3': 'Found you. Now you look for me.', 'k4d-B': 'It was only a coat. It said so.',
        '13-1': 'That was today. Same time tomorrow?', '13-2': 'Nothing was on. I watched all of it.', '13-3': 'Take a bow. No, the other way round.',
        /* On a day out it is only happy. Mostly. */
        bonus1: 'Such pretty lights. All for us.', bonus2: 'You may have mine as well.', bonus3: 'Once more round? Once more.', bonus4: 'I can see you from both sides.', bonus5: 'Everybody looked up. Did you?',
        '13-F': 'Good night, everyone.', '13-F kept': 'Oh. Is it morning?'
    };
    /* What comes back after the turn, by the lists of shooter-last.js. Only letters the pixel font has. */
    const BACK = {
        start: ['I AM NOT GONE'],
        near: ['LOVELY LOVELY', 'I COUNTED YOU'], thin: ['DO YOU LIKE IT HERE', 'I KEPT YOUR PLACE', 'I AM SO GLAD IT IS YOU'],
        closing: ['STAY AS YOU WERE', 'SIT DOWN'], lost: ['IS IT GONE?', 'WERE YOU ALWAYS THIS FAR AWAY'],
        loud: ['DID YOU HEAR ME CLAP', 'WHAT DID I SAY'], shut: ['IF I STOP TALKING IS IT', 'IT WAS ME'],
        picture: ['ALL GONE. MORE AFTER THIS', 'I HAVE NOT MOVED', 'WELL DONE EVERYONE'], dot: ['WAS IT ME?']
    };
    Object.assign(LINES, k3.LINES);
    return {LINES, BACK, after: (id, outcome) => LINES[outcome === 'kept' ? `${id} kept` : id] || ''};
});
