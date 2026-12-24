"""Turns the raw takes into the files the games load, measures every one, and writes js/arcade-sound-list.js.

    python3 process.py OUT        reads OUT/raw, writes audio/arcade, js/arcade-sound-list.js and OUT/measured.json

A loop is brought to the exact tempo, cut on a bar line, joined with a short crossfade and wrapped: 0.1 s of its own end stands
before it and 0.1 s of its beginning after it, so the silence an mp3 adds never reaches the seam.
"""
import json, os, shutil, sys
import numpy as np
from dsp import RATE, NAMES, beat_errors, key, lufs, onsets, pulse, read, tempo, through, write
from plan import EFFECTS, MUSIC, TAKES

OUT, HERE = sys.argv[1], os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, '..', '..')
PAD, JOIN, VERSION = 0.1, 0.012, 3
MUSIC_LUFS, EFFECT_PEAK = -20, 10 ** (-6 / 20)
# Music that floats: no beat to hold, so none is looked for.
FREE = {'void/last', 'maze/last', 'maze/hum'}
# Takes that come to an end too early: only so many bars of them are used.
BARS = {}
# A take that starts nearly silent and grows: its bars are brought to one loudness.
LEVEL = {'void/kaleidoscope'}
SECOND = set(json.load(open(f'{OUT}/second.json'))) if os.path.exists(f'{OUT}/second.json') else set()  # where take 2 is the better one


def source(kind, name):
    second = f'{OUT}/raw/{kind}/{name}.2.mp3'
    return second if name in SECOND and os.path.exists(second) else f'{OUT}/raw/{kind}/{name}.mp3'


def limited(sound, ceiling):
    return through(sound, '-af', f'alimiter=limit={ceiling}:level=disabled:attack=3:release=60')


