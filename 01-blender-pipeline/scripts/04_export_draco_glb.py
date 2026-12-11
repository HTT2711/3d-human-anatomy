"""Kiểm tra 7 tiền tố tên mesh và xuất file .glb nén Draco (< 2.5MB/file)."""

import os
import shutil
import bpy

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
EXPORT_DIR = os.path.join(BASE_DIR, "exported-models")
FRONTEND_PUBLIC_MODELS = os.path.join(PROJECT_ROOT, "02-frontend-web", "public", "models")

ALLOWED_PREFIXES = (
    "vo_co_the_",
    "tim_",
    "hohap_",
    "xuong_",
    "co_",
    "thankinh_",
    "tieuhoa_",
)

CLUSTER_MAPPING = {
    "vo_co_the.glb": ("vo_co_the_",),
    "tim_phoi.glb": ("tim_", "hohap_"),
    "xuong_truc.glb": ("xuong_",),
    "than_kinh.glb": ("thankinh_",),
    "tieu_hoa.glb": ("tieuhoa_",),
    "tay_chan_co.glb": ("co_",),
}


def validate_mesh_names():
    invalid = [
        obj.name
        for obj in bpy.data.objects
        if obj.type == "MESH" and not obj.name.startswith(ALLOWED_PREFIXES)
    ]
    if invalid:
        raise ValueError(f"[LỖI QUY CHUẨN] Mesh sai tiền tố: {invalid}")


def export_cluster(filename, prefixes):
    matching_meshes = [
        obj for obj in bpy.data.objects
        if obj.type == "MESH" and obj.name.startswith(prefixes)
    ]
    if not matching_meshes:
        return None

    bpy.ops.object.select_all(action="DESELECT")
    for obj in matching_meshes:
        obj.select_set(True)

    arm_obj = bpy.data.objects.get("Master_Armature")
    if arm_obj:
        arm_obj.select_set(True)

    os.makedirs(EXPORT_DIR, exist_ok=True)
    out_path = os.path.join(EXPORT_DIR, filename)

    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=False,
        export_animations=True,
        export_image_format="JPEG",
        export_jpeg_quality=85,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
    )

    size_kb = os.path.getsize(out_path) / 1024.0
    print(f"[OK] Xuất {filename}: {size_kb:.1f} KB ({len(matching_meshes)} mesh)")

    os.makedirs(FRONTEND_PUBLIC_MODELS, exist_ok=True)
    shutil.copy2(out_path, os.path.join(FRONTEND_PUBLIC_MODELS, filename))
    return out_path


def main():
    validate_mesh_names()
    for filename, prefixes in CLUSTER_MAPPING.items():
        export_cluster(filename, prefixes)


if __name__ == "__main__":
    main()
