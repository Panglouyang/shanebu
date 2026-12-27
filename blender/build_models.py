"""《善恶簿》案上道具与法宝的 Blender 建模脚本。

用法（需要 bpy，pip install bpy）：
    python blender/build_models.py [名字 ...]
不写名字就全部生成。每件输出：
    blender/out/{name}.png   渲染图（透明底，水墨描线）
    blender/out/{name}.glb   模型（留给以后在 three.js 里直接用）
"""
import math
import os
import sys

import bpy  # noqa: I001  bpy 必须先于 bmesh 导入
import bmesh
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
FONT = os.environ.get('SHANEBU_FONT', os.path.join(HERE, 'NotoSerifSC-Bold.otf'))
os.makedirs(OUT, exist_ok=True)


# ---------------------------------------------------------------- 场景
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = int(os.environ.get('SAMPLES', 96))
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Base Contrast'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    world = bpy.data.worlds.new('w')
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (0.05, 0.06, 0.065, 1)
    bg.inputs['Strength'].default_value = 0.6
    # 水墨描线
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(128)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ink')
    ls.select_by_visibility = True
    ls.select_silhouette = True
    ls.select_border = True
    ls.select_crease = True
    ls.select_contour = True
    style = ls.linestyle or bpy.data.linestyles.new('ink')
    ls.linestyle = style
    style.color = (0.07, 0.055, 0.045)
    style.thickness = float(os.environ.get('LINE', 2.6))
    style.alpha = 0.85
    style.caps = 'ROUND'
    # 线条粗细随机抖动，像毛笔
    style.geometry_modifiers.new('noise', 'PERLIN_NOISE_1D').amplitude = 1.2
    mod = style.thickness_modifiers.new('along', 'ALONG_STROKE')
    mod.mapping = 'CURVE'
    return sc


