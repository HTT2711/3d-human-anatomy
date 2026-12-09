"""Tạo bộ xương chuẩn Master_Armature (1.75m) và vỏ cơ thể vo_co_the_ kèm animation thở."""

import math
import os
import bpy
from mathutils import Vector

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_BLEND_PATH = os.path.join(BASE_DIR, "source-blend", "master_rig.blend")
CUSTOM_GLB_PATH = os.path.join(BASE_DIR, "source-blend", "custom_body.glb")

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

    add_breathing_animation(arm_obj)

    os.makedirs(os.path.dirname(SOURCE_BLEND_PATH), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=SOURCE_BLEND_PATH)
    print(f"[OK] Đã lưu {SOURCE_BLEND_PATH}")


if __name__ == "__main__":
    main()
