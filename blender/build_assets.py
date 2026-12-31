import math
import os
import bpy
import bmesh

OUT_DIR = "/Users/gue1971/Antigravity/mickey-gemini/public/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.5, metallic=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    return mat


def create_box(name, size, loc, mat, bevel=0.0, segments=2, rot=(0.0, 0.0, 0.0)):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=segments,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if bevel > 0.0:
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj


def create_cyl(name, radius, depth, loc, mat, verts=16, rot=(0.0, 0.0, 0.0), r2=None):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cone(
        bm,
        cap_ends=True,
        cap_tris=False,
        segments=verts,
        radius1=radius,
        radius2=radius if r2 is None else r2,
        depth=depth,
    )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def create_sphere(name, radius, loc, mat, segs=14):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=max(8, segs // 2), radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def create_torus_wheel(name, major_r, minor_r, loc, mat, rot=(0.0, 0.0, 0.0)):
    bpy.ops.mesh.primitive_torus_add(
        major_segments=28,
        minor_segments=12,
        major_radius=major_r,
        minor_radius=minor_r,
        location=loc,
        rotation=rot,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def create_prism_x(name, width_x, profile_yz, loc, mat, bevel=0.0):
    """Extrudes a 2D (y, z) profile along X centered at 0."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    hx = width_x / 2.0
    front = [bm.verts.new((-hx, y, z)) for (y, z) in profile_yz]
    back = [bm.verts.new((hx, y, z)) for (y, z) in profile_yz]
    n = len(profile_yz)
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([front[i], front[j], back[j], back[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.data.materials.append(mat)
    # Keep flat side faces crisply shaded (avoid diagonal shading seams across large flat n-gons)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def create_prism_z(name, height_z, profile_xy, loc, mat, bevel=0.0, rot=(0.0, 0.0, 0.0)):
    """Extrudes a 2D (x, y) profile along Z centered at 0."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    hz = height_z / 2.0
    bot = [bm.verts.new((x, y, -hz)) for (x, y) in profile_xy]
    top = [bm.verts.new((x, y, hz)) for (x, y) in profile_xy]
    n = len(profile_xy)
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([bot[i], bot[j], top[j], top[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def create_prism_y(name, depth_y, profile_xz, loc, mat, bevel=0.0):
    """Extrudes a 2D (x, z) profile along Y centered at 0."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    hy = depth_y / 2.0
    front = [bm.verts.new((x, -hy, z)) for (x, z) in profile_xz]
    back = [bm.verts.new((x, hy, z)) for (x, z) in profile_xz]
    n = len(profile_xz)
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([front[i], front[j], back[j], back[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.data.materials.append(mat)
    # Keep flat side faces crisply shaded (avoid diagonal shading seams across large flat n-gons)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def create_prism_z(name, height_z, profile_xy, loc, mat, bevel=0.0, rot=(0.0, 0.0, 0.0)):
    """Extrudes a 2D (x, y) profile along Z centered at 0."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    hz = height_z / 2.0
    bot = [bm.verts.new((x, y, -hz)) for (x, y) in profile_xy]
    top = [bm.verts.new((x, y, hz)) for (x, y) in profile_xy]
    n = len(profile_xy)
    bm.faces.new(list(reversed(bot)))
    bm.faces.new(top)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([bot[i], bot[j], top[j], top[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if bevel > 0.0:
        bmesh.ops.bevel(
            bm,
            geom=list(bm.edges),
            offset=bevel,
            segments=2,
            affect="EDGES",
            clamp_overlap=True,
        )
    bm.to_mesh(mesh)
    bm.free()
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    for p in obj.data.polygons:
        p.use_smooth = False
    return obj


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=False,
        export_yup=True,
        export_apply=True,
        export_materials="EXPORT",
    )
    size_kb = os.path.getsize(path) / 1024.0
    print(f"Exported {filename}: {size_kb:.1f} KB")


# Blender Z-up -> glTF Y-up mapping:
# Blender (X, Y, Z) -> Three.js (X, Z, -Y)
# Therefore: Three.js +Z (front) == Blender -Y! Three.js +X == Blender +X!


def _make_pipe_curve(name, points, radius, mat, bevel_res=5):
    """Creates a smooth bent chrome steel round-pipe mesh along 3D polyline points."""
    curve_data = bpy.data.curves.new(name=f"{name}_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = bevel_res
    curve_data.fill_mode = "FULL"
    spline = curve_data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for i, (px, py, pz) in enumerate(points):
        spline.points[i].co = (px, py, pz, 1.0)
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    mesh_obj = bpy.context.active_object
    mesh_obj.data.materials.append(mat)
    for p in mesh_obj.data.polygons:
        p.use_smooth = True
    mesh_obj.select_set(False)
    return mesh_obj


def build_arcade_stool():
    """Authentic Japanese TC1-46M Arcade Stacking Stool (W410 x D435 x H430 mm):
    - Continuous U-shaped bent chrome-plated round steel pipe side frames (stackable outward splay!)
    - Smooth 45mm radius bent top elbows + side horizontal chrome stretchers + under-seat transverse rails
    - 4 dark charcoal rubber leg tip caps
    - Plush domed pillow-like red moquette fabric cushion (rounded squircle planform + soft crown + planar UVs!)
      with dark underside backing pan.
    """
    clear_scene()
    m_moquette = make_mat("RedMoquette", (0.64, 0.06, 0.08), roughness=0.88, metallic=0.0)
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.90), roughness=0.14, metallic=0.95)
    m_rubber = make_mat("RubberFoot", (0.14, 0.14, 0.15), roughness=0.78, metallic=0.0)
    m_under = make_mat("SeatUnderDark", (0.10, 0.10, 0.11), roughness=0.68, metallic=0.05)

    # 1. Two continuous bent chrome round-pipe side frames (total footprint: W=0.410m x D=0.435m)
    pipe_r = 0.0102  # ~20.4mm diameter steel chrome pipe
    for sx in (-1, 1):
        x_bot = sx * 0.194
        x_top = sx * 0.166
        y_bot = 0.207
        y_sh = 0.172
        y_flat = 0.128
        z_top = 0.362

        # Smooth polyline: front floor -> front leg -> front 45mm curved elbow -> top rail -> rear elbow -> rear leg
        pts = [
            (x_bot, -y_bot, 0.016),
            (sx * 0.176, -0.184, 0.265),
            (sx * 0.170, -y_sh, 0.318),
            (sx * 0.167, -0.160, 0.344),
            (x_top, -0.144, 0.357),
            (x_top, -y_flat, z_top),
            (x_top, y_flat, z_top),
            (x_top, 0.144, 0.357),
            (sx * 0.167, 0.160, 0.344),
            (sx * 0.170, y_sh, 0.318),
            (sx * 0.176, 0.184, 0.265),
            (x_bot, y_bot, 0.016),
        ]
        _make_pipe_curve(f"PipeFrame_{'L' if sx < 0 else 'R'}", pts, pipe_r, m_chrome, bevel_res=5)

        # Horizontal side chrome stretcher welded below the elbow (signature TC1-46M detail!)
        _make_pipe_curve(
            f"SideBrace_{'L' if sx < 0 else 'R'}",
            [(sx * 0.173, -0.178, 0.296), (sx * 0.173, 0.178, 0.296)],
            0.0080,
            m_chrome,
            bevel_res=4,
        )

        # 2 dark rubber foot caps on each side (splayed to match leg angle!)
        for sy in (-1, 1):
            create_cyl(
                f"FootCap_{sx}_{sy}",
                0.0118,
                0.024,
                (x_bot, sy * y_bot, 0.012),
                m_rubber,
                verts=12,
                rot=(sy * 0.095, -sx * 0.085, 0.0),
            )

    # 2. Two transverse under-seat chrome support bars connecting left & right frames
    for sy in (-1, 1):
        _make_pipe_curve(
            f"UnderRail_{sy}",
            [(-0.166, sy * 0.120, 0.354), (0.166, sy * 0.120, 0.354)],
            0.0082,
            m_chrome,
            bevel_res=4,
        )

    # 3. Plush domed pillow-like RED MOQUETTE seat cushion (382 x 392 mm, z = 0.362 .. 0.430 m)
    # Build a smooth rounded-squircle pillow cushion with clean top-down planar UVs!
    mesh_c = bpy.data.meshes.new("SeatCushion")
    obj_c = bpy.data.objects.new("SeatCushion", mesh_c)
    bpy.context.scene.collection.objects.link(obj_c)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=6, use_grid_fill=True)

    hw, hd = 0.192, 0.196
    z_base = 0.364
    z_edge = 0.396
    z_peak = 0.430

    for v in bm.verts:
        # Map cube [-0.5, 0.5]^3 to smooth rounded-square (superellipse) pillow cushion!
        nx = v.co.x * 2.0  # -1..1
        ny = v.co.y * 2.0  # -1..1
        nz = v.co.z * 2.0  # -1..1

        # Superellipse rounding (softly rounds the 4 corners while keeping a plush square silhouette)
        r_inf = max(abs(nx), abs(ny))
        r_sq = math.hypot(nx, ny)
        if r_sq > 1e-6:
            # Blend between square and circle at corners
            blend = 0.78
            r_super = (abs(nx) ** 4.2 + abs(ny) ** 4.2) ** (1.0 / 4.2)
            scale = (r_inf / r_super) if r_super > 1e-6 else 1.0
            sx_n = nx * (blend * scale + (1.0 - blend))
            sy_n = ny * (blend * scale + (1.0 - blend))
        else:
            sx_n, sy_n = nx, ny

        # Radial distance from center (0 at center, ~1 at rim)
        rad = min(1.0, (abs(sx_n) ** 2.6 + abs(sy_n) ** 2.6) ** (1.0 / 2.6))

        # Tuck bottom & top perimeter gently inward for upholstered pillow fullness!
        tuck = 1.0 - 0.10 * (nz * nz)
        px = sx_n * hw * tuck
        py = sy_n * hd * tuck

        if nz >= 0.0:
            # Softly puffed convex moquette crown: highest at center (0.430m), rolling smoothly to edge
            dome = (1.0 - 0.72 * (rad ** 2.2)) * (z_peak - z_edge)
            pz = z_edge + nz * dome + (1.0 - nz) * 0.0
        else:
            # Rounded lower cushion roll tucking cleanly into the chrome cradle
            drop = (z_edge - z_base) * (1.0 - 0.25 * (rad ** 2.5))
            pz = z_edge + nz * drop

        v.co = (px, py, pz)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh_c)
    bm.free()

    uv_c = mesh_c.uv_layers.new(name="UVMap")
    for poly in mesh_c.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices:
            v = mesh_c.vertices[mesh_c.loops[li].vertex_index].co
            uv_c.data[li].uv = (
                max(0.0, min(1.0, (v.x + hw) / (2.0 * hw))),
                max(0.0, min(1.0, (v.y + hd) / (2.0 * hd))),
            )
    obj_c.data.materials.append(m_moquette)

    # Thin dark underside board tucked inside chrome frame
    create_box("SeatUnderside", (0.315, 0.320, 0.012), (0, 0, 0.360), m_under, bevel=0.004)

    export_glb("arcade_stool.glb")


def build_table_cabinet(silver=False):
    """860 x 560 x 630 mm Japanese cocktail table cabinet.
    When silver=True: authentic #14 Konami Salamander 2P silver cabinet (unit14_salamander_konami_2p_silver.png).
    """
    clear_scene()
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.92), roughness=0.14, metallic=0.96)
    m_body = (
        make_mat("KonamiSilver", (0.72, 0.75, 0.79), roughness=0.26, metallic=0.78)
        if silver
        else make_mat("CabinetIvory", (0.78, 0.76, 0.71), roughness=0.42, metallic=0.14)
    )
    m_dark = make_mat("CharcoalSteel", (0.08, 0.085, 0.095), roughness=0.58, metallic=0.28)
    m_rubber = make_mat("RubberTrim", (0.04, 0.04, 0.045), roughness=0.72, metallic=0.05)
    m_glass = make_mat("TableGlass", (0.95, 0.98, 1.0), roughness=0.04, metallic=0.05, alpha=0.18)
    m_red = make_mat("KonamiRed", (0.84, 0.09, 0.08), roughness=0.24, metallic=0.10)
    m_orange = make_mat("KonamiOrange", (0.94, 0.36, 0.08), roughness=0.30, metallic=0.10)
    m_white = make_mat("WhiteBtn", (0.96, 0.94, 0.86), roughness=0.28, metallic=0.05)
    m_yellow = make_mat("YellowBtn", (0.94, 0.76, 0.12), roughness=0.32, metallic=0.05)

    w, d, h = 0.86, 0.56, 0.63

    # Chrome T-legs + rubber leveling feet
    for sx in (-0.30, 0.30):
        create_box(f"FootBar_{sx}", (0.054, 0.49, 0.028), (sx, 0, 0.022), m_chrome, bevel=0.006)
        for sy in (-0.215, 0.215):
            create_cyl(f"Pad_{sx}_{sy}", 0.022, 0.012, (sx, sy, 0.006), m_rubber, verts=12)
        create_cyl(f"LegPost_{sx}", 0.023, 0.24, (sx, 0, 0.15), m_chrome, verts=14)

    # Lower tapered dark steel chassis (silver pedestal for Konami #14!)
    lower_mat = m_body if silver else m_dark
    create_box("LowerChassis", (w * 0.80, d * 0.72, 0.26), (0, 0, 0.37), lower_mat, bevel=0.009)
    # Upper cabinet skirt
    create_box("UpperBox", (w * 0.96, d * 0.94, 0.115), (0, 0, 0.545), m_body, bevel=0.009)
    # Tabletop deck base (sits at h - 0.014 so CRT & inst cards sit cleanly on top at h - 0.001!)
    create_box("TableDeck", (w - 0.01, d - 0.01, 0.024), (0, 0, h - 0.024), m_body if silver else m_rubber, bevel=0.006)
    if not silver:
        # Recessed dark CRT matte surround on standard cocktail tabletop
        create_box("CRTMatte", (0.48, 0.38, 0.006), (0, 0, h - 0.011), m_dark)

    # Outer bumper rim rails (brushed metallic silver on #14 Konami, black rubber on standard tables!)
    rim_mat = m_body if silver else m_rubber
    rim_h = 0.024
    rim_z = h - 0.010
    create_box("RimF", (w, 0.016, rim_h), (0, -d / 2 + 0.008, rim_z), rim_mat, bevel=0.004)
    create_box("RimB", (w, 0.016, rim_h), (0, d / 2 - 0.008, rim_z), rim_mat, bevel=0.004)
    create_box("RimL", (0.016, d, rim_h), (-w / 2 + 0.008, 0, rim_z), rim_mat, bevel=0.004)
    create_box("RimR", (0.016, d, rim_h), (w / 2 - 0.008, 0, rim_z), rim_mat, bevel=0.004)

    # Clear glass tabletop sitting cleanly above CRT & inst cards (at z = h + 0.004)
    create_box("GlassTop", (w - 0.026, d - 0.026, 0.006), (0, 0, h + 0.004), m_glass, bevel=0.002)

    if not silver:
        # Standard cocktail front coin mech box (-Y in Blender = +Z in Three.js)
        create_box("CoinMechL", (0.115, 0.024, 0.125), (-0.29, -d * 0.475, 0.515), m_dark, bevel=0.004)
        create_box("CoinSlotL", (0.032, 0.030, 0.048), (-0.29, -d * 0.482, 0.535), m_chrome, bevel=0.002)
        create_box("CoinRetL", (0.042, 0.028, 0.036), (-0.29, -d * 0.482, 0.480), m_chrome, bevel=0.002)

    if silver:
        # #14 Konami Salamander silver 2P wide cabinet (matching real front/top photo!)
        # Twin brushed-silver coin doors & outer chrome keylocks flanking LEFT & RIGHT of the V-prow pod
        for sx in (-0.322, 0.322):
            create_box(f"CoinMech_{sx}", (0.105, 0.024, 0.122), (sx, -d * 0.472, 0.520), m_body, bevel=0.003)
            create_box(f"CoinRecess_{sx}", (0.072, 0.012, 0.095), (sx, -d * 0.484, 0.520), m_chrome, bevel=0.002)
            create_box(f"CoinSlot_{sx}", (0.028, 0.018, 0.038), (sx, -d * 0.490, 0.540), m_dark, bevel=0.002)
            create_box(f"CoinRet_{sx}", (0.038, 0.016, 0.030), (sx, -d * 0.490, 0.492), m_dark, bevel=0.002)
        for sx in (-0.398, 0.398):
            create_cyl(f"KeyLock_{sx}", 0.012, 0.014, (sx, -d * 0.476, 0.555), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))
            create_cyl(f"KeyCore_{sx}", 0.006, 0.016, (sx, -d * 0.478, 0.555), m_dark, verts=10, rot=(math.pi / 2, 0, 0))

        # True seamless 6-sided V-prow Konami 2P speaker pod (matching \___/ prow silhouette!)
        pod_xy = [
            (-0.262, -0.280),
            (0.262, -0.280),
            (0.262, -0.365),
            (0.056, -0.460),
            (-0.056, -0.460),
            (-0.262, -0.365),
        ]
        create_prism_z("KonamiPodBody", 0.168, pod_xy, (0, 0, 0.502), m_body, bevel=0.005)

        # Matching 6-sided V-prow Konami Dragon Control Panel Deck with exact planar top UVs!
        deck_xy = [
            (-0.260, -0.280),
            (0.260, -0.280),
            (0.260, -0.365),
            (0.055, -0.459),
            (-0.055, -0.459),
            (-0.260, -0.365),
        ]
        deck = create_prism_z("KonamiDeckPlate", 0.014, deck_xy, (0, 0, 0.591), m_orange, bevel=0.002)
        me_d = deck.data
        uv_d = me_d.uv_layers.new(name="UVMap")
        for poly in me_d.polygons:
            for li in poly.loop_indices:
                v = me_d.vertices[me_d.loops[li].vertex_index].co
                u = (v.x + 0.262) / 0.524
                vv = (v.y - (-0.460)) / 0.180
                uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

        # Twin round recessed dark perforated speaker grilles mounted flush on the angled V-prow front faces!
        v_face_angle = math.atan2(0.095, 0.206)  # ~0.432 rad (24.8 deg)
        for side_s, sx in ((-1, -0.159), (1, 0.159)):
            rot_z = side_s * v_face_angle
            nx = side_s * math.sin(v_face_angle)
            ny = -math.cos(v_face_angle)
            create_cyl(
                f"SpkRing_{sx}",
                0.048,
                0.008,
                (sx + nx * 0.003, -0.4125 + ny * 0.003, 0.496),
                m_chrome,
                verts=24,
                rot=(math.pi / 2, 0, rot_z),
            )
            create_cyl(
                f"SpkGrille_{sx}",
                0.043,
                0.010,
                (sx + nx * 0.0045, -0.4125 + ny * 0.0045, 0.496),
                m_dark,
                verts=24,
                rot=(math.pi / 2, 0, rot_z),
            )

        # Top-center dark bezel + 2 cream rectangular 1P/2P Start pushbuttons (right above dragon eyes!)
        create_box("StartBezel", (0.172, 0.030, 0.004), (0, -0.304, 0.599), m_dark, bevel=0.001)
        for sx in (-0.020, 0.020):
            create_box(f"StartBtn_{sx}", (0.023, 0.018, 0.011), (sx, -0.304, 0.605), m_white, bevel=0.002)

        # 2P Joysticks & 4 orange-red Konami buttons aligned 1:1 with createSalamanderCPTexture()!
        for jx, jy in ((-0.182, -0.332), (0.068, -0.362)):
            create_cyl(f"Washer_{jx}", 0.023, 0.005, (jx, jy, 0.600), m_dark, verts=16)
            create_cyl(f"Shaft_{jx}", 0.006, 0.046, (jx, jy, 0.624), m_chrome, verts=10)
            create_sphere(f"Ball_{jx}", 0.0185, (jx, jy, 0.654), m_red, segs=14)
        for bx, by in ((-0.095, -0.365), (-0.056, -0.382), (0.158, -0.355), (0.198, -0.340)):
            create_cyl(f"BtnRim_{bx}", 0.0175, 0.007, (bx, by, 0.600), m_dark, verts=16)
            create_cyl(f"Btn_{bx}", 0.0135, 0.011, (bx, by, 0.605), m_orange, verts=16)

    export_glb("table_salamander.glb" if silver else "table_cabinet.glb")


def build_salamander_gx587():
    """#14 Konami Salamander (GX587, 1986) Dedicated Arcade Cocktail Cabinet —
    built strictly to the 3-view technical specification & real high-res front photo:
    - Tabletop: 900 x 600 mm, top of glass at 640 mm, slim 2.5mm satin-chrome L-corner clips,
      3.5mm glass-to-deck parallax gap, matte-black 3D CRT bezel (420 x 340 mm)
    - Upper Apron: 840 x 540 x 115 mm (tapered inward toward bottom), twin recessed coin units (80x120mm)
      with return levers + outer Ø20mm cylinder locks + 5-slot side cooling louvers
    - Lower Chassis: tapered 760->730 x 460 x 240 mm, right-side recessed Coin Box Safe Door (135x125mm)
      with gap groove & keylock + 4-slot lower side cooling louvers
    - Tilted (~9 deg) 3-Face Control Panel & Speaker Box (410mm wide, 190mm projection, 150mm tall):
      center flat 170mm + left/right angled cheek faces with Ø85mm perforated speaker grilles over dark cavities,
      4 corner acrylic carriage bolts, 2 red-ball joysticks (Ø35mm), 4 flat-top red-orange buttons (Ø30mm),
      2 cream square-rounded Start buttons
    - Chrome Legs: Ø40x235mm pipes at 640mm spacing + top flanges + 45x28x520mm base bars + grey resin caps + 4 rubber adjusters.
    """
    clear_scene()
    # Basement-calibrated matte/vintage PBR colors (no shiny/floating look in dim 1987 arcade!)
    m_main = make_mat("KonamiPaintMain", (0.557, 0.573, 0.604), roughness=0.64, metallic=0.10)
    m_cp_box = make_mat("KonamiCPBox", (0.514, 0.529, 0.565), roughness=0.65, metallic=0.12)
    m_lower = make_mat("KonamiLowerBody", (0.478, 0.494, 0.525), roughness=0.68, metallic=0.12)
    m_clamp = make_mat("SatinClamp", (0.620, 0.635, 0.660), roughness=0.38, metallic=0.72)
    m_chrome = make_mat("ChromeLeg", (0.760, 0.770, 0.790), roughness=0.26, metallic=0.85)
    m_coin_plate = make_mat("CoinHairline", (0.580, 0.596, 0.624), roughness=0.40, metallic=0.68)
    m_cap_grey = make_mat("LegCapGrey", (0.440, 0.455, 0.480), roughness=0.62, metallic=0.0)
    m_rubber = make_mat("AdjusterRubber", (0.120, 0.120, 0.128), roughness=0.78, metallic=0.0)
    m_bezel = make_mat("CRTBezelMatte", (0.105, 0.108, 0.118), roughness=0.65, metallic=0.0)
    m_dark_cav = make_mat("SpeakerCavity", (0.055, 0.055, 0.062), roughness=0.92, metallic=0.0)
    m_spk_perf = make_mat("SpeakerPerforated", (0.480, 0.495, 0.525), roughness=0.52, metallic=0.32)
    m_btn_rim = make_mat("ButtonBezelBlack", (0.115, 0.115, 0.128), roughness=0.52, metallic=0.0)
    m_red_ball = make_mat("RedBallTop", (0.722, 0.180, 0.149), roughness=0.22, metallic=0.0)
    m_btn_red = make_mat("ActionBtnRed", (0.800, 0.235, 0.165), roughness=0.34, metallic=0.0)
    m_btn_start = make_mat("StartBtnCream", (0.847, 0.792, 0.682), roughness=0.42, metallic=0.0)
    m_glass = make_mat("TableGlass", (0.880, 0.905, 0.900), roughness=0.22, metallic=0.0, alpha=0.14)
    m_red_line = make_mat("RedTrimEdge", (0.722, 0.180, 0.149), roughness=0.45, metallic=0.0)

    w, d, h = 0.900, 0.600, 0.640

    # 1. Legs Assembly (2 chrome pipes Ø40x235mm at x=±0.320, base bars 45x28x520mm + grey end caps + 4 adjusters)
    for sx in (-0.320, 0.320):
        # Chrome base rail (45 x 460 mm center + two 30mm grey sloped end caps = 520mm total)
        create_box(f"BaseBar_{sx}", (0.045, 0.456, 0.028), (sx, 0, 0.030), m_chrome, bevel=0.004)
        for sy in (-0.244, 0.244):
            create_box(f"EndCap_{sx}_{sy}", (0.046, 0.034, 0.029), (sx, sy, 0.030), m_cap_grey, bevel=0.005)
            create_cyl(f"Adjuster_{sx}_{sy}", 0.016, 0.016, (sx, sy * 0.96, 0.008), m_rubber, verts=14)
        # Vertical chrome pipe Ø40 x 235mm + top flange collar
        create_cyl(f"LegPipe_{sx}", 0.020, 0.235, (sx, 0, 0.161), m_chrome, verts=20)
        create_cyl(f"LegFlange_{sx}", 0.030, 0.012, (sx, 0, 0.268), m_chrome, verts=20)

    # 2. Lower Cabinet Chassis (tapered 760mm top -> 730mm bottom, height 240mm: z=0.260..0.500, depth 460mm)
    mesh_lc = bpy.data.meshes.new("LowerChassis")
    obj_lc = bpy.data.objects.new("LowerChassis", mesh_lc)
    bpy.context.scene.collection.objects.link(obj_lc)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= 0.730
            v.co.y *= 0.435
            v.co.z = 0.260
        else:
            v.co.x *= 0.760
            v.co.y *= 0.460
            v.co.z = 0.500
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.004, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh_lc)
    bm.free()
    obj_lc.data.materials.append(m_lower)

    # Right-side Coin Box Safe Door (135 x 125 mm) with physical gap groove & keylock (front = -Y)
    create_box("CoinSafeGroove", (0.141, 0.006, 0.131), (0.245, -0.224, 0.355), m_dark_cav)
    create_box("CoinSafeDoor", (0.135, 0.010, 0.125), (0.245, -0.226, 0.355), m_lower, bevel=0.002)
    create_cyl("CoinSafeLock", 0.009, 0.012, (0.245, -0.232, 0.398), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))
    # Lower side cooling louvers (4 horizontal slots on left & right walls of LowerChassis)
    for side_x in (-1, 1):
        for li in range(4):
            create_box(f"LowerLouver_{side_x}_{li}", (0.006, 0.095, 0.007), (side_x * 0.376, 0.075, 0.375 + li * 0.020), m_dark_cav)

    # 3. Upper Apron (tapered 840->820 x 540->515 x 115mm: z=0.500..0.615, set back 30mm inside 900x600 top!)
    mesh_ua = bpy.data.meshes.new("UpperApron")
    obj_ua = bpy.data.objects.new("UpperApron", mesh_ua)
    bpy.context.scene.collection.objects.link(obj_ua)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= 0.816
            v.co.y *= 0.515
            v.co.z = 0.500
        else:
            v.co.x *= 0.840
            v.co.y *= 0.540
            v.co.z = 0.616
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.004, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh_ua)
    bm.free()
    obj_ua.data.materials.append(m_main)

    # Upper side cooling louvers (5 horizontal slots on left & right walls of UpperApron)
    for side_x in (-1, 1):
        for li in range(5):
            create_box(f"UpperLouver_{side_x}_{li}", (0.006, 0.105, 0.007), (side_x * 0.416, 0.115, 0.528 + li * 0.017), m_dark_cav)

    # Twin Front Coin Units (80 x 120 mm recessed frames) & Outer Cylinder Locks (Ø20 mm)
    for sx in (-0.305, 0.305):
        create_box(f"CoinRecess_{sx}", (0.084, 0.014, 0.108), (sx, -0.264, 0.556), m_dark_cav, bevel=0.002)
        create_box(f"CoinPlate_{sx}", (0.076, 0.012, 0.100), (sx, -0.268, 0.556), m_coin_plate, bevel=0.002)
        create_box(f"CoinSlot_{sx}", (0.010, 0.014, 0.026), (sx, -0.274, 0.582), m_dark_cav)
        # Angled coin return lever
        create_box(f"CoinLever_{sx}", (0.036, 0.016, 0.011), (sx + 0.004, -0.278, 0.556), m_btn_rim, bevel=0.002, rot=(0, 0.45, 0))
        # Lower coin return pocket
        create_box(f"CoinRetBox_{sx}", (0.038, 0.014, 0.032), (sx, -0.274, 0.524), m_dark_cav, bevel=0.002)
    for sx in (-0.382, 0.382):
        create_cyl(f"KeyLock_{sx}", 0.011, 0.012, (sx, -0.268, 0.578), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
        create_cyl(f"KeyCore_{sx}", 0.006, 0.014, (sx, -0.270, 0.578), m_dark_cav, verts=10, rot=(math.pi / 2, 0, 0))

    # 4. Tabletop Assembly (900 x 600 mm, top of glass at h = 0.640)
    # Outer metallic perimeter trim frame + recessed deck base (deck sits 4mm below glass for real parallax!)
    create_box("TableDeckBase", (w - 0.012, d - 0.012, 0.018), (0, 0, h - 0.018), m_main, bevel=0.003)
    rim_h = 0.024
    rim_z = h - 0.012
    create_box("RimF", (w, 0.014, rim_h), (0, -d / 2 + 0.007, rim_z), m_main, bevel=0.002)
    create_box("RimB", (w, 0.014, rim_h), (0, d / 2 - 0.007, rim_z), m_main, bevel=0.002)
    create_box("RimL", (0.014, d, rim_h), (-w / 2 + 0.007, 0, rim_z), m_main, bevel=0.002)
    create_box("RimR", (0.014, d, rim_h), (w / 2 - 0.007, 0, rim_z), m_main, bevel=0.002)
    # Subtle red side accent strip on RimL/RimR edges matching side view drawing
    for side_x in (-1, 1):
        create_box(f"SideRedEdge_{side_x}", (0.004, d - 0.06, 0.006), (side_x * (w / 2 + 0.001), 0, h - 0.012), m_red_line)

    # Slim 2.5mm satin-stainless L-shaped corner glass clips (40mm legs, flush & sleek — NOT chunky cubes!)
    for sx in (-1, 1):
        for sy in (-1, 1):
            create_box(
                f"ClipX_{sx}_{sy}",
                (0.042, 0.016, 0.010),
                (sx * (w / 2 - 0.020), sy * (d / 2 - 0.007), h - 0.001),
                m_clamp,
                bevel=0.0015,
            )
            create_box(
                f"ClipY_{sx}_{sy}",
                (0.016, 0.042, 0.010),
                (sx * (w / 2 - 0.007), sy * (d / 2 - 0.020), h - 0.001),
                m_clamp,
                bevel=0.0015,
            )

    # Clear tempered glass tabletop (5mm thick, top at h = 0.640 -> center at h - 0.0025 = 0.6375)
    create_box("GlassTop", (w - 0.020, d - 0.020, 0.005), (0, 0, h - 0.0025), m_glass, bevel=0.0015)

    # 5. Tilted (~9 deg) 3-Face Control Panel & Speaker Box (410mm wide, 190mm projection, 150mm tall!)
    # Center flat face = 170mm (x = -0.085..+0.085 at y = -0.490)
    # Left & right angled faces sweep back ~26 deg from (±0.085, -0.490) to (±0.205, -0.415)
    # Entire assembly is built in local coordinates around pivot (0, -0.290, 0.560) and tilted +9 deg forward!
    cp_tilt = math.radians(9.0)
    cos_t = math.cos(cp_tilt)
    sin_t = math.sin(cp_tilt)
    piv_y = -0.290
    piv_z = 0.585

    def tilt_pt(lx, ly, lz):
        """Rotate local point (lx, ly, lz) around X by +cp_tilt (tilts -Y front downward!) at pivot."""
        ry = ly * cos_t - lz * sin_t
        rz = ly * sin_t + lz * cos_t
        return (lx, piv_y + ry, piv_z + rz)

    # 6-sided 3-face speaker box housing in local coords (rear at ly=0, shoulders at ly=-0.120, flat nose at ly=-0.195)
    pod_xy_local = [
        (-0.210, 0.015),
        (0.210, 0.015),
        (0.210, -0.115),
        (0.085, -0.190),
        (-0.085, -0.190),
        (-0.210, -0.115),
    ]
    create_prism_z(
        "KonamiPodBody",
        0.148,
        pod_xy_local,
        tilt_pt(0, 0, -0.078),
        m_cp_box,
        bevel=0.003,
        rot=(cp_tilt, 0, 0),
    )

    # Matching 6-sided Control Panel Top Artwork Deck (tilted +9 deg, 410 x 190 mm)
    deck_xy_local = [
        (-0.208, 0.005),
        (0.208, 0.005),
        (0.208, -0.115),
        (0.084, -0.189),
        (-0.084, -0.189),
        (-0.208, -0.115),
    ]
    deck = create_prism_z(
        "KonamiDeckPlate",
        0.012,
        deck_xy_local,
        tilt_pt(0, 0, 0.001),
        m_btn_red,
        bevel=0.0015,
        rot=(cp_tilt, 0, 0),
    )
    me_d = deck.data
    uv_d = me_d.uv_layers.new(name="UVMap")
    for poly in me_d.polygons:
        for li in poly.loop_indices:
            v = me_d.vertices[me_d.loops[li].vertex_index].co
            u = (v.x + 0.208) / 0.416
            vv = (v.y - (-0.190)) / 0.195
            uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    # 4 small chrome carriage bolt heads at the corners of the acrylic cover
    for bx, by in ((-0.192, -0.012), (0.192, -0.012), (-0.192, -0.105), (0.192, -0.105)):
        create_sphere(f"CPBolt_{bx}_{by}", 0.0045, tilt_pt(bx, by, 0.008), m_chrome, segs=8)

    # Twin Ø85mm circular perforated speaker grilles flush on the angled left & right V-prow faces!
    # Left face goes from (-0.210, -0.115) to (-0.085, -0.190): dx=0.125, dy=-0.075 -> angle=atan2(0.075, 0.125)=0.540 rad (31 deg)
    face_ang = math.atan2(0.075, 0.125)
    for side_s in (-1, 1):
        lx = side_s * 0.1475
        ly = -0.1525
        lz = -0.078
        nx = side_s * math.sin(face_ang)
        ny = -math.cos(face_ang)
        # Outer thin metallic bezel rim
        create_cyl(
            f"SpkRing_{side_s}",
            0.0445,
            0.005,
            tilt_pt(lx + nx * 0.001, ly + ny * 0.001, lz),
            m_clamp,
            verts=28,
            rot=(math.pi / 2 + cp_tilt, 0, side_s * face_ang),
        )
        # Dark speaker acoustic cavity behind grille
        create_cyl(
            f"SpkCavity_{side_s}",
            0.0415,
            0.006,
            tilt_pt(lx + nx * 0.0015, ly + ny * 0.0015, lz),
            m_dark_cav,
            verts=28,
            rot=(math.pi / 2 + cp_tilt, 0, side_s * face_ang),
        )
        # Perforated honeycomb grille face (textured with alpha honeycomb in Three.js!)
        g_obj = create_cyl(
            f"SpkPerforated_{side_s}",
            0.0415,
            0.002,
            tilt_pt(lx + nx * 0.0045, ly + ny * 0.0045, lz),
            m_spk_perf,
            verts=28,
            rot=(math.pi / 2 + cp_tilt, 0, side_s * face_ang),
        )
        me_g = g_obj.data
        uv_g = me_g.uv_layers.new(name="UVMap")
        for poly in me_g.polygons:
            for li in poly.loop_indices:
                v = me_g.vertices[me_g.loops[li].vertex_index].co
                uv_g.data[li].uv = (v.x / 0.083 + 0.5, v.y / 0.083 + 0.5)

    # Top-center cream square-rounded Start buttons aligned to salamander_cp_flat.jpg
    for sx in (-0.015, 0.015):
        sb = create_box(f"StartBtn_{sx}", (0.019, 0.017, 0.008), tilt_pt(sx, -0.028, 0.011), m_btn_start, bevel=0.002, rot=(cp_tilt, 0, 0))
        for p in sb.data.polygons:
            p.use_smooth = False

    # 2P Joysticks (Ø50mm washer, Ø9mm shaft, Ø35mm vintage red ball) aligned 1:1 to salamander_cp_flat.jpg!
    for jx, jy in ((-0.139, -0.061), (0.056, -0.104)):
        create_cyl(f"Washer_{jx}", 0.025, 0.004, tilt_pt(jx, jy, 0.008), m_btn_rim, verts=18, rot=(cp_tilt, 0, 0))
        create_cyl(f"Shaft_{jx}", 0.0045, 0.036, tilt_pt(jx, jy, 0.026), m_chrome, verts=12, rot=(cp_tilt, 0, 0))
        create_sphere(f"Ball_{jx}", 0.0175, tilt_pt(jx, jy, 0.052), m_red_ball, segs=16)

    # 4 Flat-top Ø30mm vintage red-orange action buttons aligned 1:1 to salamander_cp_flat.jpg!
    for bx, by in ((-0.069, -0.089), (-0.037, -0.102), (0.126, -0.073), (0.156, -0.061)):
        rim = create_cyl(f"BtnRim_{bx}", 0.0155, 0.004, tilt_pt(bx, by, 0.008), m_btn_rim, verts=18, rot=(cp_tilt, 0, 0))
        cap = create_cyl(f"Btn_{bx}", 0.0128, 0.0055, tilt_pt(bx, by, 0.010), m_btn_red, verts=18, rot=(cp_tilt, 0, 0))
        for p in rim.data.polygons:
            p.use_smooth = False
        for p in cap.data.polygons:
            p.use_smooth = False

    export_glb("table_salamander.glb")


def build_bubblebobble_cabinet():
    """#24 Taito Bubble Bobble (1986) dark walnut-woodgrain 2P cocktail cabinet (860 x 560 x 630 mm),
    matching real photos: warm champagne T-legs, black pedestal, dark walnut woodgrain skirt,
    right-side recessed coin door, left & right chrome keylocks, sleek jet-black rim,
    and authentic black V-prow Taito 2P striped control panel with teal-green ball sticks,
    cream/green start buttons, and yellow/red action buttons.
    """
    clear_scene()
    m_leg = make_mat("TaitoChampagneChrome", (0.76, 0.72, 0.60), roughness=0.24, metallic=0.88)
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.92), roughness=0.14, metallic=0.96)
    m_wood = make_mat("TaitoWalnutWood", (0.28, 0.14, 0.09), roughness=0.44, metallic=0.06)
    m_black = make_mat("JetBlackSteel", (0.045, 0.048, 0.055), roughness=0.48, metallic=0.22)
    m_rubber = make_mat("RubberTrim", (0.035, 0.038, 0.042), roughness=0.68, metallic=0.06)
    m_glass = make_mat("TableGlass", (0.95, 0.98, 1.0), roughness=0.04, metallic=0.05, alpha=0.18)
    m_teal = make_mat("TaitoTealBall", (0.16, 0.52, 0.50), roughness=0.22, metallic=0.10)
    m_yellow = make_mat("TaitoYellowBtn", (0.96, 0.78, 0.08), roughness=0.28, metallic=0.05)
    m_red = make_mat("TaitoRedBtn", (0.86, 0.10, 0.10), roughness=0.28, metallic=0.05)
    m_cream = make_mat("TaitoCreamBtn", (0.95, 0.93, 0.82), roughness=0.28, metallic=0.05)
    m_green = make_mat("TaitoGreenBtn", (0.14, 0.76, 0.22), roughness=0.28, metallic=0.05)

    w, d, h = 0.86, 0.56, 0.63

    # Warm champagne-chrome T-legs + leveling pads
    for sx in (-0.30, 0.30):
        create_box(f"FootBar_{sx}", (0.054, 0.49, 0.028), (sx, 0, 0.022), m_leg, bevel=0.006)
        for sy in (-0.215, 0.215):
            create_cyl(f"Pad_{sx}_{sy}", 0.022, 0.012, (sx, sy, 0.006), m_rubber, verts=12)
        create_cyl(f"LegPost_{sx}", 0.023, 0.24, (sx, 0, 0.15), m_leg, verts=14)

    # Lower jet-black steel pedestal
    create_box("LowerChassis", (w * 0.78, d * 0.72, 0.26), (0, 0, 0.37), m_black, bevel=0.008)

    # Upper dark walnut-woodgrain skirt with clean box UVs for createTaitoWoodgrainTexture()!
    skirt = create_box("UpperWoodSkirt", (w * 0.96, d * 0.94, 0.125), (0, 0, 0.545), m_wood, bevel=0.006)
    me_s = skirt.data
    uv_s = me_s.uv_layers.new(name="UVMap")
    for poly in me_s.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            v = me_s.vertices[me_s.loops[li].vertex_index].co
            if abs(n.y) > 0.5:
                uv_s.data[li].uv = (v.x * 1.4 + 0.5, v.z * 3.0 + 0.5)
            else:
                uv_s.data[li].uv = (v.y * 1.4 + 0.5, v.z * 3.0 + 0.5)

    # Tabletop base & sleek jet-black outer rim rails (no chunky corner clamps!)
    create_box("TableDeck", (w - 0.01, d - 0.01, 0.024), (0, 0, h - 0.024), m_black, bevel=0.006)
    rim_h = 0.024
    rim_z = h - 0.010
    create_box("RimF", (w, 0.016, rim_h), (0, -d / 2 + 0.008, rim_z), m_rubber, bevel=0.004)
    create_box("RimB", (w, 0.016, rim_h), (0, d / 2 - 0.008, rim_z), m_rubber, bevel=0.004)
    create_box("RimL", (0.016, d, rim_h), (-w / 2 + 0.008, 0, rim_z), m_rubber, bevel=0.004)
    create_box("RimR", (0.016, d, rim_h), (w / 2 - 0.008, 0, rim_z), m_rubber, bevel=0.004)

    # Clear glass tabletop sitting cleanly above tabletop art & inst cards
    create_box("GlassTop", (w - 0.026, d - 0.026, 0.006), (0, 0, h + 0.004), m_glass, bevel=0.002)

    # RIGHT-SIDE recessed black coin door with brushed silver coin mech (matching real photo!)
    create_box("CoinBezelR", (0.118, 0.022, 0.132), (0.305, -d * 0.472, 0.525), m_black, bevel=0.004)
    create_box("CoinPlateR", (0.082, 0.012, 0.104), (0.305, -d * 0.483, 0.525), m_chrome, bevel=0.002)
    create_box("CoinSlotR", (0.014, 0.016, 0.036), (0.305, -d * 0.490, 0.548), m_black, bevel=0.001)
    create_box("CoinRetR", (0.034, 0.018, 0.028), (0.305, -d * 0.490, 0.495), m_black, bevel=0.002)

    # Round chrome keylocks on FAR-LEFT & FAR-RIGHT of woodgrain skirt
    for sx in (-0.355, 0.392):
        create_cyl(f"KeyLock_{sx}", 0.014, 0.014, (sx, -d * 0.474, 0.535), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
        create_cyl(f"KeyCore_{sx}", 0.007, 0.016, (sx, -d * 0.476, 0.535), m_black, verts=10, rot=(math.pi / 2, 0, 0))

    # Authentic Taito 2P matte-black V-prow control box (\___/ front bevel!)
    pod_xy = [
        (-0.235, -0.280),
        (0.235, -0.280),
        (0.235, -0.392),
        (0.058, -0.435),
        (-0.058, -0.435),
        (-0.235, -0.392),
    ]
    create_prism_z("TaitoPodBody", 0.098, pod_xy, (0, 0, 0.506), m_black, bevel=0.005)
    # Rear mounting flange bolted to woodgrain front skirt
    create_box("TaitoMountFlange", (0.48, 0.014, 0.034), (0, -0.278, 0.580), m_black, bevel=0.002)

    # Matching 6-sided Taito 2P striped control panel deck with planar top UVs for createBubbleBobbleCPTexture()!
    deck_xy = [
        (-0.232, -0.281),
        (0.232, -0.281),
        (0.232, -0.391),
        (0.057, -0.434),
        (-0.057, -0.434),
        (-0.232, -0.391),
    ]
    deck = create_prism_z("TaitoDeckPlate", 0.012, deck_xy, (0, 0, 0.560), m_black, bevel=0.002)
    me_d = deck.data
    uv_d = me_d.uv_layers.new(name="UVMap")
    for poly in me_d.polygons:
        for li in poly.loop_indices:
            v = me_d.vertices[me_d.loops[li].vertex_index].co
            u = (v.x + 0.235) / 0.470
            vv = (v.y - (-0.435)) / 0.155
            uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    # Top-center 1P (cream) & 2P (bright green) flat-top arcade Start buttons
    for bname, bx, mat in (("StartBtn1P", -0.056, m_cream), ("StartBtn2P", -0.008, m_green)):
        rim = create_cyl(f"{bname}Rim", 0.0155, 0.0035, (bx, -0.312, 0.5675), m_black, verts=18)
        cap = create_cyl(bname, 0.013, 0.0055, (bx, -0.312, 0.5695), mat, verts=18)
        for p in rim.data.polygons:
            p.use_smooth = False
        for p in cap.data.polygons:
            p.use_smooth = False

    # 2P Joysticks with iconic TAITO TEAL-GREEN ball tops!
    for jx, jy in ((-0.165, -0.336), (0.068, -0.342)):
        create_cyl(f"Washer_{jx}", 0.022, 0.004, (jx, jy, 0.568), m_black, verts=16)
        create_cyl(f"Shaft_{jx}", 0.006, 0.044, (jx, jy, 0.592), m_chrome, verts=10)
        create_sphere(f"Ball_{jx}", 0.0185, (jx, jy, 0.620), m_teal, segs=14)

    # 1P (YELLOW + RED) & 2P (YELLOW + RED) crisp flat-top arcade pushbuttons!
    for bx, by, mat in (
        (-0.095, -0.354, m_yellow),
        (-0.048, -0.376, m_red),
        (0.138, -0.358, m_yellow),
        (0.180, -0.338, m_red),
    ):
        rim = create_cyl(f"BtnRim_{bx}", 0.0165, 0.0035, (bx, by, 0.5675), m_black, verts=18)
        cap = create_cyl(f"Btn_{bx}", 0.0138, 0.0055, (bx, by, 0.5695), mat, verts=18)
        for p in rim.data.polygons:
            p.use_smooth = False
        for p in cap.data.polygons:
            p.use_smooth = False

    export_glb("table_bubblebobble.glb")


def build_taito_wood_base():
    """1980s Taito 18-inch Woodgrain Cocktail Table Base (W860 x D560 x H630 mm, no fixed CP),
    faithfully matching the 3 reference photos (front, rear, open-top):
    - Brushed-chrome flat T-feet + vertical round chrome leg posts + black side leg brackets
    - Matte-black rectangular steel lower pedestal box with wide left service door + right coin-vault door & chrome locks
    - Dark walnut vertical-woodgrain upper skirt with black vertical corner trim strips
    - Front (-Y): far-left & far-right chrome cylinder locks, center CP mounting bay (clear width ~480mm),
      right-side recessed metallic-BLUE Taito coin chute plate + coin slot + return lever
    - Rear (+Y): center black rectangular steel cover plate with 4 corner screws flanked by left & right 5-slot vertical cooling louvers
    - Sleek jet-black tabletop rim + 4 satin-chrome L-shaped corner glass clips + tempered glass top.
    """
    clear_scene()
    m_chrome = make_mat("TaitoChrome", (0.86, 0.88, 0.90), roughness=0.18, metallic=0.92)
    m_wood = make_mat("TaitoWalnutWood", (0.28, 0.14, 0.09), roughness=0.52, metallic=0.04)
    m_black = make_mat("TaitoBlackSteel", (0.045, 0.048, 0.054), roughness=0.54, metallic=0.22)
    m_black_seam = make_mat("TaitoDoorSeam", (0.018, 0.020, 0.024), roughness=0.72, metallic=0.08)
    m_rubber = make_mat("TaitoRubberTrim", (0.032, 0.035, 0.040), roughness=0.72, metallic=0.05)
    m_blue_coin = make_mat("TaitoCoinBlue", (0.12, 0.42, 0.66), roughness=0.34, metallic=0.52)
    m_glass = make_mat("TableGlass", (0.94, 0.97, 0.98), roughness=0.08, metallic=0.04, alpha=0.14)

    w, d, h = 0.86, 0.56, 0.63

    # 1. Brushed-chrome T-feet, leveling pads, vertical round leg posts & outer black leg sleeves
    for sx in (-0.322, 0.322):
        foot = create_box(f"FootBar_{sx}", (0.054, 0.495, 0.024), (sx, 0, 0.018), m_chrome, bevel=0.004)
        for p in foot.data.polygons:
            p.use_smooth = False
        for sy in (-0.220, 0.220):
            create_cyl(f"Pad_{sx}_{sy}", 0.020, 0.010, (sx, sy, 0.005), m_rubber, verts=12)
        create_cyl(f"LegPost_{sx}", 0.021, 0.215, (sx, 0, 0.135), m_chrome, verts=16)
        # Upper black steel leg collar/bracket bolted to lower chassis
        create_cyl(f"LegSleeve_{sx}", 0.0245, 0.190, (sx, 0, 0.315), m_black, verts=16)

    # 2. Lower matte-black steel pedestal box + recessed front service doors & cam locks
    ped_w, ped_d, ped_h = 0.640, 0.355, 0.260
    ped = create_box("LowerChassis", (ped_w, ped_d, ped_h), (0, 0, 0.325), m_black, bevel=0.005)
    for p in ped.data.polygons:
        p.use_smooth = False
    # Front wide left/center service door + narrow right coin-vault door (matching front photo!)
    for dname, dx, dw in (("ServiceDoorL", -0.088, 0.415), ("ServiceDoorR", 0.218, 0.148)):
        seam = create_box(f"{dname}Seam", (dw + 0.008, 0.006, 0.206), (dx, -ped_d / 2 - 0.001, 0.315), m_black_seam)
        door = create_box(dname, (dw, 0.008, 0.198), (dx, -ped_d / 2 - 0.003, 0.315), m_black, bevel=0.002)
        for p in seam.data.polygons:
            p.use_smooth = False
        for p in door.data.polygons:
            p.use_smooth = False
        create_cyl(f"{dname}Lock", 0.0085, 0.010, (dx, -ped_d / 2 - 0.008, 0.398), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))

    # 3. Upper dark walnut vertical-woodgrain skirt with clean box UVs for createTaitoWoodgrainTexture()
    skirt_w, skirt_d, skirt_h = w * 0.96, d * 0.94, 0.148
    skirt_z = 0.530
    skirt = create_box("UpperWoodSkirt", (skirt_w, skirt_d, skirt_h), (0, 0, skirt_z), m_wood, bevel=0.004)
    for p in skirt.data.polygons:
        p.use_smooth = False
    me_s = skirt.data
    uv_s = me_s.uv_layers.new(name="UVMap")
    for poly in me_s.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            v = me_s.vertices[me_s.loops[li].vertex_index].co
            if abs(n.y) > 0.5:
                uv_s.data[li].uv = (v.x * 1.4 + 0.5, v.z * 2.8 + 0.5)
            else:
                uv_s.data[li].uv = (v.y * 1.4 + 0.5, v.z * 2.8 + 0.5)

    # 4 vertical black bumper edge strips at the 4 corners of the woodgrain skirt
    for sx in (-1, 1):
        for sy in (-1, 1):
            cb = create_box(
                f"SkirtCorner_{sx}_{sy}",
                (0.020, 0.020, skirt_h + 0.002),
                (sx * (skirt_w / 2 - 0.006), sy * (skirt_d / 2 - 0.006), skirt_z),
                m_black,
                bevel=0.003,
            )
            for p in cb.data.polygons:
                p.use_smooth = False

    # 4. FRONT (-Y) hardware: far-left & far-right chrome cylinder locks + right recessed BLUE Taito coin chute!
    front_y = -skirt_d / 2
    for sx in (-0.355, 0.376):
        create_cyl(f"KeyRing_{sx}", 0.0155, 0.008, (sx, front_y - 0.003, 0.520), m_black, verts=16, rot=(math.pi / 2, 0, 0))
        create_cyl(f"KeyLock_{sx}", 0.012, 0.012, (sx, front_y - 0.006, 0.520), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
        create_cyl(f"KeyCore_{sx}", 0.0055, 0.014, (sx, front_y - 0.007, 0.520), m_black, verts=10, rot=(math.pi / 2, 0, 0))

    # Recessed black bezel + iconic Taito metallic-BLUE coin chute plate (x = +0.298, left edge = +0.247 -> zero CP overlap!)
    cx_coin = 0.298
    cz_coin = 0.528
    create_box("CoinBezelR", (0.102, 0.016, 0.132), (cx_coin, front_y - 0.004, cz_coin), m_black, bevel=0.003)
    plate = create_box("CoinBluePlateR", (0.076, 0.010, 0.112), (cx_coin, front_y - 0.009, cz_coin), m_blue_coin, bevel=0.001)
    for p in plate.data.polygons:
        p.use_smooth = False
    # Coin slot (top), chrome diagonal return lever (mid), black coin return pocket (bottom)
    create_box("CoinSlotR", (0.008, 0.012, 0.026), (cx_coin, front_y - 0.013, cz_coin + 0.036), m_black)
    create_box("CoinLeverR", (0.028, 0.010, 0.007), (cx_coin + 0.004, front_y - 0.015, cz_coin + 0.004), m_chrome, rot=(0, 0.42, 0))
    create_box("CoinPocketR", (0.034, 0.014, 0.028), (cx_coin, front_y - 0.012, cz_coin - 0.034), m_black_seam, bevel=0.001)

    # 5. REAR (+Y) hardware: center black rectangular access plate + 4 screws + left & right 5-slot vertical louvers!
    rear_y = skirt_d / 2
    rplate = create_box("RearCoverPlate", (0.370, 0.008, 0.106), (0, rear_y + 0.003, 0.530), m_black, bevel=0.002)
    for p in rplate.data.polygons:
        p.use_smooth = False
    for sx in (-0.168, 0.168):
        for sz in (0.488, 0.572):
            create_cyl(f"RearScrew_{sx}_{sz}", 0.004, 0.006, (sx, rear_y + 0.007, sz), m_chrome, verts=10, rot=(math.pi / 2, 0, 0))
    for gx in (-0.285, 0.285):
        for si in range(5):
            create_box(
                f"RearLouver_{gx:.2f}_{si}",
                (0.007, 0.006, 0.048),
                (gx + (si - 2) * 0.016, rear_y + 0.002, 0.522),
                m_black_seam,
            )

    # 6. Tabletop deck, sleek black outer rim rails, 4 satin-chrome L-corner glass clips, & glass top
    create_box("TableDeck", (w - 0.010, d - 0.010, 0.022), (0, 0, h - 0.022), m_black, bevel=0.004)
    rim_h = 0.022
    rim_z = h - 0.010
    create_box("RimF", (w, 0.014, rim_h), (0, -d / 2 + 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimB", (w, 0.014, rim_h), (0, d / 2 - 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimL", (0.014, d, rim_h), (-w / 2 + 0.007, 0, rim_z), m_rubber, bevel=0.003)
    create_box("RimR", (0.014, d, rim_h), (w / 2 - 0.007, 0, rim_z), m_rubber, bevel=0.003)
    for sx in (-1, 1):
        for sy in (-1, 1):
            c1 = create_box(
                f"CornerClipX_{sx}_{sy}",
                (0.044, 0.016, 0.016),
                (sx * (w / 2 - 0.021), sy * (d / 2 - 0.007), h - 0.004),
                m_chrome,
                bevel=0.002,
            )
            c2 = create_box(
                f"CornerClipY_{sx}_{sy}",
                (0.016, 0.044, 0.016),
                (sx * (w / 2 - 0.007), sy * (d / 2 - 0.021), h - 0.004),
                m_chrome,
                bevel=0.002,
            )
            for p in c1.data.polygons:
                p.use_smooth = False
            for p in c2.data.polygons:
                p.use_smooth = False

    create_box("GlassTop", (w - 0.022, d - 0.022, 0.005), (0, 0, h + 0.003), m_glass, bevel=0.001)

    export_glb("table_taito_base.glb")


def build_sega_gardia_cabinet():
    """#26 SEGA T-13 Grey/Silver Cocktail Table Cabinet for GARDIA (860 x 560 x 630 mm),
    matching the 4 real SEGA T-13 photos:
    - Dark charcoal-olive lower pedestal with twin recessed service doors & chrome locks
    - Brushed light-silver/grey upper sheet-metal skirt
    - Left of CP: recessed 2-button red START plate + perforated speaker grille + chrome keylock
    - Right of CP: recessed brushed-silver SEGA coin door + adjacent plate
    - Sleek black perimeter rim (no chunky chrome corner cubes)
    - Sloped brushed-silver SEGA T-13 control panel with red/black striped SEGA deck,
      1P red-ball joystick, 2 flat yellow buttons, and 1 black dummy hole plug.
    """
    clear_scene()
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.90), roughness=0.16, metallic=0.94)
    m_silver = make_mat("SegaSkirtSilver", (0.68, 0.70, 0.72), roughness=0.30, metallic=0.72)
    m_pedestal = make_mat("SegaCharcoalOlive", (0.20, 0.21, 0.195), roughness=0.52, metallic=0.32)
    m_dark = make_mat("SegaDarkSteel", (0.06, 0.065, 0.07), roughness=0.54, metallic=0.25)
    m_rubber = make_mat("RubberTrim", (0.035, 0.038, 0.042), roughness=0.68, metallic=0.06)
    m_glass = make_mat("TableGlass", (0.95, 0.98, 1.0), roughness=0.04, metallic=0.05, alpha=0.18)
    m_red = make_mat("SegaRed", (0.84, 0.10, 0.10), roughness=0.26, metallic=0.08)
    m_yellow = make_mat("SegaYellowBtn", (0.95, 0.80, 0.08), roughness=0.28, metallic=0.05)
    m_plate = make_mat("StartPlateWhite", (0.86, 0.86, 0.84), roughness=0.36, metallic=0.10)

    w, d, h = 0.86, 0.56, 0.63

    # Brushed chrome T-legs + leveling feet
    for sx in (-0.30, 0.30):
        create_box(f"FootBar_{sx}", (0.054, 0.49, 0.028), (sx, 0, 0.022), m_chrome, bevel=0.006)
        for sy in (-0.215, 0.215):
            create_cyl(f"Pad_{sx}_{sy}", 0.022, 0.012, (sx, sy, 0.006), m_rubber, verts=12)
        create_cyl(f"LegPost_{sx}", 0.024, 0.24, (sx, 0, 0.15), m_chrome, verts=14)

    # Lower charcoal-olive pedestal + twin recessed front service doors & locks
    create_box("LowerChassis", (w * 0.78, d * 0.70, 0.26), (0, 0, 0.37), m_pedestal, bevel=0.008)
    create_box("ServiceDoorL", (0.38, 0.010, 0.19), (-0.085, -d * 0.352, 0.37), m_pedestal, bevel=0.003)
    create_box("ServiceDoorR", (0.145, 0.010, 0.19), (0.215, -d * 0.352, 0.37), m_pedestal, bevel=0.003)
    for lx in (-0.085, 0.215):
        create_cyl(f"DoorLock_{lx}", 0.010, 0.012, (lx, -d * 0.358, 0.42), m_chrome, verts=12, rot=(math.pi / 2, 0, 0))

    # Upper brushed silver-grey SEGA sheet-metal skirt
    create_box("UpperBox", (w * 0.96, d * 0.94, 0.132), (0, 0, 0.542), m_silver, bevel=0.007)
    create_box("TableDeck", (w - 0.01, d - 0.01, 0.024), (0, 0, h - 0.024), m_dark, bevel=0.006)

    # Sleek black outer rim rails (NO chunky chrome corner blocks!)
    rim_h = 0.024
    rim_z = h - 0.010
    create_box("RimF", (w, 0.016, rim_h), (0, -d / 2 + 0.008, rim_z), m_rubber, bevel=0.004)
    create_box("RimB", (w, 0.016, rim_h), (0, d / 2 - 0.008, rim_z), m_rubber, bevel=0.004)
    create_box("RimL", (0.016, d, rim_h), (-w / 2 + 0.008, 0, rim_z), m_rubber, bevel=0.004)
    create_box("RimR", (0.016, d, rim_h), (w / 2 - 0.008, 0, rim_z), m_rubber, bevel=0.004)

    # Clear glass tabletop
    create_box("GlassTop", (w - 0.026, d - 0.026, 0.006), (0, 0, h + 0.004), m_glass, bevel=0.002)

    # LEFT of CP: chrome keylock, 2-button red START plate, perforated speaker grille
    create_cyl("KeyLockL", 0.012, 0.014, (-0.375, -d * 0.474, 0.555), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))
    create_box("StartPlateL", (0.092, 0.010, 0.044), (-0.295, -d * 0.473, 0.572), m_plate, bevel=0.002)
    for sx in (-0.320, -0.270):
        sb = create_cyl(f"StartRed_{sx}", 0.010, 0.010, (sx, -d * 0.480, 0.568), m_red, verts=14, rot=(math.pi / 2, 0, 0))
        for p in sb.data.polygons:
            p.use_smooth = False
    create_box("SpeakerGrilleL", (0.105, 0.008, 0.046), (-0.295, -d * 0.472, 0.512), m_dark, bevel=0.002)

    # RIGHT of CP: recessed SEGA brushed-silver coin door + adjacent plate
    create_box("CoinFrameR", (0.148, 0.016, 0.118), (0.285, -d * 0.472, 0.542), m_dark, bevel=0.003)
    create_box("CoinDoorR", (0.074, 0.012, 0.104), (0.315, -d * 0.480, 0.542), m_silver, bevel=0.002)
    create_box("CoinSlotR", (0.010, 0.014, 0.030), (0.315, -d * 0.486, 0.568), m_dark)
    create_box("CoinRetR", (0.034, 0.014, 0.032), (0.315, -d * 0.486, 0.506), m_dark)

    # Iconic SEGA T-13 brushed-silver control panel housing + rear mounting flange
    create_box("SegaCPFlange", (0.40, 0.012, 0.038), (0, -d / 2 + 0.006, 0.578), m_silver, bevel=0.002)
    create_box("SegaCPHousing", (0.405, 0.128, 0.068), (0, -d / 2 - 0.064, 0.526), m_silver, bevel=0.004)
    # Recessed sloped red/black striped SEGA deck plate with exact planar top UVs!
    deck = create_box("SegaT13DeckPlate", (0.382, 0.096, 0.010), (0, -d / 2 - 0.056, 0.560), m_red, bevel=0.001, rot=(0.12, 0, 0))
    me_d = deck.data
    uv_d = me_d.uv_layers.new(name="UVMap")
    for poly in me_d.polygons:
        for li in poly.loop_indices:
            v = me_d.vertices[me_d.loops[li].vertex_index].co
            u = (v.x + 0.191) / 0.382
            vv = (v.y + 0.048) / 0.096
            uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    # 1P Red-ball joystick + 2 crisp flat YELLOW buttons + 1 flat black dummy plug!
    jx, jy = -0.095, -d / 2 - 0.056
    create_cyl("SegaWasher", 0.020, 0.004, (jx, jy, 0.566), m_dark, verts=16)
    create_cyl("SegaShaft", 0.0055, 0.044, (jx, jy, 0.588), m_chrome, verts=10)
    create_sphere("SegaBall", 0.0185, (jx, jy, 0.616), m_red, segs=14)
    for bx, mat in ((0.065, m_yellow), (0.105, m_yellow), (0.145, m_dark)):
        rim = create_cyl(f"SegaBtnRim_{bx}", 0.0155, 0.0035, (bx, jy, 0.566), m_dark, verts=18)
        cap = create_cyl(f"SegaBtn_{bx}", 0.013, 0.0055, (bx, jy, 0.568), mat, verts=18)
        for p in rim.data.polygons:
            p.use_smooth = False
        for p in cap.data.polygons:
            p.use_smooth = False

    export_glb("table_sega_gardia.glb")


