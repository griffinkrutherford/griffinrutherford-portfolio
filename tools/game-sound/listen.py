"""Writes OUT/listen.html: one local page to listen through everything in the games. It is for the owner only and is never part of the site.

    python3 listen.py OUT
"""
import base64, html, json, os, sys
from plan import EFFECTS, MUSIC

OUT, SITE = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
notes = json.load(open(f'{OUT}/measured.json'))
used = json.load(open(f'{OUT}/used.json')) if os.path.exists(f'{OUT}/used.json') else {}
data = lambda path: base64.b64encode(open(f'{SITE}/audio/arcade/{path}.mp3', 'rb').read()).decode()
rows, sounds = [], {}
for title, kind, names in (('Kaleidovoid music', 'music', [n for n in MUSIC if n.startswith('void')]), ('aMAZEment music', 'music', [n for n in MUSIC if n.startswith('maze')]), ('Effects', 'effects', list(EFFECTS))):
    rows.append(f'<h2>{title}</h2><ul>')
    for name in names:
        note = notes[kind].get(name)
        if not note:
            continue
        path = name if kind == 'music' else f'fx/{name}'
        sounds[path] = data(path)
        facts = f'{note["seconds"]:.1f} s, {MUSIC[name][0]} BPM, {note["lufs"]} LUFS' if kind == 'music' else f'{note["hits"]} take{"s" if note["hits"] > 1 else ""}. Heard at: {", ".join(used.get(name, [])) or "kept for later"}'
        words = MUSIC[name][3] if kind == 'music' else EFFECTS[name][1]
        rows.append(f'<li><button type="button" data-path="{path}" data-seconds="{note.get("seconds", 0)}" aria-pressed="false">Play</button><div><b>{html.escape(name)}</b> <small>{html.escape(facts)}</small><p>{html.escape(words)}</p></div></li>')
    rows.append('</ul>')
open(f'{OUT}/listen.html', 'w').write(f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Listen to the game sounds</title>
<style>body{{font:16px/1.45 system-ui;max-width:52rem;margin:2rem auto;padding:0 1rem;background:#14121c;color:#eee}}ul{{list-style:none;padding:0}}li{{display:flex;gap:1rem;padding:.6rem 0;border-top:1px solid #333}}button{{font:inherit;min-width:5.5rem;height:2.75rem;border-radius:.5rem;border:1px solid #777;background:#2a2638;color:#fff;cursor:pointer}}button[aria-pressed=true]{{background:#ffd76a;color:#000}}p{{margin:.2rem 0 0;color:#bbb}}small{{color:#9cf}}</style>
<h1>Listen to the game sounds</h1><p>Loops play the way the games play them, round and round, until you press again. Effects with several takes play all of them. Newest: void/party, void/studio, void/kaleidoscope and void/host (Kaleidovoid's worlds 10 to 12 and the host of its last fight). Nobody has judged these by ear yet: note the names you do not like.</p>
{''.join(rows)}
<script>const S={json.dumps(sounds)},PAD=.1;let c,now=null,on=null;
const stop=()=>{{now?.stop();now=null;on?.setAttribute('aria-pressed','false');if(on)on.textContent='Play';on=null;}};
document.addEventListener('click',async e=>{{const b=e.target.closest('button');if(!b)return;const same=b===on;stop();if(same)return;c=c||new AudioContext();const raw=Uint8Array.from(atob(S[b.dataset.path]),x=>x.charCodeAt(0)),buffer=await c.decodeAudioData(raw.buffer),s=c.createBufferSource(),loop=+b.dataset.seconds;s.buffer=buffer;s.connect(c.destination);
if(loop){{const lead=buffer.duration-loop-2*PAD>.02?576/44100:0;s.loop=true;s.loopStart=lead+PAD;s.loopEnd=lead+PAD+loop;s.start(0,s.loopStart);}}else s.start();
now=s;on=b;b.setAttribute('aria-pressed','true');b.textContent='Stop';s.onended=()=>{{if(now===s)stop();}};}});</script></html>''')
print(os.path.getsize(f'{OUT}/listen.html'))
