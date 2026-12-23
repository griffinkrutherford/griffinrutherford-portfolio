"""aMAZEment: a chunky, friendly upright of the late seventies, a little knocked about.
blender -b -P tools/arcade-cabinets/maze.py -- textures=<folder> out=<folder> [blend=<file>] [grey=1] [only=rest|turn|<angle>] [samples=n]"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: F403

root = fresh()
MIDDLE = Vector((0, -0.02, 1.13))
WIDE, HIGH = 0.54, 0.32  # 270 x 160 game pixels
HALF, WALL = 0.312, 0.022

sides = [surface('side art', art=picture, rough=0.42, coat=0.25, coat_rough=0.25, grain=0.25, wear=(0.42, 0.30, 0.18), scratches=0.3) for picture in ('maze-side-left', 'maze-side')]
front = surface('front art', art='maze-front', rough=0.45, coat=0.2, coat_rough=0.3, grain=0.25, wear=(0.42, 0.30, 0.18), scratches=0.35)
black = surface('black laminate', (0.012, 0.013, 0.03), 0.5, grain=0.5, wear=(0.30, 0.22, 0.14))
trim = surface('T-molding', (0.95, 0.52, 0.02), 0.32, scratches=0.2)
steel = surface('brushed steel', (0.62, 0.62, 0.64), 0.3, 1, scratches=0.35)
iron = surface('coin door', (0.035, 0.036, 0.045), 0.42, 0.6, grain=0.9, wear=(0.5, 0.5, 0.52))
ball = surface('red ball', (0.80, 0.02, 0.015), 0.12, coat=1, scratches=0.1)

# Sides: marquee, a brow over the glass, the deck, a kick back at the feet.
OUTLINE = rounded([(0.40, 0.0), (0.40, 1.415, 0.10), (0.24, 1.53, 0.06), (-0.17, 1.53, 0.035), (-0.215, 1.38, 0.03), (-0.115, 1.31, 0.03), (-0.095, 0.985, 0.05), (-0.40, 0.905, 0.045), (-0.415, 0.80, 0.05), (-0.315, 0.735, 0.05), (-0.315, 0.09, 0.02), (-0.27, 0.075, 0.02), (-0.27, 0.0)], 0.012)
for side in (-1, 1):
    a, b = side * HALF, side * (HALF + WALL)
    prism('side', OUTLINE, min(a, b), max(a, b), root, sides[side > 0], black)
    tube('molding', [Vector((side * (HALF + WALL / 2), y, z)) for y, z in OUTLINE], 0.0115, root, trim, closed=True)


def across(name, high, low, material, **more):
    """A panel between the two sides, from an upper to a lower (y, z)."""
    return sheet(name, [(-HALF, *high), (HALF, *high), (HALF, *low), (-HALF, *low)], root, material, **more)


# The light box. Its tube hangs a little crooked, so one end of the name is brighter.
sign = surface('marquee', art='maze-marquee', rough=0.25, coat=0.6, glow=1.25, scratches=0.15)
across('marquee', (-0.163, 1.51), (-0.200, 1.393), sign, thick=0.004)
for high, low in (((-0.161, 1.524), (-0.169, 1.504)), ((-0.200, 1.399), (-0.207, 1.379))):
    across('retainer', high, low, steel, thick=0.006, width=0.002)
for x in (-0.29, -0.1, 0.1, 0.29):
    screw(Vector((x, -0.172, 1.514)), root, iron, Vector((0, -0.95, 0.3)), 0.0045)
    screw(Vector((x, -0.2105, 1.389)), root, iron, Vector((0, -0.95, 0.3)), 0.0045)
across('top', (0.24, 1.525), (-0.165, 1.525), black)
across('brow', (-0.205, 1.379), (-0.112, 1.315), black)  # speaker panel under the marquee
for row in range(3):
    for k in range(17):
        spot = Vector((-0.16 + k * 0.02, -0.180 + row * 0.022, 1.3615 - row * 0.0152))
        lathe('speaker hole', spot, [(0.0045, 0), (0.0035, 0.0006)], root, surface('hole black', (0, 0, 0), 1) if row + k == 0 else bpy.data.materials['hole black'], Vector((0, -0.57, -0.82)), 12)
across('back', (0.395, 0.02), (0.395, 1.415), black)

# Around the glass: a painted border, a black mask and four screws.
frame('bezel', MIDDLE, HALF * 2, 0.372, (WIDE, HIGH), 0.022, root, surface('bezel', art='maze-bezel', rough=0.3, coat=0.5, scratches=0.15), drop=0.012)

# The deck: ball-top stick in the middle, start on the left, a second player's button on the right.
DECK_BACK, DECK_FRONT = Vector((0, -0.075, 0.972)), Vector((0, -0.398, 0.892))
deck = surface('deck', art='maze-deck', rough=0.35, coat=0.4, coat_rough=0.15, wear=(0.5, 0.5, 0.52), scratches=0.45)
across('deck', DECK_BACK[1:], DECK_FRONT[1:], deck, thick=0.012, width=0.003)
across('lip', (-0.402, 0.890), (-0.414, 0.80), surface('lip', (0.012, 0.013, 0.03), 0.42, grain=0.6), thick=0.01)
across('under', (-0.412, 0.802), (-0.312, 0.735), black)
slope = (DECK_FRONT - DECK_BACK).normalized()
rise = RIGHT.cross(-slope).normalized()
on = lambda x, t: DECK_BACK.lerp(DECK_FRONT, t) + RIGHT * x


def button(spot, colour, size=0.019):
    rim = surface('rim', (0.02, 0.02, 0.025), 0.3)
    lathe('rim', spot, [(size * 1.35, 0), (size * 1.35, 0.005), (size * 1.2, 0.0075), (size * 1.05, 0.0075), (size * 1.03, 0.003)], root, rim, rise)
    lathe('button', spot, [(size, 0), (size, 0.011), (size * 0.92, 0.0135), (size * 0.6, 0.0125)], root, surface('button', colour, 0.18, coat=1, glow=0.55, emit=colour), rise)


STICK = on(0, 0.5)
lean = (rise + RIGHT * 0.16 + slope * 0.05).normalized()
lathe('collar', STICK, [(0.037, 0), (0.036, 0.003), (0.012, 0.0045), (0.011, 0.0045)], root, black, rise)
lathe('shaft', STICK, [(0.0065, 0), (0.0065, 0.068)], root, steel, lean, 24)
lathe('ball', STICK + lean * 0.082, [(0.021 * math.cos(a), 0.021 * math.sin(a)) for a in (math.radians(d) for d in range(-85, 88, 8))], root, ball, lean)
START, OTHER = on(-0.19, 0.42), on(0.205, 0.45)
button(START, (1, 0.98, 0.85), 0.015)
button(OTHER, (0.95, 0.25, 0.05), 0.019)
for x in (-0.29, 0.29):
    for t in (0.09, 0.91):
        screw(on(x, t), root, steel, rise, 0.006)

# Below: the front with the coin door.
across('front', (-0.312, 0.738), (-0.312, 0.085), front)
across('kick', (-0.268, 0.085), (-0.268, 0.0), black)
DOOR = Vector((0, -0.314, 0.42))
box('door frame', DOOR, (0.30, 0.016, 0.34), root, iron, width=0.006)
box('door', DOOR + Vector((0, -0.010, 0)), (0.262, 0.012, 0.302), root, iron, width=0.004)
coin = surface('coin light', art='maze-coin', rough=0.2, glow=2.2, coat=1)
for x in (-0.062, 0.062):
    y = DOOR.y - 0.017
    box('plate', Vector((x, y - 0.002, 0.485)), (0.086, 0.008, 0.115), root, steel, width=0.003)
    sheet('coin light', [(x - 0.031, y - 0.012, 0.531), (x + 0.031, y - 0.012, 0.531), (x + 0.031, y - 0.012, 0.500), (x - 0.031, y - 0.012, 0.500)], root, coin, thick=0.006, width=0.0015)
    box('slot', Vector((x, y - 0.006, 0.464)), (0.005, 0.004, 0.034), root, surface('slot', (0, 0, 0), 1), width=0)
    box('cup', Vector((x, y - 0.003, 0.335)), (0.078, 0.014, 0.075), root, steel, width=0.004)
    box('cup hole', Vector((x, y - 0.0095, 0.335)), (0.056, 0.004, 0.052), root, surface('slot', (0.002, 0.002, 0.002), 1), width=0.003)
sheet('plate', [(-0.115, DOOR.y - 0.010, 0.655), (0.115, DOOR.y - 0.010, 0.655), (0.115, DOOR.y - 0.010, 0.605), (-0.115, DOOR.y - 0.010, 0.605)], root, surface('name plate', art='maze-plate', rough=0.3, coat=0.5, wear=(0.5, 0.5, 0.52)), thick=0.004, width=0.001)
lathe('lock', DOOR + Vector((0, -0.016, -0.115)), [(0.012, 0), (0.012, 0.007), (0.009, 0.009), (0.004, 0.009)], root, steel, Vector((0, -1, 0)), 28)

screen(MIDDLE, WIDE, HIGH, root, 5, (0.42, 0.45, 1))
area((0, -0.30, 1.36), (0, 0.25, -1), (0.5, 0.05), 1.6, (0.55, 0.62, 1), root, glossy=False)  # the marquee lights the deck
room()
floor()
render(root, 'maze', MIDDLE, WIDE, HIGH, TURNS, {'left': START, 'right': OTHER, 'stick': STICK, 'floor': Vector((0, 0, 0)), 'sign': Vector((0, -0.165, 1.528))})
