"""Turns the drawn letters (facet.txt, signpost.txt) into fonts/arcade/*.woff2 and *.ttf, and into css/arcade-fonts.css.

    python3 tools/arcade-fonts/build.py          writes the fonts
    python3 tools/arcade-fonts/build.py check    says whether the fonts in the repository are the drawn ones

Needs fontTools and brotli. Every dot is 125 of 1000 units and every letter 1000 wide, so at 8 px (or 16, 24 ...) a dot is a whole pixel.
The style sheet carries the fonts inside it, so no letter is ever shown in another font first.
Both faces have the measures of the letters they replaced: nothing on any screen moves.
"""
import base64
import io
import sys
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'fonts' / 'arcade'
FACES = {'facet': 'Arcade Facet', 'signpost': 'Arcade Signpost', 'facet-text': 'Arcade Facet Text'}
NATURAL = {'facet-text': 'facet'}  # letters as wide as they are drawn, ten rows high; signs that are not in its table come from the other
SHEET = HERE.parent.parent / 'css' / 'arcade-fonts.css'
DOT, EM = 125, 1000
SAME = {'\u00a0': ' ', '\u00ad': '-', '\u2010': '-', '\u2011': '-', '\u2212': '-', '\u2044': '/', '\u2715': '×'}
MARKS = {'acute': ('....##..', '...#....'), 'grave': ('..#.....', '...##...'), 'round': ('...#....', '..#.#...'), 'dots': ('.##.##..', '........'), 'wave': ('..##.#..', '.#.##...')}
MARKED = {'acute': 'áéíóú', 'grave': 'àèìòù', 'round': 'âêîôû', 'dots': 'äëïöü', 'wave': 'ãñõ'}
PLAIN = {'acute': 'aeiou', 'grave': 'aeiou', 'round': 'aeiou', 'dots': 'aeiou', 'wave': 'ano'}


def read(name):
    """{letter: its eight rows}"""
    lines = [line for line in (HERE / f'{name}.txt').read_text(encoding='utf8').split('\n') if line and not line.startswith(';;')]
    letters, high = {}, 10 if name in NATURAL else 8
    for at in range(0, len(lines), high + 1):
        names, rows = lines[at].split(), [line.split() for line in lines[at + 1:at + 1 + high]]
        for i, letter in enumerate(names):
            drawn = [row[i] for row in rows]
            if letter in letters or len(letter) != 1 or any(len(row) != 8 or set(row) - {'.', '#'} for row in drawn):
                raise SystemExit(f'{name}.txt: {letter!r} is drawn twice or not in 8 x {high} dots')
            letters[letter] = drawn
    letters[' '] = ['........'] * 8
    if name in NATURAL:
        for letter, drawn in read(NATURAL[name]).items():
            if letter not in 'áéíóúàèìòùâêîôûäëïöüãñõ' and letter not in SAME:
                letters.setdefault(letter, drawn)
    for letter, like in SAME.items():
        letters.setdefault(letter, letters[like])
    for mark, whole in MARKED.items():
        for letter, plain in zip(whole, PLAIN[mark]):
            letters.setdefault(letter, [*MARKS[mark], *letters[plain][2:]])
    return letters


def width(letters, letter):
    """In a face of natural widths: the drawing and one empty column. Figures are equally wide, so that a number does not move while it counts."""
    wide = lambda one: max((x for row in letters[one] for x, dot in enumerate(row) if dot == '#'), default=2) + 2
    return max(map(wide, '0123456789')) if letter in '0123456789' else min(8, wide(letter))


def outline(rows):
    """The edge of the ink as closed lines with the ink on the right. Two dots that touch only at a corner stay two shapes."""
    ink = {(x, 7 - y) for y, row in enumerate(rows) for x, dot in enumerate(row) if dot == '#'}
    edges = {}
    for x, y in ink:
        for beside, start, end in (((x - 1, y), (x, y), (x, y + 1)), ((x, y + 1), (x, y + 1), (x + 1, y + 1)), ((x + 1, y), (x + 1, y + 1), (x + 1, y)), ((x, y - 1), (x + 1, y), (x, y))):
            if beside not in ink:
                edges.setdefault(start, []).append(end)
    pen = TTGlyphPen(None)
    while edges:
        first = here = min(edges)
        way, line = None, []
        while True:
            ends = edges[here]
            turn = lambda end: way[0] * (end[1] - here[1]) - way[1] * (end[0] - here[0]) if way else 0
            end = min(ends, key=turn)  # to the right where four edges meet
            ends.remove(end)
            if not ends:
                del edges[here]
            step = (end[0] - here[0], end[1] - here[1])
            if step != way:
                line.append(here)
            way, here = step, end
            if here == first:
                break
        if len(line) > 4 and (line[0][0] == line[1][0] == line[-1][0] or line[0][1] == line[1][1] == line[-1][1]):
            line = line[1:]
        pen.moveTo((line[0][0] * DOT, line[0][1] * DOT))
        for x, y in line[1:]:
            pen.lineTo((x * DOT, y * DOT))
        pen.closePath()
    return pen.glyph()


