/*
 * What a voice that nobody explains says once Uncle Static's set has come undone: its lines turn up among those of shooter-last.js,
 * by the names of the lists there. Short ones, and only letters the pixel font has.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterVoice = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const BACK = {
        start: ['I AM NOT GONE'],
        near: ['LOVELY LOVELY', 'I COUNTED YOU'], thin: ['DO YOU LIKE IT HERE', 'I KEPT YOUR PLACE', 'I AM SO GLAD IT IS YOU'],
        closing: ['STAY AS YOU WERE', 'SIT DOWN'], lost: ['IS IT GONE?', 'WERE YOU ALWAYS THIS FAR AWAY'],
        loud: ['DID YOU HEAR ME CLAP', 'WHAT DID I SAY'], shut: ['IF I STOP TALKING IS IT', 'IT WAS ME'],
        picture: ['ALL GONE. MORE AFTER THIS', 'I HAVE NOT MOVED', 'WELL DONE EVERYONE'], dot: ['WAS IT ME?']
    };
    return {BACK};
});
