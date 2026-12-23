/*
 * The rules of 9-3. Everything the runner ever ate is still in there, and it has been watching from the inside.
 * It cannot be bitten and it cannot win: here nobody runs out of lives. There are three things to do, and none of them is fighting:
 *   1. hold still, until it doubts that you were ever there       (stand against a wall and touch nothing)
 *   2. ask for help, from everybody you ever bit                  (Pause has a new button)
 *   3. take its name away                                         (erase the initials faster than it can write them)
 * Pure logic. js/maze-finale-view.js draws it, js/pacman.js passes on the button presses.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.MazeFinale = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const STILL = [4.5, 5.5, 7], NAME = 'YOU', INK = 3, HINTS = [20, 40, 60];
    /* Who comes when you call, what they say, and how much it hurts. look: a ghost, or a boss from 10 up. */
    const CALLS = [
        {who: [0], name: 'Cinder', line: '\u201cYou again. You snapped at me on the very first street.\u201d A long breath. \u201cWhere are you?\u201d', hurt: 5},
        {who: [1], name: 'Violet', line: '\u201cI was four tiles ahead of you. I always am. I already have my coat on.\u201d', hurt: 8},
        {who: [2, 3], name: 'Minty and Custard', line: '\u201cIs it scary?\u201d Custard asks. You say yes. \u201cAll right,\u201d says Custard. \u201cHold the line.\u201d', hurt: 12},
        {who: [10], name: 'The Landlord', line: '\u201cYour deposit. Yes. I still have it. I was always going to give it back.\u201d A door closes. \u201cI will bring it.\u201d', hurt: 17},
        {who: [11, 12, 13], name: 'Avalanche, the Mothership and the Foreman', line: '\u201cWe share a flat now. It is cold, and dark, and very loud. We were only waiting for somebody to ring.\u201d', hurt: 24},
        {who: [14, 15, 16, 17], name: 'everybody else', line: 'Nobody says hello. You can hear shoes, and a clock, and somebody waking up. \u201cWe are outside,\u201d they say. \u201cAll of us. Open the door.\u201d', hurt: 34}
    ];
    const WORDS = {
        hello: 'hello. you have saved up so much of me.', move: ['please keep moving. i like to watch you.', 'do not stop. i would lose my place.'],
        lean: ['where', 'is somebody there?', 'i can hear you being quiet.'], bluff: ['', 'there you are.', 'i see you. i do. say something.'],
        doubt: ['i thought i saw somebody.', 'was i alone the whole time?', 'then who has been collecting?'],
        caught: ['oh. there you are.', 'you are worth the same every time.', 'again, please.', 'you can not be spent. isn\u2019t that nice?'],
        wake: 'i remember you now. all of you.', alone: ['nobody is coming. i asked them.', 'please do not pause. i would have to be alone.', 'there is no one to call. do not look.'],
        help: ['who is that? i did not pocket that.', 'they are outside. tell them you are not home.', 'that is not fair. there were always only you.', 'why do they stand in front of you?', 'please. it is loud.', 'i was going to be everybody.'],
        blocked: ['move, please.', 'you are in the way.', 'they will leave too.'],
        name: 'it is my game now. i will just sign.', save: ['thank you for playing.', 'i did very well.'], forgot: ['there was one more. was there one more?', 'it was short. i know it was short.', 'who'], none: ''
    };
    const TIPS = [
        ['Its eyes only follow you while you move.', 'Stop against a wall, and it loses you.', 'Stand against a wall. Press nothing for a few seconds, whatever it says.'],
        ['It is afraid of the Pause button.', 'Pause, and see who you could call.', 'Press Pause, then \u201cCall someone\u201d. Do it again until everybody is here.'],
        ['Initials can be erased.', 'Erase faster than it writes.', 'Press Backspace, or the Erase button, again and again until no letter is left.']
    ];

    function begin(game) {
        if (game.finale) return;
        const f = game.finale = {
            phase: 1, clock: 0, stuck: 0, told: 0, notice: 0, doubt: 0, still: 0, pieces: 0, touched: 0, bluffed: false, spoke: -9,
            lives: game.lives, eaten: 0, strike: 8, period: 8, calls: 0, arriving: 0, friends: [], hurt: 0,
            ink: [0, 0, 0], known: NAME.length, pen: 1.6, saved: 0, whole: 0, gone: 0
        };
        f.call = () => call(game); f.erase = slot => erase(game, slot);
        f.next = () => f.phase === 2 && f.arriving <= 0 ? CALLS[f.calls] || null : null;
    }
    const say = (game, text) => { game.finale.spoke = game.finale.clock; game.emit('say', {text}); };
    const oneOf = (list, n) => list[n % list.length];
    const progress = f => { f.stuck = 0; f.told = 0; };
    const itself = game => game.ghosts.find(g => g.boss);

    /* Nobody loses here. It puts you back, and the counter forgets where it was. */
    function swallow(game) {
        const f = game.finale;
        f.lives--; f.notice = f.doubt = f.still = 0; f.bluffed = false; f.strike = f.period;
        game.emit('swallowed', {t: game.pac.t});
        Object.assign(game.pac, {t: game.maze.start, p: 0, moving: false});
        game.freeze = game.quick ? 0 : 0.7;
        say(game, oneOf(WORDS.caught, f.eaten++));
    }

    function holdStill(game, dt) {
        const f = game.finale, {pac} = game;
        f.touched = Math.max(0, f.touched - dt);
        if (pac.moving || f.touched > 0) {
            if (f.doubt > 0.5) { swallow(game); return; }
            if (f.doubt > 0) f.notice = Math.min(0.9, f.notice + 0.12);
            f.doubt = f.still = 0; f.bluffed = false;
            f.notice += dt * game.rules.ghostSpeed[0] / 6.7 / (8 - f.pieces);
            if (f.clock - f.spoke > 7) say(game, oneOf(WORDS.move, Math.floor(f.clock / 7)));
            if (f.notice >= 1) swallow(game);
            return;
        }
        const before = f.doubt;
        f.still += dt; f.notice = Math.max(0, f.notice - dt / 1.6); f.doubt += dt / STILL[f.pieces];
        if (before < 0.22 && f.doubt >= 0.22) say(game, WORDS.lean[f.pieces]);
        if (f.doubt >= 0.62 && !f.bluffed) { f.bluffed = true; if (WORDS.bluff[f.pieces]) { say(game, WORDS.bluff[f.pieces]); game.emit('bluff'); } }
        if (f.doubt < 1) return;
        say(game, WORDS.doubt[f.pieces]);
        f.pieces++; f.doubt = f.notice = f.still = 0; f.bluffed = false; progress(f);
        game.emit('doubt', {n: f.pieces});
        if (f.pieces === STILL.length) { next(game); say(game, WORDS.wake); }
    }

    function next(game) {
        const f = game.finale;
        f.phase++; f.clock = 0; f.spoke = 0; f.notice = 0; progress(f);
        game.hurtBoss(itself(game));
        if (game.state === 'play') game.emit('phase', {n: f.phase});
    }

    function askForHelp(game, dt) {
        const f = game.finale;
        for (const friend of f.friends) { friend.age += dt; friend.hit = Math.max(0, friend.hit - dt); }
        if (f.arriving > 0) {
            if ((f.arriving -= dt) > 0) return;
            const n = f.calls - 1;
            f.arriving = 0; f.hurt += CALLS[n].hurt; f.strike = f.period = 9; progress(f);
            game.addScore(500 * f.calls); game.emit('helped', {n, points: 500 * f.calls, t: game.pac.t}); say(game, WORDS.help[n]);
            if (f.calls === CALLS.length) { next(game); say(game, WORDS.name); }
            return;
        }
        if (f.clock - f.spoke > 6.5) say(game, f.calls ? oneOf(WORDS.blocked, Math.floor(f.clock)) : oneOf(WORDS.alone, 1 + Math.floor(f.clock / 6.5)));
        f.strike -= dt; f.notice = 1 - Math.max(0, f.strike) / f.period;
        if (f.strike > 0) return;
        if (!f.friends.length) { swallow(game); return; }
        f.strike = f.period; f.notice = 0;
        for (const friend of f.friends) friend.hit = 1.2;
        game.emit('blocked', {t: game.pac.t}); say(game, oneOf(WORDS.blocked, f.eaten++));
    }
    /* The Pause screen's new button. Returns who answered. */
    function call(game) {
        const f = game.finale, answer = f.next();
        if (!answer) return null;
        for (const look of answer.who) f.friends.push({look, place: f.friends.length, age: 0, hit: 0});
        f.calls++; f.arriving = 3.4; progress(f);
        game.emit('called', {n: f.calls});
        return answer;
    }

    /* It writes a little ink at a time and you rub out a little at a time. Every time the name is gone, it comes back a letter shorter. */
    function signing(game, dt) {
        const f = game.finale;
        if (f.known === 0) { if ((f.gone += dt) > 3.2) { f.phase = 4; game.hurtBoss(itself(game)); } return; }
        if ((f.pen -= dt) <= 0) {
            const mercy = 1 + Math.floor(f.stuck / 15) * 0.35, slot = f.ink.findIndex((ink, i) => i < f.known && ink < INK);
            f.pen = [0.32, 0.42, 0.55][f.known - 1] * mercy;
            if (slot >= 0) { f.ink[slot]++; if (f.ink[slot] === 1) game.emit('letter', {n: slot}); }
        }
        f.whole = f.ink.every((ink, i) => i >= f.known || ink === INK) ? f.whole + dt : 0;
        if (f.whole > 4) { f.whole = 0; f.saved = Math.min(10, f.saved + 1); game.emit('signed', {n: f.saved}); say(game, oneOf(WORDS.save, f.saved)); }
    }
    function erase(game, slot) {
        const f = game.finale;
        if (f.phase !== 3 || f.known === 0 || game.state !== 'play') return false;
        let at = slot >= 0 && f.ink[slot] > 0 ? slot : -1;
        if (at < 0) for (let i = 0; i < f.ink.length; i++) if (f.ink[i] > 0) at = i;
        if (at < 0) return false;
        f.ink[at]--; f.whole = 0; game.emit('erase', {n: at});
        if (f.ink.some(Boolean)) return true;
        f.known--; f.pen = 1.7; progress(f);
        game.emit('nameless', {n: f.known}); say(game, WORDS.forgot[2 - f.known]);
        return true;
    }

    function tick(game, dt) {
        const f = game.finale;
        if (f.phase > 3) return;
        if (f.clock === 0 && f.phase === 1) say(game, WORDS.hello);
        f.clock += dt; f.stuck += dt;
        if (f.told < HINTS.length && f.stuck > HINTS[f.told]) { game.emit('hint', {text: TIPS[f.phase - 1][f.told]}); f.told++; }
        else if (f.told === HINTS.length && f.stuck > HINTS[2] + 25) f.told = 2; // the last one says it all: say it again
        if (f.told === 2 && f.stuck > HINTS[2] + 25) f.stuck = HINTS[2] - 0.001;
        [holdStill, askForHelp, signing][f.phase - 1](game, dt);
    }

    /* For the tests: beats it the way a player does. */
    function autoplay() {
        let wait = 0;
        return game => {
            const f = game.finale;
            if (f.phase === 2 && f.next() && f.clock > 1) f.call();
            if (f.phase === 3 && game.time > wait) { f.erase(); wait = game.time + 0.24; } // four times a second
            return game.pac.d; // straight on until a wall, and then nothing at all
        };
    }

    const everything = {
        key: 'everything', name: 'Everything You Ate', nick: 'Everything You Ate', look: 9, boss: true, partner: true, hp: 3, immune: true,
        note: 'You have been so hungry. Where did you think it all went?',
        fight: {
            once: true, placed: begin, tick, autoplay,
            steered(game) { if (game.finale.phase === 1 && !game.pac.moving) game.finale.touched = 0.3; },
            ate(game, t, what) { if (what === 2) game.emit('stare', {t}); }
        }
    };
    return {STILL, NAME, INK, HINTS, TIPS, CALLS, WORDS, bosses: {everything}};
});
