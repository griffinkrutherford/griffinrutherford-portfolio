"""aMAZEment: a street house that is also a coin purse. Brass closes over the roof ridge, somebody is up in the attic.
blender -b -P tools/arcade-cabinets/maze.py -- textures=<folder> out=<folder> [blend=<file>] [grey=1] [only=rest|turn|<angle>] [samples=n]"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit  # noqa: E402
from kit import *  # noqa: E402, F403

random.seed(4)
root = fresh()
kit.VIEW = (-0.86, 0.86, -0.82, 1.42)
kit.CLOSE = (0, 0.10, 1.5)  # low enough to see all of the glass under the sign
MIDDLE = Vector((0, -0.02, 1.13))
WIDE, HIGH = 0.54, 0.32  # 270 x 160 game pixels
HALF, WALL = 0.312, 0.024

sides = [surface('side art', art=picture, rough=0.40, coat=0.35, coat_rough=0.2, grain=0.2, wear=(0.42, 0.27, 0.16), scratches=0.25) for picture in ('maze-side-left', 'maze-side')]
plum = surface('plum paint', (0.075, 0.018, 0.110), 0.38, coat=0.4, coat_rough=0.2, wear=(0.42, 0.27, 0.16), scratches=0.2)
brass = surface('brass', (0.86, 0.52, 0.16), 0.24, 1, coat=0.2, scratches=0.35)
old_brass = surface('worn brass', (0.60, 0.34, 0.10), 0.36, 1, scratches=0.45)
leather = surface('leather', art='maze-front', rough=0.46, coat=0.25, coat_rough=0.3, grain=0.5, scratches=0.1)
stone = surface('stone', (0.42, 0.34, 0.36), 0.75, grain=0.6, wear=(0.62, 0.55, 0.54), scratches=0)
wood = surface('cream wood', (0.80, 0.66, 0.48), 0.42, coat=0.3, wear=(0.36, 0.22, 0.14), scratches=0.15)
black = surface('black', (0.010, 0.005, 0.014), 0.5, scratches=0.1)
warm = (1, 0.62, 0.25)

# The side of the house: a gable, a deep porch over the glass, the deck like a window sill, and feet of brick.
EAVE, APEX, BEHIND, REAR = (-0.185, 1.476), (0.085, 1.736), 0.36, (0.36, 1.471)
OUTLINE = rounded([(BEHIND, 0.0), REAR, (*APEX, 0.012), EAVE, (-0.200, 1.366, 0.02), (-0.115, 1.320, 0.03), (-0.095, 0.985, 0.05), (-0.405, 0.905, 0.045), (-0.415, 0.81, 0.05), (-0.318, 0.735, 0.06), (-0.318, 0.0)], 0.004)
for side in (-1, 1):
    a, b = side * HALF, side * (HALF + WALL)
    prism('side', OUTLINE, min(a, b), max(a, b), root, sides[side > 0], plum)
    front = [p for p in OUTLINE if p[0] < -0.09 and 0.10 < p[1] < 1.46]
    tube('brass edge', [Vector((side * (HALF + WALL / 2), y - 0.001, z)) for y, z in front], 0.0105, root, brass)


def across(name, high, low, material, **more):
    """A panel between the two sides, from an upper to a lower (y, z)."""
    return sheet(name, [(-HALF, *high), (HALF, *high), (HALF, *low), (-HALF, *low)], root, material, **more)


# ---------- The roof: rows of clay tiles, each a little out of line ----------
clay = [surface(f'clay {i}', art='maze-tile', rough=0.62, coat=0.15, coat_rough=0.4, tint=tint, scratches=0.05) for i, tint in enumerate(((1, 0.92, 0.9), (0.80, 0.70, 0.74), (1, 1, 0.86), (0.66, 0.50, 0.62)))]
OVER = HALF + WALL + 0.030


def slope_of(low, high):
    """From the eaves to the ridge: where it starts, the way up, the way out, and how long it is."""
    a, b = Vector((0, *low)), Vector((0, *high))
    up = (b - a).normalized()
    out = Vector((1, 0, 0)).cross(up)
    return a, up, out if out.z > 0 else -out, (b - a).length


def tiles(low, high, reach, rows, skip=None):
    foot, up, out, length = slope_of(low, high)
    start, step, count = foot - up * reach, (length + reach) / rows, 12
    wide = 2 * OVER / count
    turn = Matrix((RIGHT, up, out)).transposed()
    for r in range(rows):
        for i in range(-1, count + 1):
            left = max(-OVER, -OVER + (i + (r % 2) * 0.5) * wide)
            right = min(OVER, -OVER + (i + 1 + (r % 2) * 0.5) * wide)
            if right - left < 0.01:
                continue
            spot = start + up * (r + 0.5) * step + RIGHT * (left + right) / 2
            if skip and skip(spot):
                continue
            tip = Matrix.Rotation(math.radians(-7 + random.uniform(-0.8, 0.8)), 3, 'X') @ Matrix.Rotation(math.radians(random.uniform(-0.7, 0.7)), 3, 'Z')
            box('tile', spot + out * 0.017, (right - left - 0.003, step * 1.32, 0.0125), root, random.choice(clay), turn @ tip, 0.0035)
    sheet('roof board', [start + RIGHT * -OVER + up * (length + reach), start + RIGHT * OVER + up * (length + reach), start + RIGHT * OVER, start - RIGHT * OVER], root, plum, thick=0.012, width=0.002)
    return start, up, out


DORMER = Vector((0, -0.080, 1.612))
start_front, up_front, out_front = tiles(EAVE, APEX, 0.034, 7, lambda p: abs(p.x) < 0.075 and 1.53 < p.z < 1.645)
start_back, up_back, out_back = tiles(REAR, APEX, 0.045, 7)
for start in (start_front, start_back):  # gutters
    tube('gutter', [start + Vector((x, 0, -0.004)) for x in (-OVER, OVER)], 0.0105, root, brass)
for side in (-1, 1):  # boards along the gable, over the art
    for low, high, reach in ((EAVE, APEX, 0.034), (REAR, APEX, 0.045)):
        foot, up, out, length = slope_of(low, high)
        a, b = foot - up * reach, foot + up * length
        box('barge board', (a + b) / 2 + RIGHT * side * (OVER - 0.005) - out * 0.016, (0.011, (b - a).length, 0.036), root, wood, Matrix((RIGHT, up, out)).transposed(), 0.002)

# The clasp: a brass frame over the ridge and two balls that snap past each other.
RIDGE = Vector((0, APEX[0], APEX[1] + 0.028))
for side in (-1, 1):
    tube('clasp frame', [RIDGE + Vector((x, side * 0.013, 0.010 if abs(x) < OVER else -0.01)) for x in (-OVER - 0.012, -OVER, OVER, OVER + 0.012)], 0.012, root, brass)
    lathe('clasp hinge', RIDGE + Vector((side * (OVER + 0.004) - 0.010, 0, 0.004)), [(0.022, 0), (0.024, 0.004), (0.024, 0.016), (0.022, 0.020)], root, old_brass, Vector((1, 0, 0)), 32)
    foot, way = RIDGE + Vector((side * 0.026, side * 0.013, 0.012)), Vector((-side * 0.42, 0, 1)).normalized()
    lathe('clasp neck', foot, [(0.013, 0), (0.009, 0.008), (0.008, 0.024)], root, brass, way, 24)
    lathe('clasp ball', foot + way * 0.042, [(0.025 * math.cos(a), 0.025 * math.sin(a)) for a in (math.radians(d) for d in range(-88, 89, 8))], root, brass, way)

# A dormer with a lit window; the curtain never quite hides who is there.
box('dormer', DORMER + Vector((0, 0.045, -0.040)), (0.125, 0.150, 0.135), root, wood, width=0.003)
lit = surface('attic window', art='maze-window', rough=0.2, coat=1, glow=1.5, scratches=0.05)
face = DORMER.y - 0.0315
sheet('attic pane', [(-0.044, face, DORMER.z + 0.016), (0.044, face, DORMER.z + 0.016), (0.044, face, DORMER.z - 0.072), (-0.044, face, DORMER.z - 0.072)], root, lit)
for x, z, w, h in ((-0.047, -0.028, 0.008, 0.102), (0.047, -0.028, 0.008, 0.102), (0, 0.019, 0.102, 0.008), (0, -0.075, 0.110, 0.009), (0, -0.028, 0.004, 0.09), (0, -0.022, 0.09, 0.004)):
    box('attic frame', Vector((x, face - 0.004, DORMER.z + z)), (w, 0.010, h), root, plum, width=0.0015)
for side in (-1, 1):
    way = Vector((side * 0.72, 0, -0.69)).normalized()
    out = Vector((side * 0.69, 0, 0.72))
    for k in range(3):
        box('dormer tile', DORMER + Vector((0, 0.030, 0.082)) + way * (0.018 + k * 0.034) + out * (0.006 + 0.003 * (k == 2)), (0.044, 0.200, 0.010), root, clay[(k + (side > 0)) % 4], Matrix((way, Vector((0, 1, 0)), out)).transposed(), 0.003)
sheet('dormer gable', [(-0.004, face - 0.001, DORMER.z + 0.078), (0.004, face - 0.001, DORMER.z + 0.078), (0.062, face - 0.001, DORMER.z + 0.026), (-0.062, face - 0.001, DORMER.z + 0.026)], root, wood, thick=0.05)
tube('dormer ridge', [DORMER + Vector((0, y, 0.090)) for y in (-0.072, 0.13)], 0.008, root, brass)

# A chimney at the back, out of the way of the clasp.
STACK = Vector((0.205, 0.19, 1.695))
bricks = surface('bricks', art='maze-plinth', rough=0.7, scratches=0)
for s, (dx, dy, wide) in enumerate(((0, -0.045, 0.10), (0.05, 0, 0.09), (0, 0.045, 0.10), (-0.05, 0, 0.09))):
    turn = Matrix.Rotation(math.radians(s * 90), 3, 'Z')
    mid, r = STACK + Vector((dx, dy, 0)), turn @ Vector((1, 0, 0))
    made = sheet('stack', [mid - r * wide / 2 + Vector((0, 0, 0.10)), mid + r * wide / 2 + Vector((0, 0, 0.10)), mid + r * wide / 2 - Vector((0, 0, 0.14)), mid - r * wide / 2 - Vector((0, 0, 0.14))], root, bricks)
    for loop in made.data.uv_layers[0].data:
        loop.uv = (loop.uv[0] * 0.24 + s * 0.24, loop.uv[1])
box('stack cap', STACK + Vector((0, 0, 0.106)), (0.124, 0.114, 0.016), root, stone, width=0.003)
lathe('pot', STACK + Vector((0, 0, 0.112)), [(0.026, 0), (0.022, 0.012), (0.022, 0.034), (0.028, 0.038), (0.028, 0.046), (0.020, 0.046), (0.020, 0.020)], root, clay[0])

# ---------- The name under the eaves ----------
sign = surface('marquee', art='maze-marquee', rough=0.25, coat=0.6, glow=1.25, scratches=0.12)
TOP, LOW = (-0.226, 1.482), (-0.232, 1.369)
board_of_light = across('marquee', TOP, LOW, sign, thick=0.004)
across('sign top', (-0.12, 1.4905), (-0.230, 1.4905), plum)
for side in (-1, 1):  # a shop sign: a box of its own on the front of the house
    box('sign end', Vector((side * (HALF + 0.004), -0.190, 1.4255)), (0.014, 0.090, 0.138), root, brass, width=0.003)
for (y, z), w in ((TOP, 0.012), (LOW, 0.014)):
    box('retainer', Vector((0, y - 0.004, z)), (2 * HALF, 0.012, w), root, brass, width=0.002)
for x in (-0.29, -0.1, 0.1, 0.29):
    screw(Vector((x, LOW[0] - 0.0105, LOW[1])), root, old_brass, Vector((0, -1, 0)), 0.0045)
across('sign floor', (-0.232, 1.361), (-0.190, 1.361), plum)
across('brow', (-0.196, 1.3615), (-0.112, 1.322), plum)
hole = surface('hole black', (0, 0, 0), 1)
for row in range(3):
    for k in range(17):
        lathe('speaker hole', Vector((-0.16 + k * 0.02, -0.178 + row * 0.020, 1.3515 - row * 0.0094)), [(0.0045, 0), (0.0035, 0.0006)], root, hole, Vector((0, -0.42, -0.90)), 12)

# The glass is the big front window: bricks round it and a brass bead.
frame('bezel', MIDDLE, HALF * 2, 0.372, (WIDE, HIGH), 0.022, root, surface('bezel', art='maze-bezel', rough=0.6, coat=0.2, scratches=0.05), drop=0.012)

# ---------- The deck: stitched leather between brass corners ----------
DECK_BACK, DECK_FRONT = Vector((0, -0.075, 0.972)), Vector((0, -0.400, 0.892))
across('deck', DECK_BACK[1:], DECK_FRONT[1:], surface('deck', art='maze-deck', rough=0.42, coat=0.3, coat_rough=0.25, grain=0.45, scratches=0.15), thick=0.012, width=0.003)
slope = (DECK_FRONT - DECK_BACK).normalized()
rise = RIGHT.cross(-slope).normalized()
on = lambda x, t: DECK_BACK.lerp(DECK_FRONT, t) + RIGHT * x
skin('lip', lambda u, v: Vector(((2 * u - 1) * HALF, -0.400 - 0.018 * math.sin(math.pi * (0.25 + v * 0.75)), 0.890 - 0.085 * v)), root, surface('lip leather', (0.36, 0.075, 0.04), 0.44, coat=0.25, grain=0.5), 4, 16)
tube('deck edge', [Vector((x, -0.4065, 0.892)) for x in (-HALF, HALF)], 0.0085, root, brass)
across('under', (-0.408, 0.806), (-0.316, 0.738), plum)


def button(spot, colour, size, bell=False):
    lathe('rim', spot, [(size * 1.45, 0), (size * 1.45, 0.004), (size * 1.25, 0.009), (size * 1.06, 0.009), (size * 1.04, 0.003)], root, brass, rise)
    top = [(size, 0), (size, 0.011), (size * 0.92, 0.0145), (size * 0.6, 0.0155)] if not bell else [(size, 0), (size * 0.98, 0.008), (size * 0.8, 0.014), (size * 0.45, 0.0175), (size * 0.1, 0.0185)]
    return lathe('button', spot, top, root, surface('button', colour, 0.16, coat=1, glow=0.5, emit=colour, scratches=0), rise)


STICK, START, OTHER = on(0, 0.5), on(-0.190, 0.42), on(0.205, 0.45)
lean = (rise + RIGHT * 0.14 + slope * 0.03).normalized()
lathe('collar', STICK, [(0.040, 0), (0.039, 0.004), (0.030, 0.006), (0.014, 0.010), (0.012, 0.010)], root, brass, rise)
shaft = lathe('shaft', STICK, [(0.0068, 0), (0.0068, 0.066)], root, old_brass, lean, 24)
# The knob is a door knob, painted a hundred times.
knob = lathe('knob', STICK + lean * 0.060, [(0.009, 0), (0.012, 0.004), (0.011, 0.008), (0.019, 0.015), (0.0245, 0.025), (0.0245, 0.032), (0.018, 0.042), (0.008, 0.046)], root, surface('knob', (0.09, 0.42, 0.38), 0.14, coat=1, scratches=0.1), lean)
start = button(START, (1, 0.72, 0.30), 0.0185)
other = button(OTHER, (0.95, 0.90, 0.78), 0.0205, True)
for x in (-0.293, 0.293):
    for t in (0.07, 0.93):
        screw(on(x, t), root, brass, rise, 0.0065)

# ---------- Below: a padded purse with a front door ----------
padded = lambda u, v: Vector(((2 * u - 1) * HALF, -0.314 - 0.026 * min(1, 5 * u, 5 * (1 - u)) ** 0.5 * min(1, 5 * v, 5 * (1 - v)) ** 0.5, 0.738 - 0.625 * v))
skin('belly', padded, root, leather, 60, 60)
box('plinth', Vector((0, -0.322, 0.056)), (2 * HALF, 0.028, 0.112), root, bpy.data.materials['clay 3'], width=0.002)
across('plinth face', (-0.3375, 0.112), (-0.3375, 0.0), bricks)
W, SILL, SPRING = 0.105, 0.115, 0.545
arch = lambda r, y: [Vector((-r, y, SILL)), Vector((-r, y, SPRING))] + [Vector((-r * math.cos(a), y, SPRING + r * math.sin(a))) for a in (math.radians(d) for d in range(6, 180, 6))] + [Vector((r, y, SPRING)), Vector((r, y, SILL))]


def ring(name, r0, r1, front, back, material):
    """A flat arch: the frame round a door."""
    def spot(u, v):
        row = [arch(r0, back), arch(r0, front), arch(r1, front), arch(r1, back)][round(v * 3)]
        return row[round(u * (len(row) - 1))]
    return skin(name, spot, root, material, len(arch(1, 0)) - 1, 3, angle=40)


ring('door frame', W + 0.028, W, -0.356, -0.318, stone)
ring('door bead', W + 0.004, W - 0.004, -0.360, -0.330, brass)
sheet('door', [(-W, -0.346, 0.520), (W, -0.346, 0.520), (W, -0.346, SILL), (-W, -0.346, SILL)], root, surface('door', art='maze-door', rough=0.36, coat=0.5, wear=(0.42, 0.27, 0.16), scratches=0.2), thick=0.01)
fan_glow = surface('fan light', art='maze-fan', rough=0.15, coat=1, glow=1.3, scratches=0)
skin('fan', lambda u, v: Vector((-W * math.cos(math.pi * u) * (1 - v), -0.344, SPRING - 0.012 + (W + 0.012) * math.sin(math.pi * u) * (1 - v))), root, fan_glow, 32, 6)
for d in (45, 90, 135):
    a = math.radians(d)
    tube('fan bar', [Vector((0, -0.347, SPRING - 0.01)), Vector((-W * math.cos(a), -0.347, SPRING + W * math.sin(a)))], 0.0032, root, wood)
box('transom', Vector((0, -0.350, 0.530)), (2 * W, 0.014, 0.018), root, wood, width=0.002)
SLOT = Vector((0, -0.3505, 0.437))
sheet('coin plate', [(-0.062, -0.350, 0.480), (0.062, -0.350, 0.480), (0.062, -0.350, 0.441), (-0.062, -0.350, 0.441)], root, surface('coin plate', art='maze-coin', rough=0.25, metal=0.6, glow=0.5, coat=0.4), thick=0.004, width=0.001)
box('letter plate', Vector((0, -0.350, 0.418)), (0.090, 0.008, 0.034), root, brass, width=0.003)
box('letter slot', Vector((0, -0.3545, 0.418)), (0.052, 0.002, 0.0065), root, hole, width=0)
lathe('door knob', Vector((0.078, -0.346, 0.335)), [(0.015, 0), (0.015, 0.003), (0.006, 0.006), (0.006, 0.016), (0.014, 0.022), (0.015, 0.030), (0.008, 0.036)], root, brass, Vector((0, -1, 0)), 32)
# Two steps and a mat.
box('step', Vector((0, -0.372, 0.0875)), (0.300, 0.075, 0.035), root, stone, width=0.005)
box('step', Vector((0, -0.392, 0.035)), (0.360, 0.115, 0.070), root, stone, width=0.006)
# A lamp on each side of the door.
for side in (-1, 1):
    x = side * 0.205
    lathe('lamp back', Vector((x, -0.336, 0.525)), [(0.024, 0), (0.024, 0.004), (0.018, 0.008)], root, old_brass, Vector((0, -1, 0)), 32)
    tube('lamp arm', [Vector(p) for p in ((x, -0.340, 0.525), (x, -0.360, 0.530), (x, -0.372, 0.545), (x, -0.372, 0.562))], 0.0045, root, brass)
    lathe('lamp cap', Vector((x, -0.372, 0.558)), [(0.024, 0), (0.026, 0.004), (0.010, 0.018), (0.004, 0.020), (0.004, 0.028)], root, brass)
    lathe('lamp light', Vector((x, -0.372, 0.510)), [(0.010, 0), (0.017, 0.010), (0.021, 0.048)], root, surface('lamp light', (1, 0.80, 0.45), 0.2, glow=2.6, emit=(1, 0.66, 0.28), scratches=0), around=32)
    lathe('lamp foot', Vector((x, -0.372, 0.503)), [(0.004, 0), (0.012, 0.004), (0.012, 0.009)], root, brass, around=32)
    area((x, -0.392, 0.535), (0, 1, -0.35), (0.05, 0.05), 0.55, warm, root, glossy=False)
area((0, -0.375, 0.60), (0, 0.15, -1), (0.12, 0.02), 0.5, warm, root, glossy=False)

# ---------- Behind: bricks, washing, a shuttered vent and a door that knows better ----------
back = lambda x, z, out=0.0: Vector((x, BEHIND - 0.012 + out, z))
board = lambda name, x0, x1, z1, z0, out, material, **more: sheet(name, [back(x1, z1, out), back(x0, z1, out), back(x0, z0, out), back(x1, z0, out)], root, material, **more)
board('back wall', -HALF, HALF, 1.462, 0.10, 0, surface('back wall', art='maze-back', rough=0.7, scratches=0.05, glow=0.12))
board('back plinth', -HALF, HALF, 0.10, 0.0, 0.006, stone, thick=0.01)
for x0, x1 in ((-0.105, 0.105),):
    board('vent dark', x0, x1, 1.30, 1.10, 0.002, hole)
    for k in range(8):
        box('shutter slat', back(0, 1.287 - k * 0.025, 0.008), (0.205, 0.016, 0.004), root, surface('teal paint', (0.06, 0.32, 0.29), 0.4, coat=0.4, wear=(0.42, 0.27, 0.16)) if k == 0 else bpy.data.materials['teal paint'], Matrix.Rotation(math.radians(-38), 4, 'X'), 0.001)
    for x, z, w, h in ((-0.110, 1.20, 0.014, 0.222), (0.110, 1.20, 0.014, 0.222), (0, 1.305, 0.234, 0.014), (0, 1.092, 0.250, 0.016)):
        box('vent frame', back(x, z, 0.008), (w, 0.020, h), root, wood, width=0.002)
board('back door', -0.125, 0.125, 0.60, 0.112, 0.012, surface('back door', art='maze-backdoor', rough=0.42, coat=0.4, wear=(0.42, 0.27, 0.16), glow=0.10), thick=0.012, width=0.002)
for x, z, w, h in ((-0.133, 0.36, 0.018, 0.51), (0.133, 0.36, 0.018, 0.51), (0, 0.612, 0.284, 0.020)):
    box('back frame', back(x, z, 0.010), (w, 0.024, h), root, wood, width=0.002)
lathe('back knob', back(-0.095, 0.36, 0.012), [(0.013, 0), (0.013, 0.003), (0.005, 0.006), (0.005, 0.014), (0.013, 0.020), (0.013, 0.027), (0.006, 0.032)], root, brass, Vector((0, 1, 0)), 32)
board('serial plate', -0.075, 0.075, 0.730, 0.660, 0.003, surface('serial plate', art='maze-serial', rough=0.35, metal=0.5, scratches=0.3, glow=0.12), thick=0.002, width=0.0006)
for x in (-0.069, 0.069):
    screw(back(x, 0.695, 0.004), root, brass, Vector((0, 1, 0)), 0.0028)
PIPE = 0.285  # rain runs from the gutter to the street
tube('pipe', [Vector(p) for p in ((PIPE, start_back.y - 0.004, start_back.z - 0.004), (PIPE, start_back.y - 0.010, 1.395), (PIPE, BEHIND + 0.016, 1.355), (PIPE, BEHIND + 0.016, 0.075), (PIPE, BEHIND + 0.030, 0.045), (PIPE, BEHIND + 0.055, 0.030))], 0.0125, root, old_brass)
for z in (1.30, 0.95, 0.55, 0.18):
    lathe('pipe clip', Vector((PIPE, BEHIND + 0.016, z)), [(0.0155, 0), (0.0155, 0.014)], root, brass, around=28)
for x in (-0.29, 0.255):
    for z in (1.40, 1.0, 0.8, 0.14):
        screw(back(x, z, 0.001), root, old_brass, Vector((0, 1, 0)), 0.0055)
tube('cable', [Vector(p) for p in ((-0.21, 0.340, 0.085), (-0.21, 0.380, 0.080), (-0.212, 0.415, 0.055), (-0.214, 0.435, 0.022), (-0.19, 0.455, 0.008), (-0.13, 0.478, 0.006), (-0.04, 0.488, 0.006))], 0.0055, root, black)

screen(MIDDLE, WIDE, HIGH, root, 5, (0.75, 0.50, 0.85))
glow = area((0, -0.31, 1.345), (0, 0.25, -1), (0.5, 0.05), 1.5, (1, 0.66, 0.45), root, glossy=False)  # the name lights the deck
attic = area((0, face - 0.03, DORMER.z - 0.03), (0, -0.5, -1), (0.07, 0.05), 0.35, warm, root, glossy=False)
area((2.0, -0.55, 1.05), (-1, 0.33, -0.06), (0.9, 1.3), 24, (1, 0.90, 0.80), glossy=False)  # a lamp across the street, for the people on the side
room()
floor()
render(root, 'maze', MIDDLE, WIDE, HIGH, {
    'stick': STICK + lean * 0.088, 'left': START, 'right': OTHER, 'coin': Vector((0, -0.355, 0.418)), 'sign': Vector((0, -0.230, 1.4255)), 'side': Vector((HALF + WALL, -0.02, 1.15)), 'floor': Vector((0, 0, 0))
}, {
    'stick': (leans([shaft, knob], STICK), -0.085, -0.135, 0.085, 0.045, STICK),
    'left': (presses([start], rise * -0.007), -0.045, -0.04, 0.045, 0.04, START), 'right': (presses([other], rise * -0.008), -0.045, -0.04, 0.045, 0.04, OTHER),
    'lamp': (goes_dark(board_of_light, [glow]), -0.37, -0.085, 0.37, 0.085, Vector((0, -0.230, 1.4255))),
})
