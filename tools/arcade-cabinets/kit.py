"""Shared workshop for the arcade cabinets: shapes, materials, light, camera and the render loop. Runs inside Blender.

A cabinet stands on the floor at the origin with its front toward -y. Units are metres. The camera looks straight at the
glass (which leans back by LEAN), but stands to the right of it and above it and shifts its lens, like a camera for
buildings. So at rest the glass is an exact rectangle and the game's pixels stay whole, while the side still shows.
All positions in the manifest are metres on the plane of the glass, measured from its middle; y points down.
"""
import json
import math
import os
import sys
from array import array

import bmesh
import bpy
from mathutils import Matrix, Vector

LEAN = math.radians(10)
NORMAL = Vector((0, -math.cos(LEAN), math.sin(LEAN)))
UP = Vector((0, math.sin(LEAN), math.cos(LEAN)))
RIGHT = Vector((1, 0, 0))
CAMERA = (0.75, 0.30, 2.4)  # right, up, and away from the middle of the glass
VIEW = (-0.86, 0.86, -0.72, 1.52)  # left, right, top, bottom of every picture

TURNS = list(range(0, 360, 15))  # degrees; 0 faces the player
options = dict(part.split('=', 1) for part in sys.argv[sys.argv.index('--') + 1:] if '=' in part)
TEXTURES = options.get('textures', '')
OUT = options.get('out', '/tmp/cabinet')
GREY = options.get('grey') == '1'


# ---------- Shapes ----------

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    root = bpy.data.objects.new('cabinet', None)
    bpy.context.collection.objects.link(root)
    return root


def add(name, mesh, root, *materials):
    item = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(item)
    item.parent = root
    for material in materials:
        mesh.materials.append(material)
    return item


def smooth(item, width=0.004, segments=3, angle=35):
    """Soft edges that catch the light, as on everything real."""
    if width:
        bevel = item.modifiers.new('edge', 'BEVEL')
        bevel.width, bevel.segments, bevel.limit_method, bevel.angle_limit = width, segments, 'ANGLE', math.radians(angle)
        bevel.harden_normals = True
    item.data.polygons.foreach_set('use_smooth', [True] * len(item.data.polygons))
    item.data.set_sharp_from_angle(angle=math.radians(angle))
    return item


def rounded(points, radius, steps=6):
    """Rounds the corners of an outline. A point may carry its own radius as a third number."""
    out, count = [], len(points)
    for i, point in enumerate(points):
        here = Vector(point[:2])
        r = point[2] if len(point) > 2 else radius
        before, after = Vector(points[i - 1][:2]) - here, Vector(points[(i + 1) % count][:2]) - here
        reach = min(r, before.length * 0.48, after.length * 0.48)
        if reach < 1e-5:
            out.append(here)
            continue
        a, b = here + before.normalized() * reach, here + after.normalized() * reach
        for s in range(steps + 1):
            t = s / steps
            out.append((1 - t) ** 2 * a + 2 * t * (1 - t) * here + t * t * b)
    return out


