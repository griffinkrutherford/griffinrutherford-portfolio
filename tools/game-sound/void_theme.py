"""KALEIDOVOID's own theme, eleven notes, and what the fight does to it.    python3 void_theme.py OUT FOLDER

Written for this game. Its rhythm is its own mirror image: long, two quick, two steps, LONG, two steps, two quick, long. So it is the same knock
forward, backward and upside down. The notes jump a fifth up, slip by a half step, reach a little too high in the middle and climb down home.
Bright (the third and the sixth major) it lies over the first phase; dark, in pieces, turned over and slowed down, over the third.
Nothing here is generated; the bed under it comes from songs.py.
"""
import re, sys, numpy as np
from dsp import RATE, lufs, read, through, write

BEATS = [2, .5, .5, 1, 1, 2, 1, 1, .5, .5, 2]  # twelve
DARK = list(zip([0, 7, 6, 3, 2, 8, 7, 3, 2, -1, 0], BEATS)); BRIGHT = list(zip([0, 7, 6, 4, 2, 9, 7, 4, 2, -1, 0], BEATS))  # semitones above home
back = lambda t: t[::-1]
mirror = lambda t: [(7 - n, d) for n, d in t]
slower = lambda t, k: [(n, d * k) for n, d in t]
THEME = DARK; HEAD, TAIL = THEME[:4], THEME[7:]

rng = np.random.default_rng(11)
def glass(hertz, seconds):
    t = np.arange(int((seconds + 0.9) * RATE)) / RATE
    y = sum(g * np.sin(2 * np.pi * hertz * r * t) * np.exp(-t * d) for r, g, d in ((1, 1, 3), (2.0, .3, 5), (2.76, .35, 7), (5.4, .16, 12)))
    y[:120] *= np.linspace(0, 1, 120); y[-2000:] *= np.linspace(1, 0, 2000); return y * .5
def organ(hertz, seconds):
    n = int(seconds * RATE * .96); t = np.arange(n) / RATE; wow = 1 + .004 * np.sin(2 * np.pi * 5.1 * t + rng.random() * 6); p = 2 * np.pi * hertz * np.cumsum(wow) / RATE
    y = np.sin(p) + .45 * np.sin(2.006 * p) + .4 * np.sin(3 * p) + .18 * np.sin(5.01 * p); e = min(n // 3, int(.012 * RATE)); y[:e] *= np.linspace(0, 1, e); y[-e:] *= np.linspace(1, 0, e); return y * .3
def reversed_glass(hertz, seconds):
    y = glass(hertz, seconds)[:int((seconds + .2) * RATE)][::-1].copy(); y[-300:] *= np.linspace(1, 0, 300); return y

class Song:
    def __init__(self, seconds): self.x = np.zeros((int(seconds * RATE), 2))
    def add(self, y, at, gain=1., pan=0.):
        a = int(round(at * RATE)); y = y[:max(0, len(self.x) - a)]; self.x[a:a + len(y)] += y[:, None] * gain * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]) * 1.414
    def say(self, theme, at, home, voice, beat, gain=1., pan=0.):
        for n, d in theme: self.add(voice(440 * 2 ** ((home + n - 69) / 12), d * beat), at, gain, pan); at += d * beat

level = lambda y: 20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-6)
def bed(folder, seconds, cycle, parts):
    """The generated piece with its loudness evened out: no sudden steps, the quiet parts still quieter."""
    raw = read(f'{folder}/void-void.mp3'); pad = int(.1 * RATE); x = raw[pad:pad + int(seconds * RATE)].copy(); now, want = [], []
    for name, bars, target in parts: want += list(np.linspace(*target, bars))
    for i in range(len(want)): now.append(level(x[int(i * cycle * RATE):int((i + 1) * cycle * RATE)]))
    gain = np.clip(np.array(want) - now, -12, 16); at = (np.arange(len(want)) + .5) * cycle; return x * (10 ** (np.interp(np.arange(len(x)) / RATE, at, gain) / 20))[:, None]