def build_tehkan_wc_cabinet():
    """#12 Dedicated Tehkan World Cup Cocktail Table Cabinet (860 x 560 x 630 mm),
    built faithfully to the 5 3D reference views:
    - Dark walnut woodgrain upper skirt with 5 vertical speaker louver slots on left & right of both CPs
      and chrome end keylocks
    - Tapered jet-black steel lower tub + single brushed-chrome leg posts on flat brushed-chrome T-feet
    - Jet-black tabletop + crisp white pinstripe border + domed 18" CRT + dual yellow/blue inst cards
    - Opposite-side dedicated trackball control panels:
      - 1P front (-Y): LARGE BLUE trackball (r=36mm) + 4 chrome bezel dome bolts + YELLOW KICK button
      - 2P rear (+Y): LARGE ORANGE trackball (r=36mm) + 4 chrome bezel dome bolts + YELLOW KICK button
      - Both have vertical front lip plates ("WORLD CUP" front graphic) & full Tehkan WC deck UVs!
    - 1987 Showa tabletop props right on the glass:
      - Retro red 250ml Coca-Cola can + detached silver pull-tab ring
      - Ceramic ashtray with resting cigarette + red/white Marlboro cigarette pack!
    """
    clear_scene()
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.90), roughness=0.16, metallic=0.94)
    m_wood = make_mat("TehkanWalnut", (0.28, 0.17, 0.09), roughness=0.56, metallic=0.04)
    m_black = make_mat("TehkanBlack", (0.055, 0.058, 0.064), roughness=0.52, metallic=0.20)
    m_rubber = make_mat("RubberTrim", (0.04, 0.042, 0.046), roughness=0.72, metallic=0.05)
    m_glass = make_mat("TableGlass", (0.94, 0.97, 0.98), roughness=0.06, metallic=0.05, alpha=0.16)
    m_blue_ball = make_mat("TrackballBlue", (0.08, 0.24, 0.78), roughness=0.14, metallic=0.06)
    m_orange_ball = make_mat("TrackballOrange", (0.86, 0.32, 0.06), roughness=0.14, metallic=0.06)
    m_kick_red = make_mat("KickRed", (0.82, 0.08, 0.08), roughness=0.22, metallic=0.05)
    m_start_cream = make_mat("StartCream", (0.90, 0.88, 0.82), roughness=0.34, metallic=0.04)

    w, d, h = 0.86, 0.56, 0.63

    # 1. Brushed-chrome T-legs + dark rubber leveling pads
    for sx in (-0.30, 0.30):
        create_box(f"FootBar_{sx}", (0.054, 0.49, 0.026), (sx, 0, 0.020), m_chrome, bevel=0.005)
        for sy in (-0.215, 0.215):
            create_cyl(f"Pad_{sx}_{sy}", 0.020, 0.010, (sx, sy, 0.005), m_rubber, verts=12)
        create_cyl(f"LegPost_{sx}", 0.023, 0.24, (sx, 0, 0.148), m_chrome, verts=16)

    # 2. Tapered jet-black lower steel tub
    mesh_lc = bpy.data.meshes.new("LowerChassis")
    obj_lc = bpy.data.objects.new("LowerChassis", mesh_lc)
    bpy.context.scene.collection.objects.link(obj_lc)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= w * 0.72
            v.co.y *= d * 0.62
            v.co.z = 0.255
        else:
            v.co.x *= w * 0.86
            v.co.y *= d * 0.82
            v.co.z = 0.485
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.005, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh_lc)
    bm.free()
    obj_lc.data.materials.append(m_black)

    # 3. Upper dark walnut woodgrain skirt with clean UVs for createTaitoWoodgrainTexture()!
    skirt = create_box("UpperWoodSkirt", (w * 0.96, d * 0.94, 0.130), (0, 0, 0.548), m_wood, bevel=0.005)
    me_s = skirt.data
    uv_s = me_s.uv_layers.new(name="UVMap")
    for poly in me_s.polygons:
        n = poly.normal
        for li in poly.loop_indices:
            v = me_s.vertices[me_s.loops[li].vertex_index].co
            if abs(n.y) > 0.5:
                uv_s.data[li].uv = (v.x * 1.4 + 0.5, v.z * 3.0 + 0.5)
            else:
                uv_s.data[li].uv = (v.y * 1.4 + 0.5, v.z * 3.0 + 0.5)

    # Vertical speaker louver slots flanking BOTH CPs (front -Y & rear +Y) + chrome end locks
    for side in (-1, 1):
        for gx in (-0.285, 0.285):
            for si in range(5):
                create_box(
                    f"WoodSlot_{side}_{gx:.2f}_{si}",
                    (0.007, 0.006, 0.056),
                    (gx + (si - 2) * 0.017, side * (d * 0.472), 0.540),
                    m_black,
                )
    for ex in (-w * 0.482, w * 0.482):
        create_cyl(f"EndLock_{ex:.2f}", 0.011, 0.012, (ex, -0.145, 0.545), m_chrome, verts=14, rot=(0, math.pi / 2, 0))

    # 4. Tabletop base, sleek black rim rails + slim silver corner L-clips, & tempered glass top
    create_box("TableDeck", (w - 0.01, d - 0.01, 0.022), (0, 0, h - 0.022), m_black, bevel=0.004)
    rim_h = 0.022
    rim_z = h - 0.010
    create_box("RimF", (w, 0.014, rim_h), (0, -d / 2 + 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimB", (w, 0.014, rim_h), (0, d / 2 - 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimL", (0.014, d, rim_h), (-w / 2 + 0.007, 0, rim_z), m_rubber, bevel=0.003)
    create_box("RimR", (0.014, d, rim_h), (w / 2 - 0.007, 0, rim_z), m_rubber, bevel=0.003)
    for sx in (-1, 1):
        for sy in (-1, 1):
            create_box(f"CornerClipX_{sx}_{sy}", (0.038, 0.016, 0.014), (sx * (w / 2 - 0.018), sy * (d / 2 - 0.007), h - 0.004), m_chrome, bevel=0.002)
            create_box(f"CornerClipY_{sx}_{sy}", (0.016, 0.038, 0.014), (sx * (w / 2 - 0.007), sy * (d / 2 - 0.018), h - 0.004), m_chrome, bevel=0.002)
    create_box("GlassTop", (w - 0.022, d - 0.022, 0.005), (0, 0, h + 0.003), m_glass, bevel=0.001)

    # 5. Opposite-side dedicated Tehkan World Cup Trackball Control Panels!
    #    Every 3D hardware element is positioned in exact UV space (u, v) of tehkan_wc_deck_real.jpg!
    #    side = -1 (1P front, Three.js +Z): LARGE Ø82mm BLUE trackball + tehkan_wc_front_1p.jpg
    #    side = +1 (2P rear, Three.js -Z): LARGE Ø82mm ORANGE trackball + tehkan_wc_front_2p.jpg + 2 chrome Select buttons!
    cp_w, cp_d, cp_h = 0.304, 0.200, 0.096
    dw, dd = 0.284, 0.188
    for side in (-1, 1):
        s = -side  # +1 for front (-Y), -1 for rear (+Y)
        cy = side * (d / 2 + cp_d / 2 - 0.006)
        cz = h - 0.098
        create_box(f"TehkanCPBox_{side}", (cp_w, cp_d, cp_h), (0, cy, cz), m_black, bevel=0.005)

        # Top deck plate with EXACT planar UVs (u=0 left, u=1 right; v=0 rear/CRT, v=1 front/player)
        deck = create_box(f"TehkanWCDeckPlate_{side}", (dw, dd, 0.008), (0, cy, cz + cp_h / 2 + 0.002), m_black, bevel=0.001)
        me_d = deck.data
        uv_d = me_d.uv_layers.new(name="UVMap")
        for poly in me_d.polygons:
            for li in poly.loop_indices:
                v = me_d.vertices[me_d.loops[li].vertex_index].co
                if side < 0:
                    u = (v.x + dw / 2) / dw
                    vv = (dd / 2 - v.y) / dd
                else:
                    u = (dw / 2 - v.x) / dw
                    vv = (v.y + dd / 2) / dd
                uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

        # Vertical front lip ("WORLD CUP" front banner; 2P side includes 1P/2P Select plate!)
        lip_h = 0.068
        lip_y = side * (d / 2 + cp_d - 0.004)
        lip_name = "TehkanWCFrontLip1P" if side < 0 else "TehkanWCFrontLip2P"
        lip = create_box(lip_name, (dw, 0.006, lip_h), (0, lip_y, cz + 0.002), m_black)
        me_l = lip.data
        uv_l = me_l.uv_layers.new(name="UVMap")
        for poly in me_l.polygons:
            for li in poly.loop_indices:
                v = me_l.vertices[me_l.loops[li].vertex_index].co
                u = (v.x + dw / 2) / dw if side < 0 else (dw / 2 - v.x) / dw
                vv = (lip_h / 2 - v.z) / lip_h
                uv_l.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

        # Helper: map exact (u, v) on tehkan_wc_deck_real.jpg -> 3D (x, y) on this CP deck!
        def uv_to_xy(u_pos, v_pos):
            return ((u_pos - 0.5) * dw * s, cy + side * (v_pos - 0.5) * dd)

        top_z = cz + cp_h / 2 + 0.006

        # LARGE Ø84mm Trackball (Blue for 1P, Orange for 2P) centered at (u=0.620, v=0.420) on genuine 1985 sunset deck!
        tb_x, tb_y = uv_to_xy(0.620, 0.420)
        ball_mat = m_blue_ball if side < 0 else m_orange_ball
        create_sphere(f"TrackballSphere_{side}", 0.042, (tb_x, tb_y, top_z - 0.015), ball_mat, segs=24)

        # 4 Chrome Dome Carriage Bolts seated dead-center on the 4 chrome bolt spots around the turquoise gear ring!
        for bu, bv in ((0.624, 0.088), (0.626, 0.785), (0.395, 0.435), (0.858, 0.435)):
            bx, by = uv_to_xy(bu, bv)
            create_sphere(f"TrackballBolt_{side}_{bu:.2f}_{bv:.2f}", 0.0082, (bx, by, top_z + 0.001), m_chrome, segs=12)

        # LARGE Ø40mm glossy RED KICK button centered at LOWER-LEFT (u=0.116, v=0.770) — clean red, NO text!
        kx, ky = uv_to_xy(0.116, 0.770)
        rim = create_cyl(f"KickRim_{side}", 0.0215, 0.004, (kx, ky, top_z + 0.001), m_kick_red, verts=22)
        cap = create_cyl(f"KickBtn_{side}", 0.0185, 0.0065, (kx, ky, top_z + 0.0035), m_kick_red, verts=22)
        for p in rim.data.polygons:
            p.use_smooth = False
        for p in cap.data.polygons:
            p.use_smooth = False

        # On 2P side (side=+1): 2 clean small white/cream round 1P/2P Start buttons side-by-side on left of front lip (NO tape!)
        if side > 0:
            for bx in (-0.118, -0.090):
                create_cyl(f"StartBtn2P_{bx:.3f}", 0.0085, 0.014, (bx * s, lip_y + side * 0.006, cz - 0.010), m_start_cream, verts=14, rot=(math.pi / 2, 0, 0))

    export_glb("table_tehkan_wc.glb")


def build_sega_fz_cabinet(variant="fz"):
    """Dedicated SEGA T-13 White Aero Cocktail Table (860 x 560 x 630 mm):
    - variant='fz': #18 Fantasy Zone (opposite-side 1P 3-red-button CPs) -> table_sega_fz.glb
    - variant='aliensyn': #19 Alien Syndrome (front 2P T-13 CP: 1P red stick + yellow btn + cap, 2P red stick + red btn + cap) -> table_sega_aliensyn.glb
    - variant='base': Bare Sega T-13 Aero Table (left yellow 1P/2P buttons + right coin shooter, NO CP box) for #20 SDI, #2 Wonder Boy, #22 Quartet -> table_sega_t13_base.glb
    """
    clear_scene()
    m_chrome = make_mat("Chrome", (0.86, 0.88, 0.90), roughness=0.16, metallic=0.94)
    m_white = make_mat("SegaAeroWhite", (0.84, 0.86, 0.88), roughness=0.40, metallic=0.08)
    m_slate = make_mat("SegaSlatePedestal", (0.24, 0.27, 0.29), roughness=0.50, metallic=0.28)
    m_dark = make_mat("SegaDarkSteel", (0.06, 0.065, 0.072), roughness=0.55, metallic=0.22)
    m_rubber = make_mat("RubberTrim", (0.04, 0.042, 0.046), roughness=0.70, metallic=0.05)
    m_glass = make_mat("TableGlass", (0.94, 0.97, 0.98), roughness=0.06, metallic=0.05, alpha=0.16)
    m_red = make_mat("SegaRed", (0.84, 0.11, 0.11), roughness=0.26, metallic=0.06)
    m_yellow = make_mat("SegaYellowStart", (0.95, 0.82, 0.10), roughness=0.30, metallic=0.05)
    m_btn_white = make_mat("BtnWhiteRing", (0.92, 0.92, 0.90), roughness=0.32, metallic=0.04)

    w, d, h = 0.86, 0.56, 0.63

    # 1. Twin chrome leg posts per side (4 posts total!) + brushed-silver T-feet with white sloped end caps
    for sx in (-0.30, 0.30):
        create_box(f"FootBar_{sx}", (0.050, 0.44, 0.026), (sx, 0, 0.022), m_chrome, bevel=0.005)
        for sy in (-0.235, 0.235):
            create_box(f"FootCap_{sx}_{sy}", (0.052, 0.036, 0.027), (sx, sy, 0.022), m_white, bevel=0.005)
            create_cyl(f"Pad_{sx}_{sy}", 0.018, 0.010, (sx, sy * 0.92, 0.005), m_rubber, verts=12)
        # Signature twin chrome posts per side!
        for py in (-0.036, 0.036):
            create_cyl(f"LegPost_{sx}_{py:.3f}", 0.016, 0.235, (sx, py, 0.150), m_chrome, verts=16)
            create_cyl(f"LegCollar_{sx}_{py:.3f}", 0.022, 0.012, (sx, py, 0.040), m_chrome, verts=16)

    # 2. Tapered dark slate-grey lower steel pedestal + front service doors & chrome lock
    mesh_lc = bpy.data.meshes.new("LowerChassis")
    obj_lc = bpy.data.objects.new("LowerChassis", mesh_lc)
    bpy.context.scene.collection.objects.link(obj_lc)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= w * 0.72
            v.co.y *= d * 0.62
            v.co.z = 0.255
        else:
            v.co.x *= w * 0.80
            v.co.y *= d * 0.76
            v.co.z = 0.485
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.005, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh_lc)
    bm.free()
    obj_lc.data.materials.append(m_slate)

    create_box("ServiceDoorR", (0.16, 0.008, 0.185), (0.205, -0.200, 0.368), m_slate, bevel=0.003)
    create_cyl("ServiceLockR", 0.010, 0.012, (0.205, -0.206, 0.432), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))

    # 3. Crisp off-white molded fiberglass upper SEGA T-13 skirt (softly tapered bottom edge + recessed side panels!)
    mesh_ua = bpy.data.meshes.new("UpperAeroSkirt")
    obj_ua = bpy.data.objects.new("UpperAeroSkirt", mesh_ua)
    bpy.context.scene.collection.objects.link(obj_ua)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= w * 0.90
            v.co.y *= d * 0.86
            v.co.z = 0.478
        else:
            v.co.x *= w * 0.96
            v.co.y *= d * 0.94
            v.co.z = 0.608
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.010, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh_ua)
    bm.free()
    obj_ua.data.materials.append(m_white)

    # Twin recessed rectangular decorative side panels on both short ends (x = ±w*0.47)
    for ex in (-1, 1):
        for py in (-0.115, 0.115):
            create_box(f"SideRecess_{ex}_{py:.2f}", (0.008, 0.185, 0.088), (ex * 0.402, py, 0.545), m_white, bevel=0.003)

    # 4. Tabletop base, sleek dark rubber rim + chrome corner clips, & clear tempered glass
    create_box("TableDeck", (w - 0.01, d - 0.01, 0.022), (0, 0, h - 0.022), m_white, bevel=0.004)
    rim_h = 0.022
    rim_z = h - 0.010
    create_box("RimF", (w, 0.014, rim_h), (0, -d / 2 + 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimB", (w, 0.014, rim_h), (0, d / 2 - 0.007, rim_z), m_rubber, bevel=0.003)
    create_box("RimL", (0.014, d, rim_h), (-w / 2 + 0.007, 0, rim_z), m_rubber, bevel=0.003)
    create_box("RimR", (0.014, d, rim_h), (w / 2 - 0.007, 0, rim_z), m_rubber, bevel=0.003)
    create_box("GlassTop", (w - 0.022, d - 0.022, 0.005), (0, 0, h + 0.003), m_glass, bevel=0.001)

    # 5. Front skirt (-Y) LEFT: chrome keylock + 2 YELLOW Start buttons + honeycomb speaker grille!
    create_cyl("KeyLockL", 0.011, 0.012, (-0.372, -0.256, 0.556), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))
    create_box("StartPlateL", (0.095, 0.010, 0.042), (-0.295, -0.256, 0.570), m_white, bevel=0.002)
    for sx in (-0.320, -0.270):
        sb = create_cyl(f"StartYellow_{sx}", 0.010, 0.010, (sx, -0.262, 0.568), m_yellow, verts=14, rot=(math.pi / 2, 0, 0))
        for p in sb.data.polygons:
            p.use_smooth = False
    create_box("SpeakerGrilleL", (0.105, 0.008, 0.044), (-0.295, -0.255, 0.512), m_dark, bevel=0.002)

    # Front skirt (-Y) RIGHT: flush white SEGA coin door plate + slot + lever + keylock
    create_box("CoinDoorR", (0.145, 0.012, 0.112), (0.290, -0.256, 0.542), m_white, bevel=0.003)
    create_box("CoinSlotR", (0.009, 0.014, 0.028), (0.312, -0.263, 0.566), m_dark)
    create_box("CoinLeverR", (0.030, 0.014, 0.009), (0.314, -0.264, 0.538), m_white, bevel=0.002, rot=(0, 0.45, 0))
    create_cyl("KeyLockR", 0.011, 0.012, (0.372, -0.256, 0.556), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))

    # 6. Variant-specific SEGA T-13 Control Panel(s) cleanly fitted between left StartPlateL & right CoinDoorR!
    if variant == "fz":
        for side in (-1, 1):
            s = -side  # +1 for front, -1 for rear
            cy = side * (d / 2 + 0.062)
            create_box(f"SegaCPFlange_{side}", (0.398, 0.012, 0.036), (0, side * (d / 2 - 0.004), 0.578), m_white, bevel=0.002)
            create_box(f"SegaCPHousing_{side}", (0.402, 0.126, 0.068), (0, cy, 0.526), m_white, bevel=0.004)
            deck = create_box(
                f"SegaFZDeckPlate_{side}",
                (0.380, 0.096, 0.010),
                (0, side * (d / 2 + 0.056), 0.560),
                m_red,
                bevel=0.001,
                rot=(-side * 0.12, 0, 0),
            )
            me_d = deck.data
            uv_d = me_d.uv_layers.new(name="UVMap")
            for poly in me_d.polygons:
                for li in poly.loop_indices:
                    v = me_d.vertices[me_d.loops[li].vertex_index].co
                    u = (v.x + 0.190) / 0.380
                    vv = (v.y + 0.048) / 0.096
                    if side > 0:
                        u = 1.0 - u
                        vv = 1.0 - vv
                    uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

            jx = -0.098 * s
            jy = side * (d / 2 + 0.056)
            create_cyl(f"SegaWasher_{side}", 0.020, 0.004, (jx, jy, 0.566), m_dark, verts=16)
            create_cyl(f"SegaShaft_{side}", 0.0055, 0.044, (jx, jy, 0.588), m_chrome, verts=10)
            create_sphere(f"SegaBall_{side}", 0.0185, (jx, jy, 0.616), m_red, segs=14)
            for bx in (0.055, 0.096, 0.137):
                rim = create_cyl(f"FZBtnRim_{side}_{bx:.3f}", 0.0165, 0.004, (bx * s, jy, 0.566), m_btn_white, verts=18)
                cap = create_cyl(f"FZBtnCap_{side}_{bx:.3f}", 0.0130, 0.006, (bx * s, jy, 0.568), m_red, verts=18)
                for p in rim.data.polygons:
                    p.use_smooth = False
                for p in cap.data.polygons:
                    p.use_smooth = False
        export_glb("table_sega_fz.glb")
    elif variant == "aliensyn":
        # #19 Alien Syndrome: front (-Y) white Sega T-13 housing with 2P layout matching media_1798700536176_1c4ffd2a.jpg:
        # 1P (left): red-ball lever (-0.132) + YELLOW button (-0.072) + black plug cap (-0.038)
        # 2P (right): red-ball lever (+0.036) + RED button (+0.096) + black plug cap (+0.130)
        side = -1
        cy = side * (d / 2 + 0.062)
        jy = side * (d / 2 + 0.056)
        create_box("SegaCPFlange_-1", (0.398, 0.012, 0.036), (0, side * (d / 2 - 0.004), 0.578), m_white, bevel=0.002)
        create_box("SegaCPHousing_-1", (0.402, 0.126, 0.068), (0, cy, 0.526), m_white, bevel=0.004)
        deck = create_box("SegaFZDeckPlate_-1", (0.380, 0.096, 0.010), (0, jy, 0.560), m_red, bevel=0.001, rot=(0.12, 0, 0))
        me_d = deck.data
        uv_d = me_d.uv_layers.new(name="UVMap")
        for poly in me_d.polygons:
            for li in poly.loop_indices:
                v = me_d.vertices[me_d.loops[li].vertex_index].co
                u = (v.x + 0.190) / 0.380
                vv = (v.y + 0.048) / 0.096
                uv_d.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

        for idx, jx in enumerate((-0.132, 0.036)):
            create_cyl(f"ASWasher_{idx}", 0.019, 0.004, (jx, jy, 0.566), m_dark, verts=16)
            create_cyl(f"ASShaft_{idx}", 0.0055, 0.044, (jx, jy, 0.588), m_chrome, verts=10)
            create_sphere(f"ASBall_{idx}", 0.0180, (jx, jy, 0.616), m_red, segs=14)

        # 1P yellow action button (-0.072) & 2P red action button (+0.096) with crisp white outer rim rings
        for bx, mat_b in ((-0.072, m_yellow), (0.096, m_red)):
            rim = create_cyl(f"ASBtnRim_{bx:.3f}", 0.0160, 0.004, (bx, jy, 0.566), m_btn_white, verts=18)
            cap = create_cyl(f"ASBtnCap_{bx:.3f}", 0.0125, 0.006, (bx, jy, 0.568), mat_b, verts=18)
            for p in rim.data.polygons:
                p.use_smooth = False
            for p in cap.data.polygons:
                p.use_smooth = False
        # Unused 2nd-button dark hole plug caps (-0.038, +0.130) matching media_1798700536176_1c4ffd2a.jpg!
        for px in (-0.038, 0.130):
            plug = create_cyl(f"ASPlug_{px:.3f}", 0.0140, 0.004, (px, jy, 0.566), m_dark, verts=16)
            for p in plug.data.polygons:
                p.use_smooth = False
        export_glb("table_sega_aliensyn.glb")
    else:
        export_glb("table_sega_t13_base.glb")


