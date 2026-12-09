/**
 * Khóa cứng 7 tiền tố tên mesh chuẩn (Phần 4.3 & .cursorrules)
 * Mọi mesh trong Blender và Three.js bắt buộc tuân thủ các tiền tố này.
 */
export const MESH_PREFIXES = {
  BODY_SHELL: "vo_co_the_",
  HEART: "tim_",
  RESPIRATORY: "hohap_",
  SKELETAL: "xuong_",
  MUSCULAR: "co_",
  NERVOUS: "thankinh_",
  DIGESTIVE: "tieuhoa_",
} as const;

export type MeshPrefixKey = keyof typeof MESH_PREFIXES;
