import json
import math
import os
import bpy
import bmesh

ROOT = "/Users/gue1971/Antigravity/mickey-gemini"
LAYOUT_PATH = os.path.join(ROOT, "layout.json")
OUT_DIR = os.path.join(ROOT, "public/textures/lightmaps")
os.makedirs(OUT_DIR, exist_ok=True)

with open(LAYOUT_PATH, "r", encoding="utf-8") as f:
    layout = json.load(f)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 1
scene.render.bake.margin = 4

# World: pitch dark basement exterior (all light comes from indoor 40W fluorescent tubes & CRTs!)
world = bpy.data.worlds.new("B1FWorld")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.015, 0.012, 0.010, 1.0)
bg.inputs["Strength"].default_value = 0.2

H = layout["store"]["ceiling_height_mm"] / 1000.0  # 2.5m
ROOM_W = 19.5
ROOM_D = 6.6

# Coordinate mapping: Three.js (X, Y_up, Z_south) -> Blender (X, -Z, Y_up)
# So Three.js (x, z) maps to Blender (x, -z)!
# For exact 1:1 UV mapping on floor & ceiling:
#   u = x / 19.5
#   v = 1.0 - (z / 6.6)   (matches Three.js PlaneGeometry standard UV!)


def make_diffuse_mat(name, color, bake_img=None):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.85
    if bake_img is not None:
        tex_node = nt.nodes.new("ShaderNodeTexImage")
        tex_node.image = bake_img
        tex_node.select = True
        nt.nodes.active = tex_node
    return mat


def make_emissive_mat(name, color, strength):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Emission Color"].default_value = (*color, 1.0)
    bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def add_box(name, cx, cy_up, cz_south, sx, sy_up, sz_south, mat, rot_y_three=0.0):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(sx, sz_south, sy_up), verts=bm.verts)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = (cx, -cz_south, cy_up)
    obj.rotation_euler = (0.0, 0.0, rot_y_three)
    obj.data.materials.append(mat)
    return obj


def make_uv_plane(name, y_up, flip_normal, mat):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bm = bmesh.new()
    # Full bounding rectangle x in [0, 19.5], z_south in [0, 6.6] -> Blender y in [-6.6, 0]
    v0 = bm.verts.new((0.0, -ROOM_D, y_up))
    v1 = bm.verts.new((ROOM_W, -ROOM_D, y_up))
    v2 = bm.verts.new((ROOM_W, 0.0, y_up))
    v3 = bm.verts.new((0.0, 0.0, y_up))
    face = bm.faces.new([v0, v1, v2, v3] if not flip_normal else [v3, v2, v1, v0])
    uv_layer = bm.loops.layers.uv.new("UVMap")
    for loop in face.loops:
        vx, vy, _ = loop.vert.co
        u = vx / ROOM_W
        # Three.js PlaneGeometry: top (z=0, vy=0) -> v=1, bottom (z=6.6, vy=-6.6) -> v=0
        v = 1.0 - (-vy / ROOM_D)
        loop[uv_layer].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    return obj


# Bake target images (1024x1024 HDR-capable float then saved as crisp JPEG)
floor_img = bpy.data.images.new("FloorGI", width=1024, height=1024)
ceil_img = bpy.data.images.new("CeilingGI", width=1024, height=1024)

mat_floor_bake = make_diffuse_mat("FloorBake", (0.85, 0.82, 0.78), floor_img)
mat_ceil_bake = make_diffuse_mat("CeilBake", (0.88, 0.86, 0.82), ceil_img)
mat_wall = make_diffuse_mat("WallBounce", (0.76, 0.72, 0.64))
mat_cab = make_diffuse_mat("CabBlocker", (0.14, 0.14, 0.15))
mat_stool = make_diffuse_mat("StoolBlocker", (0.45, 0.08, 0.07))
mat_crt = make_emissive_mat("CRTEmit", (0.65, 0.82, 1.0), 3.2)

floor_obj = make_uv_plane("BakeFloor", 0.0, False, mat_floor_bake)
ceil_obj = make_uv_plane("BakeCeiling", H, True, mat_ceil_bake)

