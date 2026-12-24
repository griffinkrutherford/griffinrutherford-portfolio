"""Chatter: for each family of syllables five short sounds of their own. No words, nobody's voice.
A long take with several sounds in it was tried first: it came out as one sound and silence."""
SAY = 'Very short game dialogue blip, one single sound of about 70 milliseconds, {how}: {what}. Dry, close, isolated, starts at once, no music, no human voice, no reverb.'
HOW = ['plain', 'a little higher and shorter', 'a little lower and softer', 'with a tiny double hit', 'rising at the end']
VOICES = {
    # Kaleidovoid
    'wet': 'a small wet starfish arm popping off glass, a tiny rubbery wet click',
    'claws': 'a little crab clacking its claws, a hollow shell click',
    'spring': 'a wind-up tin bird, a small key ratchet click with a springy metallic chirp',
    'backward': 'a deep hollow thump on a huge empty pipe with a dark round tone, clearly audible',
    # aMAZEment
    'spoon': 'a teaspoon tapping a porcelain cup with something soft in it, round and wobbling',
    'purse': 'a brass purse clasp snapping, two coins behind it, small and quick',
    'stove': 'an old cast iron stove door knocking shut lightly, low, dry, a little ember crackle',
    'tin': 'the lid of a small tin clicking shut, neat and light',
    'keyhole': 'a low airy toot across the neck of a bottle, near and calm, clearly audible',
}


def order(name):
    family, n = name.split('-')
    return SAY.format(how=HOW[int(n) - 1], what=VOICES[family])


GAMES = {'void': ['wet', 'claws', 'spring', 'backward'], 'maze': ['spoon', 'purse', 'stove', 'tin', 'keyhole']}
