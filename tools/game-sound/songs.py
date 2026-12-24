"""The new music: real pieces with a tune, a second tune and a way back, ordered part by part.

name: (bpm, beats in a bar, words for the whole piece, [(part, bars, words)...]). The loop goes from the end of the last part back to the part
called A; what stands before it is heard once. Two more bars are ordered after the last part and thrown away, so that no piece comes to an end.
Words describe instruments, form and mood only: never a game, a composer, an artist or a known tune.
"""
AVOID = ['vocals', 'singing', 'spoken words', 'fade in', 'fade out', 'final chord', 'tempo change', 'long pause']
ALWAYS = ['original instrumental video game music', 'clear memorable lead melody', 'strict steady tempo', 'great production quality']

SONGS = {
    'void/w1': (112, 4, ['112 BPM', '4/4', 'E flat major with a raised fourth', 'warm 16-bit console sound with modern depth', 'liquid synth plucks like water drops', 'round synth bass', 'soft punchy drums', 'moonlit sea, hopeful, slightly uncanny'], [
        ('Intro', 4, ['water-drop plucks alone, then bass and drums enter', 'rising expectation']),
        ('A', 16, ['main theme', 'a singable hopeful melody on a warm pulse-wave lead, two eight-bar phrases, the second answers the first', 'bouncing bass']),
        ('B', 16, ['completely new section', 'key change to C minor, chords A flat, B flat, C minor, G minor', 'long flowing longing melody on a glassy flute-like lead', 'fast harp-like arpeggios underneath', 'drums reduced to a light shaker and soft kick'], ['main theme', 'bouncing bass', 'plucks', 'pulse-wave lead']),
        ('A again', 8, ['the hopeful pulse-wave theme from the beginning returns in E flat major', 'a second voice sings in harmony with it', 'bouncing bass, brighter drums, water-drop plucks']),
        ('Bridge', 8, ['sudden breakdown', 'almost empty: one deep slow pad, single far bells, bubbles', 'calm like the bottom of the sea', 'a rising sweep in the last bar'], ['drum beat', 'full band', 'arpeggio', 'loud', 'busy']),
        ('Last', 8, ['joyful climax, full band', 'the longing flute melody of the second section now high and bright in E flat major', 'big drums, brass-like synth chords', 'leads straight back to the main theme'], ['quiet', 'sparse'])]),
    'maze/street': (140, 4, ['140 BPM', '4/4', 'D minor', 'cheeky late-evening street funk', '16-bit console sound with modern depth', 'funky slap-like synth bass', 'square-wave lead', 'tight snappy drums', 'playful and slightly haunted'], [
        ('Intro', 4, ['bass riff alone, drums join with a fill', 'sneaky']),
        ('A', 16, ['main theme', 'a cheeky hummable melody with rests in it, two eight-bar phrases, question and answer', 'walking funk bass']),
        ('B', 16, ['completely new section', 'key change to F major, chords F, B flat, G minor, C', 'smooth swaggering tune in long notes on a reedy organ lead', 'short brass stabs answer it', 'half as many notes, laid-back drums'], ['main theme', 'square-wave lead', 'busy bass riff', 'slap bass']),
        ('A again', 8, ['the cheeky square-wave theme from the beginning returns in D minor', 'a small bell doubles the lead', 'funk bass, busier drums']),
        ('Bridge', 12, ['sudden breakdown', 'almost empty: finger snaps, tiptoeing pizzicato and a lone whistling synth', 'an empty street at night', 'a drum build in the last two bars'], ['drum beat', 'full band', 'funk bass', 'loud', 'busy']),
        ('Last', 16, ['full band at its height, B flat major and C moving back to D minor', 'organ and square lead call and answer each other with a new tune', 'driving drums, walking bass', 'leads straight back to the main theme'], ['quiet', 'sparse', 'breakdown'])]),
    # Fights are short: they begin with the tune.
    'void/urchin': (112, 4, ['112 BPM', '4/4', 'C minor', 'mischievous mini boss battle', '16-bit console sound with modern depth', 'spiky staccato synth stabs', 'prickly pizzicato', 'driving double-time drums', 'rubbery bass', 'comic menace'], [
        ('A', 8, ['main theme, starts at full energy on the very first beat', 'short jumping staccato melody like something with too many spikes', 'fast drums']),
        ('B', 8, ['second theme, a different melody', 'new chords a third higher', 'rolling triplet bass line with a sly low clarinet-like lead']),
        ('Turn', 4, ['drums and bass only with stabs that climb', 'leads straight back to the main theme'])]),
    'maze/landlord': (150, 4, ['150 BPM', '4/4', 'G minor', 'pompous comic boss battle', '16-bit console sound with modern depth', 'heavy tuba-like synth bass', 'theater organ', 'stomping drums', 'jangling keys as percussion', 'greedy, grand and slightly haunted'], [
        ('Intro', 2, ['heavy knocks at a door in time, then a drum fill']),
        ('A', 16, ['main theme', 'a strutting, bossy melody on the organ in two eight-bar phrases', 'stomping bass on every beat']),
        ('B', 16, ['completely new section', 'key change to B flat major, chords B flat, F, G minor, E flat', 'frantic running square-wave lead as if fleeing up the stairs', 'long singing notes on high strings', 'galloping light drums', 'no organ'], ['organ', 'stomping beat', 'main theme', 'tuba']),
        ('Turn', 8, ['sudden breakdown', 'almost empty: low bowed double bass notes, jangling keys and a ticking clock', 'whispered threat, very quiet', 'a snare roll in the last bar'], ['drum beat', 'full band', 'organ', 'loud', 'lead melody']),
        ('A again', 16, ['the strutting organ theme from the beginning returns at full power in G minor, with a counter melody on strings', 'stomping drums, tuba-like bass', 'leads straight back to the main theme'])]),
}

