/* A door that is not on the map: five quick knocks on the line under the arcade, or the word "knock" on a keyboard, open the way to the newest builds in early/. */
(function () {
    'use strict';
    const sign = document.getElementById('arcade-knock'); if (!sign) return;
    let knocks = [], typed = '', door = null;
    function open() {
        knocks = []; typed = '';
        if (!door) {
            door = document.createElement('dialog'); door.className = 'early-door'; door.setAttribute('aria-labelledby', 'early-door-title');
            door.innerHTML = `<style>.early-door{margin:auto;max-width:min(420px,calc(100vw - 32px));box-sizing:border-box;padding:28px 24px;border:1px solid rgba(255,255,255,.22);border-radius:20px;background:#0b0716;color:#fff;text-align:center;font:inherit}.early-door::backdrop{background:rgba(3,2,8,.78)}.early-door h2{margin:0 0 12px;font-size:1.5rem;color:#fff}.early-door p{margin:0 0 18px;line-height:1.5}.early-door div{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}</style>
                <h2 id="early-door-title">You found the back door</h2>
                <p>These are the newest builds of both games, straight from the workshop. Expect bugs. Their flash tests are not finished, so please skip them if flashing lights affect you.</p>
                <p>To download one, open it and choose Install under More. It gets an icon of its own, plays offline, and leaves your regular games and progress alone.</p>
                <div><a class="glass-btn" href="/early/kaleidovoid/">Kaleidovoid</a><a class="glass-btn" href="/early/amazement/">aMAZEment</a><button type="button" class="glass-btn">Close</button></div>`;
            door.querySelector('button').addEventListener('click', () => door.close());
            door.addEventListener('click', event => { if (event.target === door) door.close(); });
            document.body.append(door);
        }
        if (!door.open) door.showModal();
    }
    sign.style.cssText = 'user-select:none;-webkit-user-select:none;touch-action:manipulation;display:inline-block;padding:12px 4px';
    sign.addEventListener('click', event => { knocks = [...knocks.filter(t => event.timeStamp - t < 3000), event.timeStamp]; if (knocks.length >= 5) open(); });
    document.addEventListener('keydown', event => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1 || document.querySelector('dialog[open]') || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
        typed = (typed + event.key.toLowerCase()).slice(-5); if (typed === 'knock') open();
    });
})();