def build_red_tent():
    """#15 Nintendo VS. DualSystem Red Tent — faithful factory proportions (686 x 1040 x 965 mm)
    matching unit15_nintendo_red_tent_diagram.png & media_1798563342195_fe9559cb.jpg:
    - 2 single central chrome posts bolted to sides of tapered black tub + sleek silver T-feet
    - Tapered black steel lower tub (narrower at bottom for knee clearance!)
    - Prominent overhanging black control-panel belt (1040mm total depth) with 18-deg sloped decks
    - Sleek 38.1-deg sloped Red Tent hood (base y=+-0.370 at z=0.640 -> narrow 230mm top ridge at z=0.965)
    - Center top piano hinge & side vertical cooling louver slots
    - Both sides: recessed CRT bezel (left), upper-right instruction card holder, lower-right silver Nintendo coin plate,
      and 18-deg tilted white Nintendo 2P control deck with 2 black-ball joysticks, red B / black A buttons,
      and far-right 2x2 colored Select/Start buttons (Blue, Green, Purple, Yellow)!
    """
    clear_scene()
    m_red = make_mat("NintendoRed", (0.80, 0.08, 0.07), roughness=0.28, metallic=0.18)
    m_dark = make_mat("DarkSteel", (0.065, 0.07, 0.075), roughness=0.52, metallic=0.28)
    m_chrome = make_mat("Chrome", (0.84, 0.86, 0.88), roughness=0.18, metallic=0.92)
    m_silver = make_mat("CoinSilver", (0.78, 0.80, 0.82), roughness=0.28, metallic=0.78)
    m_card = make_mat("InstCardPlate", (0.88, 0.86, 0.82), roughness=0.38, metallic=0.05)
    m_blue = make_mat("BtnBlue", (0.14, 0.34, 0.86), roughness=0.28, metallic=0.05)
    m_green = make_mat("BtnGreen", (0.14, 0.68, 0.24), roughness=0.28, metallic=0.05)
    m_purple = make_mat("BtnPurple", (0.56, 0.22, 0.72), roughness=0.28, metallic=0.05)
    m_yellow = make_mat("BtnYellow", (0.94, 0.80, 0.12), roughness=0.28, metallic=0.05)

    w, d, h = 0.686, 1.040, 0.965

    # 1. Authentic 2 single central vertical posts + sleek flat T-feet + center cross-brace!
    for sx in (-0.255, 0.255):
        create_box(f"Runner_{sx}", (0.054, 0.64, 0.028), (sx, 0, 0.014), m_chrome, bevel=0.006)
        create_box(f"Post_{sx}", (0.050, 0.072, 0.28), (sx, 0, 0.165), m_chrome, bevel=0.004)
    create_box("CrossBar", (0.51, 0.044, 0.028), (0, 0, 0.014), m_chrome, bevel=0.004)

    # 2. Tapered black steel lower tub (narrower at bottom for knee clearance under overhanging decks!)
    tub_profile = [
        (-0.275, 0.245),
        (0.275, 0.245),
        (0.365, 0.565),
        (-0.365, 0.565),
    ]
    create_prism_x("LowerTub", w * 0.92, tub_profile, (0, 0, 0), m_dark, bevel=0.008)

    # 3. Overhanging black control-panel belt (1040mm total depth, sloped 18-deg at both ends!)
    belt_profile = [
        (-0.520, 0.555),
        (0.520, 0.555),
        (0.520, 0.600),
        (0.370, 0.645),
        (-0.370, 0.645),
        (-0.520, 0.600),
    ]
    create_prism_x("MidBelt", w + 0.016, belt_profile, (0, 0, 0), m_dark, bevel=0.006)

    # 4. Sleek 38.1-deg sloped Red Tent hood (base y=+-0.370 at z=0.640 -> narrow 230mm ridge at z=0.965!)
    # Slope angle: atan2(0.370 - 0.115, 0.965 - 0.640) = atan2(0.255, 0.325) = 0.665 rad (~38.1 deg)
    slope = math.atan2(0.255, 0.325)
    hood_profile = [
        (-0.370, 0.640),
        (0.370, 0.640),
        (0.115, h),
        (-0.115, h),
    ]
    create_prism_x("RedTentHood", w, hood_profile, (0, 0, 0), m_red, bevel=0.012)
    # Top center piano-hinge strip & twin hood seam grooves
    create_box("TopHinge", (w - 0.04, 0.018, 0.006), (0, 0, h + 0.002), m_red, bevel=0.001)

    # Side vertical cooling louver vents on left & right walls of the red tent hood
    for sx in (-w / 2 - 0.002, w / 2 + 0.002):
        for li in range(6):
            create_box(f"Louver_{sx}_{li}", (0.006, 0.085, 0.008), (sx, 0.0, 0.78 + li * 0.022), m_dark)

    # 5. Both front (side=-1, Three.js +Z) & rear (side=+1, Three.js -Z) faces:
    #    - Left: Recessed dark CRT bezel
    #    - Upper-right: Recessed instruction card holder
    #    - Lower-right: Brushed silver Nintendo coin plate + red return button
    #    - Sloped 18-deg white Nintendo 2P control deck with 2 black-ball sticks + B/A + 4 colored Select buttons!
    cp_tilt = math.atan2(0.045, 0.150)  # ~0.291 rad (16.7 deg) matching MidBelt top slope!
    for side in (-1, 1):
        ang = side * slope
        crt_x = side * 0.105
        coin_x = -side * 0.195

        # Recessed dark CRT bezel flush on the 38.1-deg sloped red hood (center y=side*0.244, z=0.800)
        create_box(
            f"CRTFrame_{side}",
            (0.405, 0.020, 0.315),
            (crt_x, side * 0.244, 0.800),
            m_dark,
            bevel=0.005,
            rot=(ang, 0, 0),
        )
        # Upper-right recessed instruction card holder directly above coin plate!
        create_box(
            f"InstHolder_{side}",
            (0.155, 0.014, 0.155),
            (coin_x, side * 0.205, 0.850),
            m_card,
            bevel=0.003,
            rot=(ang, 0, 0),
        )
        # Lower-right brushed-silver Nintendo coin door plate + red coin return button
        create_box(
            f"CoinPlate_{side}",
            (0.155, 0.018, 0.115),
            (coin_x, side * 0.305, 0.722),
            m_silver,
            bevel=0.003,
            rot=(ang, 0, 0),
        )
        create_box(
            f"CoinReturn_{side}",
            (0.032, 0.024, 0.036),
            (coin_x, side * 0.310, 0.732),
            m_red,
            bevel=0.002,
            rot=(ang, 0, 0),
        )

        # Sloped 16.7-deg white/silver Nintendo 2P Control Panel Plate with clean planar UVs!
        cp_y = side * 0.445
        cp_z = 0.625
        cp = create_box(
            f"NintendoCPPlate_{side}",
            (w - 0.030, 0.136, 0.010),
            (0, cp_y, cp_z),
            m_card,
            bevel=0.002,
            rot=(-side * cp_tilt, 0, 0),
        )
        me_cp = cp.data
        uv_cp = me_cp.uv_layers.new(name="UVMap")
        for poly in me_cp.polygons:
            for li in poly.loop_indices:
                v = me_cp.vertices[me_cp.loops[li].vertex_index].co
                u = (v.x + (w - 0.030) / 2) / (w - 0.030)
                vv = (v.y + 0.068) / 0.136
                if side > 0:
                    u = 1.0 - u
                    vv = 1.0 - vv
                uv_cp.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

        # 2 Black-ball Nintendo joysticks + Red B / Black A flat buttons
        # (Remember: facing front side=-1 -> left is -X, right is +X; facing rear side=+1 -> left is +X, right is -X)
        s = -side  # +1 for front, -1 for rear
        for jx in (-0.245 * s, -0.025 * s):
            create_cyl(f"Washer_{side}_{jx:.3f}", 0.019, 0.004, (jx, cp_y, cp_z + 0.006), m_dark, verts=14, rot=(-side * cp_tilt, 0, 0))
            create_cyl(f"Stick_{side}_{jx:.3f}", 0.0055, 0.038, (jx, cp_y + side * 0.006, cp_z + 0.025), m_chrome, verts=10, rot=(-side * cp_tilt, 0, 0))
            create_sphere(f"Ball_{side}_{jx:.3f}", 0.0155, (jx, cp_y + side * 0.012, cp_z + 0.046), m_dark, segs=12)
            for off_x, bmat in ((0.062 * s, m_red), (0.100 * s, m_dark)):
                cap = create_cyl(f"Btn_{side}_{jx:.3f}_{off_x:.3f}", 0.0125, 0.006, (jx + off_x, cp_y + side * 0.006, cp_z + 0.007), bmat, verts=16, rot=(-side * cp_tilt, 0, 0))
                for p in cap.data.polygons:
                    p.use_smooth = False

        # Iconic far-right 2x2 grid of 4 colored Nintendo VS. Select/Start buttons (Blue, Green, Purple, Yellow)!
        for rx, ry, bmat in (
            (0.220 * s, side * 0.428, m_blue),
            (0.262 * s, side * 0.428, m_green),
            (0.220 * s, side * 0.462, m_purple),
            (0.262 * s, side * 0.462, m_yellow),
        ):
            bz = 0.625 + (0.445 - abs(ry)) * math.tan(cp_tilt) + 0.007
            cap = create_cyl(f"SelBtn_{side}_{rx:.3f}_{ry:.3f}", 0.0125, 0.006, (rx, ry, bz), bmat, verts=16, rot=(-side * cp_tilt, 0, 0))
            for p in cap.data.polygons:
                p.use_smooth = False

    export_glb("unit15_red_tent.glb")


