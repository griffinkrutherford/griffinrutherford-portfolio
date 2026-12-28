/*
 * The order of Kaleidovoid's worlds, and everything that follows from it: which stage comes after a world's last one, and the
 * number the player sees (`no`). A stage's id is only a name for saves, codes and code; it never changes and is never shown.
 * To put a world somewhere else, or a new one in, change this list and nothing more. The last one stays the last.
 */
(function (root, make) {
    if (typeof module === 'object' && module.exports) module.exports = make(); else root.ShooterOrder = make();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';
    const ORDER = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'k3a', 'k1a', 'k2a', 'k3b', 'w13', 'k1b', 'w10', 'k2c', 'k4b', 'k1c', 'k2b', 'k5a', 'k4c', 'k3c', 'k4a', 'k4d', 'w11', 'w12'];

    /* The stages of the worlds in `order`, in their places, linked and numbered. Copies: the lists they came from stay as they are. */
    function arrange(stages, order = ORDER) {
        const lost = stages.find(s => !order.includes(s.world)); if (lost) throw new Error(`${lost.id}: its world ${lost.world} has no place in the order`);
        const worlds = order.map(id => stages.filter(s => s.world === id).map(s => ({...s}))).filter(own => own.length);
        worlds.forEach((own, n) => {
            const last = own[own.length - 1], after = worlds[n + 1]?.[0].id || null;
            for (const s of own) s.no = `${n + 1}${s.id.slice(s.id.indexOf('-'))}`;
            if (last.onward) last.onward = after; else last.next = after; // onward: after an ending that is not the end
        });
        return worlds.flat();
    }
    const sorted = worlds => [...worlds].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    return {ORDER, arrange, sorted};
});
