"""The dark arcade behind the machines: one picture, no cabinet in it.
blender -b -P tools/arcade-cabinets/room.py -- out=<folder> [samples=n]"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *  # noqa: F403

fresh()
MIDDLE = Vector((0, -0.02, 1.17))
kit.VIEW = (-1.5, 1.9, -0.95, 1.75)
WALL = 2.3

carpet = surface('carpet', (0.010, 0.007, 0.026), 0.24, coat=0.35, coat_rough=0.12, scratches=0.1)
sheet('floor', [(-6, 6, 0), (6, 6, 0), (6, -4, 0), (-6, -4, 0)], None, carpet)
paint = surface('wall', (0.030, 0.018, 0.075), 0.55, grain=0.6)
sheet('wall', [(-6, WALL, 4), (6, WALL, 4), (6, WALL, -0.01), (-6, WALL, -0.01)], None, paint)
wood = surface('rail', (0.012, 0.009, 0.028), 0.3, coat=0.6)
for i in range(-12, 13):  # ribs on the wall, to have something to measure depth by
    box('rib', Vector((i * 0.42, WALL - 0.02, 0.55)), (0.05, 0.05, 1.1), None, wood)
box('rail', Vector((0, WALL - 0.03, 1.12)), (12, 0.08, 0.05), None, wood)
box('skirting', Vector((0, WALL - 0.03, 0.06)), (12, 0.08, 0.12), None, wood)


def tubes(points, colour, strength, radius=0.013):
    tube('neon', [Vector(p) for p in points], radius, None, surface('neon', glow=strength, emit=colour))


pink, blue, amber = (1, 0.10, 0.42), (0.10, 0.32, 1), (1, 0.42, 0.06)
tubes([(-6, WALL - 0.09, 1.20), (6, WALL - 0.09, 1.20)], pink, 5)
# A zigzag that climbs, stops, and starts again: the walls of a maze, or a sky that will not stay flat.
steps = [(-3.4, 1.62), (-2.5, 1.62), (-2.5, 2.05), (-1.6, 2.05), (-1.6, 1.62), (-0.7, 1.62), (-0.7, 2.3), (0.5, 2.3), (0.5, 1.75), (1.5, 1.75), (1.5, 2.15), (2.5, 2.15), (2.5, 1.62), (3.6, 1.62)]
tubes([(x, WALL - 0.07, z) for x, z in steps], blue, 6)
tubes([(x, WALL - 0.07, z + 0.09) for x, z in steps], (0.35, 0.12, 1), 3, 0.009)
tubes([(1.98 + 0.27 * math.cos(a), WALL - 0.07, 1.50 + 0.27 * math.sin(a)) for a in (k / 48 * math.tau for k in range(47))], amber, 4)
area((0, 0.3, 3.4), (0, 0.2, -1), (4, 0.6), 60, (0.4, 0.3, 1))
for x, colour in ((-2.4, pink), (0.1, blue), (2.6, pink)):  # washes up and down the ribs
    area((x, WALL - 0.5, 0.25), (0, 0.7, 0.6), (0.9, 0.1), 26, colour)
    area((x + 1.2, WALL - 0.45, 1.9), (0, 0.6, -0.6), (0.9, 0.1), 16, (0.35, 0.16, 1))

scene = bpy.context.scene
world = bpy.data.worlds.new('room')
scene.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.004, 0.003, 0.012, 1)
start(int(options.get('samples', 128)))
scene.render.film_transparent = False
look_at(MIDDLE, 520)
lens = scene.camera.data
lens.dof.use_dof, lens.dof.focus_distance, lens.dof.aperture_fstop = True, CAMERA[2], 1.4
os.makedirs(OUT, exist_ok=True)
scene.render.filepath = os.path.join(OUT, 'room.png')
bpy.ops.render.render(write_still=True)
