"""Turns Blender's pictures of one cabinet into what the page loads: cut to size, AVIF for the machines, and one small manifest.
python3 tools/arcade-cabinets/pack.py <folder from Blender> images/arcade/<game id> [still.png]"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageEnhance

source, target = Path(sys.argv[1]), Path(sys.argv[2])
still = sys.argv[3] if len(sys.argv) > 3 else None
REST, TURN = 55, 47  # quality
LOW = 1.08  # at rest nobody sees further down than this
target.mkdir(parents=True, exist_ok=True)
sheet = json.loads((source / 'cabinet.json').read_text())
left, right, top, bottom = sheet.pop('view')


def cut(file, name, quality, kind, low=9, **more):
    """Saves only the part with something in it; returns its place in metres: left, top, width, height."""
    picture = Image.open(source / file).convert('RGBA')
    unit = picture.width / (right - left)
    seen = picture.getchannel('A').point(lambda a: 255 if a > 5 else 0)
    x0, y0, x1, y1 = seen.getbbox()
    y1 = min(y1, round((low - top) * unit))
    picture.crop((x0, y0, x1, y1)).save(target / name, kind, quality=quality, **more)
    return [round(v, 4) for v in (left + x0 / unit, top + y0 / unit, (x1 - x0) / unit, (y1 - y0) / unit)]


sheet["dots"] = round(Image.open(source / sheet["turn"][0]["file"]).width / (right - left), 2)
sheet['rest'] = {'file': 'rest.avif', 'box': cut('rest.png', 'rest.avif', REST, 'AVIF', LOW, speed=5)}
for step in sheet['turn']:
    name = step['file'].replace('.png', '.avif')
    step['box'], step['file'] = cut(step['file'], name, TURN, 'AVIF', speed=5), name
# The small machine for the start screens: marquee, glass and deck, a little brighter because it is so small.
rest = Image.open(source / 'rest.png').convert('RGBA')
unit = rest.width / (right - left)
solid = rest.getchannel('A').point(lambda a: 255 if a > 250 else 0)
x0, y0, x1, y1 = solid.getbbox()
beside = solid.crop((0, round((-0.25 - top) * unit), rest.width, round((0.2 - top) * unit))).getbbox()
sheet['edge'], sheet['crown'] = round(left + beside[0] / unit, 4), round(top + y0 / unit, 4)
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
print(f"{target.name}: at rest {size(['rest.avif'])} KB, turn {size(s['file'] for s in sheet['turn'])} KB in {len(sheet['turn'])} pictures, small {size(['mini.webp'])} KB")
