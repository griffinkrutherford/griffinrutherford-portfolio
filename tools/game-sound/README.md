# Recorded sound for the homepage games

`plan.py` is the shot list: every loop and effect, its length and the words it is made from. `make.py OUT all` makes what is missing with
ElevenLabs and keeps a ledger with the price of each call (`cost` instead of `all` only adds up; `SPEND_LIMIT` stops it). The key is read from
`ELEVENLABS_API_KEY` or `~/.elevenlabs.env` and never reaches the site. `process.py OUT` cuts, tunes, levels and measures the takes, writes
`audio/arcade` and `js/arcade-sound-list.js` (raise `VERSION` in it when files change), and `listen.py OUT` writes a local page for listening
through everything. OUT is a folder outside the site; Python 3 with numpy and ffmpeg are needed.

# Made sound: shots and attacks of Kaleidovoid

These have no files. `js/arcade-synth.js` makes them from recipes (`js/shooter-pews.js` for the ship, `js/shooter-attack-sounds.js` for the
enemies) and `js/shooter-ears.js` plays them. A new power-up needs a gesture in `POWERS`, a new mixture a sign in `SIGNS`, a new boss one line in
`ATTACKS`; the tests say when one is missing.

- `tests/shooter-sound-board.html` plays each of them; `node tools/game-sound/board.cjs OUT.html` makes one file of it.
- `node --test tests/shooter-sounds.test.cjs` measures them. `tests/shooter-sounds.browser.cjs` renders whole fights without a loudspeaker.
