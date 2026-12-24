"""Makes a new piece ready to play: found first beat, loop from the end of the last part back to A, even loudness; measures the result.

    python3 finish_song.py OUT FOLDER name[:take] ...      writes FOLDER/<name>.mp3 (intro, loop, and 0.1 s more at both ends) and <name>-heard.mp3,
                                                          the way a player hears it: once through, back to A and 20 s on.
"""
import json, os, sys, numpy as np
from dsp import RATE, beat_errors, lufs, onsets, pulse, read, through, write
import songs

PAD, JOIN, LOUD = 0.1, 0.012, -20

def finish(out, folder, name, take):
    bpm, per, _, parts = songs.SONGS[name]; step = 60 / bpm; sound = read(f'{out}/raw/songs/{name}{take}.mp3')
    times, rise = onsets(sound); first = (-np.angle(pulse(times, rise, bpm)[1][0]) / (2 * np.pi) % 1) * step
    first = 0.027 + (first - 0.027 + step / 8) % (step / 4) - step / 8
    for _ in range(3): first += float(np.median([e for _, e in beat_errors(sound, bpm, first)]))
    lead = 0.015; intro = 0
    for part, bars, *_ in parts:
        if part == 'A': break
        intro += bars * per
    beats = sum(p[1] for p in parts) * per; at = lambda beat: int(round((first + beat * step - lead) * RATE))
    start, a, end, join = at(0), at(intro), at(beats), int(JOIN * RATE)
    sound = np.concatenate([np.zeros((max(0, -start), 2)), sound]); shift = max(0, -start); start, a, end = start + shift, a + shift, end + shift
    # A part can come in a little early or late. Every part is taken from where its own beats lie, with a short crossfade just before its first one.
    grid = [0]
    for p in parts: grid.append(grid[-1] + p[1] * per)
    offs = []
    for p, b in zip(parts, grid):
        t0 = start + int(b * step * RATE); found = [e for _, e in beat_errors(sound[t0:t0 + int(p[1] * per * step * RATE)], bpm, lead)]
        o = float(np.median(found)) if found and np.percentile(np.abs(np.array(found) - np.median(found)), 75) < 0.02 else 0  # only where the beats agree about it
        offs.append(round(o * 1000)); offs[-1] = 0 if abs(offs[-1]) <= 8 else offs[-1]
    if any(offs):
        pieces = []
        for i, (b0, b1, o) in enumerate(zip(grid, grid[1:], offs)):
            f, t = start + int(round((b0 * step + o / 1000) * RATE)), start + int(round((b1 * step + o / 1000) * RATE)); f = max(f, 0)
            size = int(round(b1 * step * RATE)) - int(round(b0 * step * RATE)); cut = sound[f:f + size].copy()
            if pieces and offs[i - 1] != o:
                up = np.linspace(0, 1, join)[:, None]; prev = pieces[-1]; prev[-join:] = prev[-join:] * np.sqrt(1 - up) + sound[f - join:f] * np.sqrt(up)
            pieces.append(cut)
        whole_song = np.concatenate(pieces); before = sound[max(0, a - join):a].copy(); sound = np.concatenate([sound[:start], whole_song, sound[end:]])
        sound[a - join:a] = before if a - join >= start else sound[a - join:a]
    # The last instant before the way back fades into the instant before A, so both sides of the joint are the same music.
    ramp = np.linspace(0, 1, join)[:, None]; piece = sound[start:end].copy()
    if a - start >= join: piece[-join:] = piece[-join:] * np.sqrt(1 - ramp) + sound[a - join:a] * np.sqrt(ramp)
    loop = piece[a - start:]; loud, _ = lufs(np.concatenate([loop, loop[:20 * RATE]])); gain = 10 ** ((LOUD - loud) / 20)
    pad = int(PAD * RATE); whole = np.concatenate([np.zeros((pad, 2)), piece, loop[:pad]]) * gain
    whole = through(whole, '-af', 'alimiter=limit=0.6:level=disabled:attack=3:release=60')[:len(whole)]
    path = f'{folder}/{name.replace("/", "-")}'; os.makedirs(folder, exist_ok=True); write(path + '.mp3', whole, 80)
    served = read(path + '.mp3'); head, body = served[pad:pad + a - start], served[pad + a - start:pad + len(piece)]
    heard = np.concatenate([head, body, body[:20 * RATE]]); tail = np.linspace(1, 0, RATE)[:, None]; shown = heard.copy(); shown[-RATE:] *= tail; write(path + '-heard.mp3', shown, 128)
    # The joint: is there a jump, a hole or a change of loudness that this music does not have elsewhere?
    seam = len(head) + len(body); jumps = np.abs(np.diff(heard.mean(axis=1)))
    rms = lambda i, w: 20 * np.log10(np.sqrt((heard[i:i + w] ** 2).mean()) + 1e-6); w = int(0.05 * RATE)
    usual = [abs(rms(int((first * 0 + b * step) * RATE), w) - rms(int(b * step * RATE) - w, w)) for b in range(2, beats)]
    err = np.array([e for _, e in beat_errors(heard, bpm, lead)]) * 1000; l, peak = lufs(heard)
    parted = []; t = 0; held = []; t2 = 0
    for p in parts:
        d = p[1] * per * step; e = np.array([x for _, x in beat_errors(heard[int(t2 * RATE):int((t2 + d) * RATE)], bpm, lead)]) * 1000; t2 += d; held.append(f'{p[0]} {np.median(e):.1f}/{np.percentile(np.abs(e), 90):.1f}')
    for part, bars, *_ in parts:
        n = bars * per * step; parted.append(f'{part} {20 * np.log10(np.sqrt((heard[int(t * RATE):int((t + n) * RATE)] ** 2).mean())):.1f}'); t += n
    note = {'bpm': bpm, 'intro': intro, 'beats': beats - intro, 'seconds': round(len(piece) / RATE, 2), 'A returns after': round((len(piece)) / RATE, 1), 'loop': round(len(loop) / RATE, 2), 'first beat': round(first * 1000), 'parts moved, ms': offs,
            'lufs': l, 'peak': peak, 'parts dB': parted, 'jump at joint (under 1 is usual)': round(float(jumps[seam - 40:seam + 40].max() / np.percentile(jumps, 99.9)), 2),
            'step in level at joint, dB': round(abs(rms(seam, w) - rms(seam - w, w)), 1), 'usual at a beat, 90th': round(float(np.percentile(usual, 90)), 1),
            'beat by part, median/p90 ms': held, 'beat median ms': round(float(np.median(err)), 1), 'beat p90 ms': round(float(np.percentile(np.abs(err), 90)), 1), 'MB': round(os.path.getsize(path + '.mp3') / 1e6, 2)}
    print(name, json.dumps(note, indent=1)); return note

if __name__ == '__main__':
    out, folder = sys.argv[1:3]; notes = {}
    for w in sys.argv[3:]:
        name, _, take = w.partition(':'); notes[name] = finish(out, folder, name, f'.{take}' if take else '')
    json.dump(notes, open(f'{folder}/measured.json', 'w'), indent=1)
