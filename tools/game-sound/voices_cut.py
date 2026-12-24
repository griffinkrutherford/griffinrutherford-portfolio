"""Cuts the chatter syllables: 40 to 90 ms each, begins with the blow, all equally loud. One sheet for each game.

    python3 voices_cut.py OUT FOLDER      writes FOLDER/voices-void.mp3, voices-maze.mp3, voices.json (family: [[from, length]...]) and prints what it measured
"""
import json, os, sys, numpy as np
from dsp import RATE, read, write
from voices import GAMES

def syllable(path, back=False, most=0.09):
    x = read(path, 1)[:, 0]; top = np.abs(x).max()
    if top < 1e-3: return None
    w = int(0.002 * RATE); env = np.sqrt(np.convolve(x ** 2, np.ones(w) / w, 'same')); a = max(0, int((env > env.max() * 0.2).argmax()) - int(0.002 * RATE))
    tail = env[a:]; quiet = np.nonzero(tail > env.max() * 0.05)[0]; size = int(np.clip(quiet[-1], 0.04 * RATE, most * RATE)); y = x[a:a + size].copy()
    if back: y = y[::-1].copy()
    head, end = int(0.002 * RATE), int(0.02 * RATE); y[:head] *= np.linspace(0, 1, head); y[-end:] *= np.linspace(1, 0, end) ** 1.5
    for _ in range(6): y = np.tanh(y * 0.12 / np.sqrt((y ** 2).mean()) / 0.6) * 0.6  # clicks are short peaks: rounded off until all are equally loud
    return y

def color(y):
    s = np.abs(np.fft.rfft(y, 8192)); f = np.fft.rfftfreq(8192, 1 / RATE); return float((s * f).sum() / s.sum())

def cut(out, game):
    gap, parts, where, at, all_ = np.zeros(int(0.04 * RATE)), [], {}, 0, {}
    for family in GAMES[game]:
        for n in range(1, 6):
            y = syllable(f'{out}/raw/voices/{family}-{n}.mp3', family == 'backward')
            if y is None: print('silent', family, n); continue
            at += len(gap); where.setdefault(family, []).append([round(at / RATE, 4), round(len(y) / RATE, 4)]); all_.setdefault(family, []).append(y); parts += [gap, y]; at += len(y)
        print(game, family, 'ms', [round(len(y) / RATE * 1000) for y in all_[family]], 'dB', [round(20 * np.log10(np.sqrt((y ** 2).mean()))) for y in all_[family]], 'brightness Hz', [round(color(y)) for y in all_[family]])
    return np.concatenate(parts + [gap]), where, all_

if __name__ == '__main__':
    out, folder = sys.argv[1:]; listed = {}
    for game in GAMES:
        sheet, where, _ = cut(out, game); path = f'{folder}/voices-{game}.mp3'; write(path, sheet[:, None], 64); listed[game] = {'seconds': round(len(sheet) / RATE, 5), 'families': where}; print(path, os.path.getsize(path), 'bytes')
    json.dump(listed, open(f'{folder}/voices.json', 'w'))
