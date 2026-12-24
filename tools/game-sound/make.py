"""Makes the sounds in plan.py with ElevenLabs and keeps the books.

    python3 make.py OUT music/void/w1 effects/pop ...     (or: python3 make.py OUT all)
OUT/raw gets the files, OUT/ledger.md a line for each call. The key comes from ELEVENLABS_API_KEY or ~/.elevenlabs.env
and is only ever sent to api.elevenlabs.io. A file that exists is not made again; `again:` in front of a name makes a second take.
"""
import json, os, sys, time, urllib.error, urllib.request
import songs, voices
from plan import ARCADE, EFFECTS, LOOP, MUSIC, NO, TAKES

LIMIT = int(os.environ.get('SPEND_LIMIT', 9000))
SPARE = float(os.environ.get('SPARE', 1.2))  # seconds after the last bar; more where a take came to an end by itself
START = 24260  # what the account had used before this work


def key():
    if os.environ.get('ELEVENLABS_API_KEY'):
        return os.environ['ELEVENLABS_API_KEY']
    for line in open(os.path.expanduser('~/.elevenlabs.env')):
        if line.strip().startswith('ELEVENLABS_API_KEY='):
            return line.split('=', 1)[1].strip().strip('"\'')
    sys.exit('no key')


def call(path, body=None, patience=5):
    request = urllib.request.Request('https://api.elevenlabs.io' + path, data=json.dumps(body).encode() if body else None,
                                     headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=300) as answer:
            return answer.read(), int(answer.headers.get('character-cost') or 0)
    except urllib.error.HTTPError as error:
        if error.code == 429 and patience:  # asked too often: wait as long as it takes to be welcome again
            time.sleep(60)
            return call(path, body, patience - 1)
        sys.exit(f'HTTP {error.code}: {error.read()[:400]!r}')


used = lambda: json.loads(call('/v1/user/subscription')[0])['character_count']


def length(name):
    bpm, bars, beats, _ = MUSIC[name]
    return bars * beats * 60 / bpm


def order(what):
    kind, name = what.split('/', 1)
    if kind == 'music':
        seconds = round(length(name) + SPARE, 1)
        return seconds, 12.5 * seconds, '/v1/music', {'prompt': f'{LOOP} {MUSIC[name][3]} {NO}', 'music_length_ms': int(seconds * 1000), 'model_id': 'music_v2_5', 'force_instrumental': True}
    if kind == 'songs':
        seconds = songs.seconds(name)
        return seconds, 12.5 * seconds, '/v1/music?output_format=mp3_48000_192', {'composition_plan': songs.plan(name), 'model_id': 'music_v2_5'}
    if kind == 'voices':
        return 0.5, 5, '/v1/sound-generation', {'text': voices.order(name), 'duration_seconds': 0.5, 'prompt_influence': 0.5, 'model_id': 'eleven_text_to_sound_v3'}
    seconds, words = EFFECTS[name.split('#')[0]]
    return seconds, 10 * seconds, '/v1/sound-generation', {'text': f'{words}. {ARCADE}', 'duration_seconds': seconds, 'prompt_influence': 0.5, 'model_id': 'eleven_text_to_sound_v3'}


if __name__ == '__main__':
    out, wanted = sys.argv[1], sys.argv[2:]
    everything = [f'effects/{n}{t}' for n in EFFECTS for t in ([f'#{i + 1}' for i in range(TAKES[n])] if n in TAKES else [''])] + [f'music/{n}' for n in MUSIC]
    if wanted == ['cost']:
        for kind in ('effects', 'music'):
            print(kind, round(sum(order(w)[1] for w in everything if w.startswith(kind))), 'credits', round(sum(order(w)[0] for w in everything if w.startswith(kind))), 's')
        sys.exit()
    if wanted == ['all']:
        wanted = everything
    # The account's own counter runs hours behind, so every call is also booked at the price its answer names,
    # and the limit counts whichever is higher.
    books = os.path.join(out, 'ledger.json')
    calls = json.load(open(books)) if os.path.exists(books) else []
    for name in wanted:
        second, name = name.startswith('again:'), name.replace('again:', '')
        path = os.path.join(out, 'raw', name + ('.2.mp3' if second else '.mp3'))
        if os.path.exists(path):
            continue
        seconds, price, url, body = order(name)
        before, booked = used(), sum(c['credits'] for c in calls)
        if max(before - START, booked) + price * 1.3 > LIMIT:
            sys.exit(f'stopped: {before - START} spent, {booked} booked, {name} would cost about {price:.0f}')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data, cost = call(url, body)
        open(path, 'wb').write(data)
        calls.append({'sound': name, 'take': 2 if second else 1, 'seconds': seconds, 'credits': cost or round(price), 'counter': before, 'words': body.get('prompt') or body.get('text') or '; '.join(f'{p[0]}, {p[1]} bars: {", ".join(p[2])}' for p in songs.SONGS[name.split("/", 1)[1]][3])})
        json.dump(calls, open(books, 'w'), indent=1)
        with open(os.path.join(out, 'ledger.md'), 'w') as page:
            page.write(f'# What was made and what it cost\n\nBooked in all: {sum(c["credits"] for c in calls)} credits. The account counter stood at {START} before the first call and runs behind.\n\n| Sound | Take | Seconds | Credits | Counter before | Words |\n| --- | --- | --- | --- | --- | --- |\n')
            page.writelines(f'| {c["sound"]} | {c["take"]} | {c["seconds"]} | {c["credits"]} | {c["counter"]} | {c["words"]} |\n' for c in calls)
        print(name, seconds, cost or round(price), 'credits,', booked + (cost or round(price)), 'booked', flush=True)
        time.sleep(3 if name.startswith('voices/') else 8)