# The third phase of KALEIDOVOID's fight. 170 beats a minute in bars of 7 and 5, counted here as one of 12. Its tune is not ordered: it is ours,
# written down in void_theme.py and laid over it, so that it is the same theme as in the first phase, cut and mirrored.
SONGS['void/void'] = (170, 12, ['170 BPM', 'alternating bars of 7/4 and 5/4', 'tonal center C, dark and dissonant', 'cosmic horror final battle score', 'prepared piano, bowed glass, broken pipe organ, worn tape', 'huge and childlike at once', 'orchestral and electronic hybrid'], [
    ('Intro', 2, ['near silence, one slow breath of a gigantic creature, faint tape hiss and radio static', 'a low drone on C grows'], ['drums', 'loud', 'melody']),
    ('A', 8, ['explodes into beautiful madness', 'very fast restless running figures on prepared piano and broken organ that stumble and start again', 'sudden harmonic turns', 'pounding uneven drums in 7 and 5', 'stabbing low strings'], ['calm', 'sparse']),
    ('B', 8, ['the floor falls away, completely new section', 'deep beating drone on C, radio static, sagging tape', 'a slow irregular heartbeat on a big low drum', 'bowed glass far away', 'empty, wounded, enormous'], ['drum beat', 'fast notes', 'piano runs', 'organ', 'loud', 'full band']),
    ('A again', 8, ['the frantic running figures return a minor third higher, in E flat minor', 'tiny wordless choir voices chattering in clusters', 'pounding drums in 7 and 5, glass shattering in rhythm', 'even more reckless'], ['calm', 'sparse']),
    ('C', 10, ['everything at once: the heavy drone and heartbeat under the racing broken organ', 'grand, tragic and childlike climax over C', 'full choir pad, brass, bells', 'drives on without an ending'], ['quiet', 'ending'])])
# For a piece that must not have a tune of its own or a dance beat: what stands in every part, and what is left out.
MOOD = {'void/void': (['original instrumental video game music', 'steady tempo underneath', 'great production quality', 'no dominant lead melody'], ['lyrics', 'spoken words', 'pop song', 'dance beat', 'happy', 'fade out', 'final chord'])}


def bar(name):
    bpm, beats = SONGS[name][:2]
    return beats * 60 / bpm


def plan(name):
    """With the words for the whole piece in every part, all parts came out as one and the same groove. So they stand in the first part only;
    a part that has to differ is held loosely to its neighbors, and is told what to leave out."""
    bpm, beats, whole, parts = SONGS[name]
    always, avoid = MOOD.get(name, (ALWAYS, AVOID))
    chunks, pulse = [], [f'{bpm} BPM', '7/4 and 5/4 in turn' if beats == 12 else f'{beats}/4', 'same console game soundtrack']
    for i, (part, bars, words, *no) in enumerate(parts + [('A once more', 2, ['the section after the intro begins again, full band, keeps going'])]):
        chunks.append({'text': f'[{part}]', 'duration_ms': max(3000, round(bars * bar(name) * 1000)),
                       'positive_styles': whole + words + always if i == 0 else words + pulse + always[1:], 'negative_styles': (no[0] if no else []) + avoid,
                       'context_adherence': 'low' if no else 'medium' if i else 'high'})
    return {'chunks': chunks}


def seconds(name):
    return sum(c['duration_ms'] for c in plan(name)['chunks']) / 1000