def build_outrun_upright():
    """#27 Original 1986 Sega OutRun Mini Upright (550 x 830 x 1650 mm), front is -Y in Blender (+Z in Three.js).
    Refined directly against 4 genuine 1986 OutRun Mini Upright photographs:
    - Exact L-shaped lower foot side cheeks hugging the ribbed rubber floor mat + crisp RED T-molding front/top rim
    - Separate Left/Right side art materials (OutRunMiniSideL / OutRunMiniSideR) so diagonal red SEGA® reads
      left-to-right on BOTH sides and sweeps from upper-rear to the CP nose
    - Low-profile arched 1986 SEGA / MAP OutRun topper + genuine 1986 SEGA OutRun backlit marquee
    - Recessed tilted CRT bezel with black top, silver upper sides, red/white diagonal lower slashes & blue SEGA logo
    - Sculpted silver-grey control panel with rounded front lip + red pinstripe + 4 chrome rivets,
      left green START button, central green/yellow/red dashboard graphic, right silver HI/LO shifter plate +
      contoured black pear-shaped knob, and black 3-spoke wheel with yellow circular emblem
    - Twin left/right 4-slit speaker vents under CP, stepped shelf, left-of-center 2-slot black coin door,
      bolted lower-right pedal mounting plate, ribbed dark-grey rubber floor mat + aluminum front threshold strip,
      and wide square BRAKE + tall narrow brushed-aluminum GAS pedals.
    """
    clear_scene()
    m_black = make_mat("OutRunMiniBlack", (0.052, 0.055, 0.060), roughness=0.48, metallic=0.10)
    m_side_l = make_mat("OutRunMiniSideL", (0.90, 0.90, 0.90), roughness=0.48, metallic=0.06)
    m_side_r = make_mat("OutRunMiniSideR", (0.90, 0.90, 0.90), roughness=0.48, metallic=0.06)
    m_tmold = make_mat("OutRunBlackTMold", (0.040, 0.043, 0.048), roughness=0.32, metallic=0.08)
    m_topper = make_mat("OutRunMiniTopper", (0.82, 0.14, 0.12), roughness=0.42, metallic=0.05)
    m_bezel = make_mat("OutRunMiniBezel", (0.065, 0.068, 0.074), roughness=0.50, metallic=0.08)
    m_dash = make_mat("OutRunMiniDash", (0.70, 0.72, 0.75), roughness=0.46, metallic=0.18)
    m_dash_lip = make_mat("OutRunDashLip", (0.64, 0.66, 0.70), roughness=0.46, metallic=0.22)
    m_red = make_mat("SegaRed", (0.82, 0.10, 0.10), roughness=0.34, metallic=0.06)
    m_green = make_mat("StartGreen", (0.12, 0.72, 0.22), roughness=0.32, metallic=0.05)
    m_yellow = make_mat("WheelBadge", (0.92, 0.78, 0.12), roughness=0.34, metallic=0.06)
    m_chrome = make_mat("Chrome", (0.78, 0.80, 0.82), roughness=0.24, metallic=0.88)
    m_alu = make_mat("WornAluminum", (0.72, 0.74, 0.77), roughness=0.32, metallic=0.84)
    m_mat = make_mat("RibbedFootMat", (0.18, 0.19, 0.21), roughness=0.72, metallic=0.04)

    w, d, h = 0.550, 0.830, 1.650
    y_back = 0.365
    y_front = -0.465
    span_y = y_back - y_front  # 0.830 m

    def y_at(frac_from_back):
        return y_back - frac_from_back * span_y

    # 1. EXACT 1:1 1986 OutRun Mini side silhouette traced directly from genuine vector art (media_1798692186157_a163d7a9.jpg)!
    # Narrow upper head (~335mm deep at marquee!) with smooth top-to-rear R curve & original BLACK T-molding!
    side_prof = [
        (y_back, 0.0),                  # bottom back (+0.365, 0.000)
        (y_front, 0.0),                 # bottom front foot toe (-0.465, 0.000)
        (y_front, 0.036),               # foot front lip
        (y_at(0.725), 0.145),           # angled foot cheek up to lower coin door (-0.237, 0.145)
        (y_at(0.725), 0.675),           # vertical lower front (-0.237, 0.675)
        (y_at(0.625), 0.745),           # recessed speaker pocket bottom (-0.154, 0.745)
        (y_at(0.625), 0.808),           # recessed speaker pocket top (-0.154, 0.808)
        (y_at(0.788), 0.840),           # protruding CP bottom nose (-0.289, 0.840)
        (y_at(0.788), 0.935),           # protruding CP front lip top (-0.289, 0.935)
        (y_at(0.620), 1.065),           # recessed lower CRT bay (-0.150, 1.065)
        (y_at(0.455), 1.385),           # recessed upper CRT bay (-0.013, 1.385)
        (y_at(0.401), 1.460),           # marquee bottom lip (+0.032, 1.460)
        (y_at(0.411), 1.634),           # marquee top lip (+0.024, 1.634)
        (y_at(0.285), h),               # top flat crest (+0.128, 1.650)
        (y_at(0.169), 1.617),           # smooth top-to-rear R arch 1 (+0.225, 1.617)
        (y_at(0.075), 1.551),           # smooth top-to-rear R arch 2 (+0.303, 1.551)
        (y_at(0.016), 1.452),           # smooth top-to-rear R arch 3 (+0.352, 1.452)
        (y_back, 1.320),                # rear vertical wall top (+0.365, 1.320)
    ]
    for idx_s, sx in enumerate((-w / 2 + 0.013, w / 2 - 0.013)):
        side_mat = m_side_l if idx_s == 0 else m_side_r
        panel = create_prism_x(f"SidePanel_{'L' if idx_s == 0 else 'R'}", 0.026, side_prof, (sx, 0, 0), m_black, bevel=0.0025)
        me = panel.data
        me.materials.append(side_mat)   # index 1: outer genuine 1986 vector side art
        me.materials.append(m_tmold)    # index 2: original 1986 BLACK T-molding along front/top/foot edge!
        uv_layer = me.uv_layers.new(name="UVMap")
        for poly in me.polygons:
            is_outer = (idx_s == 0 and poly.normal.x < -0.92) or (idx_s == 1 and poly.normal.x > 0.92)
            is_inner = (idx_s == 0 and poly.normal.x > 0.92) or (idx_s == 1 and poly.normal.x < -0.92)
            is_tmold_edge = (not is_outer and not is_inner and poly.normal.y < 0.72 and poly.normal.z > -0.75)
            if is_outer:
                poly.material_index = 1
            elif is_tmold_edge:
                poly.material_index = 2
            else:
                poly.material_index = 0
            for loop_idx in poly.loop_indices:
                v = me.vertices[me.loops[loop_idx].vertex_index].co
                u = (y_back - v.y) / span_y if idx_s == 0 else (v.y - y_front) / span_y
                uv_layer.data[loop_idx].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, 1.0 - v.z / h)))

    # 2. Inner core cabinet body + ONE seamless curved extruded roof shell (ZERO stepped joints up close!)
    inner_w = w - 0.052  # Exact inner clear width between SidePanel_L and SidePanel_R
    create_box("MainBackBody", (inner_w, 0.24, 1.32), (0, 0.245, 0.66), m_black)

    # Smooth 16-segment curved roof shell from marquee top (+0.024, 1.634) -> crest (+0.128, 1.650) -> rear (+0.365, 1.320)
    roof_outer = [
        (0.024, 1.634),
        (0.068, 1.644),
        (0.112, 1.649),
        (0.155, 1.646),
        (0.195, 1.634),
        (0.232, 1.614),
        (0.268, 1.586),
        (0.300, 1.552),
        (0.328, 1.508),
        (0.350, 1.454),
        (0.362, 1.390),
        (0.365, 1.320),
    ]
    shell_thick = 0.020
    roof_inner = []
    for i, (ry, rz) in enumerate(roof_outer):
        if i == 0:
            dy, dz = roof_outer[1][0] - ry, roof_outer[1][1] - rz
        elif i == len(roof_outer) - 1:
            dy, dz = ry - roof_outer[i - 1][0], rz - roof_outer[i - 1][1]
        else:
            dy, dz = roof_outer[i + 1][0] - roof_outer[i - 1][0], roof_outer[i + 1][1] - roof_outer[i - 1][1]
        dl = max(1e-6, math.hypot(dy, dz))
        # Inward normal = (-dz/dl, +dy/dl) -> points down/forward toward interior
        iny, inz = -dz / dl, dy / dl
        if inz > 0 and iny > 0:
            iny, inz = -iny, -inz
        roof_inner.append((ry - abs(dz / dl) * shell_thick, rz - abs(dy / dl) * shell_thick))
    roof_prof = roof_outer + list(reversed(roof_inner))
    roof_shell = create_prism_x("OutRunRoofShell", inner_w, roof_prof, (0.0, 0.0, 0.0), m_black)
    for p in roof_shell.data.polygons:
        p.use_smooth = True

    # 3. Precision-fitted recessed 3:1 Marquee housing + black top/bottom metal retainers + underside baffle (NO gaps!)
    # Marquee front edge runs from (+0.032, 1.460) to (+0.024, 1.634): center = (+0.028, 1.547), tilt = +0.046 rad
    marq_tilt = math.atan2(0.008, 0.174)
    create_box("MarqueeBox", (inner_w, 0.130, 0.166), (0, 0.100, 1.547), m_black, rot=(marq_tilt, 0, 0))
    create_box("MarqueeRetainerTop", (inner_w, 0.016, 0.009), (0, 0.027, 1.630), m_black, rot=(marq_tilt, 0, 0))
    create_box("MarqueeRetainerBot", (inner_w, 0.016, 0.009), (0, 0.035, 1.464), m_black, rot=(marq_tilt, 0, 0))
    # Solid under-marquee ceiling baffle closing the underside cleanly from (+0.032, 1.460) back to CRT top (+0.095, 1.410)
    baffle_ang = math.atan2(1.410 - 1.460, 0.095 - 0.032)
    create_box("MarqueeBottomBaffle", (inner_w, 0.110, 0.014), (0, 0.068, 1.438), m_black, rot=(baffle_ang, 0, 0))

    # 4. Recessed tilted CRT bezel housing aligned along (-0.150, 1.065) -> (-0.013, 1.385) (tilted UP toward player: rot_x = -0.36)
    bezel_root = bpy.data.objects.new("CRTBezelRoot", None)
    bpy.context.scene.collection.objects.link(bezel_root)
    bezel_root.location = (0, -0.068, 1.225)
    bezel_root.rotation_euler = (-0.36, 0, 0)

    back_p = create_box("CRTBacking", (inner_w, 0.020, 0.41), (0, 0.026, 0), m_black)
    back_p.parent = bezel_root
    b_top = create_box("BezelTop", (inner_w, 0.028, 0.062), (0, -0.004, 0.178), m_bezel, bevel=0.003)
    b_bot = create_box("BezelBot", (inner_w, 0.028, 0.050), (0, -0.004, -0.175), m_bezel, bevel=0.003)
    b_l = create_box("BezelLeft", (0.054, 0.028, 0.305), (-0.222, -0.004, 0.002), m_bezel, bevel=0.003)
    b_r = create_box("BezelRight", (0.054, 0.028, 0.305), (0.222, -0.004, 0.002), m_bezel, bevel=0.003)
    for bp in (b_top, b_bot, b_l, b_r):
        bp.parent = bezel_root

    # 5. Sculpted silver-grey molded plastic control panel (nose at y = -0.289!) + rounded bullnose lip + red pinstripe + 4 rivets
    dash_tilt = 0.36
    create_box("DashboardUnder", (w - 0.048, 0.185, 0.080), (0, -0.195, 0.880), m_black, bevel=0.005, rot=(dash_tilt, 0, 0))
    dash = create_box("DashboardSlate", (inner_w, 0.185, 0.018), (0, -0.206, 0.938), m_dash, bevel=0.004, rot=(dash_tilt, 0, 0))
    me_ds = dash.data
    uv_ds = me_ds.uv_layers.new(name="UVMap")
    for poly in me_ds.polygons:
        for li in poly.loop_indices:
            v = me_ds.vertices[me_ds.loops[li].vertex_index].co
            u = (v.x + inner_w / 2) / inner_w
            vv = (v.y + 0.0925) / 0.185
            uv_ds.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    # Rounded vertical silver front bullnose face with red horizontal pinstripe & 4 chrome dome rivets!
    create_box("DashFrontLip", (inner_w, 0.024, 0.068), (0, -0.282, 0.884), m_dash_lip, bevel=0.006, rot=(0.08, 0, 0))
    create_box("DashFrontRedLine", (w - 0.056, 0.006, 0.009), (0, -0.294, 0.904), m_red, rot=(0.08, 0, 0))
    for rx in (-0.185, -0.062, 0.062, 0.185):
        create_sphere(f"DashRivet_{rx:.3f}", 0.0055, (rx, -0.294, 0.872), m_chrome, segs=10)

    # Twin left/right 4-slit speaker vents tucked under the overhanging control panel!
    create_box("SpeakerRecess", (w - 0.054, 0.020, 0.072), (0, -0.158, 0.778), m_black)
    for side_x in (-0.145, 0.145):
        for si in range(4):
            create_box(f"SpkSlit_{side_x:.2f}_{si}", (0.095, 0.008, 0.0065), (side_x, -0.170, 0.758 + si * 0.012), m_bezel)

    # Subtle stepped horizontal shelf at top of lower front cabinet
    create_box("LowerFrontShelf", (w - 0.050, 0.090, 0.024), (0, -0.195, 0.710), m_black, bevel=0.003)

    # 6. Center black 3-spoke textured steering wheel (yellow circular Ferrari/Sega emblem!)
    wheel_root = bpy.data.objects.new("OutRunWheelRoot", None)
    bpy.context.scene.collection.objects.link(wheel_root)
    wheel_root.location = (-0.012, -0.296, 1.032)
    wheel_root.rotation_euler = (1.00, 0, 0)

    create_cyl("WheelCol", 0.032, 0.135, (-0.012, -0.224, 0.988), m_black, verts=18, rot=(1.00, 0, 0))
    rim = create_torus_wheel("SteeringWheel", 0.122, 0.019, (0, 0, 0), m_black)
    rim.parent = wheel_root
    hub = create_cyl("WheelHub", 0.042, 0.032, (0, 0, 0), m_black, verts=18)
    hub.parent = wheel_root
    badge = create_cyl("WheelYellowBadge", 0.023, 0.036, (0, 0, 0), m_yellow, verts=18)
    badge.parent = wheel_root
    for idx, a in enumerate([0.0, 2.0944, 4.1888]):
        sp = create_box(
            f"Spoke_{idx}",
            (0.024, 0.114, 0.012),
            (math.sin(a) * 0.056, math.cos(a) * 0.056, 0.0),
            m_black,
            bevel=0.002,
            rot=(0, 0, -a),
        )
        sp.parent = wheel_root

    # Left recessed START pocket + 1 green circular START button
    create_box("StartPocket", (0.072, 0.084, 0.010), (-0.186, -0.236, 0.936), m_alu, bevel=0.002, rot=(dash_tilt, 0, 0))
    sb = create_cyl("StartBtn", 0.0155, 0.010, (-0.186, -0.246, 0.940), m_green, verts=18, rot=(dash_tilt, 0, 0))
    for p in sb.data.polygons:
        p.use_smooth = False

    # Right recessed brushed-silver HI/LO shifter plate + contoured black pear-shaped knob!
    create_box("ShifterPlate", (0.076, 0.124, 0.012), (0.186, -0.222, 0.944), m_alu, bevel=0.002, rot=(dash_tilt, 0, 0))
    create_box("ShifterSlot", (0.014, 0.070, 0.016), (0.186, -0.222, 0.946), m_black, rot=(dash_tilt, 0, 0))
    create_cyl("ShifterRod", 0.0055, 0.078, (0.186, -0.238, 0.984), m_chrome, verts=12, rot=(0.40, 0, 0))
    create_cyl("ShifterKnobStem", 0.012, 0.026, (0.186, -0.254, 1.018), m_black, verts=14, rot=(0.40, 0, 0))
    create_sphere("ShifterKnobBulb", 0.0195, (0.186, -0.262, 1.038), m_black, segs=16)

    # 7. Vertical black lower front panel (y = -0.228) + LEFT-OF-CENTER 2-slot black coin door + BOLTED right pedal mount plate!
    create_box("FrontLowerPanel", (w - 0.048, 0.022, 0.70), (0, -0.228, 0.35), m_black, bevel=0.003)
    cd_x = -0.095
    create_box("CoinDoorUpper", (0.195, 0.024, 0.275), (cd_x, -0.244, 0.525), m_black, bevel=0.005)
    create_box("CoinDoorLower", (0.195, 0.024, 0.215), (cd_x, -0.244, 0.265), m_black, bevel=0.005)
    for ox in (-0.038, 0.038):
        create_box(f"CoinReject_{ox}", (0.024, 0.014, 0.034), (cd_x + ox, -0.260, 0.590), m_red, bevel=0.002)
        create_box(f"CoinRet_{ox}", (0.048, 0.012, 0.056), (cd_x + ox, -0.258, 0.455), m_black, bevel=0.002)
    create_cyl("CoinLockUpper", 0.0075, 0.012, (cd_x + 0.062, -0.258, 0.525), m_chrome, verts=12, rot=(math.pi / 2, 0, 0))
    create_cyl("CoinLockSafe", 0.0075, 0.012, (cd_x + 0.062, -0.258, 0.300), m_chrome, verts=12, rot=(math.pi / 2, 0, 0))

    # Bolted lower-right black pedal mounting plate
    create_box("PedalMountPlate", (0.205, 0.012, 0.135), (0.092, -0.242, 0.155), m_bezel, bevel=0.002)
    for bx in (0.008, 0.092, 0.176):
        for bz in (0.105, 0.205):
            create_cyl(f"PedalBolt_{bx:.3f}_{bz:.3f}", 0.0045, 0.008, (bx, -0.250, bz), m_chrome, verts=8, rot=(math.pi / 2, 0, 0))

    # 8. Ribbed dark-grey rubber foot pedal base + riveted brushed-aluminum front threshold strip!
    pbase = create_box("PedalBase", (inner_w, 0.236, 0.028), (0, -0.340, 0.014), m_mat, bevel=0.002)
    me_pb = pbase.data
    uv_pb = me_pb.uv_layers.new(name="UVMap")
    for poly in me_pb.polygons:
        for li in poly.loop_indices:
            v = me_pb.vertices[me_pb.loops[li].vertex_index].co
            uv_pb.data[li].uv = (max(0.0, min(1.0, (v.x + 0.25) / 0.50)), max(0.0, min(1.0, (v.y + 0.118) / 0.236)))

    create_box("PedalThresholdAlu", (inner_w, 0.028, 0.032), (0, -0.452, 0.016), m_alu, bevel=0.003)

    # Left: wide rectangular brushed-aluminum BRAKE pedal; Right: tall narrow brushed-aluminum GAS pedal!
    create_box("BrakeArm", (0.036, 0.014, 0.110), (0.035, -0.285, 0.088), m_black, rot=(-0.48, 0, 0))
    create_box("BrakePedalAlu", (0.082, 0.012, 0.072), (0.035, -0.312, 0.105), m_alu, bevel=0.003, rot=(-0.48, 0, 0))
    create_box("GasPedalAlu", (0.056, 0.012, 0.195), (0.145, -0.320, 0.105), m_alu, bevel=0.003, rot=(-0.56, 0, 0))
    create_box("GasHingeBlock", (0.064, 0.024, 0.020), (0.145, -0.398, 0.030), m_alu, bevel=0.002)

    export_glb("unit27_outrun.glb")