def prism(name, outline, x0, x1, root, art, edge, width=0.003):
    """An outline of (y, z) pushed through from x0 to x1. The two flat sides carry the art, front edge at its left."""
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    ys, zs = [p[0] for p in outline], [p[1] for p in outline]
    low, high = (min(ys), min(zs)), (max(ys), max(zs))
    uv = bm.loops.layers.uv.new('uv')
    rings = [[bm.verts.new((x, p[0], p[1])) for p in outline] for x in (x0, x1)]
    faces = [bm.faces.new(rings[0]), bm.faces.new(rings[1])]
    for i in range(len(outline)):
        j = (i + 1) % len(outline)
        face = bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
        face.material_index = 1
    for face in faces:
        for loop in face.loops:
            loop[uv].uv = ((loop.vert.co.y - low[0]) / (high[0] - low[0]), (loop.vert.co.z - low[1]) / (high[1] - low[1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    return smooth(add(name, mesh, root, art, edge), width)


def sheet(name, corners, root, material, across=1, down=1, shape=None, thick=0.0, width=0.0):
    """A panel between four corners (top left, top right, bottom right, bottom left), with the art laid straight across it.
    shape(u, v) may push a point out along the panel's face, which makes curves and ripples."""
    a, b, c, d = map(Vector, corners)
    face = (d - a).cross(b - a).normalized()
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    grid = []
    for j in range(down + 1):
        v = j / down
        row = []
        for i in range(across + 1):
            u = i / across
            spot = a.lerp(b, u).lerp(d.lerp(c, u), v)
            row.append(bm.verts.new(spot + face * (shape(u, v) if shape else 0)))
        grid.append(row)
    for j in range(down):
        for i in range(across):
            made = bm.faces.new((grid[j][i], grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1]))
            for loop, (u, v) in zip(made.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))):
                loop[uv].uv = (u / across, 1 - v / down)
    bm.to_mesh(mesh)
    item = add(name, mesh, root, material)
    if thick:
        solid = item.modifiers.new('thick', 'SOLIDIFY')
        solid.thickness, solid.offset = thick, -1
    return smooth(item, width)


def skin(name, spot, root, material, across=24, down=24, closed=False, width=0, angle=60, flat=False):
    """Any curved face: spot(u, v) gives the place, u from left to right and v from top to bottom."""
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    grid = [[bm.verts.new(spot(i / across, j / down)) for i in range(across if closed else across + 1)] for j in range(down + 1)]
    for j in range(down):
        for i in range(across):
            k = (i + 1) % len(grid[0])
            made = bm.faces.new((grid[j][i], grid[j + 1][i], grid[j + 1][k], grid[j][k]))
            for loop, (u, v) in zip(made.loops, ((i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j))):
                loop[uv].uv = (u / across, 1 - v / down)
    bm.to_mesh(mesh)
    item = add(name, mesh, root, material)
    return item if flat else smooth(item, width, angle=angle)


