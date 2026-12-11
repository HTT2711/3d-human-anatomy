"""Tạo bộ xương chuẩn Master_Armature (1.75m) và vỏ cơ thể vo_co_the_ kèm animation thở."""

import math
import os
import bpy
from mathutils import Vector

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_BLEND_PATH = os.path.join(BASE_DIR, "source-blend", "master_rig.blend")
CUSTOM_GLB_PATH = os.path.join(BASE_DIR, "source-blend", "custom_body.glb")
CUSTOM_HEART_PATH = os.path.join(BASE_DIR, "source-blend", "custom_heart.glb")

TARGET_HEIGHT = 1.75
TARGET_FACES = 45000


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def enable_rigify():
    try:
        bpy.ops.preferences.addon_enable(module="rigify")
    except Exception as exc:
        print(f"[Cảnh báo] Không thể bật Rigify: {exc}")


def import_and_normalize_custom_body():
    """Nhập custom_body.glb, hợp nhất lưới, chuẩn hóa 1.75m và tối ưu đa giác."""
    bpy.ops.import_scene.gltf(filepath=CUSTOM_GLB_PATH)

    mesh_objs = [o for o in bpy.data.objects if o.type == "MESH"]
    if not mesh_objs:
        raise RuntimeError("Không tìm thấy mesh nào trong custom_body.glb")

    bpy.ops.object.select_all(action="DESELECT")
    for o in mesh_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objs[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")

    for o in list(bpy.data.objects):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)

    bpy.ops.object.select_all(action="DESELECT")
    for o in mesh_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = mesh_objs[0]
    if len(mesh_objs) > 1:
        bpy.ops.object.join()

    obj = bpy.context.active_object
    obj.name = "vo_co_the_than_hinh"
    obj.data.name = "vo_co_the_than_hinh_mesh"

    obj.data.materials.clear()
    mat = bpy.data.materials.new(name="Mat_VoCoThe_Hologram")
    mat.use_nodes = True
    obj.data.materials.append(mat)

    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    bbox = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    zs = [v.z for v in bbox]
    scale_factor = TARGET_HEIGHT / max(max(zs) - min(zs), 0.001)
    obj.scale = tuple(s * scale_factor for s in obj.scale)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bbox2 = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    cx = (min(v.x for v in bbox2) + max(v.x for v in bbox2)) * 0.5
    cy = (min(v.y for v in bbox2) + max(v.y for v in bbox2)) * 0.5
    min_z = min(v.z for v in bbox2)
    obj.location = (obj.location.x - cx, obj.location.y - cy, obj.location.z - min_z)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)

    # Dùng Voxel Remesh 2.2mm để loại bỏ mặt lưới ẩn bên trong mà vẫn tách kẽ ngón
    remesh = obj.modifiers.new(name="VoxelRemesh", type="REMESH")
    remesh.mode = "VOXEL"
    remesh.voxel_size = 0.0022
    remesh.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=remesh.name)

    poly_count = len(obj.data.polygons)
    if poly_count > TARGET_FACES:
        decimate = obj.modifiers.new(name="Decimate", type="DECIMATE")
        decimate.ratio = TARGET_FACES / float(poly_count)
        bpy.ops.object.modifier_apply(modifier=decimate.name)

    smooth = obj.modifiers.new(name="Smooth", type="SMOOTH")
    smooth.factor = 0.25
    smooth.iterations = 1
    bpy.ops.object.modifier_apply(modifier=smooth.name)

    for poly in obj.data.polygons:
        poly.use_smooth = True

    bbox3 = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    span_x = max(v.x for v in bbox3) - min(v.x for v in bbox3)
    return obj, span_x > 1.25