def _cubic_bezier(p0, p1, p2, p3, steps):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        y = mt**3 * p0[0] + 3 * mt**2 * t * p1[0] + 3 * mt * t**2 * p2[0] + t**3 * p3[0]
        z = mt**3 * p0[1] + 3 * mt**2 * t * p1[1] + 3 * mt * t**2 * p2[1] + t**3 * p3[1]
        pts.append((y, z))
    return pts


def build_pole_position2():
    """#28 Japanese Namco Pole Position II Sit-Down Cockpit (640 x 1640 x 1530 mm),
    sculpted 1:1 to the rectified genuine Namco side silhouette & real cockpit photos:
    - Rich vintage Namco emerald-green lower plinth (0.596 x 1.540 x 0.250 m) + chrome boarding latch
    - Exact Japanese Namco side wing silhouette matching rectified full-bleed pp2_side_left/right.jpg 1:1,
      with ZERO red stripe across the upper joint and ZERO z-fighting along the RED T-molding
    - Flush smooth 24-segment curved off-white FRP front-nose & roof shell (ZERO overhanging lip!)
    - Flush smooth curved smoked-bronze rear canopy (flat-ish top + tight upper-rear fillet + angled rear window)
      down to black rubber seal bar at z=0.65m
    - Flush Blender-UV-mapped angled rear tail apron (z=0.28..0.64m)
    - Sculpted interior framed through the authentic wide doorway: warm vermilion-red ribbed dashboard,
      brushed-aluminum 3-spoke perforated wheel, angled grey knee shroud + twin speakers,
      light-grey footwell + cashbox + 2 aluminum pedals, red vinyl bucket seat + bolsters,
      and left amber-knob HI/LO floor shifter!
    """
    clear_scene()
    m_white = make_mat("NamcoWhite", (0.86, 0.855, 0.825), roughness=0.46, metallic=0.03)
    m_side_l = make_mat("PPSideArtL", (0.88, 0.875, 0.845), roughness=0.44, metallic=0.03)
    m_side_r = make_mat("PPSideArtR", (0.88, 0.875, 0.845), roughness=0.44, metallic=0.03)
    m_tail = make_mat("PPTailNamco", (0.88, 0.875, 0.845), roughness=0.44, metallic=0.03)
    m_green = make_mat("NamcoGreen", (0.11, 0.40, 0.19), roughness=0.46, metallic=0.04)
    m_floor_green = make_mat("NamcoFloorGreen", (0.032, 0.140, 0.064), roughness=0.80, metallic=0.02)
    m_red = make_mat("NamcoRed", (0.76, 0.08, 0.06), roughness=0.36, metallic=0.05)
    m_seat = make_mat("NamcoSeatVinyl", (0.64, 0.06, 0.06), roughness=0.44, metallic=0.02)
    m_seat_stitch = make_mat("NamcoSeatStitch", (0.34, 0.025, 0.025), roughness=0.52, metallic=0.02)
    m_foot_grey = make_mat("FootwellGrey", (0.48, 0.50, 0.52), roughness=0.50, metallic=0.18)
    m_dark = make_mat("CockpitDark", (0.058, 0.062, 0.068), roughness=0.54, metallic=0.18)
    m_smoke = make_mat("SmokedCanopyGlass", (0.05, 0.035, 0.028), roughness=0.20, metallic=0.04, alpha=0.76)
    m_chrome = make_mat("Chrome", (0.82, 0.84, 0.86), roughness=0.20, metallic=0.90)
    m_alu = make_mat("WheelAlu", (0.76, 0.78, 0.80), roughness=0.26, metallic=0.86)
    m_amber = make_mat("ShifterAmber", (0.34, 0.15, 0.06), roughness=0.22, metallic=0.04)
    m_shifter_plate = make_mat("PPShifterPlate", (0.78, 0.80, 0.82), roughness=0.34, metallic=0.55)
    m_spk_grille = make_mat("PPSpeakerGrille", (0.68, 0.70, 0.72), roughness=0.38, metallic=0.65)
    m_bench_grey = make_mat("SeatBenchGrey", (0.58, 0.60, 0.62), roughness=0.48, metallic=0.14)

    w, d, h = 0.640, 1.640, 1.415
    half_d = d / 2.0  # 0.820m

    # 1. Recessed vintage Namco emerald-green lower plinth base (290mm at doorway, rear cheek dips to 220mm over rear corner!):
    create_box("GreenPlinth", (w - 0.032, 1.372, 0.285), (0, 0.126, 0.1425), m_green, bevel=0.005)
    create_box("PlinthLatchL", (0.010, 0.068, 0.088), (-(w - 0.030) / 2, 0.18, 0.155), m_chrome, bevel=0.002)
    create_box("PlinthLatchR", (0.010, 0.068, 0.088), ((w - 0.030) / 2, 0.18, 0.155), m_chrome, bevel=0.002)

    # 2. Exact tall-back, sleek-sloping-nose Japanese Namco silhouette (matching media_1798640824803_cbbe376f.jpg & c231439f.jpg!):
    front_arch = _cubic_bezier((0.82, 1.07), (0.82, 1.20), (0.50, 1.355), (0.16, 1.400), 16)
    rear_top = _cubic_bezier((0.16, 1.400), (-0.06, 1.415), (-0.24, 1.415), (-0.36, 1.400), 10)
    rear_bend = _cubic_bezier((-0.36, 1.400), (-0.42, 1.390), (-0.45, 1.335), (-0.48, 1.255), 8)
    # Doorway curves (smooth R-fillets, sill top slopes UPWARD toward the back beside the seat!)
    door_top_front = _cubic_bezier((0.16, 1.265), (0.28, 1.250), (0.32, 1.210), (0.32, 1.145), 6)
    door_front_knee = _cubic_bezier((0.30, 0.680), (0.28, 0.640), (0.29, 0.600), (0.32, 0.550), 5)
    door_front_bot = _cubic_bezier((0.39, 0.415), (0.415, 0.375), (0.415, 0.350), (0.410, 0.315), 5)
    door_top_rear = _cubic_bezier((-0.33, 1.185), (-0.31, 1.275), (-0.18, 1.290), (0.16, 1.265), 8)
    # Front sill nose rounds cleanly at (-0.02, 0.42), then top edge rises UPWARD toward the rear (-0.34, 0.56 -> -0.39, 0.72)!
    door_sill_nose = _cubic_bezier((-0.02, 0.390), (-0.02, 0.418), (-0.036, 0.428), (-0.070, 0.438), 6)
    door_sill_back = _cubic_bezier((-0.26, 0.510), (-0.350, 0.548), (-0.395, 0.605), (-0.395, 0.700), 8)

    front_wing = (
        [(0.82, 0.288)]
        + front_arch
        + door_top_front
        + door_front_knee
        + door_front_bot
        + [(0.41, 0.288)]
    )
    # Exact horizontal bottom edge beside seat (-0.02, 0.288) -> (-0.56, 0.288),
    # then steeply UP-BACK at ~45 deg to raised rear tail corner (-0.76, 0.490)!
    rear_wing = (
        [(-0.02, 0.288)]
        + door_sill_nose
        + door_sill_back
        + door_top_rear
        + rear_top
        + rear_bend[1:]
        + [(-0.64, 0.860), (-0.76, 0.490), (-0.56, 0.288)]
    )

    for idx_s, sx in enumerate((-w / 2 + 0.015, w / 2 - 0.015)):
        side_mat = m_side_l if idx_s == 0 else m_side_r
        for p_name, prof in ((f"FrontWing_{idx_s}", front_wing), (f"RearWing_{idx_s}", rear_wing)):
            wing = create_prism_x(p_name, 0.030, prof, (sx, 0, 0), m_red, bevel=0.002)
            me = wing.data
            me.materials.append(side_mat)
            me.materials.append(m_white)
            uv_layer = me.uv_layers.new(name="UVMap")
            for poly in me.polygons:
                # Strict >0.97 normal threshold so ALL 45-deg bevel faces get clean continuous RED T-molding (ZERO white dashed artifacts!)
                is_outer = (idx_s == 0 and poly.normal.x < -0.97) or (idx_s == 1 and poly.normal.x > 0.97)
                is_inner = (idx_s == 0 and poly.normal.x > 0.97) or (idx_s == 1 and poly.normal.x < -0.97)
                cent = poly.center
                is_joint = (abs(cent.y - 0.16) < 0.012 and cent.z > 1.20)
                is_plinth_bottom = (poly.normal.z < -0.55 and cent.z < 0.28 and cent.y > -0.74)
                if is_outer:
                    poly.material_index = 1
                elif is_inner or is_joint or is_plinth_bottom:
                    poly.material_index = 2
                else:
                    poly.material_index = 0
                for loop_idx in poly.loop_indices:
                    v = me.vertices[me.loops[loop_idx].vertex_index].co
                    u = (half_d - v.y) / d if idx_s == 0 else (v.y + half_d) / d
                    uv_layer.data[loop_idx].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, 1.0 - (v.z - 0.22) / (h - 0.22))))

        bx_out = -(w / 2 + 0.001) if idx_s == 0 else (w / 2 + 0.001)
        for by, bz in ((0.76, 0.320), (0.61, 0.320), (0.47, 0.320), (-0.09, 0.320), (-0.50, 0.320)):
            create_cyl(f"SideBolt_{idx_s}_{by:.2f}", 0.006, 0.004, (bx_out, by, bz), m_chrome, verts=10, rot=(0, math.pi / 2, 0))

    # 3. Continuous FLUSH curved off-white FRP front-nose & roof shell
    roof_curve = [(y - 0.002, z - 0.003) for (y, z) in (front_arch + rear_top[1:-1])]
    nose_outer = [(0.818, 0.288)] + roof_curve
    nose_inner = [(y + 0.004, z - 0.034) for (y, z) in reversed(roof_curve)] + [(0.775, 0.288)]
    nose_shell = create_prism_x("OuterNoseRoofShell", w - 0.048, nose_outer + nose_inner, (0, 0, 0), m_white, bevel=0.001)
    for p in nose_shell.data.polygons:
        p.use_smooth = True
    for li in range(5):
        create_box(f"NoseVent_{li}", (0.36, 0.010, 0.010), (0, 0.818, 0.44 + li * 0.025), m_dark)

    # 4. Crisp FLAT-FACED smoked-bronze rear canopy matching raised rear tail (z=0.860..1.40m, flush seal bar!)
    canopy_pts = [(-0.32, 1.405), (-0.36, 1.400)] + [(y + 0.002, z - 0.002) for (y, z) in rear_bend[1:]] + [(-0.64, 0.860)]
    canopy_inner = [(y + 0.012, z - 0.010) for (y, z) in reversed(canopy_pts)]
    canopy = create_prism_x("SmokedCanopyShell", w - 0.048, canopy_pts + canopy_inner, (0, 0, 0), m_smoke, bevel=0.001)
    for p in canopy.data.polygons:
        p.use_smooth = True
    create_box("CanopyTopSeamBar", (w - 0.048, 0.024, 0.018), (0, -0.325, 1.400), m_dark, bevel=0.002)
    # Tucked cleanly flush inside the rear side wing edges (ZERO black bar poking out the back!)
    create_box("CanopyBottomSeal", (w - 0.056, 0.026, 0.024), (0, -0.635, 0.860), m_dark, bevel=0.002)

    # 5. RAISED CANTILEVERED REAR TAIL APRON (z=0.490..0.855m!) + STEEP ~45-DEG UNDERCUT BELLY (-0.76, 0.490) -> (-0.56, 0.288)!
    tail_prof = [
        (-0.640, 0.855),
        (-0.760, 0.490),
        (-0.700, 0.490),
        (-0.585, 0.855),
    ]
    tail_obj = create_prism_x("RearTailApron", w - 0.046, tail_prof, (0, 0, 0), m_white, bevel=0.002)
    me_t = tail_obj.data
    me_t.materials.append(m_tail)
    uv_t = me_t.uv_layers.new(name="UVMap")
    tw_span = w - 0.046
    for poly in me_t.polygons:
        is_back = poly.normal.y < -0.78
        poly.material_index = 1 if is_back else 0
        for li in poly.loop_indices:
            v = me_t.vertices[me_t.loops[li].vertex_index].co
            u = (v.x + tw_span / 2) / tw_span
            vv = 1.0 - (v.z - 0.490) / (0.855 - 0.490)
            uv_t.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    belly_prof = [
        (-0.760, 0.490),
        (-0.560, 0.288),
        (-0.535, 0.312),
        (-0.700, 0.500),
    ]
    create_prism_x("RearTailUnderbelly", w - 0.046, belly_prof, (0, 0, 0), m_white, bevel=0.002)

    # 6. Recessed Monitor bay (y=0.52 so CRT sits 5cm BEHIND alpha-cutout bezel glass!) & SCULPTED RED FRP DASHBOARD
    create_box("MonitorBayBack", (w - 0.064, 0.08, 0.40), (0, 0.520, 1.045), m_dark, bevel=0.005)
    create_box("MonitorBayTop", (w - 0.064, 0.14, 0.020), (0, 0.460, 1.240), m_dark)
    create_box("MonitorBayBot", (w - 0.064, 0.14, 0.020), (0, 0.460, 0.850), m_dark)
    create_box("DashTopRail", (w - 0.064, 0.032, 0.020), (0, 0.385, 0.842), m_red, bevel=0.004)
    for sx in (-0.21, 0.0, 0.21):
        create_cyl(f"DashRailScrew_{sx}", 0.004, 0.008, (sx, 0.368, 0.842), m_dark, verts=8, rot=(math.pi / 2, 0, 0))
    create_box("RedDashCore", (w - 0.064, 0.14, 0.230), (0, 0.420, 0.720), m_red, bevel=0.012)
    create_box("RedDashCheekL", (0.195, 0.075, 0.220), (-0.185, 0.352, 0.720), m_red, bevel=0.014)
    create_box("RedDashCheekR", (0.135, 0.075, 0.220), (0.215, 0.352, 0.720), m_red, bevel=0.014)
    create_box("RedDashTopLip", (w - 0.072, 0.055, 0.024), (0, 0.358, 0.820), m_red, bevel=0.008)
    create_box("RedDashBotLip", (w - 0.072, 0.055, 0.024), (0, 0.358, 0.620), m_red, bevel=0.008)
    for ri in range(5):
        rz = 0.660 + ri * 0.030
        create_box(f"DashRedRibL_{ri}", (0.068, 0.018, 0.010), (-0.045, 0.354, rz), m_red, bevel=0.003)
        create_box(f"DashRedRibR_{ri}", (0.068, 0.018, 0.010), (0.115, 0.354, rz), m_red, bevel=0.003)
    create_box("DashCoin", (0.125, 0.022, 0.140), (-0.185, 0.315, 0.720), m_dark, bevel=0.004)
    create_box("DashCoinSlot", (0.012, 0.028, 0.036), (-0.165, 0.308, 0.742), m_chrome, bevel=0.002)
    create_cyl("DashCoinLock", 0.010, 0.018, (-0.145, 0.306, 0.684), m_chrome, verts=12, rot=(math.pi / 2, 0, 0))
    create_box("DashVentR", (0.066, 0.020, 0.145), (0.205, 0.315, 0.720), m_dark, bevel=0.004)

    # 7. Angled light-grey under-dash knee panel + footwell + 2 aluminum pedals + DARK FOREST-GREEN RUBBER FLOOR MAT
    create_box("UnderDashKneeShroud", (w - 0.068, 0.20, 0.022), (0, 0.455, 0.560), m_foot_grey, bevel=0.004, rot=(-0.48, 0, 0))
    for si in range(6):
        create_box(f"UnderDashVentSlit_{si}", (0.095 - abs(si - 2.5) * 0.010, 0.006, 0.005), (0.085, 0.440 + si * 0.007, 0.550 + si * 0.004), m_dark, rot=(-0.48, 0, 0))
    create_box("UnderDashFootwell", (w - 0.064, 0.16, 0.34), (0, 0.490, 0.390), m_foot_grey, bevel=0.006, rot=(-0.08, 0, 0))
    create_box("FootCashboxDoor", (0.168, 0.014, 0.170), (-0.140, 0.406, 0.385), m_foot_grey, bevel=0.003, rot=(-0.08, 0, 0))
    create_cyl("FootCashboxLock", 0.009, 0.014, (-0.140, 0.396, 0.440), m_chrome, verts=12, rot=(math.pi / 2 - 0.08, 0, 0))
    create_box("FootPedalPlate", (0.215, 0.014, 0.175), (0.105, 0.406, 0.385), m_foot_grey, bevel=0.003, rot=(-0.08, 0, 0))
    create_box("PPBrakeArm", (0.018, 0.014, 0.115), (0.045, 0.375, 0.385), m_dark, rot=(-0.42, 0, 0))
    create_box("PPBrakePedal", (0.070, 0.012, 0.068), (0.045, 0.338, 0.338), m_alu, bevel=0.002, rot=(-0.55, 0, 0))
    create_box("PPGasArm", (0.018, 0.014, 0.115), (0.150, 0.375, 0.385), m_dark, rot=(-0.42, 0, 0))
    create_box("PPGasPedal", (0.050, 0.012, 0.115), (0.150, 0.336, 0.342), m_alu, bevel=0.002, rot=(-0.55, 0, 0))
    create_box("CockpitFloorMat", (w - 0.064, 0.80, 0.018), (0, 0.12, 0.288), m_floor_green)

    # 8. Authentic Namco Ø285mm 3-spoke brushed-aluminum steering wheel (aligned to driver centerline x=+0.048, inverted-Y spokes!)
    pp_wheel_root = bpy.data.objects.new("PPWheelRoot", None)
    bpy.context.scene.collection.objects.link(pp_wheel_root)
    pp_wheel_root.location = (0.048, 0.252, 0.728)
    pp_wheel_root.rotation_euler = (1.35, 0, 0)

    create_cyl("PPWheelCol", 0.028, 0.12, (0.048, 0.308, 0.722), m_dark, verts=16, rot=(1.35, 0, 0))
    rim = create_torus_wheel("PPWheelRim", 0.142, 0.019, (0, 0, 0), m_dark)
    rim.parent = pp_wheel_root
    hub = create_cyl("PPWheelHub", 0.038, 0.032, (0, 0, 0), m_alu, verts=20)
    hub.parent = pp_wheel_root
    for bx, by in ((0.0, 0.0), (0.0, 0.019), (-0.016, -0.010), (0.016, -0.010)):
        bh = create_cyl(f"HubBolt_{bx:.3f}_{by:.3f}", 0.0062, 0.035, (bx, by, 0.0), m_dark, verts=10)
        bh.parent = pp_wheel_root
    for idx, a in enumerate([1.15, 3.14, 5.13]):
        sp = create_box(
            f"PPSpoke_{idx}",
            (0.030, 0.132, 0.007),
            (math.sin(a) * 0.066, math.cos(a) * 0.066, 0.0),
            m_alu,
            bevel=0.001,
            rot=(0, 0, -a),
        )
        sp.parent = pp_wheel_root
        for hr, hrad in ((0.056, 0.0095), (0.084, 0.0075), (0.108, 0.0055)):
            hl = create_cyl(
                f"PPSpokeHole_{idx}_{hr:.3f}",
                hrad,
                0.010,
                (math.sin(a) * hr, math.cos(a) * hr, 0.0),
                m_dark,
                verts=12,
            )
            hl.parent = pp_wheel_root

    # 9. AUTHENTIC WALL-TO-WALL LIGHT-GREY BENCH DECK (ZERO poke-through under rear undercut!) + SLANTED REAR BULKHEAD + SMOOTH CUSHIONS
    # Lower structural box ends cleanly at y=-0.52 (100% inside plinth/undercut — ZERO grey poking out the back!)
    create_box("SeatBenchBase", (w - 0.060, 0.50, 0.145), (0, -0.27, 0.358), m_bench_grey, bevel=0.003)
    # Thin full-depth top deck slab extending cleanly to -0.65 at z=0.415..0.435 (above the rear undercut!)
    create_box("SeatBenchTopDeck", (w - 0.060, 0.63, 0.025), (0, -0.335, 0.422), m_bench_grey, bevel=0.003)
    # Ribbed dark-grey kick-mat & chrome threshold strip right under the front edge of the bench deck
    create_box("SeatFrontKickPlate", (w - 0.064, 0.012, 0.135), (0, -0.018, 0.358), m_dark)
    create_box("SeatFloorThreshold", (w - 0.064, 0.026, 0.012), (0, 0.004, 0.295), m_chrome, bevel=0.002)
    # Slanted wall-to-wall light-grey rear bulkhead rising behind bench up to black canopy bar (z=0.80m)
    create_box("SeatBackBulkhead", (w - 0.060, 0.040, 0.400), (0, -0.575, 0.610), m_bench_grey, bevel=0.004, rot=(0.28, 0, 0))

    # Smooth plump crimson-red vinyl seat cushion (clean bevel=0.014 — ZERO pinched double-step flange!)
    create_box("SeatCushion", (0.39, 0.43, 0.072), (0.075, -0.25, 0.470), m_seat, bevel=0.014)
    # Tall plush crimson-red backrest cushion mounted flush on the slanted grey bulkhead + 3 subtle dark-crimson stitch seams!
    create_box("SeatBackrest", (0.39, 0.080, 0.385), (0.075, -0.515, 0.620), m_seat, bevel=0.015, rot=(0.28, 0, 0))
    for sx_st in (-0.015, 0.075, 0.165):
        create_box(f"SeatStitch_{sx_st:.3f}", (0.0025, 0.003, 0.34), (sx_st, -0.474, 0.620), m_seat_stitch, rot=(0.28, 0, 0))

    # Vertical perforated silver-grey metal speaker grille on LEFT side of slanted grey rear bulkhead
    spk_g = create_box("RearSpeakerGrille", (0.072, 0.008, 0.185), (-0.215, -0.550, 0.630), m_spk_grille, bevel=0.001, rot=(0.28, 0, 0))
    me_sg = spk_g.data
    uv_sg = me_sg.uv_layers.new(name="UVMap")
    for poly in me_sg.polygons:
        for li in poly.loop_indices:
            v = me_sg.vertices[me_sg.loops[li].vertex_index].co
            u = (v.x + 0.036) / 0.072
            vv = 1.0 - (v.z + 0.0925) / 0.185
            uv_sg.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))

    # Flush-mounted chrome LOW / HIGH shifter gate plate directly on the flat left side of SeatBenchTopDeck!
    s_plate = create_box("ShifterGatePlate", (0.078, 0.120, 0.008), (-0.215, -0.14, 0.438), m_shifter_plate, bevel=0.001)
    me_sp = s_plate.data
    uv_sp = me_sp.uv_layers.new(name="UVMap")
    for poly in me_sp.polygons:
        for li in poly.loop_indices:
            v = me_sp.vertices[me_sp.loops[li].vertex_index].co
            u = (v.x + 0.039) / 0.078
            vv = 1.0 - (v.y + 0.060) / 0.120
            uv_sp.data[li].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, vv)))
    create_cyl("FloorShifterRod", 0.006, 0.070, (-0.215, -0.138, 0.472), m_chrome, verts=12, rot=(0.12, 0, 0))
    create_cyl("FloorShifterKnobStem", 0.013, 0.026, (-0.215, -0.134, 0.509), m_amber, verts=16, r2=0.019, rot=(0.12, 0, 0))
    create_sphere("FloorShifterKnobTop", 0.0195, (-0.215, -0.132, 0.525), m_amber, segs=16)
    create_cyl("FloorShifterNamcoBadge", 0.0125, 0.004, (-0.215, -0.131, 0.543), m_red, verts=16, rot=(0.12, 0, 0))

    export_glb("unit28_pole_position2.glb")