def frame(name, middle, wide, high, picture, radius, root, material, depth=0.02, drop=0, right=RIGHT, up=UP, out=NORMAL):
    """The panel around the glass, standing depth in front of the game's picture (width, height), with a slope down to it.
    drop moves the panel's middle below that of the picture."""
    hole = (picture[0] * 1.052, picture[1] * 1.052)
    def ring(w, h, r):
        return rounded([(-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2), (-w / 2, -h / 2)], r, 8)
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    inner, outer = ring(*hole, radius), ring(wide, high, 0.0005)
    count = len(inner)

    def at(p, lift):
        return bm.verts.new(middle + right * p[0] + up * p[1] + out * (depth + lift))
    outer = [p - Vector((0, drop)) for p in outer]
    rows = [[at(p, 0) for p in outer], [at(p, 0) for p in inner], [at(p * 0.985, -depth * 0.35) for p in inner], [at(p * 0.965, -depth) for p in inner]]
    for a, b in zip(rows, rows[1:]):
        for i in range(count):
            j = (i + 1) % count
            bm.faces.new((a[i], b[i], b[j], a[j]))
    for face in bm.faces:
        for loop in face.loops:
            rel = loop.vert.co - middle
            loop[uv].uv = (rel.dot(right) / wide + 0.5, (rel.dot(up) + drop) / high + 0.5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if sum(f.normal.dot(out) for f in bm.faces) < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    return smooth(add(name, mesh, root, material), 0, angle=50)


def tube(name, points, radius, root, material, closed=False):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = '3D', radius, 5, True
    line = curve.splines.new('POLY')
    line.points.add(len(points) - 1)
    for spot, point in zip(line.points, points):
        spot.co = (*point, 1)
    line.use_cyclic_u, line.use_smooth = closed, True
    curve.materials.append(material)
    item = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(item)
    item.parent = root
    return item


def lathe(name, spot, outline, root, material, axis=Vector((0, 0, 1)), around=48):
    """Turns an outline of (radius, height) around an axis: knobs, buttons, screws."""
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    turn = Vector((0, 0, 1)).rotation_difference(axis).to_matrix()
    rings = [[bm.verts.new(spot + turn @ Vector((r * math.cos(a), r * math.sin(a), h))) for a in (k / around * math.tau for k in range(around))] for r, h in outline]
    for a, b in zip(rings, rings[1:]):
        for k in range(around):
            bm.faces.new((a[k], a[(k + 1) % around], b[(k + 1) % around], b[k]))
    bm.faces.new(rings[-1])
    bm.to_mesh(mesh)
    return smooth(add(name, mesh, root, material), 0, angle=40)


def disc(name, middle, radius, root, material, around=64):
    """A flat round picture that faces the player."""
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    uv = bm.loops.layers.uv.new('uv')
    face = bm.faces.new([bm.verts.new(middle + Vector((radius * math.cos(a), 0, radius * math.sin(a)))) for a in (k / around * math.tau for k in range(around))])
    for loop in face.loops:
        rel = (loop.vert.co - middle) / radius
        loop[uv].uv = (rel.x / 2 + 0.5, rel.z / 2 + 0.5)
    bm.to_mesh(mesh)
    return add(name, mesh, root, material)


def box(name, middle, size, root, material, turn=None, width=0.003):
    mesh, bm = bpy.data.meshes.new(name), bmesh.new()
    bmesh.ops.create_cube(bm, size=1, calc_uvs=True)
    matrix = Matrix.Translation(middle) @ (turn or Matrix()).to_4x4() @ Matrix.Diagonal((*size, 1))
    bm.transform(matrix)
    bm.to_mesh(mesh)
    return smooth(add(name, mesh, root, material), width)


def screw(spot, root, material, axis, size=0.006):
    lathe('screw', spot, [(size, 0), (size, size * 0.3), (size * 0.75, size * 0.55), (size * 0.3, size * 0.6)], root, material, axis, 20)


# ---------- Materials ----------

def surface(name, colour=(0.02, 0.02, 0.03), rough=0.4, metal=0.0, art=None, coat=0.0, coat_rough=0.08, wear=None, grain=0.0, film=0.0, glow=0.0, scratches=0.25, tint=None, emit=None):
    """One material for nearly everything. art: picture. wear: the colour under a chipped edge. grain: bumps of vinyl.
    film: thickness in nanometres of a skin that shifts colour with the angle. glow: the art shines."""
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    shader = nodes['Principled BSDF']

    def node(kind, **settings):
        n = nodes.new(kind)
        for key, value in settings.items():
            setattr(n, key, value)
        return n
    if GREY and not glow and not emit:
        colour, art, wear, film, metal, tint = (0.35, 0.35, 0.36), None, None, 0, 0, None
    shader.inputs['Base Color'].default_value = (*colour, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Coat Weight'].default_value = coat
    shader.inputs['Coat Roughness'].default_value = coat_rough
    base = None
    if art:
        picture = node('ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic')
        picture.image = bpy.data.images.load(os.path.join(TEXTURES, art + '.png'), check_existing=True)
        base = picture.outputs['Color']
        if tint:
            mix = node('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY')
            mix.inputs['Factor'].default_value = 1
            links.new(base, mix.inputs['A'])
            mix.inputs['B'].default_value = (*tint, 1)
            base = mix.outputs['Result']
    where = node('ShaderNodeTexCoord').outputs['Object']
    # Finger marks and long fine scratches live in the roughness, so they only show where light slides over them.
    smudge = node('ShaderNodeTexNoise')
    smudge.inputs['Scale'].default_value, smudge.inputs['Detail'].default_value = 9, 8
    links.new(where, smudge.inputs['Vector'])
    stretch = node('ShaderNodeMapping')
    stretch.inputs['Scale'].default_value, stretch.inputs['Rotation'].default_value = (500, 500, 7), (0.5, 0.35, 0.2)
    links.new(where, stretch.inputs['Vector'])
    line = node('ShaderNodeTexNoise')
    line.inputs['Scale'].default_value, line.inputs['Detail'].default_value = 1, 2
    links.new(stretch.outputs['Vector'], line.inputs['Vector'])
    cut = node('ShaderNodeMapRange')
    for key, value in (('From Min', 0.70), ('From Max', 0.78), ('To Max', scratches)):
        cut.inputs[key].default_value = value
    links.new(line.outputs['Fac'], cut.inputs['Value'])
    spread = node('ShaderNodeMapRange')
    for key, value in (('From Min', 0.3), ('From Max', 0.7), ('To Min', rough * 0.75), ('To Max', min(1, rough * 1.35 + 0.04))):
        spread.inputs[key].default_value = value
    links.new(smudge.outputs['Fac'], spread.inputs['Value'])
    total = node('ShaderNodeMath', operation='ADD', use_clamp=True)
    links.new(spread.outputs['Result'], total.inputs[0])
    links.new(cut.outputs['Result'], total.inputs[1])
    links.new(total.outputs['Value'], shader.inputs['Roughness'])
    if wear:
        bevel, geometry = node('ShaderNodeBevel', samples=6), node('ShaderNodeNewGeometry')
        bevel.inputs['Radius'].default_value = 0.007
        dot = node('ShaderNodeVectorMath', operation='DOT_PRODUCT')
        links.new(bevel.outputs['Normal'], dot.inputs[0])
        links.new(geometry.outputs['True Normal'], dot.inputs[1])
        edge = node('ShaderNodeMapRange')
        for key, value in (('From Min', 0.995), ('From Max', 0.9)):
            edge.inputs[key].default_value = value
        links.new(dot.outputs['Value'], edge.inputs['Value'])
        patch = node('ShaderNodeTexNoise')
        patch.inputs['Scale'].default_value, patch.inputs['Detail'].default_value, patch.inputs['Roughness'].default_value = 26, 10, 0.75
        links.new(where, patch.inputs['Vector'])
        bite = node('ShaderNodeMapRange')
        for key, value in (('From Min', 0.60), ('From Max', 0.63)):
            bite.inputs[key].default_value = value
        links.new(patch.outputs['Fac'], bite.inputs['Value'])
        both = node('ShaderNodeMath', operation='MULTIPLY')
        links.new(edge.outputs['Result'], both.inputs[0])
        links.new(bite.outputs['Result'], both.inputs[1])
        mix = node('ShaderNodeMix', data_type='RGBA')
        links.new(both.outputs['Value'], mix.inputs['Factor'])
        if base:
            links.new(base, mix.inputs['A'])
        else:
            mix.inputs['A'].default_value = (*colour, 1)
        mix.inputs['B'].default_value = (*wear, 1)
        base = mix.outputs['Result']
    if base:
        links.new(base, shader.inputs['Base Color'])
    if grain:
        skin = node('ShaderNodeTexVoronoi')
        skin.inputs['Scale'].default_value = 420
        links.new(where, skin.inputs['Vector'])
        bump = node('ShaderNodeBump')
        bump.inputs['Strength'].default_value, bump.inputs['Distance'].default_value = grain, 0.0006
        links.new(skin.outputs['Distance'], bump.inputs['Height'])
        links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    if film:
        thick = node('ShaderNodeMapRange')
        for key, value in (('To Min', film * 0.75), ('To Max', film * 1.3)):
            thick.inputs[key].default_value = value
        links.new(smudge.outputs['Fac'], thick.inputs['Value'])
        links.new(thick.outputs['Result'], shader.inputs['Thin Film Thickness'])
        shader.inputs['Thin Film IOR'].default_value = 1.7
    if glow:
        if base:
            links.new(base, shader.inputs['Emission Color'])
        else:
            shader.inputs['Emission Color'].default_value = (*(emit or colour), 1)
        shader.inputs['Emission Strength'].default_value = glow
    return made


def glass(strength=0.95):
    """Only the reflections of a dusty pane: everything else lets the game through."""
    made = bpy.data.materials.new('glass')
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    nodes.clear()
    out, mix, clear, shine = nodes.new('ShaderNodeOutputMaterial'), nodes.new('ShaderNodeMixShader'), nodes.new('ShaderNodeBsdfTransparent'), nodes.new('ShaderNodeBsdfGlossy')
    fresnel, scale = nodes.new('ShaderNodeFresnel'), nodes.new('ShaderNodeMath')
    fresnel.inputs['IOR'].default_value = 1.5
    scale.operation = 'MULTIPLY'
    scale.inputs[1].default_value = strength * 2
    dust, where = nodes.new('ShaderNodeTexNoise'), nodes.new('ShaderNodeTexCoord')
    dust.inputs['Scale'].default_value, dust.inputs['Detail'].default_value = 14, 9
    rough = nodes.new('ShaderNodeMapRange')
    rough.inputs['To Min'].default_value, rough.inputs['To Max'].default_value = 0.03, 0.16
    links.new(where.outputs['Object'], dust.inputs['Vector'])
    links.new(dust.outputs['Fac'], rough.inputs['Value'])
    links.new(rough.outputs['Result'], shine.inputs['Roughness'])
    links.new(fresnel.outputs['Fac'], scale.inputs[0])
    links.new(scale.outputs['Value'], mix.inputs['Fac'])
    links.new(clear.outputs[0], mix.inputs[1])
    links.new(shine.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs[0])
    return made


# ---------- Screen, light, floor ----------

def screen(middle, wide, high, root, light=6, colour=(0.45, 0.5, 1)):
    """The hole the game shows through, the curved pane in front of it, and the light it throws on the deck."""
    x, u = RIGHT * wide * 0.53, UP * high * 0.53
    back = middle - NORMAL * 0.002
    hole = sheet('hole', [back - x + u, back + x + u, back + x - u, back - x - u], root, surface('hole'))
    hole.is_holdout = True
    hole.visible_glossy = hole.visible_diffuse = False
    # A bulging tube: highest in the middle.
    pane = sheet('pane', [back - x + u, back + x + u, back + x - u, back - x - u], root, glass(), 24, 24, lambda a, b: 0.003 + 0.011 * (1 - (2 * a - 1) ** 2) * (1 - (2 * b - 1) ** 2))
    pane.visible_shadow = pane.visible_diffuse = pane.visible_glossy = False
    area(middle + NORMAL * 0.024, NORMAL, (wide * 0.9, high * 0.9), light, colour, root, glossy=False)
    return middle


def area(spot, toward, size, power, colour, root=None, glossy=True):
    lamp = bpy.data.lights.new('lamp', 'AREA')
    lamp.shape, lamp.size, lamp.size_y, lamp.energy, lamp.color = 'RECTANGLE', size[0], size[1], power, colour
    item = bpy.data.objects.new('lamp', lamp)
    bpy.context.collection.objects.link(item)
    item.location = spot
    item.rotation_euler = Vector(toward).to_track_quat('-Z', 'Y').to_euler()
    item.parent = root
    item.visible_camera, item.visible_glossy = False, glossy
    return item


def neon(points, colour, strength, radius=0.012):
    """A light in the room behind the player. Nobody sees it, but the glass and the paint do."""
    item = tube('neon', [Vector(p) for p in points], radius, None, surface('neon', glow=strength, emit=colour))
    item.visible_camera = False
    return item


def room():
    """The same dark arcade for every machine, so they can stand side by side."""
    world = bpy.data.worlds.new('room')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.018, 0.014, 0.05, 1)
    area((-1.7, -2.3, 2.9), (0.55, 0.75, -0.6), (1.2, 0.5), 60, (0.86, 0.88, 1))  # a tired strip light
    area((2.6, -0.9, 1.9), (-1, 0.32, -0.28), (0.3, 1.7), 48, (0.52, 0.36, 1))  # violet, along the side
    area((-2.2, 1.0, 1.6), (1, -0.35, -0.1), (0.3, 1.8), 60, (1, 0.22, 0.42))  # red, on the far edge
    area((0.9, 1.5, 2.6), (-0.3, -0.7, -0.75), (1.6, 0.3), 40, (0.3, 0.6, 1))  # blue, over the top
    neon([(-2.3, -3.0, 0.9), (-2.3, -3.0, 2.5)], (0.35, 0.5, 1), 30, 0.03)
    neon([(-1.9, -3.2, 1.0), (-1.9, -3.2, 2.4)], (1, 0.25, 0.6), 16, 0.012)
    neon([(-0.7, -3.6, 2.9), (1.6, -3.6, 2.9)], (0.7, 0.75, 1), 14, 0.03)


def floor():
    """Polished and dark: it only keeps reflections and shadow, and thins out to nothing."""
    made = bpy.data.materials.new('floor')
    made.use_nodes = True
    nodes, links = made.node_tree.nodes, made.node_tree.links
    shader, out = nodes['Principled BSDF'], nodes['Material Output']
    shader.inputs['Base Color'].default_value = (0.006, 0.005, 0.014, 1)
    shader.inputs['Roughness'].default_value = 0.2
    shader.inputs['Specular IOR Level'].default_value = 0.6
    mix, clear, geometry, distance, fade = nodes.new('ShaderNodeMixShader'), nodes.new('ShaderNodeBsdfTransparent'), nodes.new('ShaderNodeNewGeometry'), nodes.new('ShaderNodeVectorMath'), nodes.new('ShaderNodeMapRange')
    distance.operation = 'LENGTH'
    fade.interpolation_type = 'SMOOTHERSTEP'
    for key, value in (('From Min', 0.30), ('From Max', 0.74), ('To Min', 1), ('To Max', 0)):
        fade.inputs[key].default_value = value
    links.new(geometry.outputs['Position'], distance.inputs[0])
    links.new(distance.outputs['Value'], fade.inputs['Value'])
    links.new(fade.outputs['Result'], mix.inputs['Fac'])
    links.new(clear.outputs[0], mix.inputs[1])
    links.new(shader.outputs[0], mix.inputs[2])
    links.new(mix.outputs[0], out.inputs['Surface'])
    s = 1.0
    sheet('floor', [(-s, s, 0), (s, s, 0), (s, -s, 0), (-s, -s, 0)], None, made)


# ---------- Pictures ----------

def look_at(middle, pixels):
    """pixels: how many of them one metre on the plane of the glass gets."""
    scene, (right, up, away), (x0, x1, y0, y1) = bpy.context.scene, CAMERA, VIEW
    lens = bpy.data.cameras.new('camera')
    camera = bpy.data.objects.new('camera', lens)
    bpy.context.collection.objects.link(camera)
    camera.location = middle + RIGHT * right + UP * up + NORMAL * away
    camera.rotation_euler = Matrix((RIGHT, UP, NORMAL)).transposed().to_euler()
    wide, high = x1 - x0, y1 - y0
    lens.sensor_fit = 'VERTICAL'
    lens.sensor_height = 36
    lens.lens = 36 * away / high
    lens.shift_x, lens.shift_y = ((x0 + x1) / 2 - right) / high, (-(y0 + y1) / 2 - up) / high
    scene.camera = camera
    scene.render.resolution_x, scene.render.resolution_y, scene.render.resolution_percentage = round(wide * pixels), round(high * pixels), 100


def seen(point, middle):
    """Where the camera sees a point: metres on the plane of the glass, y down."""
    right, up, away = CAMERA
    rel = point - middle
    k = away / (away - rel.dot(NORMAL))
    return [round((rel.dot(RIGHT) - right) * k + right, 5), round(-((rel.dot(UP) - up) * k + up), 5)]


def corners(middle, wide, high, yaw):
    """The four corners of the game's picture (top left, then clockwise) when the cabinet is turned."""
    turn = Matrix.Rotation(yaw, 3, 'Z')
    x, u = RIGHT * wide / 2, UP * high / 2
    return [seen(turn @ (middle + p), middle) for p in (u - x, u + x, x - u, -x - u)]


def start(samples):
    """Cycles, quiet and clean, on the graphics chip when there is one (gpu=0 turns that off)."""
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces, scene.cycles.transparent_max_bounces = 6, 12
    scene.cycles.sample_clamp_indirect = 4
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.render.image_settings.file_format, scene.render.image_settings.color_mode = 'PNG', 'RGBA'
    scene.cycles.samples = samples
    if options.get('gpu') != '0':
        prefs = bpy.context.preferences.addons['cycles'].preferences
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for device in prefs.devices:
            device.use = device.type == 'METAL'
        scene.cycles.device = 'GPU'


SKIN = 16000  # triangles of the shape the page turns


def shape(root):
    """The surface of the machine as few triangles, for js/arcade-cabinets.js to lay the pictures on: machine.bin holds
    the numbers of points and triangles, the box they lie in, the points as 16 bit steps in that box, and the triangles."""
    root.rotation_euler = (0, 0, 0)
    bpy.context.view_layer.update()
    graph, whole = bpy.context.evaluated_depsgraph_get(), bmesh.new()
    for item in root.children:
        if item.type != 'MESH' or item.name.split('.')[0] in ('hole', 'pane') or not item.visible_camera:
            continue
        ready = item.evaluated_get(graph)
        mesh = ready.to_mesh()
        mesh.transform(item.matrix_world)
        whole.from_mesh(mesh)
        ready.to_mesh_clear()
    mesh = bpy.data.meshes.new('shape')
    bmesh.ops.triangulate(whole, faces=whole.faces[:])
    before = len(whole.faces)
    whole.to_mesh(mesh)
    item = bpy.data.objects.new('shape', mesh)
    bpy.context.collection.objects.link(item)
    less = item.modifiers.new('less', 'DECIMATE')
    less.ratio = min(1, SKIN / before)
    bpy.context.view_layer.update()
    ready = item.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    ready.calc_loop_triangles()
    points = [v.co for v in ready.vertices]
    low = [min(p[i] for p in points) for i in range(3)]
    high = [max(p[i] for p in points) for i in range(3)]
    steps = array('H', [round((p[i] - low[i]) / (high[i] - low[i]) * 65535) for p in points for i in range(3)])
    corners = array('H', [n for t in ready.loop_triangles for n in t.vertices])
    with open(os.path.join(OUT, 'machine.bin'), 'wb') as f:
        array('I', [len(points), len(corners) // 3]).tofile(f)
        array('f', low + high).tofile(f)
        steps.tofile(f)
        corners.tofile(f)
    print('shape', before, '->', len(corners) // 3, 'triangles', len(points), 'points')
    bpy.data.objects.remove(item)


CLOSE, CLOSE_VIEW = (0, 0.32, 1.5), (-0.80, 0.80, -0.70, 0.85)  # standing right in front of the machine: marquee, glass and deck draw together
WAYS = {'l': (-1, 0), 'r': (1, 0), 'u': (0, 1), 'd': (0, -1), 'lu': (-.7, .7), 'ru': (.7, .7), 'ld': (-.7, -.7), 'rd': (.7, -.7)}


def leans(items, foot, most=17, facing=None):
    """A part that tips eight ways round its foot: a stick, or with facing (the way it looks) an eye that glances."""
    def pose(way):
        x, y = WAYS.get(way, (0, 0))
        turn = Matrix.Rotation(math.radians(most), 4, Vector((-y, 0, x)).normalized() if facing else Vector((-y, x, 0)).normalized()) if way else Matrix()
        for item in items:
            item.matrix_basis = Matrix.Translation(foot) @ turn @ Matrix.Translation(-foot) if way else Matrix()
    return pose, list(WAYS)


def presses(items, down):
    def pose(way):
        for item in items:
            item.matrix_basis = Matrix.Translation(down) if way else Matrix()
    return pose, ['down']


def goes_dark(item, lamps=()):
    """The light behind the name, switched off."""
    shine = item.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    full, power = shine.default_value, [lamp.data.energy for lamp in lamps]

    def pose(way):
        shine.default_value = 0.04 if way else full
        for lamp, energy in zip(lamps, power):
            lamp.data.energy = 0 if way else energy
    return pose, ['off']


def render(root, name, middle, wide, high, spots=None, parts=None, samples=180):
    """Renders the cabinet facing the visitor, all the way round, and from close by for playing, each with its moving parts,
    and writes cabinet.json for tools/arcade-cabinets/pack.py. spots: places to touch. parts: {name: (moves, left, top,
    right, bottom in metres round a spot, spot)}; the moves come from leans, presses or goes_dark."""
    global CAMERA, VIEW
    scene = bpy.context.scene
    start(samples)
    os.makedirs(OUT, exist_ok=True)
    only = options.get('only', '')  # shape, rest, turn, play, parts, or one angle in degrees
    manifest = {'name': name, 'away': CAMERA[2], 'camera': CAMERA, 'foot': [CAMERA[0], -CAMERA[1]], 'lean': round(LEAN, 5), 'height': round(middle.z, 4), 'middle': round(middle.y, 4), 'view': VIEW, 'screen': [wide, high], 'spots': {k: seen(v, middle) for k, v in (spots or {}).items()}, 'turn': []}

    def shoot(file, pixels, degrees, count, box=None):
        root.rotation_euler = (0, 0, math.radians(degrees))
        scene.cycles.samples = int(options.get('samples', count))
        look_at(middle, float(options.get('pixels', pixels)))
        scene.render.use_border = scene.render.use_crop_to_border = box is not None
        if box:
            (x0, x1, y0, y1), (left, top, w, h) = VIEW, box
            scene.render.border_min_x, scene.render.border_max_x = (left - x0) / (x1 - x0), (left + w - x0) / (x1 - x0)
            scene.render.border_min_y, scene.render.border_max_y = 1 - (top + h - y0) / (y1 - y0), 1 - (top - y0) / (y1 - y0)
        scene.render.filepath = os.path.join(OUT, file)
        bpy.ops.render.render(write_still=True)

    def move(prefix, pixels):
        """Every pose of every part, cut out of the same picture. pack.py lays them side by side."""
        made = {}
        for part, ((pose, ways), left, top, right, bottom, spot) in (parts or {}).items():
            x, y = seen(spot, middle)
            made[part] = {'box': [round(v, 4) for v in (x + left, y + top, right - left, bottom - top)], 'ways': ways}
            if y + top < VIEW[2] or (only not in ('', 'rest', 'play', 'parts')):
                continue
            for way in ways:
                pose(way)
                shoot(f'{prefix}-{part}-{way}.png', pixels, 0, samples, made[part]['box'])
            pose(None)
        return made
    if only in ('', 'turn', 'shape'):
        shape(root)
    if options.get('blend'):
        look_at(middle, 1000)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=options['blend'], compress=True)
    if only in ('', 'rest'):
        shoot('rest.png', 1350, 0, samples)
    if only in ('', 'rest', 'parts'):
        manifest['parts'] = move('rest', 1350)
    for i, degrees in enumerate(TURNS):
        file = f'turn-{i:02d}.png'
        manifest['turn'].append({'file': file, 'yaw': degrees})
        if degrees and only in ('', 'turn') or only == str(degrees):
            shoot(file, 560, degrees, 96)
    CAMERA, VIEW = CLOSE, CLOSE_VIEW
    manifest['close'] = {'view': VIEW, 'spots': {k: seen(v, middle) for k, v in (spots or {}).items()}}
    if only in ('', 'play'):
        shoot('play.png', 1500, 0, samples)
        manifest['close']['parts'] = move('play', 1500)
    with open(os.path.join(OUT, 'cabinet.json'), 'w') as f:
        json.dump(manifest, f, indent=1)
