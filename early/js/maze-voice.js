/*
 * The one voice of aMAZEment: what is said after every level, and what comes back in the last fight. Edit the words here.
 * It is the last boss who speaks, from the first level on, and it is slowly losing the thread. Nothing in the game explains that.
 * Early lines are almost right. The plain result stands beside each line on the screen. Lines are kept by the level's name.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeVoice = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const AFTER = {
        'First Quarter': 'All collected. Nicely kept.',
        'Side Door': 'Every last one. How nice for us.',
        'Rent Day': 'He has moved out. He never moved in.',
        'Thin Ice': 'All picked up. Mind the step on your way in.',
        'No Skating': 'That is all of them. That is always all of them.',
        'Avalanche': 'It has melted. I felt that.',
        'Lights Out': 'All collected. I left a light on for you.',
        'Power Cut': 'I counted them in the dark. They counted back.',
        'Porch Light': 'It has flown home. This is its home.',
        'Night Shift': 'That makes twelve. It was twelve yesterday.',
        'Overtime': 'You are early. You are always this early.',
        'The Foreman': 'He may rest now. May I?',
        'Far Side': 'Did you hear them go in? I hear them all.',
        'Moonwalk': 'How light you are. How full.',
        'The Eclipse': 'Both of them. There were three.',
        'Clock Tower': 'Is it late? I do not mind late.',
        'Overwound': 'You said you would stay. Somebody said it.',
        'Closing Time': 'It is over. Do not get up.',
        'Soft Hours': 'Shh. It is not gone. It is resting.',
        'Deep Sleep': 'I had a dream that you were finished.',
        'Wide Awake': 'Nobody is asleep now. That is better. That is',
        'Wrong Way Home': 'You came back. I came back. One of us did.',
        'Nobody\u2019s Kitchen': 'There is soup. There was soup. Sit where I',
        'Welcome Back': 'He only wanted to stay. I only want to',
        'The Hum': 'I can hear you keeping them. Keep them. Keep',
        'All of It at Once': 'None of it is gone. I am not gone.',
        'Everything You Ate': 'There. That is what it meant.',
        'Overdrawn': 'Zero left. Zero left. Who is left?'
    };
    /* In the last fight the earlier lines come back, in small letters, and now it is clear who was speaking. */
    const BACK = {
        move: ['nicely kept. nicely kept.', 'mind the step on your way in.', 'how light you are. how full.'],
        lean: 'is it late? i do not mind late.',
        alone: ['you said you would stay. somebody said it.', 'i left a light on for you.', 'it is over. do not get up.'],
        blocked: ['there were three. there were always three.', 'they may rest now. may i?'],
        save: ['every last one. how nice for us.', 'that is always all of them.'],
        forgot: 'one of us came back. which one'
    };
    /* A maze, meant. One answer for each body it wears, and the last one at the turn. */
    const MEANT = ['a maze meant a way out.', 'a maze meant somebody who keeps you in.', 'a maze meant somebody who does not want to be left alone.', 'this is what a maze really meant.'];
    const WORN = [
        ['you were looking for the way out. here i am.', 'knock first.', 'everybody comes to the door in the end.'],
        ['you went left there. i kept that.', 'i know how you walk. i practiced.', 'this is yours. you dropped it. i dropped it.', 'in is only out, from here.'],
        ['yes. that part too.', 'it does not hurt. it is only where i was.', 'go on. i can still hear you.', 'is there any left?']
    ];
    return {AFTER, BACK, MEANT, WORN, after: stage => AFTER[stage.name] || stage.say || ''};
});
