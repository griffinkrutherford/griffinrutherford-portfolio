"""Measures a new piece: tempo, bars, loudness of the parts, how alike they are.   python3 try_song.py OUT void/urchin"""
import sys, numpy as np
from dsp import RATE, NAMES, beat_errors, key, lufs, onsets, pulse, read, tempo, through
import songs


def chroma(sound, bpm, beats):
    """For each beat: how strong each of the twelve notes is (tune and chords, 110 to 2000 Hz)."""
    mono, step = sound.mean(axis=1), 60 / bpm; out = []
    f = np.fft.rfftfreq(8192, 1 / RATE); use = (f > 110) & (f < 2000); pc = np.round(12 * np.log2(f[use] / 440) + 9).astype(int) % 12
    for i in range(beats):
        x = mono[int(i * step * RATE):int((i + 1) * step * RATE)]; x = np.pad(x, (0, max(0, 8192 - len(x))))[:max(8192, len(x))]
        m = np.zeros(len(f))
        for a in range(0, len(x) - 8191, 4096): m += np.abs(np.fft.rfft(x[a:a + 8192] * np.hanning(8192)))
        v = np.bincount(pc, np.sqrt(m[use]), 12); out.append((v - v.mean()) / (np.linalg.norm(v - v.mean()) + 1e-9))
    return np.array(out)


def like(a, b):
    n = min(len(a), len(b)); return float((a[:n] * b[:n]).sum(axis=1).mean())


if __name__ == '__main__':
    out, name = sys.argv[1:3]; take = sys.argv[3] if len(sys.argv) > 3 else ''
    bpm, per, _, parts = songs.SONGS[name]; sound = read(f'{out}/raw/songs/{name}{take}.mp3')
    found, sure = tempo(sound, bpm); print(name, 'length', round(len(sound) / RATE, 2), 'asked', bpm, 'found', round(float(found), 2), 'sure', round(sure, 2), 'loud', lufs(sound))
    at = 0; begin = {}
    for part, bars, *_ in parts:
        n = bars * per * 60 / bpm; piece = sound[int(at * RATE):int((at + n) * RATE)]; begin[part] = (at, bars)
        t, s = tempo(piece, bpm) if n > 8 else (0, 0); h, minor, hs = key(piece)
        times, rise = onsets(piece); lowe = through(piece, '-af', 'lowpass=f=150')
        lv = [round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)) for x in np.array_split(piece, bars)]
        print(f'  {part:9} from {at:6.2f} s, tempo {t:6.2f} ({s:.2f}), {NAMES[h]}{"m" if minor else ""}, attacks {rise.mean():.2f}, bass {20 * np.log10(np.sqrt((lowe ** 2).mean()) + 1e-6):.0f} dB, bars {lv}'); at += n
    C = chroma(sound, bpm, int(len(sound) / RATE / (60 / bpm)))
    cut = lambda p: C[round(begin[p][0] * bpm / 60):round(begin[p][0] * bpm / 60) + begin[p][1] * per]
    names = list(begin); print('  alike, beat by beat (1 same, 0 nothing):')
    for i, a in enumerate(names): print('   ', a, {b: round(like(cut(a), cut(b)), 2) for b in names[i + 1:]})
    # Repeats: each four bars against the best other four bars
    four = 4 * per; blocks = [C[i:i + four] for i in range(0, len(C) - four + 1, four)]
    print('  four-bar blocks, likeness to the most similar earlier one:', [0] + [round(max(like(b, a) for a in blocks[:i]), 2) for i, b in enumerate(blocks) if i])