def create_detailed_ucc_can(prefix, loc, rot, m_label, m_alu, m_tab, m_hole, opened=False):
    """Build a photorealistic 1986 250ml steel beverage can (Ø53 x 133 mm) with:
    - Seam-split monotonic 360-deg UV body cylinder (ZERO side/back UV smear!)
    - True revolved tapered neck + raised double-seam crimped aluminum top rim + sunken recessed lid floor
    - 3D stamped aluminum pull-tab ring + rivet boss + scored teardrop opening (or deep black opened hole if opened=True!)
    - Crimped metallic bottom rim.
    """
    root = bpy.data.objects.new(f"{prefix}_Root", None)
    bpy.context.scene.collection.objects.link(root)
    root.location = loc
    root.rotation_euler = rot

    segs = 28
    can_r = 0.0265
    can_hh = 0.0630  # label body spans z = -0.0630 .. +0.0630

    # 1. Seam-split monotonic 360-deg UV label cylinder
    verts = []
    faces = []
    for k in range(segs + 1):
        ang = -math.pi + (k / float(segs)) * math.tau
        vx = can_r * math.sin(ang)
        vy = -can_r * math.cos(ang)
        verts.append((vx, vy, -can_hh))
        verts.append((vx, vy, +can_hh))
    for k in range(segs):
        b0, t0 = 2 * k, 2 * k + 1
        b1, t1 = 2 * (k + 1), 2 * (k + 1) + 1
        faces.append((b0, b1, t1, t0))

    mesh_can = bpy.data.meshes.new(prefix)
    mesh_can.from_pydata(verts, [], faces)
    mesh_can.update()
    uv_c = mesh_can.uv_layers.new(name="UVMap")
    for k, poly in enumerate(mesh_can.polygons):
        u0 = k / float(segs)
        u1 = (k + 1) / float(segs)
        uvs = [(u0, 1.0), (u1, 1.0), (u1, 0.0), (u0, 0.0)]
        for li, uv in zip(poly.loop_indices, uvs):
            uv_c.data[li].uv = uv
        poly.use_smooth = True
    obj_can = bpy.data.objects.new(prefix, mesh_can)
    bpy.context.scene.collection.objects.link(obj_can)
    obj_can.data.materials.append(m_label)
    obj_can.parent = root

    # 2. True revolved crimped aluminum top rim + sunken recessed lid floor (matches media_1798699591272_dcf2a645.jpg!)
    top_prof = [
        (0.0265, 0.0628),   # top of label body
        (0.0254, 0.0652),   # slight neck-in taper
        (0.0262, 0.0668),   # outer crimped double-seam lip
        (0.0255, 0.0680),   # top crest of aluminum rim
        (0.0242, 0.0678),   # inner edge of rim lip
        (0.0234, 0.0640),   # steep drop into sunken lid countersink
        (0.0205, 0.0636),   # countersink groove
        (0.0185, 0.0642),   # slightly raised inner lid deck
        (0.0008, 0.0642),   # lid center
    ]
    n_p = len(top_prof)
    t_verts = []
    t_faces = []
    for k in range(segs):
        ang = (k / float(segs)) * math.tau
        ca, sa = math.cos(ang), math.sin(ang)
        for r, z in top_prof:
            t_verts.append((r * ca, r * sa, z))
    for k in range(segs):
        k2 = (k + 1) % segs
        for i in range(n_p - 1):
            t_faces.append((k * n_p + i, k2 * n_p + i, k2 * n_p + i + 1, k * n_p + i + 1))
    mesh_top = bpy.data.meshes.new(f"{prefix}_TopRim")
    mesh_top.from_pydata(t_verts, [], t_faces)
    mesh_top.update()
    for p in mesh_top.polygons:
        p.use_smooth = True
    obj_top = bpy.data.objects.new(f"{prefix}_TopRim", mesh_top)
    bpy.context.scene.collection.objects.link(obj_top)
    obj_top.data.materials.append(m_alu)
    obj_top.parent = root

    # 3. Bottom crimped aluminum rim
    bot_rim = create_cyl(f"{prefix}_BotRim", 0.0262, 0.005, (0, 0, -0.0645), m_alu, verts=24)
    bot_rim.parent = root

    # 4. 3D Pull-Tab assembly sitting inside the sunken lid (z = 0.0648)
    lid_z = 0.0646
    # Center rivet boss
    rivet = create_cyl(f"{prefix}_Rivet", 0.0022, 0.0014, (0, 0.0015, lid_z + 0.0004), m_tab, verts=12)
    rivet.parent = root
    # Pull-tab oval ring (tilted slightly up on opened cans!)
    tab_tilt = 0.22 if opened else 0.0
    tab_ring = create_torus_wheel(f"{prefix}_TabRing", 0.0062, 0.0013, (0, 0.0085, lid_z + (0.0018 if opened else 0.0007)), m_tab, rot=(tab_tilt, 0, 0))
    tab_ring.scale = (0.85, 1.18, 0.65)
    tab_ring.parent = root
    tab_bridge = create_box(f"{prefix}_TabBridge", (0.0085, 0.0095, 0.0012), (0, 0.0010, lid_z + 0.0006), m_tab, rot=(tab_tilt * 0.5, 0, 0))
    tab_bridge.parent = root

    if opened:
        # True deep matte-black OPENED drinking hole on front side (-Y) of the sunken lid!
        hole = create_cyl(f"{prefix}_OpenHole", 0.0074, 0.0016, (0, -0.0082, lid_z + 0.0001), m_hole, verts=18)
        hole.scale = (0.92, 1.18, 1.0)
        hole.parent = root
    else:
        # Subtle stamped teardrop score-line ring on unopened showcase cans
        score = create_torus_wheel(f"{prefix}_ScoreRing", 0.0072, 0.0006, (0, -0.0080, lid_z + 0.0002), m_alu)
        score.scale = (0.90, 1.15, 0.5)
        score.parent = root

    return root