def create_master_armature(is_t_pose=False):
    """Tạo bộ xương Master_Armature cao 1.75m khớp tư thế T-pose hoặc A-pose."""
    arm_data = bpy.data.armatures.new("Master_Armature_Data")
    arm_obj = bpy.data.objects.new("Master_Armature", arm_data)
    bpy.context.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")

    edit_bones = arm_data.edit_bones

    def add_bone(name, head, tail, parent=None, connect=False):
        b = edit_bones.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent:
            b.parent = parent
            b.use_connect = connect
        return b

    root = add_bone("root", (0.0, 0.0, 0.0), (0.0, 0.15, 0.0))
    pelvis = add_bone("pelvis", (0.0, 0.0, 0.90), (0.0, 0.0, 1.02), root)
    spine_01 = add_bone("spine_01", (0.0, 0.0, 1.02), (0.0, 0.0, 1.16), pelvis, True)
    spine_02 = add_bone("spine_02", (0.0, 0.0, 1.16), (0.0, 0.0, 1.32), spine_01, True)
    chest = add_bone("chest", (0.0, 0.0, 1.32), (0.0, 0.0, 1.47), spine_02, True)
    neck = add_bone("neck", (0.0, 0.0, 1.47), (0.0, 0.0, 1.56), chest, True)
    add_bone("head", (0.0, 0.0, 1.56), (0.0, 0.0, 1.75), neck, True)

    for side, sign in [("L", 1.0), ("R", -1.0)]:
        if is_t_pose:
            clavicle = add_bone(f"clavicle_{side}", (0.03 * sign, 0.0, 1.41), (0.18 * sign, 0.0, 1.41), chest)
            upper_arm = add_bone(f"upper_arm_{side}", (0.18 * sign, 0.0, 1.41), (0.47 * sign, 0.0, 1.40), clavicle, True)
            forearm = add_bone(f"forearm_{side}", (0.47 * sign, 0.0, 1.40), (0.73 * sign, 0.0, 1.39), upper_arm, True)
            add_bone(f"hand_{side}", (0.73 * sign, 0.0, 1.39), (0.89 * sign, 0.0, 1.39), forearm, True)
        else:
            clavicle = add_bone(f"clavicle_{side}", (0.03 * sign, 0.0, 1.43), (0.18 * sign, 0.0, 1.42), chest)
            upper_arm = add_bone(f"upper_arm_{side}", (0.18 * sign, 0.0, 1.42), (0.22 * sign, 0.0, 1.15), clavicle, True)
            forearm = add_bone(f"forearm_{side}", (0.22 * sign, 0.0, 1.15), (0.24 * sign, -0.02, 0.89), upper_arm, True)
            add_bone(f"hand_{side}", (0.24 * sign, -0.02, 0.89), (0.25 * sign, -0.03, 0.74), forearm, True)

        thigh = add_bone(f"thigh_{side}", (0.10 * sign, 0.0, 0.90), (0.10 * sign, 0.0, 0.49), pelvis)
        shin = add_bone(f"shin_{side}", (0.10 * sign, 0.0, 0.49), (0.10 * sign, 0.01, 0.08), thigh, True)
        add_bone(f"foot_{side}", (0.10 * sign, 0.01, 0.08), (0.10 * sign, -0.10, 0.0), shin, True)

    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def sculpt_eye_contours(obj):
    """Nặn nhẹ mắt lồi tự nhiên ngay trên bề mặt lưới tại hốc mắt (Z ≈ 1.625m)."""
    rx, rz = 0.017, 0.011
    eye_z, eye_x, bulge_depth = 1.625, 0.029, 0.006

    for v in obj.data.vertices:
        if v.co.y > -0.05 or abs(v.co.z - eye_z) > rz:
            continue
        for sign in (1.0, -1.0):
            dx = (v.co.x - sign * eye_x) / rx
            dz = (v.co.z - eye_z) / rz
            d2 = dx * dx + dz * dz
            if d2 < 1.0:
                weight = math.cos(math.sqrt(d2) * math.pi * 0.5)
                v.co.y -= bulge_depth * (weight * weight)

    obj.data.update()


def refine_toes(obj):
    """Thu gọn chiều dài ngón chân cho cân đối tỷ lệ người 1.75m."""
    toe_start_y = -0.090
    for v in obj.data.vertices:
        if v.co.z < 0.055 and v.co.y < toe_start_y:
            v.co.y = toe_start_y + (v.co.y - toe_start_y) * 0.62

    obj.data.update()


