"""Kaleidovoid: a showpiece of the late eighties that has gone strange.
blender -b -P tools/arcade-cabinets/kaleidovoid.py -- textures=<folder> out=<folder> [blend=<file>] [grey=1] [only=rest|turn|<angle>] [samples=n]"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: F403

root = fresh()
MIDDLE = Vector((0, -0.02, 1.215))
WIDE, HIGH = 0.36, 0.54  # 180 x 270 game pixels
HALF, WALL = 0.262, 0.026
TAN = math.tan(LEAN)

art = surface('side art', art='kaleidovoid-side', rough=0.28, coat=0.8, coat_rough=0.06, scratches=0.12, tint=(0.85, 0.85, 0.9))
paint = surface('iridescent paint', (0.10, 0.03, 0.34), 0.2, 0.85, coat=1, coat_rough=0.04, film=430, scratches=0.08)
pearl = surface('pearl', (0.30, 0.12, 0.62), 0.16, 0.9, coat=1, film=620, scratches=0.05)
black = surface('piano black', (0.006, 0.004, 0.014), 0.14, coat=1, scratches=0.12)
mirror = surface('mirror', (0.95, 0.95, 1), 0.2, 1, scratches=0.05, art='kaleidovoid-mirror', glow=0.22)
chrome = surface('chrome', (0.85, 0.85, 0.92), 0.08, 1, scratches=0.12)
smoke = surface('smoked acrylic', (0.004, 0.002, 0.010), 0.06, coat=1, scratches=0.1)


def wave(z, size=1):
    return size * 0.011 * math.sin(z * 34)


# The front edge never runs straight: it moves like the skies inside.
FRONT = [(-0.275, 0.0), (-0.275, 0.10)]
FRONT += [(-0.285 + wave(z, 1.3), z) for z in (0.12 + i * 0.012 for i in range(51))]
FRONT += [(-0.335, 0.755), (-0.385, 0.785), (-0.405, 0.82), (-0.398, 0.855), (-0.36, 0.885), (-0.18, 0.925), (-0.145, 0.955)]
FRONT += [(-0.125 + (z - 0.96) * TAN + wave(z), z) for z in (0.975 + i * 0.012 for i in range(43))]
FRONT += [(-0.075, 1.500), (-0.115, 1.515), (-0.140, 1.540), (-0.143, 1.58), (-0.138, 1.62), (-0.118, 1.67), (-0.075, 1.725), (-0.01, 1.77), (0.07, 1.792)]
OUTLINE = FRONT + [(0.17, 1.77), (0.26, 1.71), (0.33, 1.62), (0.365, 1.50), (0.37, 1.30), (0.37, 0.0)]
# Soften the coarse part of the outline, from the brow over the hood to the back; the floor stays square.
low = next(i for i, p in enumerate(OUTLINE) if p[1] >= 1.50)
hood_line = OUTLINE[low - 1:-1]
for _ in range(3):
    hood_line = [hood_line[0]] + [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(hood_line, hood_line[1:]) for t in (0.25, 0.75)] + [hood_line[-1]]
OUTLINE = OUTLINE[:low - 1] + hood_line + OUTLINE[-1:]
for side in (-1, 1):
    a, b = side * HALF, side * (HALF + WALL)
    prism('side', OUTLINE, min(a, b), max(a, b), root, art, black)
    # Three pearl ribs, each a step behind the last.
    for k, (radius, x) in enumerate(((0.010, 0.006), (0.0085, 0.021), (0.0065, 0.033))):
        ribs = [Vector((side * (HALF + x + 0.0035 * math.sin(z * 34 + k * 1.6)), y - 0.004 + k * 0.007, z)) for y, z in OUTLINE]
        tube('rib', ribs, radius, root, (pearl, chrome, paint)[k], closed=True)


def bow(u, deep):
    return deep * (1 - (2 * u - 1) ** 2)


def across(name, high, low, material, deep=0.0, **more):
    return skin(name, lambda u, v: Vector(((2 * u - 1) * HALF, high[0] + (low[0] - high[0]) * v - bow(u, deep), high[1] + (low[1] - high[1]) * v)), root, material, 40, 6, **more)


# The light box bows out toward the player under a round hood.
SIGN_TOP, SIGN_LOW, BOW = (-0.124, 1.632), (-0.140, 1.531), 0.05
light_box = surface('marquee', art='kaleidovoid-marquee', rough=0.35, glow=1.25, scratches=0.06)
light_box.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0.12  # the studio lamp must not lie over the lettering
sign = across('marquee', SIGN_TOP, SIGN_LOW, light_box, BOW)
for y, z in (SIGN_TOP, SIGN_LOW):
    tube('sign edge', [Vector(((2 * u - 1) * HALF, y - 0.003 - bow(u, BOW), z)) for u in (i / 40 for i in range(41))], 0.0075, root, chrome)


def hood(u, v):
    x, a = 2 * u - 1, v * math.radians(100)
    ripple = 0.006 * math.sin(v * 26 + abs(x) * 5) * math.sin(min(1, v * 6) * math.pi / 2)
    y = SIGN_TOP[0] - bow(u, BOW) * math.cos(a) + 0.19 * (1 - math.cos(a)) - ripple * math.cos(a)
    return Vector((x * HALF, y, SIGN_TOP[1] + 0.004 + (0.135 + bow(u, 0.045)) * math.sin(a) + ripple * math.sin(a)))


skin('hood', hood, root, paint, 60, 70)
across('soffit', (-0.138, 1.528), (0.035, 1.508), black, BOW * 0.6)
# Behind: a printed board let in between the sides, with screws, a vent, a service door, a plate and a cable. Something looks out of the vent.
BEHIND = 0.352
back = lambda x, z, out=0.0: Vector((x, BEHIND + out, z))
board = lambda name, x0, x1, z1, z0, out, material, **more: sheet(name, [back(x1, z1, out), back(x0, z1, out), back(x0, z0, out), back(x1, z0, out)], root, material, **more)
print_ink = surface('back print', art='kaleidovoid-back', rough=0.42, coat=0.35, coat_rough=0.2, scratches=0.35, glow=0.22)
VENT = (1.355, 1.175)
for x0, x1, z1, z0 in ((-HALF, HALF, 1.56, VENT[0]), (-HALF, -0.17, VENT[0], VENT[1]), (0.17, HALF, VENT[0], VENT[1]), (-HALF, HALF, VENT[1], 0.02)):
    made = board('back board', x0, x1, z1, z0, 0, print_ink)
    for loop, (x, z) in zip(made.data.uv_layers[0].data, [(made.data.vertices[l.vertex_index].co.x, made.data.vertices[l.vertex_index].co.z) for l in made.data.loops]):
        loop.uv = (0.5 - x / (2 * HALF), (z - 0.02) / 1.54)
board('back dark', -0.18, 0.18, VENT[0] + 0.01, VENT[1] - 0.01, -0.05, surface('vent dark', (0.001, 0, 0.003), 1))
for k in range(7):
    z = VENT[0] - 0.014 - k * 0.0253
    box('slat', back(0, z, -0.004), (0.345, 0.018, 0.0045), root, surface('slat', (0.06, 0.02, 0.16), 0.3, 0.8, coat=1, film=430), Matrix.Rotation(math.radians(-38), 4, 'X'), 0.001)
for x, z, r in ((-0.03, 1.262, 0.036),):  # somebody left a marble in there
    disc('marble', back(x, z, -0.030), r, root, surface('marble', art='kaleidovoid-lens', rough=0.1, glow=1.1), 40)
tube('vent rim', [back(x, z, 0.001) for x, z in ((-0.172, VENT[0]), (0.172, VENT[0]), (0.172, VENT[1]), (-0.172, VENT[1]))], 0.004, root, chrome, closed=True)
board('door', -0.17, 0.17, 0.62, 0.20, 0.010, surface('door print', art='kaleidovoid-door', rough=0.35, coat=0.6, scratches=0.3, glow=0.2), thick=0.010, width=0.002)
for z in (0.56, 0.26):
    lathe('hinge', back(0.172, z - 0.03, 0.012), [(0.006, 0), (0.006, 0.06), (0.003, 0.063)], root, chrome, Vector((0, 0, 1)), 20)
lathe('door lock', back(-0.14, 0.41, 0.010), [(0.013, 0), (0.013, 0.006), (0.010, 0.008), (0.003, 0.008)], root, chrome, Vector((0, 1, 0)), 32)
box('key hole', back(-0.14, 0.41, 0.0185), (0.0025, 0.001, 0.010), root, surface('slot', (0, 0, 0), 1), width=0)
board('serial plate', -0.095, 0.095, 0.765, 0.676, 0.002, surface('serial plate', art='kaleidovoid-serial', rough=0.35, metal=0.5, scratches=0.4, glow=0.12), thick=0.002, width=0.0006)
for x in (-0.29, -0.1, 0.1, 0.29):
    for z in (1.53, 0.05):
        screw(back(x, z, 0.001), root, chrome, Vector((0, 1, 0)), 0.0055)
for x in (-0.29, 0.29):
    for z in (1.2, 0.85, 0.45):
        screw(back(x, z, 0.001), root, chrome, Vector((0, 1, 0)), 0.0055)
for x in (-0.087, 0.087):
    screw(back(x, 0.7205, 0.003), root, chrome, Vector((0, 1, 0)), 0.003)
tube('cable', [Vector(p) for p in ((0.21, 0.34, 0.115), (0.21, 0.375, 0.11), (0.212, 0.41, 0.075), (0.214, 0.43, 0.03), (0.19, 0.45, 0.009), (0.13, 0.475, 0.006), (0.04, 0.485, 0.006))], 0.0055, root, black)
skin('crown back', lambda u, v: Vector(((2 * u - 1) * HALF, 0.08 + 0.28 * v, 1.77 - 0.22 * v * v)), root, paint, 24, 24)

# The end of a kaleidoscope sits on the hood: a ball of cut glass in a cog, which turns toward the player.
EYE, GAZE = Vector((0, -0.150, 1.722)), Vector((0.10, -1, 0.02)).normalized()
SIDE = GAZE.cross(Vector((0, 0, 1))).normalized()
RISE = SIDE.cross(GAZE).normalized()
BALL = 0.05


def ball(u, v):
    a, b = (u - 0.5) * math.radians(170), (0.5 - v) * math.radians(170)
    return EYE + BALL * (GAZE * math.cos(a) * math.cos(b) + SIDE * math.sin(a) * math.cos(b) + RISE * math.sin(b))


eyeball = skin('eye', ball, root, surface('cut glass', art='kaleidovoid-lens', rough=0.05, coat=1, glow=0.75, scratches=0), 40, 40)
for loop, uv in zip(eyeball.data.loops, eyeball.data.uv_layers[0].data):  # as a flat picture seen from the front, so the petals stay round
    spot = (eyeball.data.vertices[loop.vertex_index].co - EYE) / BALL
    uv.uv = (0.5 + spot.dot(SIDE) / 2, 0.5 + spot.dot(RISE) / 2)
gold = surface('gold', (0.95, 0.52, 0.14), 0.2, 1, coat=1, scratches=0.3)
lathe('cog', EYE - GAZE * 0.012, [(0.050, -0.03), (0.0655, -0.03), (0.0655, 0.016), (0.062, 0.021), (0.054, 0.021), (0.0475, 0.014)], root, gold, GAZE, 96)
for k in range(12):
    a = (k + 0.5) / 12 * math.tau
    way = SIDE * math.cos(a) + RISE * math.sin(a)
    turn = Matrix((way.cross(GAZE), GAZE, way)).transposed().to_4x4()
    box('tooth', EYE - GAZE * 0.012 + way * 0.069, (0.014, 0.024, 0.014), root, gold, turn, 0.002)

# The glass stands between two walls of folded mirrors.
MASK = 0.402
frame('mask', MIDDLE, MASK, 0.592, (WIDE, HIGH), 0.03, root, black, drop=0.004)
for side in (-1, 1):
    def fold(u, v, side=side):
        x = MASK / 2 + (HALF - MASK / 2) * u
        ridge = 0.010 * (1 - abs((v * 9) % 1 * 2 - 1)) * (1 - abs(2 * u - 1))
        return MIDDLE + RIGHT * side * x + UP * (0.292 - 0.592 * v) + NORMAL * (0.02 + 0.060 * u + ridge)
    made = skin('mirror', fold, root, mirror, 2, 18, flat=True)
    tube('mirror edge', [fold(0, v / 10) + NORMAL * 0.001 for v in range(11)], 0.0032, root, chrome)

# The deck swells toward the player.
BACK, EDGE = Vector((0, -0.095, 0.932)), Vector((0, -0.392, 0.866))
slope = (EDGE - BACK).normalized()
rise = RIGHT.cross(-slope).normalized()


def deck(u, v):
    return BACK.lerp(EDGE, v) + RIGHT * (2 * u - 1) * HALF + slope * bow(u, 0.045) * v


on = lambda x, t: BACK.lerp(EDGE, t) + RIGHT * x
top = skin('deck', deck, root, surface('deck', art='kaleidovoid-deck', rough=0.16, coat=1, coat_rough=0.04, scratches=0.2), 40, 20)
for loop, uv in zip(top.data.loops, top.data.uv_layers[0].data):  # laid flat and cut at the bowed edge, not pulled out to it
    uv.uv = (uv.uv[0], 1 - (top.data.vertices[loop.vertex_index].co - BACK).dot(slope) / ((EDGE - BACK).length + 0.045))
tube('deck edge', [deck(i / 40, 1) - rise * 0.004 for i in range(41)], 0.0095, root, chrome)
skin('apron', lambda u, v: deck(u, 1) - rise * 0.008 + Vector((0, 0.012 + 0.105 * v ** 2 + bow(u, 0.03) * v, -0.115 * v)), root, paint, 40, 12)


def lamp(spot, colour, size=0.021):
    lathe('rim', spot, [(size * 1.4, 0), (size * 1.4, 0.005), (size * 1.25, 0.009), (size * 1.06, 0.009), (size * 1.04, 0.003)], root, chrome, rise)
    cap = lathe('lamp', spot, [(size, 0), (size, 0.012), (size * 0.93, 0.0155), (size * 0.6, 0.0165)], root, surface('lamp', colour, 0.1, coat=1, glow=1.1, emit=colour, scratches=0), rise)
    area(spot + rise * 0.03, rise * -1, (0.05, 0.05), 0.12, colour, root, glossy=False)
    return cap


STICK, FIRE, COLOR = on(-0.1125, 0.5), on(0.060, 0.533), on(0.1613, 0.445)
lean = (rise + RIGHT * -0.10 - slope * 0.10).normalized()
lathe('collar', STICK, [(0.034, 0), (0.033, 0.004), (0.013, 0.007), (0.012, 0.007)], root, chrome, rise)
shaft = lathe('shaft', STICK, [(0.006, 0), (0.006, 0.055)], root, chrome, lean, 24)
gem = lathe('gem', STICK + lean * 0.05, [(0.006, 0), (0.021, 0.024), (0.017, 0.037), (0.008, 0.045)], root, surface('gem', (0.30, 0.80, 1), 0.04, 0.1, coat=1, film=500, glow=0.5, emit=(0.12, 0.7, 1), scratches=0), lean, 8)
gem.data.polygons.foreach_set('use_smooth', [False] * len(gem.data.polygons))
fire = lamp(FIRE, (0.05, 0.75, 1))
color = lamp(COLOR, (1, 0.10, 0.42))

# Below: rings run out from a coin slot shaped like a pupil.
HEART = Vector((0, 0, 0.43))


def rings(u, v):
    x, z = (2 * u - 1) * HALF, 0.765 - 0.75 * v
    r = math.hypot(x, z - HEART.z)
    calm = min(1, max(0, (r - 0.085) / 0.05)) * min(1, (1 - abs(2 * u - 1)) * 6, (1 - v) * 8)
    return Vector((x, -0.292 - 0.014 * math.cos(r * 105) * calm, z))


skin('front', rings, root, paint, 120, 150)
across('kick', (-0.268, 0.09), (-0.262, 0.0), surface('shadow', (0, 0, 0), 1))
lathe('coin ring', Vector((0, -0.290, HEART.z)), [(0.095, 0), (0.095, 0.016), (0.088, 0.022), (0.078, 0.022), (0.074, 0.012)], root, chrome, Vector((0, -1, 0)), 72)
disc('iris', Vector((0, -0.306, HEART.z)), 0.077, root, surface('iris', art='kaleidovoid-lens', rough=0.1, coat=1, glow=0.35, tint=(0.75, 0.6, 1)))
box('coin slot', Vector((0, -0.310, HEART.z)), (0.007, 0.004, 0.044), root, surface('slot', (0, 0, 0), 1), width=0.001)

screen(MIDDLE, WIDE, HIGH, root, 6, (0.75, 0.4, 1))
glow = area((0, -0.19, 1.535), (0, 0.2, -1), (0.42, 0.05), 1.4, (1, 0.6, 0.9), root, glossy=False)
room()
floor()
render(root, 'kaleidovoid', MIDDLE, WIDE, HIGH, {
    'stick': STICK + lean * 0.075, 'fire': FIRE, 'color': COLOR, 'coin': Vector((0, -0.310, HEART.z)), 'eye': EYE, 'sign': Vector((0, SIGN_TOP[0] - BOW, 1.585)), 'side': Vector((HALF + WALL, -0.02, 1.15)), 'floor': Vector((0, 0, 0))
}, {
    'stick': (leans([shaft, gem], STICK), -0.075, -0.125, 0.075, 0.045, STICK),
    'fire': (presses([fire], rise * -0.007), -0.045, -0.04, 0.045, 0.04, FIRE), 'color': (presses([color], rise * -0.007), -0.045, -0.04, 0.045, 0.04, COLOR),
    'eye': (leans([eyeball], EYE, 20, GAZE), -0.075, -0.06, 0.075, 0.06, EYE),
    'lamp': (goes_dark(sign, [glow]), -0.36, -0.08, 0.36, 0.09, Vector((0, SIGN_TOP[0] - BOW, 1.585))),
})
