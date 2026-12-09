import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const R2_BASE = "https://pub-b56967a9d5ea4c37b8e369ea5d5458a6.r2.dev";

async function main() {
  // 1. Nạp đúng 6 cụm mô hình 3D (.glb)
  const clusters = [
    {
      ma_cum: "vo_co_the",
      ten_hien_thi: "Vỏ cơ thể (Hologram)",
      url_glb: `${R2_BASE}/vo_co_the.glb`,
      do_mo_mac_dinh: 0.35,
      thu_tu_tai: 0,
      kich_hoat: true,
    },
    {
      ma_cum: "tim_phoi",
      ten_hien_thi: "Tim & Phổi",
      url_glb: `${R2_BASE}/tim_phoi.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 1,
      kich_hoat: false,
    },
    {
      ma_cum: "xuong_truc",
      ten_hien_thi: "Hệ Xương trục",
      url_glb: `${R2_BASE}/xuong_truc.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 2,
      kich_hoat: false,
    },
    {
      ma_cum: "than_kinh",
      ten_hien_thi: "Não & Thần kinh",
      url_glb: `${R2_BASE}/than_kinh.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 3,
      kich_hoat: false,
    },
    {
      ma_cum: "tieu_hoa",
      ten_hien_thi: "Tiêu hóa & Bài tiết",
      url_glb: `${R2_BASE}/tieu_hoa.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 4,
      kich_hoat: false,
    },
    {
      ma_cum: "tay_chan_co",
      ten_hien_thi: "Tứ chi & Hệ Cơ",
      url_glb: `${R2_BASE}/tay_chan_co.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 5,
      kich_hoat: false,
    },
  ];

  for (const cluster of clusters) {
    await prisma.cumMoHinh3D.upsert({
      where: { ma_cum: cluster.ma_cum },
      update: cluster,
      create: cluster,
    });
  }

  // 2. Nạp dữ liệu mẫu Giai đoạn 0 cho vỏ cơ thể
  await prisma.boPhanGiaiPhau.upsert({
    where: { ma_mesh_3d: "vo_co_the_than_hinh" },
    update: {},
    create: {
      ma_bo_phan: "bp_vo_co_the_chinh",
      ma_cum: "vo_co_the",
      ma_cha: null,
      ma_mesh_3d: "vo_co_the_than_hinh",
      ten_vi: "Vỏ cơ thể người (Chuẩn 1.75m)",
      ten_latin: "Corpus Humanum",
      mo_ta:
        "Lớp vỏ giải phẫu bên ngoài dựng theo tỷ lệ nhân trắc học chuẩn 1.75m, hiển thị bằng hiệu ứng kính mờ Hologram để quan sát các hệ cơ quan bên trong.",
      goc_camera: { position: [0, 1.15, 2.6], target: [0, 0.95, 0] },
    },
  });

  console.log("[OK] Đã nạp dữ liệu mẫu tiếng Việt cho 4 bảng PostgreSQL.");
}

main()
  .catch((e) => {
    console.error("[LỖI SEED]", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