def create_material(name, rgba, roughness=0.28, clearcoat=0.85):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = clearcoat
            bsdf.inputs["Coat Roughness"].default_value = 0.15
    return mat


def add_tube_curve(name, points, radius, mat, arm_obj, bone_name="chest"):
    curve_data = bpy.data.curves.new(f"{name}_curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 6
    spline = curve_data.splines.new("NURBS")
    spline.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        spline.points[i].co = (pt[0], pt[1], pt[2], 1.0)
    spline.use_endpoint_u = True
    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    bind_to_bone(obj, arm_obj, bone_name)
    return obj


def bind_to_bone(obj, arm_obj, bone_name):
    vg = obj.vertex_groups.new(name=bone_name)
    vg.add([v.index for v in obj.data.vertices], 1.0, "REPLACE")
    obj.parent = arm_obj
    arm_mod = obj.modifiers.new(name="Armature", type="ARMATURE")
    arm_mod.object = arm_obj


def import_custom_heart(arm_obj):
    """Nhập custom_heart.glb, chuẩn hóa kích thước 13.5cm, đặt giữa hai lá phổi và nén texture nhẹ."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=CUSTOM_HEART_PATH)
    imported = [o for o in bpy.data.objects if o not in before]

    meshes = [o for o in imported if o.type == "MESH"]
    if not meshes:
        raise RuntimeError("Không tìm thấy mesh nào trong custom_heart.glb")

    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")

    for o in imported:
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)

    if len(meshes) > 1:
        bpy.ops.object.select_all(action="DESELECT")
        for o in meshes:
            o.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.join()

    heart = bpy.context.active_object
    heart.name = "tim_buong_tim"
    heart.data.name = "tim_buong_tim_mesh"

    bbox = [heart.matrix_world @ Vector(c) for c in heart.bound_box]
    zs = [v.z for v in bbox]
    target_heart_height = 0.135
    scale_factor = target_heart_height / max(max(zs) - min(zs), 0.001)
    heart.scale = tuple(s * scale_factor for s in heart.scale)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    heart.location = (0.016, -0.025, 1.305)
    for p in heart.data.polygons:
        p.use_smooth = True

    # Giảm kích thước texture nếu quá lớn (> 512px) để file .glb luôn < 2.5MB
    for mat in heart.data.materials:
        if not mat or not mat.use_nodes:
            continue
        for node in mat.node_tree.nodes:
            if node.type == "TEX_IMAGE" and node.image:
                w, h = node.image.size
                if w > 512 or h > 512:
                    node.image.scale(512, 512)
                    node.image.pack()

    bind_to_bone(heart, arm_obj, "chest")
    return heart


def create_heart_and_lungs(arm_obj):
    """Dựng tim (dùng custom_heart.glb nếu có) và phổi, khí quản, cơ hoành (hohap_)."""
    mat_heart = create_material("Mat_Tim_Co", (0.58, 0.07, 0.10, 1.0), 0.25, 0.92)
    mat_auricle = create_material("Mat_Tim_TamNhi", (0.48, 0.06, 0.11, 1.0), 0.28, 0.85)
    mat_aorta = create_material("Mat_Tim_DongMach", (0.76, 0.11, 0.13, 1.0), 0.26, 0.88)
    mat_vein = create_material("Mat_Tim_TinhMach", (0.14, 0.27, 0.58, 1.0), 0.30, 0.80)
    mat_coronary = create_material("Mat_Tim_MachVanh", (0.85, 0.18, 0.16, 1.0), 0.22, 0.90)
    mat_lung = create_material("Mat_HoHap_Phoi", (0.84, 0.44, 0.47, 1.0), 0.48, 0.35)
    mat_trachea = create_material("Mat_HoHap_KhiQuan", (0.82, 0.85, 0.88, 1.0), 0.38, 0.30)
    mat_diaphragm = create_material("Mat_HoHap_CoHoanh", (0.64, 0.19, 0.21, 1.0), 0.45, 0.30)

    if os.path.exists(CUSTOM_HEART_PATH):
        import_custom_heart(arm_obj)
    else:
        # 1. Tim 4 buồng hợp nhất từ tâm thất trái/phải + 2 tiểu nhĩ + rãnh liên thất + mạch vành
        mball = bpy.data.metaballs.new("tim_meta")
        mball.resolution = 0.0045
        mball.render_resolution = 0.0045
        mball.threshold = 0.55
        meta_obj = bpy.data.objects.new("tim_meta_obj", mball)
        bpy.context.collection.objects.link(meta_obj)

        def add_heart_lobe(co, radius, scale):
            el = mball.elements.new(type="ELLIPSOID")
            el.co = co
            el.radius = radius
            el.size_x, el.size_y, el.size_z = scale

        add_heart_lobe((0.028, -0.036, 1.275), 0.028, (0.95, 0.88, 1.35))
        add_heart_lobe((0.042, -0.042, 1.248), 0.018, (0.78, 0.78, 1.15))
        add_heart_lobe((-0.002, -0.038, 1.288), 0.027, (0.98, 0.90, 1.18))
        add_heart_lobe((0.024, -0.012, 1.322), 0.022, (0.92, 0.85, 0.90))
        add_heart_lobe((-0.012, -0.022, 1.322), 0.023, (0.95, 0.90, 0.95))

        bpy.ops.object.select_all(action="DESELECT")
        meta_obj.select_set(True)
        bpy.context.view_layer.objects.active = meta_obj
        bpy.ops.object.convert(target="MESH")
        heart = bpy.context.active_object
        heart.name = "tim_buong_tim"

        smooth_h = heart.modifiers.new(name="Smooth", type="SMOOTH")
        smooth_h.factor = 0.45
        smooth_h.iterations = 3
        bpy.ops.object.modifier_apply(modifier=smooth_h.name)

        for v in heart.data.vertices:
            groove_dist = abs((v.co.x - 0.012) - (1.285 - v.co.z) * 0.35)
            if groove_dist < 0.007 and v.co.y < -0.028:
                v.co.y += 0.0035 * (1.0 - groove_dist / 0.007)
        heart.data.update()
        for p in heart.data.polygons:
            p.use_smooth = True
        heart.data.materials.append(mat_heart)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.012, location=(-0.014, -0.036, 1.330))
        auricle = bpy.context.active_object
        auricle.scale = (1.1, 0.8, 0.85)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        for p in auricle.data.polygons:
            p.use_smooth = True
        auricle.data.materials.append(mat_auricle)

        coronary = add_tube_curve(
            "tim_mach_vanh_tmp",
            [(0.010, -0.048, 1.318), (0.014, -0.056, 1.292), (0.024, -0.054, 1.265), (0.036, -0.048, 1.244)],
            0.0024,
            mat_coronary,
            arm_obj,
        )
        coronary_branch = add_tube_curve(
            "tim_mach_vanh_nhanh_tmp",
            [(0.014, -0.056, 1.292), (0.028, -0.052, 1.280), (0.040, -0.044, 1.268)],
            0.0017,
            mat_coronary,
            arm_obj,
        )

        bpy.ops.object.select_all(action="DESELECT")
        for part in (heart, auricle, coronary, coronary_branch):
            part.select_set(True)
        bpy.context.view_layer.objects.active = heart
        bpy.ops.object.join()
        heart = bpy.context.active_object
        heart.name = "tim_buong_tim"
        bind_to_bone(heart, arm_obj, "chest")

        aorta_main = add_tube_curve(
            "tim_dong_mach_chu",
            [(0.012, -0.028, 1.325), (0.005, -0.032, 1.370), (0.016, -0.010, 1.392), (0.018, 0.024, 1.355), (0.010, 0.028, 1.235)],
            0.0105,
            mat_aorta,
            arm_obj,
        )
        branch1 = add_tube_curve("tim_dm_than_ctd", [(0.007, -0.024, 1.385), (0.002, -0.022, 1.425)], 0.0045, mat_aorta, arm_obj)
        branch2 = add_tube_curve("tim_dm_canh_trai", [(0.013, -0.015, 1.391), (0.015, -0.014, 1.430)], 0.0038, mat_aorta, arm_obj)
        branch3 = add_tube_curve("tim_dm_duoi_don", [(0.018, -0.002, 1.388), (0.026, -0.002, 1.424)], 0.0038, mat_aorta, arm_obj)
        bpy.ops.object.select_all(action="DESELECT")
        for b in (aorta_main, branch1, branch2, branch3):
            b.select_set(True)
        bpy.context.view_layer.objects.active = aorta_main
        bpy.ops.object.join()
        aorta_main.name = "tim_dong_mach_chu"
        bind_to_bone(aorta_main, arm_obj, "chest")

        vein_sup = add_tube_curve(
            "tim_tinh_mach_chu",
            [(-0.018, -0.022, 1.325), (-0.018, -0.020, 1.385), (-0.024, -0.018, 1.415)],
            0.0088,
            mat_vein,
            arm_obj,
        )
        pulm_trunk = add_tube_curve(
            "tim_dm_phoi_tmp",
            [(0.002, -0.038, 1.320), (0.010, -0.032, 1.352), (0.048, -0.018, 1.350)],
            0.0072,
            mat_vein,
            arm_obj,
        )
        pulm_right = add_tube_curve(
            "tim_dm_phoi_r_tmp",
            [(0.008, -0.032, 1.350), (-0.045, -0.018, 1.348)],
            0.0065,
            mat_vein,
            arm_obj,
        )
        bpy.ops.object.select_all(action="DESELECT")
        for v_part in (vein_sup, pulm_trunk, pulm_right):
            v_part.select_set(True)
        bpy.context.view_layer.objects.active = vein_sup
        bpy.ops.object.join()
        vein_sup.name = "tim_tinh_mach_chu"
        bind_to_bone(vein_sup, arm_obj, "chest")

    # 4. Hai lá phổi có rãnh phân thùy giải phẫu
    lung_specs = [
        ("hohap_phoi_trai", (0.074, -0.002, 1.325), (0.052, 0.068, 0.108), (0.0, -0.08, 0.0)),
        ("hohap_phoi_phai", (-0.074, -0.002, 1.328), (0.058, 0.070, 0.112), (0.0, 0.08, 0.0)),
    ]
    for name, loc, scl, rot in lung_specs:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=20, radius=1.0, location=loc)
        lung = bpy.context.active_object
        lung.name = name
        lung.scale = scl
        lung.rotation_euler = rot
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        for v in lung.data.vertices:
            rel_z = (v.co.z - loc[2]) / scl[2]
            if rel_z > 0:
                taper = max(0.38, 1.0 - rel_z * 0.58)
                v.co.x = loc[0] + (v.co.x - loc[0]) * taper
                v.co.y = loc[1] + (v.co.y - loc[1]) * taper
            if name == "hohap_phoi_trai" and v.co.x < loc[0] - 0.01 and rel_z < 0.0:
                v.co.x += 0.015
            # Rãnh chếch phân thùy phổi
            oblique = abs((v.co.z - loc[2]) + (v.co.y - loc[1]) * 0.65)
            if oblique < 0.006:
                dir_in = Vector((loc[0] - v.co.x, loc[1] - v.co.y, 0.0)).normalized()
                v.co += dir_in * (0.004 * (1.0 - oblique / 0.006))
        lung.data.update()
        for p in lung.data.polygons:
            p.use_smooth = True
        lung.data.materials.append(mat_lung)
        bind_to_bone(lung, arm_obj, "chest")

    # 5. Khí quản có các vòng sụn chữ C & Phế quản gốc
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.0095, depth=0.145, location=(0.0, -0.006, 1.445))
    trachea = bpy.context.active_object
    trachea.name = "hohap_khi_quan"
    parts_trachea = [trachea]
    for ring_idx in range(9):
        z_ring = 1.385 + ring_idx * 0.014
        bpy.ops.mesh.primitive_torus_add(
            major_segments=18, minor_segments=8, major_radius=0.010, minor_radius=0.0018, location=(0.0, -0.006, z_ring)
        )
        parts_trachea.append(bpy.context.active_object)
    for side_x, rot_y in [(0.028, -0.78), (-0.028, 0.78)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.0072, depth=0.068, location=(side_x, -0.005, 1.358))
        br = bpy.context.active_object
        br.rotation_euler = (0.0, rot_y, 0.0)
        parts_trachea.append(br)
    bpy.ops.object.select_all(action="DESELECT")
    for p_tr in parts_trachea:
        p_tr.select_set(True)
    bpy.context.view_layer.objects.active = trachea
    bpy.ops.object.join()
    for p in trachea.data.polygons:
        p.use_smooth = True
    trachea.data.materials.append(mat_trachea)
    bind_to_bone(trachea, arm_obj, "chest")

    # 6. Cơ hoành
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=1.0, location=(0.0, -0.004, 1.205))
    diaph = bpy.context.active_object
    diaph.name = "hohap_co_hoanh"
    diaph.scale = (0.125, 0.072, 0.028)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for v in diaph.data.vertices:
        if v.co.z < 1.202:
            v.co.z = 1.202
    diaph.data.update()
    for p in diaph.data.polygons:
        p.use_smooth = True
    diaph.data.materials.append(mat_diaphragm)
    bind_to_bone(diaph, arm_obj, "chest")


def add_breathing_animation(arm_obj):
    """Tạo chu kỳ thở nhẹ nhàng Tho_Nhe_Nhang (120 frame, 30 fps)."""
    bpy.context.scene.frame_start = 1
    bpy.context.scene.frame_end = 120
    bpy.context.scene.render.fps = 30

    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="POSE")

    chest_bone = arm_obj.pose.bones.get("chest")
    head_bone = arm_obj.pose.bones.get("head")

    action = bpy.data.actions.new(name="Tho_Nhe_Nhang")
    arm_obj.animation_data_create()
    arm_obj.animation_data.action = action

    keyframes = [
        (1, (1.0, 1.0, 1.0), 0.0),
        (60, (1.022, 1.038, 1.012), -0.02),
        (120, (1.0, 1.0, 1.0), 0.0),
    ]

    for frame, scale_vec, rot_x in keyframes:
        bpy.context.scene.frame_set(frame)
        if chest_bone:
            chest_bone.scale = scale_vec
            chest_bone.rotation_mode = "XYZ"
            chest_bone.rotation_euler = (rot_x, 0.0, 0.0)
            chest_bone.keyframe_insert(data_path="scale", frame=frame)
            chest_bone.keyframe_insert(data_path="rotation_euler", frame=frame)
        if head_bone:
            head_bone.rotation_mode = "XYZ"
            head_bone.rotation_euler = (-rot_x * 0.4, 0.0, 0.0)
            head_bone.keyframe_insert(data_path="rotation_euler", frame=frame)

    bpy.ops.object.mode_set(mode="OBJECT")


def main():
    clear_scene()
    enable_rigify()

    if not os.path.exists(CUSTOM_GLB_PATH):
        raise FileNotFoundError(f"Không tìm thấy {CUSTOM_GLB_PATH}")

    body_obj, is_t_pose = import_and_normalize_custom_body()
    arm_obj = create_master_armature(is_t_pose=is_t_pose)

    sculpt_eye_contours(body_obj)
    refine_toes(body_obj)

    bpy.ops.object.select_all(action="DESELECT")
    body_obj.select_set(True)
    arm_obj.select_set(True)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")

    create_heart_and_lungs(arm_obj)
    add_breathing_animation(arm_obj)

    os.makedirs(os.path.dirname(SOURCE_BLEND_PATH), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=SOURCE_BLEND_PATH)
    print(f"[OK] Đã lưu {SOURCE_BLEND_PATH}")


if __name__ == "__main__":
    main()
