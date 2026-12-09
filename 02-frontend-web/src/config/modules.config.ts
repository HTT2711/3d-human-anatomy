import type { ModelClusterConfig } from "../types/anatomy.types";

/**
 * Đường dẫn gốc Cloudflare R2 (CDN biên tại Việt Nam) và thư mục Local dự phòng.
 * Chuyển đổi sang "r2" khi bạn đã upload 6 file .glb lên bucket R2.
 */
export const R2_PUBLIC_BASE_URL =
  "https://pub-b56967a9d5ea4c37b8e369ea5d5458a6.r2.dev";
export const LOCAL_MODEL_BASE_URL = "/models";

// Mặc định dùng Local để test ngay offline ở Giai đoạn 0, có thể chuyển sang "r2"
export const USE_R2_CDN = false;

export const getModelBaseUrl = (): string =>
  USE_R2_CDN ? R2_PUBLIC_BASE_URL : LOCAL_MODEL_BASE_URL;

export const MODEL_CLUSTERS: ModelClusterConfig[] = [
  {
    ma_cum: "vo_co_the",
    ten_hien_thi: "Vỏ cơ thể (Hologram)",
    file_name: "vo_co_the.glb",
    do_mo_mac_dinh: 0.45,
    thu_tu_tai: 0,
    kich_hoat_mac_dinh: true,
    giai_doan: 0,
  },
  {
    ma_cum: "tim_phoi",
    ten_hien_thi: "Tim & Phổi",
    file_name: "tim_phoi.glb",
    do_mo_mac_dinh: 1.0,
    thu_tu_tai: 1,
    kich_hoat_mac_dinh: false,
    giai_doan: 1,
  },
  {
    ma_cum: "xuong_truc",
    ten_hien_thi: "Hệ Xương trục",
    file_name: "xuong_truc.glb",
    do_mo_mac_dinh: 1.0,
    thu_tu_tai: 2,
    kich_hoat_mac_dinh: false,
    giai_doan: 2,
  },
  {
    ma_cum: "than_kinh",
    ten_hien_thi: "Não & Thần kinh",
    file_name: "than_kinh.glb",
    do_mo_mac_dinh: 1.0,
    thu_tu_tai: 3,
    kich_hoat_mac_dinh: false,
    giai_doan: 3,
  },
  {
    ma_cum: "tieu_hoa",
    ten_hien_thi: "Tiêu hóa & Bài tiết",
    file_name: "tieu_hoa.glb",
    do_mo_mac_dinh: 1.0,
    thu_tu_tai: 4,
    kich_hoat_mac_dinh: false,
    giai_doan: 4,
  },
  {
    ma_cum: "tay_chan_co",
    ten_hien_thi: "Tứ chi & Hệ Cơ",
    file_name: "tay_chan_co.glb",
    do_mo_mac_dinh: 1.0,
    thu_tu_tai: 5,
    kich_hoat_mac_dinh: false,
    giai_doan: 5,
  },
];