def listed(site, name):
    text = open(f'{site}/js/arcade-sound-list.js').read(); bpm, seconds, root = re.search(rf"'void/{name}': {{bpm: ([\d.]+), beats: \d+, seconds: ([\d.]+), root: (\d+)", text).groups()
    return float(bpm), float(seconds), int(root), read(f'{site}/audio/arcade/void/{name}.mp3')[int(.1 * RATE):]

def bosses(site, song, times, beat):
    """Half bars of other fights fly past: the pieces that are there today stand in for the bosses' own."""
    for i, at in enumerate(times):
        bpm, _, _, y = listed(site, ('boss', 'host', 'party', 'w5', 'w9', 'w2')[i % 6]); a = int(60 / bpm * 4 * RATE)
        cut = through(y[a:a + int(2.5 * beat * RATE)], '-af', 'highpass=f=350,lowpass=f=3200')[:int(2.5 * beat * RATE)].mean(axis=1); n = len(cut); r = int(.02 * RATE); cut[:r] *= np.linspace(0, 1, r); cut[-r * 6:] *= np.linspace(1, 0, r * 6)
        cut *= .09 / (np.sqrt((cut ** 2).mean()) + 1e-6); side = np.linspace(-.9, .9, n) * (1 if i % 2 else -1); s = int(at * RATE); song.x[s:s + n] += np.stack([cut * np.sqrt((1 - side) / 2), cut * np.sqrt((1 + side) / 2)], 1)[:len(song.x) - s] * 1.414

SHARDS = [HEAD, mirror(HEAD), TAIL, back(TAIL), mirror(back(HEAD)), HEAD]
def shattered(song, start, home, beat, gain):
    for i, s in enumerate(SHARDS): song.say(s, start + i * 4 * beat, home + (12 if i % 2 else 0), glass if i % 2 else organ, beat, gain, -.6 if i % 2 else .6)