def mat(name, color, rough=0.6, metal=0.0, spot=None, spot_scale=6.0, emit=None, emit_strength=0.0, alpha=1.0):
    """带一点斑驳的材质：color 主色，spot 斑驳色（铜锈、旧纸）。"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if spot:
        tex = nt.nodes.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = spot_scale
        tex.inputs['Detail'].default_value = 8
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].position = 0.45
        ramp.color_ramp.elements[1].position = 0.7
        ramp.color_ramp.elements[0].color = (*color, 1)
        ramp.color_ramp.elements[1].color = (*spot, 1)
        nt.links.new(tex.outputs['Fac'], ramp.inputs['Fac'])
        nt.links.new(ramp.outputs['Color'], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = (*color, 1)
    if emit:
        bsdf.inputs['Emission Color'].default_value = (*emit, 1)
        bsdf.inputs['Emission Strength'].default_value = emit_strength
    if alpha < 1:
        bsdf.inputs['Alpha'].default_value = alpha
    return m


def hexc(h):
    h = h.lstrip('#')
    srgb = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb)


def assign(obj, m):
    obj.data.materials.clear()
    obj.data.materials.append(m)
    return obj


def smooth(obj, angle=40):
    for p in obj.data.polygons:
        p.use_smooth = True
    try:
        obj.data.set_sharp_from_angle(angle=math.radians(angle))
    except Exception:
        pass
    return obj


def link(name, me):
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------- 基本形
def lathe(name, profile, seg=64, close_top=False, close_bottom=True):
    """绕 Z 轴旋转剖面 [(r, z), ...] 得到回转体。"""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        ring = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    if close_bottom and profile[0][0] > 0:
        bm.faces.new(list(reversed(rings[0])))
    if close_top and profile[-1][0] > 0:
        bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return smooth(link(name, me))


def box(name, size, loc=(0, 0, 0), bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        m = o.modifiers.new('bev', 'BEVEL')
        m.width = bevel
        m.segments = 3
        bpy.ops.object.modifier_apply(modifier='bev')
    return o


def cyl(name, r, depth, loc=(0, 0, 0), rot=(0, 0, 0), verts=32, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.object
    o.name = name
    return smooth(o)


def torus(name, R, r, loc=(0, 0, 0), rot=(0, 0, 0), seg=64, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot,
                                     major_segments=seg, minor_segments=16)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return smooth(o)


def sphere(name, r, loc=(0, 0, 0), scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    return smooth(o)


def carve(target, cutter):
    m = target.modifiers.new('bool', 'BOOLEAN')
    m.operation = 'DIFFERENCE'
    m.object = cutter
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier='bool')
    bpy.data.objects.remove(cutter)
    return target


def curve_tube(name, pts, radius, m=None):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = 4
    sp = cu.splines.new('NURBS')
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.use_endpoint_u = True
    sp.order_u = 4
    o = link(name, cu)
    if m:
        cu.materials.append(m)
    return o


def text3d(name, s, size, loc, rot, m, extrude=0.002):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = s
    cu.size = size
    cu.extrude = extrude
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    if os.path.exists(FONT):
        cu.font = bpy.data.fonts.load(FONT)
    o = link(name, cu)
    o.location = loc
    o.rotation_euler = rot
    cu.materials.append(m)
    return o


# ---------------------------------------------------------------- 灯光、相机、输出
def stage(kind='prop', warm=1.0):
    sc = bpy.context.scene
    # 主光：左上方的烛光，暖色
    key = bpy.data.lights.new('key', 'AREA')
    key.energy = 260 * warm
    key.color = (1.0, 0.78, 0.52)
    key.size = 1.2
    k = link('key', key)
    k.location = (-2.2, -1.6, 3.0)
    k.rotation_euler = (math.radians(45), 0, math.radians(-50))
    # 补光：右侧冷雾色
    fill = bpy.data.lights.new('fill', 'AREA')
    fill.energy = 90
    fill.color = (0.62, 0.78, 0.82)
    fill.size = 2.5
    f = link('fill', fill)
    f.location = (2.6, -1.2, 1.4)
    f.rotation_euler = (math.radians(70), 0, math.radians(60))
    # 轮廓光
    rim = bpy.data.lights.new('rim', 'AREA')
    rim.energy = 140
    rim.color = (0.9, 0.85, 0.75)
    rim.size = 1.0
    r = link('rim', rim)
    r.location = (0.4, 2.6, 2.2)
    r.rotation_euler = (math.radians(-55), 0, math.radians(175))


def frame(objs, res=(512, 512), elev=22, azim=-28, margin=1.06, shadow=True):
    """相机对准一组物体；elev 俯角，azim 水平转角（度）。"""
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    pts = []
    for o in objs:
        if o.type in ('MESH', 'CURVE', 'FONT'):
            pts += [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    center = (lo + hi) / 2
    if shadow:
        # 透明底上的接触阴影
        bpy.ops.mesh.primitive_plane_add(size=max(hi.x - lo.x, hi.y - lo.y) * 4, location=(center.x, center.y, lo.z))
        pl = bpy.context.object
        pl.is_shadow_catcher = True
        # 阴影面不描线
        col = bpy.data.collections.new('nofs')
        sc.collection.children.link(col)
        for c in pl.users_collection:
            c.objects.unlink(pl)
        col.objects.link(pl)
        ls = sc.view_layers[0].freestyle_settings.linesets[0]
        ls.select_by_collection = True
        ls.collection = col
        ls.collection_negation = 'EXCLUSIVE'
    cam = bpy.data.cameras.new('cam')
    cam.type = 'ORTHO'
    c = link('cam', cam)
    e, a = math.radians(elev), math.radians(azim)
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    c.location = center + d * 10
    c.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    # 正交尺寸：把包围盒 8 个角投到相机平面上
    sc.camera = c
    bpy.context.view_layer.update()
    inv = c.matrix_world.inverted()
    cs = [inv @ Vector((x, y, z)) for x in (lo.x, hi.x) for y in (lo.y, hi.y) for z in (lo.z, hi.z)]
    w = max(p.x for p in cs) - min(p.x for p in cs)
    h = max(p.y for p in cs) - min(p.y for p in cs)
    cx = (max(p.x for p in cs) + min(p.x for p in cs)) / 2
    cy = (max(p.y for p in cs) + min(p.y for p in cs)) / 2
    c.location = c.matrix_world @ Vector((cx, cy, 0))
    aspect = res[0] / res[1]
    cam.ortho_scale = max(w, h * aspect) * margin
    return c


def finish(name, objs, **kw):
    stage()
    frame(objs, **kw)
    sc = bpy.context.scene
    sc.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    # 导出模型（不含灯光、相机、阴影面）
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), use_selection=True, export_apply=True)
    print('done', name)


# ---------------------------------------------------------------- 材质库
def M():
    return {
        'bronze': mat('bronze', hexc('#5e4a30'), 0.55, 0.7, spot=hexc('#3c4a40'), spot_scale=5),
        'bronze_dark': mat('bronze_dark', hexc('#3a2e20'), 0.6, 0.6, spot=hexc('#26302a'), spot_scale=8),
        'gold': mat('gold', hexc('#b8914a'), 0.35, 0.9),
        'ash': mat('ash', hexc('#c9c2b4'), 0.95, 0.0, spot=hexc('#8d857a'), spot_scale=30),
        'stone': mat('stone', hexc('#2e2f31'), 0.55, 0.0, spot=hexc('#1a1b1d'), spot_scale=12),
        'ink': mat('ink', hexc('#050506'), 0.08, 0.0),
        'wood': mat('wood', hexc('#4a2e18'), 0.6, 0.0, spot=hexc('#2c1a0d'), spot_scale=3),
        'bamboo': mat('bamboo', hexc('#9b7a44'), 0.5, 0.0, spot=hexc('#6b5028'), spot_scale=4),
        'hair': mat('hair', hexc('#141210'), 0.7, 0.0),
        'cinnabar': mat('cinnabar', hexc('#a8261b'), 0.35, 0.0, spot=hexc('#6d1610'), spot_scale=6),
        'lacquer': mat('lacquer', hexc('#7d1a12'), 0.25, 0.0, spot=hexc('#4c0e0a'), spot_scale=4),
        'cover': mat('cover', hexc('#1d2b3a'), 0.75, 0.0, spot=hexc('#141e29'), spot_scale=9),
        'paper': mat('paper', hexc('#e3d3ae'), 0.9, 0.0, spot=hexc('#c4ad80'), spot_scale=14),
        'slip': mat('slip', hexc('#efe3c4'), 0.9, 0.0),
        'thread': mat('thread', hexc('#cbb68a'), 0.8, 0.0),
        'mirror': mat('mirror', hexc('#6f8f92'), 0.12, 0.95, spot=hexc('#3b5558'), spot_scale=3),
        'glow': mat('glow', hexc('#9fd4e0'), 0.3, 0.0, emit=hexc('#9fd4e0'), emit_strength=1.2),
        'jade': mat('jade', hexc('#e8e6d8'), 0.25, 0.0, spot=hexc('#c9cbb6'), spot_scale=5),
        'blackstone': mat('blackstone', hexc('#1a1a1c'), 0.3, 0.0),
        'celadon': mat('celadon', hexc('#8fa89a'), 0.25, 0.0, spot=hexc('#6e8a7c'), spot_scale=6),
        'incense': mat('incense', hexc('#6b2a1a'), 0.8, 0.0),
        'ember': mat('ember', hexc('#ff7a2a'), 0.5, 0.0, emit=hexc('#ff8a3a'), emit_strength=12),
        'smoke': mat('smoke', hexc('#d8dde0'), 0.9, 0.0, emit=hexc('#d8dde0'), emit_strength=0.6, alpha=0.5),
        'rubbing': mat('rubbing', hexc('#1c1a18'), 0.85, 0.0, spot=hexc('#4a4640'), spot_scale=20),
        'scorch': mat('scorch', hexc('#5a3a1e'), 0.9, 0.0, spot=hexc('#1e140c'), spot_scale=10),
        'cloth': mat('cloth', hexc('#2a2420'), 0.95, 0.0, spot=hexc('#141110'), spot_scale=15),
        'bonepaper': mat('bonepaper', hexc('#efe6d0'), 0.8, 0.0, emit=hexc('#ffd9a0'), emit_strength=1.6),
        'bone': mat('bone', hexc('#e9e1cc'), 0.6, 0.0),
        'tassel': mat('tassel', hexc('#8a3a2a'), 0.9, 0.0, spot=hexc('#5c2418'), spot_scale=20),
    }


# ---------------------------------------------------------------- 模型
def censer(m):
    """三足鼎式香炉；炉口正中不插香（香由游戏画）。"""
    o = []
    body = lathe('body', [(0.0, 0.18), (0.30, 0.19), (0.46, 0.26), (0.55, 0.40), (0.57, 0.56), (0.55, 0.68),
                          (0.60, 0.72), (0.60, 0.76), (0.52, 0.76), (0.50, 0.70)], close_top=False)
    o.append(assign(body, m['bronze']))
    ash = cyl('ash', 0.50, 0.01, loc=(0, 0, 0.70), verts=64)
    o.append(assign(ash, m['ash']))
    o.append(assign(torus('band', 0.565, 0.018, loc=(0, 0, 0.50)), m['bronze_dark']))
    o.append(assign(torus('band2', 0.555, 0.012, loc=(0, 0, 0.44)), m['bronze_dark']))
    for i in range(3):
        a = 2 * math.pi * i / 3 + math.pi / 2
        x, y = 0.36 * math.cos(a), 0.36 * math.sin(a)
        leg = cyl(f'leg{i}', 0.055, 0.36, loc=(x * 1.1, y * 1.1, 0.1), r2=0.03, verts=20)
        leg.rotation_euler = (math.radians(-12) * math.sin(a), math.radians(12) * math.cos(a), 0)
        o.append(assign(leg, m['bronze_dark']))
        foot = sphere(f'foot{i}', 0.05, loc=(x * 1.22, y * 1.22, -0.07), scale=(1.3, 1.3, 0.5))
        o.append(assign(foot, m['bronze_dark']))
    for s in (-1, 1):
        ear = torus(f'ear{s}', 0.11, 0.026, loc=(s * 0.48, 0, 0.88), rot=(math.radians(90), math.radians(45), 0), seg=4)
        o.append(assign(ear, m['bronze']))
    return o


def inkstone(m):
    o = []
    st = box('stone', (1.5, 0.95, 0.16), loc=(0, 0, 0.08), bevel=0.03)
    well = sphere('well', 0.42, loc=(0.18, 0, 0.2), scale=(1.3, 0.85, 0.28))
    st = carve(st, well)
    pond = box('pond', (0.26, 0.6, 0.2), loc=(-0.55, 0, 0.19), bevel=0.05)
    st = carve(st, pond)
    o.append(assign(smooth(st, 30), m['stone']))
    ink = cyl('inkpool', 0.12, 0.004, loc=(-0.55, 0, 0.11), verts=32)
    ink.scale = (0.9, 2.2, 1)
    o.append(assign(ink, m['ink']))
    # 墨锭
    stick = box('inkstick', (0.12, 0.42, 0.06), loc=(0.28, 0.0, 0.2), bevel=0.01, rot=(0, 0, math.radians(-20)))
    o.append(assign(stick, m['ink']))
    # 笔架：三座小山
    for i, (x, h) in enumerate([(-0.3, 0.22), (0, 0.22), (0.3, 0.22)]):
        hill = cyl(f'hill{i}', 0.13, h, loc=(x, 0.78, h / 2), r2=0.03, verts=24)
        o.append(assign(hill, m['stone']))
    base = box('rest_base', (0.86, 0.2, 0.05), loc=(0, 0.78, 0.025), bevel=0.02)
    o.append(assign(base, m['stone']))
    # 毛笔搁在笔架上
    ang = math.radians(0)
    shaft = cyl('shaft', 0.025, 1.5, loc=(0.0, 0.78, 0.245), rot=(0, math.radians(90) + ang, 0), verts=20)
    o.append(assign(shaft, m['bamboo']))
    tip = cyl('tip', 0.032, 0.22, loc=(0.86, 0.78, 0.245), rot=(0, math.radians(90) + ang, 0), r2=0.002, verts=20)
    o.append(assign(tip, m['hair']))
    cap = cyl('ferrule', 0.033, 0.06, loc=(0.73, 0.78, 0.245), rot=(0, math.radians(90) + ang, 0), verts=20)
    o.append(assign(cap, m['gold']))
    return o


def ledger(m):
    o = []
    W, D = 1.5, 1.0
    pages = box('pages', (W - 0.04, D - 0.06, 0.2), loc=(0.01, 0, 0.12), bevel=0.01)
    o.append(assign(pages, m['paper']))
    for z in (0.015, 0.235):
        o.append(assign(box(f'cover{z}', (W, D, 0.03), loc=(0, 0, z), bevel=0.012), m['cover']))
    # 线装：右侧（书脊在右）四道线
    for i, y in enumerate((-0.36, -0.12, 0.12, 0.36)):
        o.append(assign(box(f'thread{i}', (0.16, 0.012, 0.262), loc=(W / 2 - 0.06, y, 0.125)), m['thread']))
    # 题签（竖条，靠左上）
    slip = box('slip', (0.22, 0.62, 0.004), loc=(-0.48, 0.08, 0.252))
    o.append(assign(slip, m['slip']))
    o.append(assign(box('slip_edge', (0.24, 0.64, 0.002), loc=(-0.48, 0.08, 0.2505)), m['cinnabar']))
    for i, ch in enumerate('善恶簿'):
        o.append(text3d(f'title{i}', ch, 0.5, (-0.48, 0.3 - i * 0.2, 0.256), (0, 0, 0), m['ink']))
    # 书签丝带
    rib = box('ribbon', (0.06, 0.26, 0.004), loc=(0.2, -D / 2 - 0.1, 0.13), rot=(math.radians(-35), 0, 0))
    o.append(assign(rib, m['cinnabar']))
    return o


def orient(objs, rx=0.0, rz=0.0, lift=0.0):
    """整组绕原点旋转（先绕 X 再绕 Z），再抬高 lift。"""
    from mathutils import Matrix
    R = Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(rx), 4, 'X')
    for ob in objs:
        ob.matrix_world = Matrix.Translation((0, 0, lift)) @ R @ ob.matrix_world
    return objs


def mirror_face(name, m, r=0.5, octa=False):
    """平放（镜面朝 +Z）的一面镜子。"""
    o = []
    if octa:
        rim = cyl(name + '_rim', r, 0.06, verts=8)
        rim.rotation_euler.z = math.radians(22.5)
        o.append(assign(rim, m['bronze']))
        o.append(assign(cyl(name + '_face', r * 0.6, 0.075, verts=64), m['mirror']))
    else:
        o.append(assign(cyl(name + '_back', r, 0.04, verts=64), m['bronze']))
        o.append(assign(torus(name + '_rim', r, 0.045, loc=(0, 0, 0.02)), m['bronze']))
        o.append(assign(cyl(name + '_face', r * 0.94, 0.05, loc=(0, 0, 0.01), verts=64), m['mirror']))
    return o


def mingjing(m):
    """明镜：圆铜镜立在木座上，镜面冷青。"""
    face = mirror_face('mj', m)
    face.append(assign(torus('mj_inner', 0.36, 0.012, loc=(0, 0, 0.04)), m['bronze_dark']))
    orient(face, rx=78, lift=0.62)
    base = box('mj_base', (0.7, 0.32, 0.1), loc=(0, 0.05, 0.05), bevel=0.03)
    post = box('mj_post', (0.5, 0.08, 0.14), loc=(0, 0.06, 0.16), bevel=0.02)
    return face + [assign(base, m['wood']), assign(post, m['wood'])]


def shicheng(m):
    """师承镜：八卦镜，镜沿刻卦爻，挂流苏。"""
    o = mirror_face('sc', m, octa=True)
    for k in range(8):
        a = 2 * math.pi * k / 8
        for j in range(3):
            rr = 0.36 + j * 0.045
            bar = box(f'yao{k}{j}', (0.035, 0.15 if (k + j) % 2 else 0.065, 0.02), loc=(rr * math.cos(a), rr * math.sin(a), 0.035),
                      rot=(0, 0, a))
            o.append(assign(bar, m['gold']))
    orient(o, rx=80, lift=0.85)
    o.append(assign(cyl('cord', 0.01, 0.14, loc=(0, 0, 1.38)), m['tassel']))
    o.append(assign(sphere('knot', 0.05, loc=(0, 0, 0.3)), m['tassel']))
    o.append(assign(cyl('tassel', 0.04, 0.3, loc=(0, 0, 0.12), r2=0.09, verts=24), m['tassel']))
    o.append(assign(cyl('tcord', 0.008, 0.12, loc=(0, 0, 0.36)), m['tassel']))
    return o


def zhaoyao(m):
    """照妖镜：带柄手镜，镜沿一圈冷光。"""
    o = mirror_face('zy', m, r=0.42)
    o.append(assign(torus('zy_glow', 0.49, 0.012, loc=(0, 0, 0.02)), m['glow']))
    o.append(assign(cyl('zy_handle', 0.045, 0.55, loc=(0, -0.72, 0), rot=(math.radians(90), 0, 0), r2=0.035), m['lacquer']))
    o.append(assign(torus('zy_band', 0.05, 0.012, loc=(0, -0.48, 0), rot=(math.radians(90), 0, 0)), m['gold']))
    o.append(assign(sphere('zy_end', 0.05, loc=(0, -1.0, 0)), m['gold']))
    orient(o, rx=62, rz=-30, lift=0.9)
    return o


def huisu(m):
    """回溯香：青瓷香插、三根线香，烟往回卷。"""
    o = []
    holder = lathe('holder', [(0.0, 0.0), (0.40, 0.0), (0.46, 0.06), (0.46, 0.15), (0.36, 0.24), (0.12, 0.27), (0.0, 0.27)])
    o.append(assign(holder, m['celadon']))
    for i, (dx, tilt) in enumerate([(-0.06, -8), (0, 0), (0.06, 9)]):
        st = cyl(f'stick{i}', 0.02, 0.9, loc=(dx, 0, 0.62), rot=(0, math.radians(tilt), 0), verts=12)
        o.append(assign(st, m['incense']))
        top = Vector((dx + 0.45 * math.sin(math.radians(tilt)), 0, 0.62 + 0.45 * math.cos(math.radians(tilt))))
        o.append(assign(sphere(f'ember{i}', 0.016, loc=top), m['ember']))
    pts = []
    for k in range(40):
        t = k / 39
        a = t * math.pi * 3.2
        rr = 0.05 + 0.22 * t
        pts.append((rr * math.cos(a) - 0.05, rr * math.sin(a) * 0.4, 1.08 + 0.6 * t - 0.15 * math.sin(a) * t))
    o.append(curve_tube('smoke', pts, 0.03, m['smoke']))
    return o


def huozi(m):
    """火字簿拓本：一叠焦边拓本，压一个拓包。"""
    o = []
    for i in range(5):
        sh = box(f'sheet{i}', (1.0, 0.72, 0.012), loc=(0.02 * i, -0.015 * i, 0.012 * i + 0.006),
                 rot=(0, 0, math.radians(-6 + 4 * i)))
        o.append(assign(sh, m['rubbing'] if i == 4 else m['scorch'] if i % 2 else m['paper']))
    pad = sphere('pad', 0.17, loc=(0.25, 0.12, 0.16), scale=(1, 1, 0.75))
    o.append(assign(pad, m['cloth']))
    neck = cyl('pad_neck', 0.07, 0.12, loc=(0.25, 0.12, 0.3), r2=0.04)
    o.append(assign(neck, m['cloth']))
    o.append(assign(torus('pad_tie', 0.06, 0.012, loc=(0.25, 0.12, 0.27)), m['tassel']))
    return o


def zhaogu(m):
    """照骨灯：骨白纸罩提灯，里面一副鸟骨的影子。"""
    o = []
    shade = lathe('shade', [(0.0, 0.10), (0.20, 0.10), (0.30, 0.25), (0.33, 0.45), (0.30, 0.65), (0.20, 0.80)],
                  close_top=True)
    o.append(assign(shade, m['bonepaper']))
    for z, r in ((0.10, 0.21), (0.80, 0.21)):
        o.append(assign(cyl(f'cap{z}', r, 0.05, loc=(0, 0, z)), m['wood']))
    for k in range(6):
        a = 2 * math.pi * k / 6
        pts = [(0.2 * math.cos(a), 0.2 * math.sin(a), 0.1), (0.31 * math.cos(a), 0.31 * math.sin(a), 0.3),
               (0.33 * math.cos(a), 0.33 * math.sin(a), 0.47), (0.30 * math.cos(a), 0.30 * math.sin(a), 0.65),
               (0.2 * math.cos(a), 0.2 * math.sin(a), 0.8)]
        o.append(curve_tube(f'rib{k}', pts, 0.008, m['wood']))
    o.append(assign(cyl('base', 0.24, 0.1, loc=(0, 0, 0.03)), m['wood']))
    handle = curve_tube('handle', [(-0.18, 0, 0.82), (-0.2, 0, 1.15), (0.2, 0, 1.15), (0.18, 0, 0.82)], 0.016, m['bone'])
    o.append(handle)
    return o


def tianping(m):
    """善恶天平：一边白玉盘，一边黑石盘，微微倾斜。"""
    o = []
    o.append(assign(lathe('foot', [(0, 0), (0.32, 0), (0.30, 0.06), (0.1, 0.1), (0.06, 0.12), (0, 0.12)]), m['bronze_dark']))
    o.append(assign(cyl('pole', 0.035, 1.3, loc=(0, 0, 0.75)), m['bronze']))
    o.append(assign(sphere('top', 0.06, loc=(0, 0, 1.42)), m['gold']))
    tilt = math.radians(7)
    beam = cyl('beam', 0.025, 1.5, loc=(0, 0, 1.38), rot=(0, math.radians(90) + tilt, 0))
    o.append(assign(beam, m['bronze']))
    for s, pan_mat in ((-1, m['jade']), (1, m['blackstone'])):
        x = s * 0.72
        z_end = 1.38 - s * 0.72 * math.sin(tilt) * -1
        z_end = 1.38 + s * 0.72 * math.sin(-tilt)
        z_pan = z_end - 0.62
        for k in range(3):
            a = 2 * math.pi * k / 3
            o.append(curve_tube(f'str{s}{k}', [(x, 0, z_end), (x + 0.15 * math.cos(a), 0.15 * math.sin(a), z_pan + 0.03)],
                                0.004, m['thread']))
        pan = lathe(f'pan{s}', [(0, 0), (0.18, 0.0), (0.22, 0.05), (0.21, 0.06), (0.17, 0.02), (0, 0.02)])
        pan.location = (x, 0, z_pan)
        o.append(assign(pan, pan_mat))
    return o


def panguan(m):
    """显墨笔：朱红杆大笔，笔尖饱蘸朱砂，斜搁在笔架上。"""
    o = []
    for i, (x, h) in enumerate([(-0.3, 0.2), (0, 0.3), (0.3, 0.2)]):
        o.append(assign(cyl(f'hill{i}', 0.12, h, loc=(x, 0, h / 2), r2=0.03, verts=24), m['stone']))
    o.append(assign(box('rest_base', (0.9, 0.2, 0.05), loc=(0, 0, 0.025), bevel=0.02), m['stone']))
    ang = math.radians(10)
    rot = (0, math.radians(90) + ang, math.radians(18))

    def along(t):
        d = Vector((math.cos(ang) * math.cos(math.radians(18)), math.cos(ang) * math.sin(math.radians(18)), -math.sin(ang)))
        return Vector((0.0, 0.0, 0.34)) + d * t

    o.append(assign(cyl('shaft', 0.045, 1.6, loc=along(-0.1), rot=rot, r2=0.035), m['lacquer']))
    for t in (-0.75, 0.45, 0.6):
        o.append(assign(cyl(f'gb{t}', 0.05, 0.04, loc=along(t), rot=rot), m['gold']))
    o.append(assign(cyl('tip', 0.058, 0.36, loc=along(0.86), rot=rot, r2=0.003), m['cinnabar']))
    o.append(assign(sphere('cap', 0.05, loc=along(-0.92)), m['gold']))
    return o


# 名字 → (建模函数, 渲染参数)
BUILD = {
    'censer': (censer, dict(res=(640, 520), elev=24, azim=-18)),
    'inkstone': (inkstone, dict(res=(880, 480), elev=30, azim=-22)),
    'ledger': (ledger, dict(res=(880, 600), elev=42, azim=-14)),
    'mingjing': (mingjing, dict(elev=12, azim=-24)),
    'shicheng': (shicheng, dict(elev=12, azim=-20)),
    'zhaoyao': (zhaoyao, dict(elev=28, azim=-20)),
    'huisu': (huisu, dict(elev=14, azim=-20)),
    'huozi': (huozi, dict(elev=38, azim=-24)),
    'zhaogu': (zhaogu, dict(elev=12, azim=-20)),
    'tianping': (tianping, dict(elev=10, azim=-12)),
    'panguan': (panguan, dict(elev=26, azim=-24)),
}

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a in BUILD] or list(BUILD)
    for n in names:
        reset()
        fn, kw = BUILD[n]
        objs = fn(M())
        finish(n, objs, **kw)