def build_ucc_vending():
    """Authentic 1987 Actively-Operating Slim 4-Column UCC Coffee Vending Machine (460 x 480 x 1750 mm):
    - Exact sRGB-matched UCC crimson enamel (#BC1E1A -> linear 0.503, 0.013, 0.010) & warm white (#ECE8DF -> linear 0.840, 0.807, 0.738)
    - Continuous 3-zone chassis (Red lower / Wrap-around White middle band / Red upper) for ZERO front-to-side seams!
    - True HOLLOW recessed backlit white glass showcase bay with ceiling fluorescent tube bar
    - 4 real 250ml tall cylindrical cans (Ø53 x 133 mm) with SEAM-SPLIT monotonic 360-deg UVs (ZERO wrap smear on sides/back!)
    - Recessed black push-button selection bay with 4 backlit rectangular buttons
    - Brushed-silver coin mechanism bar with 3D coin slot, return lever, and glowing green operating lamp
    - Middle white door with lower-left recessed coin return pocket & right-side chrome cylinder keylock
    - True recessed black rectangular pickup chute cavity + lower cooling vent louvers + SANYO nameplate.
    Front is -Y in Blender (= +Z in Three.js).
    """
    clear_scene()
    m_red = make_mat("UCCRed", (0.503, 0.013, 0.010), roughness=0.44, metallic=0.10)
    m_white = make_mat("UCCOffWhite", (0.840, 0.807, 0.738), roughness=0.46, metallic=0.06)
    m_showcase = make_mat("ShowcaseWhite", (0.91, 0.90, 0.88), roughness=0.52, metallic=0.02)
    m_lamp = make_mat("ShowcaseLamp", (0.98, 0.96, 0.90), roughness=0.25, metallic=0.0)
    m_led = make_mat("OperatingLED", (0.12, 0.82, 0.32), roughness=0.22, metallic=0.0)
    m_dark = make_mat("VendingDark", (0.045, 0.048, 0.054), roughness=0.60, metallic=0.14)
    m_chute_black = make_mat("ChuteBlack", (0.014, 0.015, 0.017), roughness=0.82, metallic=0.04)
    m_silver = make_mat("CoinBarSilver", (0.68, 0.70, 0.73), roughness=0.34, metallic=0.72)
    m_chrome = make_mat("ChromeTrim", (0.80, 0.82, 0.85), roughness=0.24, metallic=0.88)
    m_glass = make_mat("ShowcaseGlass", (0.90, 0.95, 0.96), roughness=0.18, metallic=0.0, alpha=0.12)
    m_can_dummy = make_mat("CanLabelMat", (0.85, 0.85, 0.85), roughness=0.28, metallic=0.34)

    w, d, h = 0.46, 0.48, 1.75
    hy = d / 2.0  # 0.24

    # 4 short dark leveling feet at base (z = 0..0.03)
    for sx in (-0.18, 0.18):
        for sy in (-0.19, 0.19):
            create_cyl(f"Foot_{sx}_{sy}", 0.018, 0.030, (sx, sy, 0.015), m_dark, verts=12)

    # 1. Rear main 3-zone cabinet chassis (y = -0.10 .. +0.24) — crisp flat-shaded sheet metal (ZERO bevel banding!)
    create_box("RearChassisBot", (w, 0.34, 0.39), (0, 0.07, 0.03 + 0.195), m_red)
    create_box("RearChassisMid", (w, 0.34, 0.50), (0, 0.07, 0.67), m_white)
    create_box("RearChassisTop", (w, 0.34, 0.83), (0, 0.07, 0.92 + 0.415), m_red)

    # 2. Lower front red base (z = 0.03 .. 0.42, y = -0.24 .. -0.10) with TRUE 5-walled MATTE-BLACK pickup chute cavity!
    create_box("LowerBaseBot", (w, 0.14, 0.12), (0, -0.17, 0.09), m_red)
    create_box("LowerBaseTop", (w, 0.14, 0.11), (0, -0.17, 0.365), m_red)
    create_box("LowerBaseL", (0.135, 0.14, 0.16), (-0.1625, -0.17, 0.23), m_red)
    create_box("LowerBaseR", (0.135, 0.14, 0.16), (0.1625, -0.17, 0.23), m_red)
    # Complete 5-walled deep matte-black pickup chute interior (ZERO red visible inside the opening!)
    create_box("ChuteBack", (0.192, 0.012, 0.162), (0, -0.112, 0.23), m_chute_black)
    create_box("ChuteInnerL", (0.010, 0.136, 0.162), (-0.092, -0.174, 0.23), m_chute_black)
    create_box("ChuteInnerR", (0.010, 0.136, 0.162), (0.092, -0.174, 0.23), m_chute_black)
    create_box("ChuteInnerT", (0.192, 0.136, 0.010), (0, -0.174, 0.305), m_chute_black)
    create_box("ChuteInnerB", (0.192, 0.136, 0.010), (0, -0.174, 0.155), m_chute_black)
    create_box("ChuteRimT", (0.21, 0.024, 0.016), (0, -hy - 0.002, 0.312), m_dark, bevel=0.002)
    create_box("ChuteRimB", (0.21, 0.024, 0.016), (0, -hy - 0.002, 0.148), m_dark, bevel=0.002)
    create_box("ChuteRimL", (0.016, 0.024, 0.175), (-0.098, -hy - 0.002, 0.23), m_dark, bevel=0.002)
    create_box("ChuteRimR", (0.016, 0.024, 0.175), (0.098, -hy - 0.002, 0.23), m_dark, bevel=0.002)
    create_box("ChuteFlap", (0.174, 0.010, 0.115), (0, -0.185, 0.245), m_chute_black, rot=(0.20, 0, 0))
    # Bottom dark horizontal cooling vent louvers (z = 0.05..0.10) + tiny silver SANYO badge
    for vi in range(4):
        create_box(f"Vent_{vi}", (0.34, 0.012, 0.008), (0, -hy - 0.001, 0.052 + vi * 0.014), m_dark)
    create_box("SanyoBadge", (0.052, 0.006, 0.012), (0.145, -hy - 0.002, 0.114), m_chrome)

    # 3. Middle vintage off-white front door (z = 0.42 .. 0.92, y = -0.24 .. -0.10) + coin return pocket + keylock
    create_box("MidWhiteDoor", (w, 0.14, 0.50), (0, -0.17, 0.67), m_white)
    # Lower-left recessed black coin return box
    create_box("CoinReturnRim", (0.078, 0.018, 0.078), (-0.138, -hy - 0.004, 0.505), m_dark, bevel=0.003)
    create_box("CoinReturnHole", (0.058, 0.010, 0.056), (-0.138, -hy - 0.010, 0.505), m_dark)
    # Right-side chrome cylinder door keylock
    create_cyl("DoorKeyLock", 0.011, 0.010, (0.178, -hy - 0.003, 0.725), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
    create_cyl("DoorKeySlot", 0.005, 0.012, (0.178, -hy - 0.004, 0.725), m_dark, verts=10, rot=(math.pi / 2, 0, 0))

    # 4. Brushed-silver coin mechanism bar (z = 0.92 .. 0.99, y = -0.24 .. -0.10)
    create_box("CoinBarFrame", (w - 0.024, 0.14, 0.070), (0, -0.17, 0.955), m_silver, bevel=0.002)
    create_box("CoinBarTrimL", (0.014, 0.14, 0.070), (-w / 2 + 0.007, -0.17, 0.955), m_red)
    create_box("CoinBarTrimR", (0.014, 0.14, 0.070), (w / 2 - 0.007, -0.17, 0.955), m_red)
    create_cyl("CoinSlotRing", 0.016, 0.008, (-0.105, -hy - 0.003, 0.956), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
    create_box("CoinSlotVert", (0.005, 0.012, 0.022), (-0.105, -hy - 0.005, 0.956), m_dark)
    create_cyl("CoinReturnKnob", 0.015, 0.010, (-0.032, -hy - 0.004, 0.954), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))
    create_box("CoinReturnLever", (0.032, 0.016, 0.008), (-0.032, -hy - 0.009, 0.954), m_chrome, bevel=0.002, rot=(0, 0.42, 0))
    create_box("CoinBarPlateR", (0.092, 0.008, 0.030), (0.068, -hy - 0.003, 0.955), m_dark, bevel=0.002)
    # Glowing green 1987 operating status lamp ("販売中")
    create_cyl("OperatingLED", 0.007, 0.008, (0.158, -hy - 0.004, 0.955), m_led, verts=12, rot=(math.pi / 2, 0, 0))

    # 5. Matte-black selector button bay (z = 0.99 .. 1.12, y = -0.24 .. -0.10) + 4 backlit rectangular buttons
    create_box("ButtonBay", (w - 0.024, 0.14, 0.130), (0, -0.17, 1.055), m_dark, bevel=0.002)
    create_box("ButtonBayTrimL", (0.014, 0.14, 0.130), (-w / 2 + 0.007, -0.17, 1.055), m_red)
    create_box("ButtonBayTrimR", (0.014, 0.14, 0.130), (w / 2 - 0.007, -0.17, 1.055), m_red)

    # 6. TRUE HOLLOW RECESSED BACKLIT WHITE SHOWCASE BAY (z = 1.12 .. 1.38, y = -0.24 .. -0.10)
    create_box("ShowcaseShelf", (w - 0.032, 0.14, 0.014), (0, -0.17, 1.127), m_showcase)
    create_box("ShowcaseBackWall", (w - 0.032, 0.012, 0.26), (0, -0.106, 1.25), m_showcase)
    create_box("ShowcaseSideL", (0.010, 0.135, 0.25), (-w / 2 + 0.025, -0.172, 1.25), m_showcase)
    create_box("ShowcaseSideR", (0.010, 0.135, 0.25), (w / 2 - 0.025, -0.172, 1.25), m_showcase)
    create_cyl("ShowcaseLamp", 0.011, w - 0.08, (0, -0.175, 1.372), m_lamp, verts=12, rot=(0, math.pi / 2, 0))
    create_box("ShowcasePillarL", (0.024, 0.14, 0.26), (-w / 2 + 0.012, -0.17, 1.25), m_red, bevel=0.002)
    create_box("ShowcasePillarR", (0.024, 0.14, 0.26), (w / 2 - 0.012, -0.17, 1.25), m_red, bevel=0.002)
    # Brushed-chrome slim inner window trim framing the entire upper display (z = 1.12..1.72)
    create_box("WinTrimL", (0.008, 0.012, 0.60), (-w / 2 + 0.026, -hy - 0.002, 1.42), m_chrome)
    create_box("WinTrimR", (0.008, 0.012, 0.60), (w / 2 - 0.026, -hy - 0.002, 1.42), m_chrome)
    create_box("WinTrimT", (w - 0.044, 0.012, 0.008), (0, -hy - 0.002, 1.72), m_chrome)
    create_box("WinTrimB", (w - 0.044, 0.012, 0.008), (0, -hy - 0.002, 1.12), m_chrome)

    # 7. Upper red marquee header box (z = 1.38 .. 1.75, y = -0.24 .. -0.10) — flat shaded (ZERO banding!)
    create_box("UpperHeaderBox", (w, 0.14, 0.37), (0, -0.17, 1.565), m_red)

    # 8. 4 REAL 1986 UCC 250ml TALL STEEL CANS (Ø53 x 133 mm) with 3D RECESSED CRIMPED ALUMINUM PULL-TAB LIDS!
    m_can_alu = make_mat("CanTopAlu", (0.80, 0.82, 0.85), roughness=0.22, metallic=0.90)
    m_can_tab = make_mat("CanPullTab", (0.86, 0.88, 0.90), roughness=0.18, metallic=0.92)
    for i in range(4):
        cx = -0.135 + i * 0.090
        cy = -0.178
        cz = 1.134 + 0.133 / 2.0

        create_detailed_ucc_can(
            f"Can_{i}",
            (cx, cy, cz),
            (0.0, 0.0, 0.0),
            m_can_dummy,
            m_can_alu,
            m_can_tab,
            m_chute_black,
            opened=False,
        )

        # Backlit rectangular selector button with clean planar front UVs for real drink label!
        m_btn_i = make_mat(f"UCCBtnMat_{i}", (0.86, 0.84, 0.78), roughness=0.32, metallic=0.05)
        btn = create_box(f"SelBtn_{i}", (0.050, 0.016, 0.070), (cx, -hy - 0.004, 1.058), m_btn_i, bevel=0.002)
        me_b = btn.data
        uv_b = me_b.uv_layers.new(name="UVMap")
        for poly in me_b.polygons:
            poly.use_smooth = False
            for li in poly.loop_indices:
                v = me_b.vertices[me_b.loops[li].vertex_index].co
                ub = (v.x + 0.025) / 0.050
                vb = 1.0 - (v.z + 0.035) / 0.070
                uv_b.data[li].uv = (max(0.0, min(1.0, ub)), max(0.0, min(1.0, vb)))

    # Low-glare front showcase glass pane sitting cleanly at y = -0.236 in front of the 4 cans
    create_box("ShowcaseGlass", (w - 0.056, 0.004, 0.252), (0, -hy + 0.004, 1.25), m_glass)

    # Force flat shading on all rectangular painted/metal sheet boxes so ZERO gradient banding appears across faces!
    smooth_prefixes = ("Can_", "ShowcaseLamp", "OperatingLED", "Foot_", "DoorKey", "CoinSlotRing", "CoinReturnKnob")
    for obj in bpy.context.scene.objects:
        if obj.type == "MESH" and not obj.name.startswith(smooth_prefixes):
            for p in obj.data.polygons:
                p.use_smooth = False

    export_glb("ucc_vending.glb")


def build_coin_changer():
    """Authentic 1980s GLORY ER-40 slim floor-standing coin changer (380 x 350 x 1500 mm),
    matching real front/side/back photos (off-white shell, black vertical front rails,
    dark charcoal top header, silver door with vertical red+grey stripe, black coin cup).
    Front is -Y in Blender (= +Z in Three.js).
    """
    clear_scene()
    m_white = make_mat("GloryOffWhite", (0.90, 0.89, 0.85), roughness=0.38, metallic=0.10)
    m_black = make_mat("GloryBlack", (0.06, 0.065, 0.07), roughness=0.45, metallic=0.18)
    m_chrome = make_mat("Chrome", (0.88, 0.90, 0.92), roughness=0.14, metallic=0.96)

    w, d, h = 0.38, 0.35, 1.50

    # Thin black base plate + cream-white lower front kick step
    create_box("BasePlate", (w + 0.025, d + 0.025, 0.020), (0, 0, 0.010), m_black, bevel=0.003)
    create_box("KickStep", (w, d, 0.055), (0, 0, 0.0475), m_white, bevel=0.004)
    # Main sleek off-white steel tower (0.075 .. 1.472)
    create_box("TowerBody", (w, d, 1.397), (0, 0, 0.7735), m_white, bevel=0.005)
    # Top cream-white overhanging cap
    create_box("TopCap", (w + 0.008, d + 0.008, 0.028), (0, 0, 1.486), m_white, bevel=0.004)
    # Iconic black vertical side-frame trim strips along left & right front edges
    for sx in (-w / 2 + 0.006, w / 2 - 0.006):
        create_box(f"FrontTrim_{sx}", (0.016, 0.022, 1.40), (sx, -d / 2 + 0.004, 0.7735), m_black, bevel=0.002)

    # 3D Protruding front hardware matched 1:1 to createGloryER40FrontTexture()!
    # 1. Protruding rectangular BLACK coin dispense cup (center-mid of silver door, z = 0.56)
    create_box("CoinCup", (0.105, 0.056, 0.088), (-0.012, -d / 2 - 0.030, 0.565), m_black, bevel=0.004)
    # 2. Recessed black 1000-yen bill acceptor slot (upper-right on red+grey stripe, z = 0.80)
    create_box("BillSlotBox", (0.092, 0.018, 0.064), (0.088, -d / 2 - 0.011, 0.805), m_black, bevel=0.002)
    create_box("BillLip", (0.068, 0.010, 0.008), (0.088, -d / 2 - 0.021, 0.795), m_chrome, bevel=0.001)
    # 3. Chrome cylinder door keylock (mid-left of silver door, z = 0.72)
    create_cyl("DoorLock", 0.013, 0.016, (-0.135, -d / 2 - 0.008, 0.720), m_chrome, verts=14, rot=(math.pi / 2, 0, 0))
    # 4. Upper-left chrome circular coin-return knob (z = 1.16)
    create_cyl("ReturnKnob", 0.017, 0.018, (-0.135, -d / 2 - 0.010, 1.165), m_chrome, verts=16, rot=(math.pi / 2, 0, 0))

    export_glb("coin_changer.glb")


def build_trash_bin():
    """Blue rectangular tapered plastic trash bin (350 x 320 x 700 mm)."""
    clear_scene()
    m_blue = make_mat("TrashBlue", (0.10, 0.56, 0.84), roughness=0.40, metallic=0.02)
    m_dark = make_mat("BinInterior", (0.05, 0.22, 0.34), roughness=0.68, metallic=0.0)

    w, d, h = 0.35, 0.32, 0.70

    mesh = bpy.data.meshes.new("TrashBinBody")
    obj = bpy.data.objects.new("TrashBinBody", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        if v.co.z < 0:
            v.co.x *= w * 0.82
            v.co.y *= d * 0.82
            v.co.z = 0.0
        else:
            v.co.x *= w * 0.96
            v.co.y *= d * 0.96
            v.co.z = h - 0.025
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.012, segments=2, affect="EDGES", clamp_overlap=True)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(m_blue)
    for p in obj.data.polygons:
        p.use_smooth = True

    create_box("TopRim", (w, d, 0.035), (0, 0, h - 0.0175), m_blue, bevel=0.008)
    create_box("InnerWell", (w - 0.045, d - 0.045, 0.04), (0, 0, h - 0.015), m_dark)

    export_glb("trash_bin.glb")


def build_poly_bucket():
    """Authentic 1980s Japanese 12L Light-Grey Polypropylene Bucket (Ø335 x 335 x H222 mm),
    matching media_1798691605377_67efffb4.jpg (used as an empty-can trash bucket beside #UC):
    - True HOLLOW revolved tapered polypropylene body (outer rim Ø335mm, bottom Ø242mm, H222mm)
      with thick rolled upper lip rim & slightly recessed base foot ring
    - Left & right molded handle ear lugs + thick curved light-grey polypropylene bail handle
      hanging naturally down across the front rim
    - 2 subtle empty 250ml cans resting angled inside the hollow bucket bottom!
    Front is -Y in Blender (= +Z in Three.js).
    """
    clear_scene()
    m_poly = make_mat("PolyGrey", (0.52, 0.53, 0.51), roughness=0.38, metallic=0.02)
    m_poly_handle = make_mat("PolyHandleGrey", (0.48, 0.49, 0.47), roughness=0.40, metallic=0.02)
    m_can_red = make_mat("EmptyCanRed", (0.50, 0.03, 0.025), roughness=0.30, metallic=0.40)
    m_can_blue = make_mat("EmptyCanBlue", (0.08, 0.14, 0.36), roughness=0.30, metallic=0.40)
    m_alu = make_mat("EmptyCanAlu", (0.76, 0.78, 0.80), roughness=0.26, metallic=0.86)

    # 1. Revolved hollow bucket profile (radius, z) from inner bottom center -> outer wall -> rolled lip -> inner wall
    profile_rz = [
        (0.002, 0.006),
        (0.114, 0.006),
        (0.121, 0.000),   # bottom outer foot ring
        (0.124, 0.012),
        (0.155, 0.204),   # tapered outer wall
        (0.1675, 0.210),  # rolled thick rim outer underside
        (0.1675, 0.220),  # rolled rim outer edge (Ø335mm!)
        (0.161, 0.222),   # rolled rim top crest (H222mm!)
        (0.152, 0.220),   # inner rim lip
        (0.148, 0.206),
        (0.114, 0.014),   # tapered inner wall
        (0.002, 0.014),   # inner bottom center
    ]
    segs = 40
    verts = []
    faces = []
    n_p = len(profile_rz)
    for k in range(segs):
        ang = (k / float(segs)) * math.tau
        ca, sa = math.cos(ang), math.sin(ang)
        for r, z in profile_rz:
            verts.append((r * ca, r * sa, z))
    for k in range(segs):
        k2 = (k + 1) % segs
        for i in range(n_p - 1):
            a = k * n_p + i
            b = k2 * n_p + i
            c = k2 * n_p + (i + 1)
            d = k * n_p + (i + 1)
            faces.append((a, b, c, d))

    mesh_b = bpy.data.meshes.new("PolyBucketBody")
    mesh_b.from_pydata(verts, [], faces)
    mesh_b.update()
    for p in mesh_b.polygons:
        p.use_smooth = True
    obj_b = bpy.data.objects.new("PolyBucketBody", mesh_b)
    bpy.context.scene.collection.objects.link(obj_b)
    obj_b.data.materials.append(m_poly)

    # 2. Left & right molded ear lugs just under the upper rim (x = ±0.166, z = 0.204)
    for sx in (-1, 1):
        create_box(f"BucketEar_{sx}", (0.016, 0.024, 0.026), (sx * 0.166, 0.0, 0.204), m_poly, bevel=0.003)

    # 3. Thick curved polypropylene bail handle hanging naturally down along the front (-Y) side!
    # Swept tube along a semicircular arc from (-0.172, 0, 0.204) down to (0, -0.156, 0.048) to (+0.172, 0, 0.204)
    h_segs = 28
    ring_segs = 10
    h_verts = []
    h_faces = []
    arc_pts = []
    for i in range(h_segs + 1):
        t = (i / float(h_segs)) * math.pi  # 0 (+X) -> pi/2 (front bottom) -> pi (-X)
        px = math.cos(t) * 0.172
        # Slightly wider/flatter grip in the middle of the handle
        py = -math.sin(t) * 0.160
        pz = 0.204 - math.sin(t) * 0.154
        arc_pts.append((px, py, pz))

    for i, (px, py, pz) in enumerate(arc_pts):
        if i == 0:
            tx, ty, tz = arc_pts[1][0] - px, arc_pts[1][1] - py, arc_pts[1][2] - pz
        elif i == h_segs:
            tx, ty, tz = px - arc_pts[i - 1][0], py - arc_pts[i - 1][1], pz - arc_pts[i - 1][2]
        else:
            tx = arc_pts[i + 1][0] - arc_pts[i - 1][0]
            ty = arc_pts[i + 1][1] - arc_pts[i - 1][1]
            tz = arc_pts[i + 1][2] - arc_pts[i - 1][2]
        tl = max(1e-6, math.sqrt(tx * tx + ty * ty + tz * tz))
        tx, ty, tz = tx / tl, ty / tl, tz / tl
        # Radial outward vector roughly (px, py, 0)
        rx, ry, rz = px, py, 0.0
        rl = max(1e-6, math.sqrt(rx * rx + ry * ry))
        rx, ry = rx / rl, ry / rl
        # Binormal = T x R
        bx = ty * rz - tz * ry
        by = tz * rx - tx * rz
        bz = tx * ry - ty * rx
        bl = max(1e-6, math.sqrt(bx * bx + by * by + bz * bz))
        bx, by, bz = bx / bl, by / bl, bz / bl
        # Re-orthogonalize N = B x T
        nx = by * tz - bz * ty
        ny = bz * tx - bx * tz
        nz = bx * ty - by * tx
        # Thicker ergonomic grip near the middle (sin(t) near 1)
        t_mid = math.sin((i / float(h_segs)) * math.pi)
        rad_a = 0.0055 + 0.0035 * t_mid
        rad_b = 0.0075 + 0.0055 * t_mid
        for j in range(ring_segs):
            a = (j / float(ring_segs)) * math.tau
            ca, sa = math.cos(a), math.sin(a)
            vx = px + nx * (ca * rad_a) + bx * (sa * rad_b)
            vy = py + ny * (ca * rad_a) + by * (sa * rad_b)
            vz = pz + nz * (ca * rad_a) + bz * (sa * rad_b)
            h_verts.append((vx, vy, vz))

    for i in range(h_segs):
        for j in range(ring_segs):
            j2 = (j + 1) % ring_segs
            a = i * ring_segs + j
            b = i * ring_segs + j2
            c = (i + 1) * ring_segs + j2
            d = (i + 1) * ring_segs + j
            h_faces.append((a, b, c, d))

    mesh_h = bpy.data.meshes.new("PolyBucketHandle")
    mesh_h.from_pydata(h_verts, [], h_faces)
    mesh_h.update()
    for p in mesh_h.polygons:
        p.use_smooth = True
    obj_h = bpy.data.objects.new("PolyBucketHandle", mesh_h)
    bpy.context.scene.collection.objects.link(obj_h)
    obj_h.data.materials.append(m_poly_handle)

    # 4. 2 REAL OPENED 1986 UCC CANS resting inside the hollow grey bucket (matching media_1798699709173_62e896df.jpg!):
    # - BucketCan_0 (UCC Coffee): standing upright near left-center bottom with opened pull-tab & black drinking hole facing up!
    # - BucketCan_1 (UCC Ramunade): lying diagonally on its side against the right inner wall!
    m_hole_blk = make_mat("OpenedCanHoleBlack", (0.012, 0.012, 0.014), roughness=0.88, metallic=0.02)
    m_tab_alu = make_mat("BucketCanTab", (0.84, 0.86, 0.88), roughness=0.20, metallic=0.90)
    create_detailed_ucc_can(
        "BucketCan_0",
        (-0.042, 0.010, 0.082),
        (0.06, -0.05, 0.35),
        m_can_red,
        m_alu,
        m_tab_alu,
        m_hole_blk,
        opened=True,
    )
    create_detailed_ucc_can(
        "BucketCan_1",
        (0.046, -0.012, 0.066),
        (1.24, 0.22, -0.68),
        m_can_blue,
        m_alu,
        m_tab_alu,
        m_hole_blk,
        opened=True,
    )

    export_glb("poly_bucket.glb")


def build_round_stool():
    """Classic Japanese black-vinyl round steel-pipe stacking stool (round_stool_black_pipe.jpg).
    Diameter ~320 mm, height 440 mm, silver tubular legs + black rubber foot caps.
    """
    clear_scene()
    m_black = make_mat("BlackVinyl", (0.08, 0.085, 0.09), roughness=0.42, metallic=0.05)
    m_silver = make_mat("PipeSilver", (0.76, 0.78, 0.81), roughness=0.22, metallic=0.88)
    m_rubber = make_mat("BlackRubber", (0.04, 0.04, 0.045), roughness=0.82, metallic=0.0)

    # Outer silver seat rim ring
    create_torus_wheel("SeatRim", 0.155, 0.012, (0, 0, 0.422), m_silver)
    # Domed black vinyl round seat cushion
    create_cyl("SeatBase", 0.150, 0.030, (0, 0, 0.428), m_black, verts=28, r2=0.140)

    # 4 slightly splayed silver tubular steel legs + black rubber foot caps
    splay = 0.075
    for idx in range(4):
        ang = math.pi / 4 + idx * (math.pi / 2)
        ux, uy = math.cos(ang), math.sin(ang)
        # Upper curved shoulder connector from seat rim to leg top
        create_cyl(
            f"Shoulder_{idx}",
            0.011,
            0.065,
            (ux * 0.155, uy * 0.155, 0.402),
            m_silver,
            verts=12,
            rot=(-uy * 0.6, ux * 0.6, 0),
        )
        # Main vertical-splayed pipe leg
        create_cyl(
            f"PipeLeg_{idx}",
            0.011,
            0.39,
            (ux * 0.175, uy * 0.175, 0.205),
            m_silver,
            verts=12,
            rot=(uy * splay, -ux * splay, 0),
        )
        # Black rubber foot cap
        create_cyl(
            f"Cap_{idx}",
            0.013,
            0.028,
            (ux * 0.188, uy * 0.188, 0.014),
            m_rubber,
            verts=12,
        )

    export_glb("round_stool.glb")


def build_stainless_ashtray():
    """Classic Showa spun stainless-steel stackable ashtray (ashtray_stainless_showa.jpg).
    Wide flat rim (r=64mm), sloped dish well (r=34mm), 3 pressed cigarette grooves at 120 deg.
    """
    clear_scene()
    m_steel = make_mat("SpunStainless", (0.82, 0.84, 0.86), roughness=0.20, metallic=0.96)

    mesh = bpy.data.meshes.new("StainlessAshtray")
    obj = bpy.data.objects.new("StainlessAshtray", mesh)
    bpy.context.scene.collection.objects.link(obj)
    bm = bmesh.new()

    segs = 36
    # Cross-section (radius, z) from center bottom -> inner wall -> wide flat rim -> outer underside
    ring_profile = [
        (0.002, 0.002),  # inner floor center
        (0.032, 0.002),  # inner floor edge
        (0.036, 0.006),  # inner lower curve
        (0.043, 0.017),  # inner dish lip
        (0.064, 0.019),  # outer wide rim top
        (0.065, 0.017),  # outer rolled edge
        (0.044, 0.014),  # underside rim
        (0.035, 0.000),  # outer bottom base edge
        (0.002, 0.000),  # outer bottom center
    ]

    rings = []
    for r, z in ring_profile:
        ring = []
        for s in range(segs):
            ang = (s / segs) * math.tau
            # Indent 3 cigarette rest grooves at 0, 120, 240 deg on the wide rim (r >= 0.042, z >= 0.016)
            dz = 0.0
            if r >= 0.042 and z >= 0.015:
                for g_ang in (0.0, math.tau / 3.0, 2.0 * math.tau / 3.0):
                    diff = abs((ang - g_ang + math.pi) % math.tau - math.pi)
                    if diff < 0.14:
                        dz = -0.0045 * math.cos((diff / 0.14) * (math.pi / 2.0))
            ring.append(bm.verts.new((math.cos(ang) * r, math.sin(ang) * r, z + dz)))
        rings.append(ring)

    for ri in range(len(rings) - 1):
        r0 = rings[ri]
        r1 = rings[ri + 1]
        for s in range(segs):
            sn = (s + 1) % segs
            bm.faces.new([r0[s], r0[sn], r1[sn], r1[s]])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(m_steel)
    for p in obj.data.polygons:
        p.use_smooth = True

    export_glb("ashtray_stainless.glb")


if __name__ == "__main__":
    build_arcade_stool()
    build_round_stool()
    build_stainless_ashtray()
    build_table_cabinet(silver=False)
    build_salamander_gx587()
    build_bubblebobble_cabinet()
    build_taito_wood_base()
    build_sega_gardia_cabinet()
    build_tehkan_wc_cabinet()
    build_sega_fz_cabinet()
    build_red_tent()
    build_outrun_upright()
    build_pole_position2()
    build_ucc_vending()
    build_coin_changer()
    build_trash_bin()
    print("All 9 upgraded Phase 2 hero GLB assets built successfully!")