# L-shaped perimeter walls
poly = layout["room_polygon_mm"]
for i in range(len(poly)):
    ax, ay = poly[i]
    bx, by = poly[(i + 1) % len(poly)]
    x1, z1 = ax / 1000.0, ay / 1000.0
    x2, z2 = bx / 1000.0, by / 1000.0
    dx, dz = x2 - x1, z2 - z1
    length = math.hypot(dx, dz)
    ang = -math.atan2(dz, dx)
    add_box(f"Wall_{i}", (x1 + x2) / 2, H / 2, (z1 + z2) / 2, length, H, 0.08, mat_wall, ang)

# Booth & slender central pillar
booth = layout["architecture_mm"]["booth"]
add_box(
    "Booth",
    (booth["x"] + booth["w"] / 2) / 1000.0,
    H / 2,
    (booth["y"] + booth["d"] / 2) / 1000.0,
    booth["w"] / 1000.0,
    H,
    booth["d"] / 1000.0,
    mat_wall,
)
pillar = layout["architecture_mm"]["pillar"]
add_box(
    "Pillar",
    (pillar["x"] + pillar["w"] / 2) / 1000.0,
    H / 2,
    (pillar["y"] + pillar["d"] / 2) / 1000.0,
    pillar["w"] / 1000.0,
    H,
    pillar["d"] / 1000.0,
    mat_wall,
)

# Landing partition walls (z=5.1, x=15.3..19.5 leaving sliding door opening 15.5..16.5)
add_box("PartWest", 15.3, H / 2, 5.85, 0.08, H, 1.5, mat_wall)
add_box("PartSouth", 18.0, H / 2, 5.1, 3.0, H, 0.08, mat_wall)

# All 28 cabinets + EX/TR/UC as realistic Cycles shadow casters + subtle CRT emitters
for u in layout["units"]:
    cx = u["x_mm"] / 1000.0
    cz = u["y_mm"] / 1000.0
    w = u["w_mm"] / 1000.0
    d = u["d_mm"] / 1000.0
    h = u["h_mm"] / 1000.0
    rot_y = -math.radians(u["angle_deg"])
    add_box(u["id"], cx, h / 2, cz, w, h, d, mat_cab, rot_y)
    # Subtle upward CRT bounce emitter on table cabinets
    if h < 0.8 and u.get("cp"):
        add_box(f"{u['id']}_crt", cx, h + 0.01, cz, 0.44, 0.01, 0.34, mat_crt, rot_y)

# Overhead 40W 2-tube fluorescent Area Lights (matching exact fixture positions in architecture.ts!)
fixtures = [
    (2.5, 1.65, 0.0),
    (6.5, 1.65, 0.0),
    (9.3, 1.65, 0.0),
    (2.5, 4.9, 0.0),
    (6.5, 4.9, 0.0),
    (10.2, 4.9, 0.0),
    (13.8, 4.7, 0.0),
    (16.0, 5.85, math.pi / 2),
]
for idx, (fx, fz, rot) in enumerate(fixtures):
    ldata = bpy.data.lights.new(name=f"Fluor_{idx}", type="AREA")
    ldata.shape = "RECTANGLE"
    ldata.size = 1.22
    ldata.size_y = 0.22
    ldata.energy = 85.0
    ldata.color = (1.0, 0.93, 0.80)  # Warm 1987 Showa 40W fluorescent tint!
    lobj = bpy.data.objects.new(name=f"Fluor_{idx}", object_data=ldata)
    scene.collection.objects.link(lobj)
    lobj.location = (fx, -fz, H - 0.07)
    lobj.rotation_euler = (0.0, 0.0, rot)


def bake_target(obj, img, filename):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"})
    out_path = os.path.join(OUT_DIR, filename)
    img.filepath_raw = out_path
    img.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    img.save()
    print(f"Baked Cycles GI lightmap: {out_path} ({os.path.getsize(out_path)/1024:.1f} KB)")


bake_target(floor_obj, floor_img, "floor_gi.jpg")
bake_target(ceil_obj, ceil_img, "ceiling_gi.jpg")
print("Cycles GI lightmap baking complete!")
