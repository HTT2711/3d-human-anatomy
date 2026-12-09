/**
 * Hợp đồng dữ liệu dùng chung giữa 3D Engine, Web UI và Backend API
 */

export type ClusterId =
  | "vo_co_the"
  | "tim_phoi"
  | "xuong_truc"
  | "than_kinh"
  | "tieu_hoa"
  | "tay_chan_co";

export interface ModelClusterConfig {
  ma_cum: ClusterId;
  ten_hien_thi: string;
  file_name: string;
  do_mo_mac_dinh: number;
  thu_tu_tai: number;
  kich_hoat_mac_dinh: boolean;
  giai_doan: number;
}

export interface CameraFocus {
  position: [number, number, number];
  target: [number, number, number];
}

export interface AnatomyPart {
  ma_bo_phan: string;
  ma_cum: ClusterId;
  ma_cha: string | null;
  ma_mesh_3d: string;
  ten_vi: string;
  ten_latin: string;
  mo_ta: string;
  goc_camera?: CameraFocus;
}