def build(name, family):
    letters = read(name)
    box = TTGlyphPen(None)
    for path in (((0, 125), (0, 1000), (875, 1000), (875, 125)), ((125, 250), (750, 250), (750, 875), (125, 875))):
        box.moveTo(path[0])
        for point in path[1:]:
            box.lineTo(point)
        box.closePath()
    named = {letter: f'u{ord(letter):04X}' for letter in sorted(letters)}
    order = ['.notdef', *named.values()]
    font = FontBuilder(EM, isTTF=True)
    font.setupGlyphOrder(order)
    font.setupCharacterMap({ord(letter): glyph for letter, glyph in named.items()})
    shapes = {'.notdef': box.glyph(), **{named[letter]: outline(rows) for letter, rows in letters.items()}}
    font.setupGlyf(shapes)
    wide = {named[letter]: DOT * width(letters, letter) for letter in letters} if name in NATURAL else {}
    font.setupHorizontalMetrics({glyph: (wide.get(glyph, EM), getattr(shapes[glyph], 'xMin', 0) or 0) for glyph in order})
    font.setupHorizontalHeader(ascent=EM, descent=0)
    font.setupNameTable({'familyName': family, 'styleName': 'Regular', 'uniqueFontIdentifier': f'{family} 1', 'fullName': family, 'psName': family.replace(' ', ''), 'version': 'Version 1.000', 'copyright': 'Drawn for griffinrutherford.com'})
    font.setupOS2(version=4, sTypoAscender=EM, sTypoDescender=0, sTypoLineGap=0, usWinAscent=EM, usWinDescent=2 * DOT if name in NATURAL else 0, sxHeight=750, sCapHeight=EM, fsSelection=192)
    font.setupPost(isFixedPitch=int(name not in NATURAL))
    font.font['head'].created = font.font['head'].modified = 3849120000  # the same letters give the same file
    font.font.recalcTimestamp = False
    return font.font


# Who uses which face. It stands beside the faces so that the two always arrive together: a page or a sheet of an earlier version, kept by a
# browser, then shows the new letters everywhere or not at all. `:root:root` outranks the rule that css/pacman.css had for the old letters.
USE = """:root:root, [data-game="maze"] { --pixel-font: 'Arcade Signpost', 'Courier New', monospace; --body-font: var(--pixel-font); }
[data-game="shooter"], [data-cabinet="shooter"], .kv-dialog { --pixel-font: 'Arcade Facet', 'Courier New', monospace; --body-font: 'Arcade Facet Text', 'Courier New', monospace; } /* headings, buttons and scores; longer texts, notes and codes */"""


def main():
    checking = sys.argv[1:] == ['check']
    OUT.mkdir(parents=True, exist_ok=True)
    rules = ["/* The arcade's own letters, written by tools/arcade-fonts/build.py: draw them there. The fonts lie in here so that no other font shows first. */"]
    for name, family in FACES.items():
        for kind in ('ttf', 'woff2'):
            font, made, file = build(name, family), io.BytesIO(), OUT / f'{name}.{kind}'
            font.flavor = None if kind == 'ttf' else 'woff2'
            font.save(made)
            if checking:
                there, now = TTFont(file), TTFont(io.BytesIO(made.getvalue()))
                same = there.getBestCmap() == now.getBestCmap() and all(there['glyf'][g] == now['glyf'][g] and there['hmtx'][g] == now['hmtx'][g] for g in now.getGlyphOrder())
                if not same:
                    raise SystemExit(f'{file.name} is not what {name}.txt draws: run tools/arcade-fonts/build.py')
            else:
                file.write_bytes(made.getvalue())
        data = base64.b64encode((OUT / f'{name}.woff2').read_bytes()).decode()
        rules.append(f"@font-face {{ font-family: '{family}'; font-style: normal; font-weight: 400; font-display: block; src: url('data:font/woff2;base64,{data}') format('woff2'); }}")
        print(f'{family}: {len(read(name))} letters, {(OUT / f"{name}.woff2").stat().st_size} bytes')
    text = '\n'.join([*rules, USE]) + '\n'
    if not checking:
        SHEET.write_text(text, encoding='utf8')
    elif SHEET.read_text(encoding='utf8') != text:
        raise SystemExit('css/arcade-fonts.css is not made of these fonts: run tools/arcade-fonts/build.py')


if __name__ == '__main__':
    main()
