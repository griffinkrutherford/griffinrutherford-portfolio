"""Listening with numbers: tempo, beats, loudness, key and the slices of a take."""
import subprocess
import numpy as np

RATE = 44100


def read(path, channels=2, filters=None):
    more = ['-af', filters] if filters else []
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, *more, '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).astype(np.float64)


def through(sound, *arguments):
    """Sends samples through ffmpeg and returns what comes out."""
    channels = sound.shape[1]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-i', '-', *arguments, '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-'],
                         input=sound.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).astype(np.float64)


def write(path, sound, kbps):
    channels = sound.shape[1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', path],
                   input=sound.astype(np.float32).tobytes(), check=True)


def lufs(sound):
    """Integrated loudness and true peak, in LUFS and dBTP."""
    channels = sound.shape[1]
    text = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ac', str(channels), '-ar', str(RATE), '-i', '-', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                          input=sound.astype(np.float32).tobytes(), capture_output=True).stderr.decode().split('Summary:')[-1]
    pick = lambda word: next((float(l.split()[1]) for l in text.splitlines() if l.strip().startswith(word) and l.split()[1] not in ('-inf', 'nan')), -99.0)
    return pick('I:'), pick('Peak:')


HOP = 128


def onsets(sound, low=0, high=RATE / 2, size=1024):
    """How much louder each moment is than the one before. One value each HOP samples; value i belongs to time i * HOP."""
    mono = np.concatenate([np.zeros(size), sound.mean(axis=1), np.zeros(size)])
    frames = np.lib.stride_tricks.sliding_window_view(mono, size)[::HOP]
    keep = slice(int(low / RATE * size), int(high / RATE * size) + 1)
    spectrum = np.log1p(100 * np.abs(np.fft.rfft(frames * np.hanning(size), axis=1))[:, keep])
    rise = np.maximum(0, spectrum[2:] - spectrum[:-2]).mean(axis=1)
    # Frame i starts at i * HOP - size; an attack shows when it enters the window's end.
    centre = (np.arange(len(rise)) * HOP - size + size * 0.995) / RATE  # measured with clicks, kicks and plucks at known times
    return centre, rise


def pulse(times, rise, bpm):
    """Strength (0 to 1) and place of a pulse at this tempo, with help from its half and quarter beats."""
    weight = rise - rise.mean()
    total = np.abs(weight).sum() + 1e-9
    part = [np.sum(weight * np.exp(-2j * np.pi * k * bpm / 60 * times)) / total for k in (1, 2, 4)]
    return abs(part[0]) + 0.6 * abs(part[1]) + 0.4 * abs(part[2]), part


def tempo(sound, asked, spread=0.06):
    times, rise = onsets(sound)
    tries = np.linspace(asked * (1 - spread), asked * (1 + spread), 1201)
    score = np.array([pulse(times, rise, b)[0] for b in tries])
    return tries[int(score.argmax())], float(score.max())


def beat_errors(sound, bpm, offset=0.0):
    """For each beat with a clear attack near it: how far away that attack is, in seconds."""
    times, rise = onsets(sound)
    step, floor, found = 60 / bpm, np.percentile(rise, 80), []
    for k in range(int((len(sound) / RATE - offset) / step) + 1):
        at = offset + k * step
        near = np.abs(times - at) < min(0.09, step * 0.2)
        if near.any() and rise[near].max() > floor:
            found.append((k, times[near][rise[near].argmax()] - at))
    return found


NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
MAJOR = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MINOR = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])


def key(sound):
    """Home note (0 is C), minor or major, and how sure."""
    mono, size = sound.mean(axis=1), 16384
    frames = np.lib.stride_tricks.sliding_window_view(mono, size)[::4096]
    power = (np.abs(np.fft.rfft(frames * np.hanning(size), axis=1)) ** 1).mean(axis=0)
    hz = np.fft.rfftfreq(size, 1 / RATE)
    use = (hz > 60) & (hz < 2000)
    chroma = np.zeros(12)
    np.add.at(chroma, np.round(12 * np.log2(hz[use] / 440) + 69).astype(int) % 12, power[use])
    fits = [(np.corrcoef(np.roll(shape, k), chroma)[0, 1], k, minor) for minor, shape in enumerate((MAJOR, MINOR)) for k in range(12)]
    best = max(fits)
    return best[1], bool(best[2]), float(best[0])

