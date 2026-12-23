# Recorded sound for the homepage games

`plan.py` is the shot list: every loop and effect, its length and the words it is made from. `make.py OUT all` makes what is missing with
ElevenLabs and keeps a ledger with the price of each call (`cost` instead of `all` only adds up; `SPEND_LIMIT` stops it). The key is read from
`ELEVENLABS_API_KEY` or `~/.elevenlabs.env` and never reaches the site. `process.py OUT` cuts, tunes, levels and measures the takes, writes
`audio/arcade` and `js/arcade-sound-list.js` (raise `VERSION` in it when files change), and `listen.py OUT` writes a local page for listening
through everything. OUT is a folder outside the site; Python 3 with numpy and ffmpeg are needed.
