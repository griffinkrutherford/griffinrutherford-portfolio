"""Turns Blender's pictures of one cabinet into what the page loads: cut to size, AVIF for the machines, and one small manifest.
python3 tools/arcade-cabinets/pack.py <folder from Blender> images/arcade/<game id> [still.png]"""
import json
import shutil
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageEnhance

source, target = Path(sys.argv[1]), Path(sys.argv[2])
still = sys.argv[3] if len(sys.argv) > 3 else None
REST, TURN, PLAY = 55, 50, 58  # quality
FADE = 0.16  # the reflection in the floor thins out over this many metres before the picture ends
target.mkdir(parents=True, exist_ok=True)
sheet = json.loads((source / 'cabinet.json').read_text())


def cut(file, name, quality, window, floor=True):
    """Saves only the part with something in it; returns its place in metres: left, top, width, height."""
    left, right, top, bottom = window
    picture = Image.open(source / file).convert('RGBA')
    unit = picture.width / (right - left)
    if floor:
        soft = round(FADE * unit)
        ramp = Image.new('L', (1, picture.height), 255)
        for i in range(soft):
            t = i / soft
            ramp.putpixel((0, picture.height - 1 - i), round(255 * t * t * (3 - 2 * t)))
        picture.putalpha(ImageChops.multiply(picture.getchannel('A'), ramp.resize(picture.size)))
    x0, y0, x1, y1 = picture.getchannel('A').point(lambda a: 255 if a > 2 else 0).getbbox()
    picture.crop((x0, y0, x1, y1)).save(target / name, 'AVIF', quality=quality, speed=5)
    return [round(v, 4) for v in (left + x0 / unit, top + y0 / unit, (x1 - x0) / unit, (y1 - y0) / unit)]


def strips(parts, before, after):
    """Lays the poses of every part side by side."""
    names = []
    for part, about in list(parts.items()):
        poses = [Image.open(source / f'{before}-{part}-{way}.png').convert('RGBA') for way in about['ways'] if (source / f'{before}-{part}-{way}.png').exists()]
        if not poses:
            del parts[part]
            continue
        wide, high = poses[0].size
        strip = Image.new('RGBA', (wide * len(poses), high))
        for i, pose in enumerate(poses):
            strip.paste(pose.resize((wide, high)), (i * wide, 0))
        names.append(f'{after}-{part}.avif')
        strip.save(target / names[-1], 'AVIF', quality=60, speed=5)
    return names


for old in target.glob('*'):
    old.unlink()
view = sheet['view']
left, right, top, bottom = view
sheet['rest'] = {'file': 'rest.avif', 'box': cut('rest.png', 'rest.avif', REST, view)}
for step in sheet['turn']:
    if step['yaw'] == 0:
        step.update(sheet['rest'])
        continue
    name = step['file'].replace('.png', '.avif')
    step['box'], step['file'] = cut(step['file'], name, TURN, view), name
touch = strips(sheet['parts'], 'rest', 'part')
close = sheet['close']
close['box'] = cut('play.png', 'play.avif', PLAY, close['view'], False)
# How far the machine reaches to either side of the middle of its glass, at the height of the glass: the score stands beside that.
front = Image.open(source / 'play.png').convert('RGBA').getchannel('A').point(lambda a: 255 if a > 200 else 0)
metre, half = front.width / (close['view'][1] - close['view'][0]), sheet['screen'][1] / 2
band = front.crop((0, round((-half - close['view'][2]) * metre), front.width, round((half - close['view'][2]) * metre))).getbbox()
close['reach'] = round(max(-close['view'][0] - band[0] / metre, close['view'][0] + band[2] / metre), 4)
hands = strips(close['parts'], 'play', 'play')
shutil.copy(source / 'machine.bin', target / 'machine.bin')
# The small machine for the start screens: marquee, glass and deck, a little brighter because it is so small.
rest = Image.open(source / 'rest.png').convert('RGBA')
unit = rest.width / (right - left)
solid = rest.getchannel('A').point(lambda a: 255 if a > 250 else 0)
x0, y0, x1, y1 = solid.getbbox()
beside = solid.crop((0, round((-0.25 - top) * unit), rest.width, round((0.2 - top) * unit))).getbbox()
sheet['edge'], sheet['crown'] = round(left + beside[0] / unit, 4), round(top + y0 / unit, 4)
x2, y2 = rest.getchannel('A').point(lambda a: 255 if a > 235 else 0).getbbox()[2:]  # without its shadow and reflection
sheet['outline'] = [round(v, 4) for v in (left + x0 / unit, top + y0 / unit, left + x2 / unit, top + y2 / unit)]  # everything that stands there: left, top, right, bottom
if still:
    picture = Image.open(still).convert('RGBA')
    w, h = sheet['screen']
    place = [round(v * unit) for v in (-w / 2 - left, -h / 2 - top, w, h)]
    whole = Image.new('RGBA', rest.size)
    whole.paste(picture.resize((place[2], place[3]), Image.NEAREST), (place[0], place[1]))
    whole.alpha_composite(rest)
    rest = whole
    picture.save(target / 'still.webp', 'WEBP', lossless=True, method=6)
mini = rest.crop((x0, y0, x1, round((0.57 - top) * unit)))
mini = Image.merge('RGBA', (*ImageEnhance.Brightness(mini.convert('RGB')).enhance(1.35).split(), mini.getchannel('A')))
mini.resize((round(mini.width * 176 / mini.height), 176), Image.LANCZOS).save(target / 'mini.webp', 'WEBP', quality=82, method=6)
(target / 'cabinet.json').write_text(json.dumps(sheet, separators=(',', ':')))
size = lambda names: sum((target / n).stat().st_size for n in names) // 1024
print(f"{target.name}: at rest {size(['rest.avif'])} KB, turning {size([s['file'] for s in sheet['turn'] if s['yaw']] + ['machine.bin'])} KB, parts {size(touch)} KB, playing {size(['play.avif', *hands])} KB, small {size(['mini.webp'])} KB")