if __name__ == '__main__':
    out, folder = sys.argv[1:3]; beat = 60 / 170; cycle = 12 * beat; D = 62; site = '../..'
    parts = [('Intro', 2, (-34, -24)), ('A', 8, (-19, -17)), ('B', 8, (-22, -24)), ('A again', 8, (-18, -16)), ('C', 10, (-17, -15))]
    seconds = sum(p[1] for p in parts) * cycle; base = bed(folder, seconds, cycle, parts); lead = Song(seconds); at = lambda c, b=0: (c * 12 + b) * beat
    # Arrival: backward, nearly twice too slow.
    lead.say(slower(back(THEME), 1.9), at(0, .5), D - 12, reversed_glass, beat, .5, -.2)
    def frantic(first, home, gain):
        shattered(lead, at(first), home, beat, gain)
        lead.say(mirror(THEME), at(first + 2), home + 12, glass, beat, gain, -.5); lead.say(THEME, at(first + 3), home, organ, beat, gain * 1.15); lead.say(THEME, at(first + 3), home + 12, glass, beat, gain)
        for i, s in enumerate([TAIL, mirror(TAIL), back(HEAD), HEAD]): lead.say(s, at(first + 4, i * 6), home + 12, glass, beat, gain, -.7); lead.say(mirror(s), at(first + 4, i * 6 + 1), home, organ, beat, gain * .9, .7)
        lead.say(back(THEME), at(first + 6), home + 12, glass, beat, gain, .4); lead.say(THEME, at(first + 7), home + 12, glass, beat, gain * 1.1, -.2); lead.say(THEME, at(first + 7), home, organ, beat, gain)
    frantic(2, D, .32)
    wall = Song(seconds); wall.say(slower(THEME, 2), at(12), D, organ, beat, .5); wall.say(slower(HEAD, 2), at(16), D - 12, organ, beat, .5)
    lead.x += through(wall.x, '-af', 'lowpass=f=420,lowpass=f=420')[:len(lead.x)]
    frantic(18, D + 2, .33); bosses(site, lead, [at(18 + i, 7) for i in (0, 1, 2, 4, 5, 6)], beat)
    for i, (up, low) in enumerate(((THEME, None), (mirror(THEME), THEME), (back(THEME), mirror(THEME)), (THEME, mirror(THEME)))):
        lead.say(slower(up, 2), at(26 + i * 2), D + 12, glass, beat, .34, -.3); lead.say(slower(up, 2), at(26 + i * 2), D, organ, beat, .2, .3)
        if low: lead.say(slower(low, 2), at(26 + i * 2, 2), D - 12, organ, beat, .2)
    lead.say(THEME, at(34), D + 12, glass, beat, .34); lead.say(mirror(HEAD), at(35), D + 12, glass, beat, .3, .4); lead.say(HEAD, at(35, 4), D + 12, glass, beat, .3, -.4)
    echo = np.zeros_like(lead.x); d = int(1.5 * beat * RATE); echo[d:] = lead.x[:-d, ::-1] * .28; echo[-int(.03 * RATE):] = 0
    mix = base + lead.x + echo; a = int(round(2 * cycle * RATE)); loop = mix[a:]; loud, _ = lufs(np.concatenate([loop, loop[:20 * RATE]])); g = 10 ** ((-20 - loud) / 20); pad = int(.1 * RATE)
    whole = through(np.concatenate([np.zeros((pad, 2)), mix, loop[:pad]]) * g, '-af', 'alimiter=limit=0.6:level=disabled:attack=3:release=60')[:len(mix) + 2 * pad]; write(f'{folder}/void-third.mp3', whole, 80)
    s = read(f'{folder}/void-third.mp3'); body = s[pad:pad + len(mix)]; heard = np.concatenate([body, body[a:a + 20 * RATE]]); shown = heard.copy(); shown[-RATE:] *= np.linspace(1, 0, RATE)[:, None]; write(f'{folder}/void-third-heard.mp3', shown, 128)
    j = np.abs(np.diff(heard.mean(axis=1))); z = len(body); w = RATE // 2
    steps = [level(heard[i:i + w // 5]) - level(heard[i - w // 5:i]) for i in range(int(9 * RATE), len(heard) - w, w // 5)]
    print('returns after', round(len(body) / RATE, 1), 's, lufs and peak', lufs(heard), 'joint jump', round(float(j[z - 300:z + 40].max() / np.percentile(j, 99.9)), 2), 'joint step dB', round(level(heard[z:z + w]) - level(heard[z - w:z]), 1), 'largest rise in 0.1 s dB', round(max(steps), 1))
    t = 0
    for name, bars, _ in parts:
        f, e = int(t * cycle * RATE), int((t + bars) * cycle * RATE); print(' ', name, 'bed', round(level(base[f:e]), 1), 'theme', round(level(lead.x[f:e]), 1), 'result', round(level(body[f:e]), 1)); t += bars
    # The three lines: the theme, mirrored, broken.
    q = 60 / 108; home = 71
    one = Song(8); one.say(BRIGHT, .2, home, glass, q, .5); write(f'{folder}/theme.mp3', one.x, 128)
    two = Song(8); two.say(mirror(DARK), .2, home, glass, q, .5, -.5); two.say(back(DARK), .2, home - 12, organ, q, .3, .5); write(f'{folder}/theme-mirrored.mp3', two.x, 128)
    three = Song(10); shattered(three, .2, D, beat, .4); write(f'{folder}/theme-broken.mp3', three.x, 128)
    # The first phase: the theme over the loop that plays there today, every second round.
    bpm, length, root, y = listed(site, 'kaleidoscope'); y = y[:int(length * RATE)]; n = 4; full = np.concatenate([y] * n); s = Song(len(full) / RATE); q = 60 / bpm; h = root % 12 + 72
    for k in range(n):
        o = k * length
        if k == 0: s.say(BRIGHT, o + 12 * q, h, glass, q, .27)
        else: s.say(BRIGHT, o, h, glass, q, .3, -.3); s.say(mirror(BRIGHT) if k == 2 else back(BRIGHT), o + 12 * q, h, glass, q, .26, .3)
    m = full + s.x[:len(full)]; m[-RATE:] *= np.linspace(1, 0, RATE)[:, None]; write(f'{folder}/void-first-with-theme.mp3', m, 128); print('first phase: home', root % 12, 'loop', round(level(full), 1), 'theme', round(level(s.x), 1), 'peak', round(np.abs(m).max(), 2))
    rhythm = np.cumsum([0] + BEATS[:-1]); print('rhythm the same backward:', BEATS == BEATS[::-1])
