"""
Luna's portraits for the arcade: four frames each (rest, blink, ear flick, wave), side by side, from the official
112x126 pixel pictures of Lune Synth. The pictures are only read. Every frame keeps their pixels and their colors.

    python3 tools/luna-portraits.py <folder with luna_*_pixel_112x126.png> images/arcade
"""
import sys
from PIL import Image

W, H, TOP = 114, 114, 5          # one frame, and the first row of the source it shows
RIM, DARK = (201, 210, 224, 255), (16, 10, 22, 255)
# mood: eyes (x0, y0, x1, y1), the ear's seed row range and a column inside it, paws (box, lean at the top in pixels)
MOODS = {
    'attentive': dict(eyes=[(49, 49, 55, 53), (65, 45, 68, 50)], ear=(55, 74, 34)),
    'celebrate': dict(eyes=[(52, 49, 57, 54), (66, 47, 69, 52)], ear=(55, 73, 38), paws=[((2, 46, 23, 66), 2), ((88, 44, 110, 66), -2)]),
    'curious': dict(eyes=[(48, 52, 53, 57), (62, 45, 65, 50)], ear=(60, 79, 31), paws=[((78, 66, 101, 88), 2)]),
    'delighted': dict(eyes=[(52, 50, 56, 55), (66, 47, 69, 53)], ear=(56, 74, 34)),
    'encourage': dict(eyes=[(55, 51, 60, 56), (70, 50, 73, 55)], ear=(56, 73, 37), paws=[((18, 77, 41, 98), -2)]),
    'laughing': dict(eyes=[], ear=(56, 74, 34)),
    'thinking': dict(eyes=[(52, 49, 58, 54), (66, 44, 70, 50)], ear=(58, 76, 34)),
}

orange = lambda p: p[0] > 140 and p[0] - p[2] > 60
navy = lambda p: p[2] > p[0] + 12 and p[0] < 40


def blink(im, eyes):
    for x0, y0, x1, y1 in eyes:
        y0 -= 1
        fur = next(im.getpixel((x, y0 - 2)) for x in range(x0, x1 + 1) if orange(im.getpixel((x, y0 - 2))))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if not orange(im.getpixel((x, y))):
                    im.putpixel((x, y), fur)
        for x in range(x0, x1 + 1):
            im.putpixel((x, y1 - 1 - (1 if x in (x0, x1) else 0)), DARK)


def flick(im, first, last, seed):
    """The ear swings out: the lower, the further."""
    src = im.copy()
    for y in range(first, last + 1):
        by = 1 if y < first + (last - first) * .45 else 2
        left = right = seed
        while left > 0 and not navy(src.getpixel((left, y))) and (orange(src.getpixel((left, y))) or sum(src.getpixel((left, y))[:3]) < 330):
            left -= 1
        while orange(src.getpixel((right, y))) and right < 70:
            right += 1
        for x in range(left + 1, right):
            im.putpixel((max(0, x - by), y), src.getpixel((x, y)))


def wave(im, box, lean):
    x0, y0, x1, y1 = box
    src = im.copy()
    sky = src.getpixel((56, 14))
    for y in range(y0, y1 + 1):
        by = round(lean * (y1 - y) / (y1 - y0))
        if not by:
            continue
        row = [x for x in range(x0, x1 + 1) if not navy(src.getpixel((x, y)))]
        # Stars are not part of the paw.
        row = [x for x in row if orange(src.getpixel((x, y))) or any(orange(src.getpixel((k, y))) for k in range(max(0, x - 9), min(111, x + 9)))]
        for x in row:
            beside = src.getpixel((x1 + 1, y)) if lean < 0 and x0 < 40 else sky
            im.putpixel((x, y), beside if not orange(beside) else sky)
        for x in row:
            if 0 <= x + by < 112:
                im.putpixel((x + by, y), src.getpixel((x, y)))


def framed(im):
    """A round window with a thin silver rim."""
    out = Image.new('RGBA', (W, H))
    out.paste(im.crop((0, TOP, 112, TOP + H)), (1, 0))
    solid = lambda x, y: 0 <= x < W and 0 <= y < H and out0.getpixel((x, y))[3] > 0
    out0 = out.copy()
    for y in range(H):
        for x in range(W):
            if solid(x, y) and not all(solid(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), RIM)
    return out


def main(source, target):
    for mood, about in MOODS.items():
        rest = Image.open(f'{source}/luna_{mood}_pixel_112x126.png').convert('RGBA')
        disc = rest.copy()
        frames = [disc, rest.copy(), rest.copy(), rest.copy()]
        blink(frames[1], about['eyes'])
        flick(frames[2], *about['ear'])
        for box, lean in about.get('paws', []):
            wave(frames[3], box, lean)
        for f in frames:
            f.putalpha(rest.getchannel('A'))
        sheet = Image.new('RGBA', (W * 4, H))
        for i, f in enumerate(frames):
            sheet.paste(framed(f), (i * W, 0))
        clear = (0, 0, 0, 0)
        colors = [clear] + sorted({p for p in sheet.getdata() if p[3]})
        assert len(colors) <= 256, len(colors)
        at = {c: i for i, c in enumerate(colors)}
        flat = Image.new('P', sheet.size)
        flat.putpalette([v for c in colors for v in c[:3]])
        flat.putdata([at[p] if p[3] else 0 for p in sheet.getdata()])
        flat.save(f'{target}/luna-{mood}.png', optimize=True, transparency=0)
        print(mood, len(colors) - 1, 'colors')


main(*sys.argv[1:3])