def loop(name):
    bpm, bars, beats, _ = MUSIC[name]
    seconds, sound = bars * beats * 60 / bpm, read(source('music', name))
    note = {'asked': bpm}
    first, turn = 0, 0
    step = 60 / bpm
    if name not in FREE:
        found, sure = tempo(sound, bpm)
        note.update(tempo=round(float(found), 2), sure=round(sure, 2))
        if abs(found / bpm - 1) > 0.0005:
            sound = through(sound, '-af', f'atempo={bpm / found:.6f}')
        times, rise = onsets(sound)
        first = (-np.angle(pulse(times, rise, bpm)[1][0]) / (2 * np.pi) % 1) * 60 / bpm
        # The pulse may sit on the hats between the beats. Every take starts on its first beat, some 27 ms in, so take the sixteenth nearest to that.
        first = 0.027 + (first - 0.027 + step / 8) % (step / 4) - step / 8
        for _ in range(3):
            errors = [e for _, e in beat_errors(sound, bpm, first)]
            first += float(np.median(errors)) if errors else 0
        errors = [e for _, e in beat_errors(sound, bpm, first)]
        if first < 0:  # it lies a hair before the file: cut from the second beat on, and turn the loop back by a beat afterwards
            first, turn = first + step, 1
        note.update(first=round(first * 1000), spread=[round(float(np.percentile(errors, p)) * 1000) for p in (10, 50, 90)] if errors else None)
    lead = min(first, 0.015)  # the join sits just before a beat, where the music is quietest
    start = int(round((first - lead) * RATE))
    if name in FREE:  # no bars to keep: a long, slow join instead
        keep = int((len(sound) / RATE - 2.5) / step)
        seconds, bars, beats = keep * step, keep, 1
    elif name in BARS:
        bars = BARS[name]
        seconds = bars * beats * step
    n = int(round(seconds * RATE))
    join = int(2.4 * RATE) if name in FREE else int(min(JOIN, max(lead, 0.004)) * RATE)
    note['short'] = round(max(0, start + n + join - len(sound)) / RATE, 3)
    if len(sound) < start + n + join:
        sound = np.concatenate([sound, np.zeros((start + n + join - len(sound), 2))])
    if name in LEVEL:
        size = n // bars // 2
        halves = [np.sqrt((sound[start + i * size:start + (i + 1) * size] ** 2).mean()) for i in range(bars * 2)]
        line = np.polyfit(np.arange(bars * 2) + 0.5, 20 * np.log10(halves), 3)
        want = np.polyval(line, np.clip((np.arange(len(sound)) - start) / size, 0, bars * 2))
        sound = sound * (10 ** ((want.max() - want) / 20))[:, None]
    piece, ramp = sound[start:start + n].copy(), np.linspace(0, 1, join)[:, None]
    piece[:join] = piece[:join] * np.sqrt(ramp) + sound[start + n:start + n + join] * np.sqrt(1 - ramp)
    turned = int(round((turn * step - lead) * RATE))
    piece = np.roll(piece, turned, axis=0)  # beat 0 is sample 0
    bar = n // bars
    level = [20 * np.log10(np.sqrt((piece[i * bar:(i + 1) * bar] ** 2).mean()) + 1e-6) for i in range(bars)]
    note['bars'] = [round(float(v), 1) for v in level]
    pad = int(PAD * RATE)
    wrapped = np.concatenate([piece[-pad:], piece, piece[:pad]])
    loud, _ = lufs(np.concatenate([piece, piece]))
    wrapped = limited(wrapped * 10 ** ((MUSIC_LUFS - loud) / 20), 0.6)[:len(wrapped)]
    home, minor, sure = key(piece)
    note.update(raw=loud, key=NAMES[home] + ('m' if minor else ''), keySure=round(sure, 2))
    path = f'{SITE}/audio/arcade/{name}.mp3'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    write(path, wrapped, 80)
    # Read it back: the numbers are about the file that is served.
    served = read(path)
    note['offset'] = round((len(served) - len(wrapped)) / RATE, 4)
    body = served[pad:pad + n]
    twice = np.concatenate([body, body])
    note['lufs'], note['peak'] = lufs(twice)
    jumps = np.abs(np.diff(twice.mean(axis=1)))
    at = n + turned % n - (n if turned % n > n // 2 else 0)
    note['seam'] = round(float(jumps[max(0, at - 40):at + 40].max() / np.percentile(jumps, 99.9)), 2)  # under 1: no jump there that is unusual for this music
    if name not in FREE:
        errors = np.array([e for _, e in beat_errors(twice, bpm)]) * 1000
        note['beat'] = {'median': round(float(np.median(errors)), 1), 'p90': round(float(np.percentile(np.abs(errors), 90)), 1), 'found': len(errors), 'of': 2 * bars * beats}
    home += 60 if home < 6 else 48
    entry = {'bpm': bpm, 'beats': bars * beats, 'seconds': round(n / RATE, 5), 'root': home, 'minor': minor}
    if name not in FREE and (note['beat']['p90'] > 25 or note['sure'] < 0.25):
        entry['loose'] = True
    note.update(seconds=entry['seconds'], bytes=os.path.getsize(path), loose=entry.get('loose', False))
    return entry, note


def effect(name):
    found = [read(source('effects', take), 1) for take in ([f'{name}#{i + 1}' for i in range(TAKES[name])] if name in TAKES else [name])]
    pieces = []
    for piece in found:
        size, top = np.abs(piece[:, 0]), np.abs(piece).max()
        # Where it can be heard to start: sounds that swell keep their swell, all others begin with the blow.
        a = max(0, int((size > top * (0.02 if name in SWELL else 0.1)).argmax()) - int(0.003 * RATE))
        b = len(piece) - int((size[::-1] > top * 0.01).argmax())
        piece = piece[a:b].copy()
        if name in SHORT:
            piece = piece[:int(SHORT[name] * RATE)]
        head, tail = int(0.002 * RATE), min(int(0.05 * RATE), len(piece) // 3)
        piece[:head] *= np.linspace(0, 1, head)[:, None]
        piece[-tail:] *= np.linspace(1, 0, tail)[:, None] ** 1.5
        # A dense sound is louder than a thin one with the same peak: the thin one gives up some of its peak.
        rms = np.sqrt((piece ** 2).mean())
        piece *= min(EFFECT_PEAK * 1.8 / np.abs(piece).max(), 0.16 / rms)
        pieces.append(np.tanh(piece / EFFECT_PEAK * 0.9) / np.tanh(1.62) * EFFECT_PEAK)
    gap, hits, parts, at = np.zeros((int(0.06 * RATE), 1)), [], [], 0
    for piece in pieces:
        parts += [gap, piece]
        hits.append([round((at + len(gap)) / RATE, 4), round(len(piece) / RATE, 4)])
        at += len(gap) + len(piece)
    whole = np.concatenate(parts + [gap])
    path = f'{SITE}/audio/arcade/fx/{name}.mp3'
    os.makedirs(os.path.dirname(path), exist_ok=True)
    write(path, whole, 96)
    served = read(path, 1)
    first = hits[0][0]
    start = int(first * RATE)
    loud = np.abs(served[start:, 0]) > np.abs(served).max() * 0.1
    note = {'hits': len(hits), 'lengths': [h[1] for h in hits], 'peak': round(float(20 * np.log10(np.abs(served).max())), 1), 'rms': round(float(20 * np.log10(np.sqrt((np.concatenate(pieces) ** 2).mean()))), 1),
            'attack': round(float(loud.argmax()) / RATE * 1000, 1), 'offset': round((len(served) - len(whole)) / RATE, 4), 'bytes': os.path.getsize(path)}
    return {'seconds': round(len(whole) / RATE, 5), 'hits': hits}, note


SWELL = {'line-warn', 'wave-warn', 'breath-held', 'backwards', 'brew', 'brew-big', 'watching', 'thread', 'whistle-tea', 'kettle', 'fused', 'moonbeam', 'leaning', 'roll-warn', 'wood-creak', 'wave-in',
         'wave-out', 'sleeve', 'motor-lift', 'train', 'hush', 'time', 'howl', 'power', 'repay', 'squeeze', 'beam', 'capture', 'boss-in', 'sing', 'nameless'}
SHORT = {'murmur': 0.4, 'said': 0.6, 'gulp': 0.4, 'shot': 0.16, 'hit': 0.12, 'bite-ice': 0.14, 'bite-metal': 0.12, 'bite-soft': 0.16, 'bite-hum': 0.18, 'pop': 0.4, 'menu': 0.2, 'key': 0.2, 'tooth': 0.16, 'purse-coin': 0.16, 'coin-ice': 0.14, 'coin-washer': 0.14, 'coin-glass': 0.16, 'coin-cog': 0.12,
         'coin-tooth': 0.14, 'coin-far': 0.18, 'paint': 0.25, 'mortar': 0.2, 'marble': 0.3, 'pebble': 0.2, 'snuffle': 0.3, 'bubble': 0.25}

if __name__ == '__main__':
    notes, listed = {'music': {}, 'effects': {}}, {'music': {}, 'effects': {}}
    for kind, names, work in (('effects', EFFECTS, effect), ('music', MUSIC, loop)):
        for name in names:
            if os.path.exists(source(kind, f'{name}#{TAKES[name]}' if kind == 'effects' and name in TAKES else name)):
                listed[kind][name], notes[kind][name] = work(name)
                print(name, notes[kind][name], flush=True)
    json.dump(notes, open(f'{OUT}/measured.json', 'w'), indent=1)
    lines = lambda kind: ',\n'.join(f"        '{n}': {json.dumps(v)}" for n, v in listed[kind].items()).replace('"', '')
    # The chatter of the speakers: made by voices_cut.py, one sheet for each game.
    voices = json.load(open(f'{OUT}/voices/voices.json')) if os.path.exists(f'{OUT}/voices/voices.json') else {}
    for game in voices:
        shutil.copy(f'{OUT}/voices/voices-{game}.mp3', f'{SITE}/audio/arcade/fx/voices-{game}.mp3')
    spoken = ',\n'.join(f"        '{g}': {json.dumps(v)}" for g, v in voices.items()).replace('"', '')
    open(f'{SITE}/js/arcade-sound-list.js', 'w').write(f'''/*
 * Every recorded sound of the homepage games, written by tools/game-sound/process.py. Do not edit by hand.
 * music: tempo, beats and seconds of a loop, its home note (MIDI) and whether it is minor; `loose` loops do not keep it well.
 * effects: length of the file and its hits as [from, length]. A take with several hits is played one at a time.
 * voices: the syllables of each material, [from, length] in the sheet fx/voices-<game>.
 * Made with ElevenLabs for these games only; see audio/README.md.
 */
(function (root, list) {{
    if (typeof module === 'object' && module.exports) module.exports = list; else root.ArcadeSoundList = list;
}})(typeof self !== 'undefined' ? self : this, {{
    version: {VERSION},
    pad: {PAD},
    music: {{
{lines('music')}
    }},
    effects: {{
{lines('effects')}
    }},
    voices: {{
{spoken}
    }}
}});
''')
    size = lambda kind: sum(n['bytes'] for n in notes[kind].values())
    print('music', size('music'), 'bytes, effects', size('effects'), 'bytes')
