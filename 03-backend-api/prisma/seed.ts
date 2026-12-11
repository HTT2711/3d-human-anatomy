import { PrismaClient, PhanLoaiKichBan } from "@prisma/client";

const prisma = new PrismaClient();
const R2_BASE = "https://pub-b56967a9d5ea4c37b8e369ea5d5458a6.r2.dev";

async function main() {
  const clusters = [
    {
      ma_cum: "vo_co_the",
      ten_hien_thi: "Vỏ cơ thể (Hologram)",
      url_glb: `${R2_BASE}/vo_co_the.glb`,
      do_mo_mac_dinh: 0.45,
      thu_tu_tai: 0,
      kich_hoat: true,
    },
    {
      ma_cum: "tim_phoi",
      ten_hien_thi: "Tim & Phổi",
      url_glb: `${R2_BASE}/tim_phoi.glb`,
      do_mo_mac_dinh: 1.0,
      thu_tu_tai: 1,
      kich_hoat: true,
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

  const anatomyParts = [
    {
      ma_bo_phan: "bp_vo_co_the_chinh",
      ma_cum: "vo_co_the",
      ma_cha: null,
      ma_mesh_3d: "vo_co_the_than_hinh",
      ten_vi: "Vỏ cơ thể người (Chuẩn 1.75m)",
      ten_latin: "Corpus Humanum",
      mo_ta:
        "Lớp vỏ giải phẫu bên ngoài dựng theo tỷ lệ nhân trắc học chuẩn 1.75m, chuyển mượt giữa chế độ đặc 3D và kính mờ Hologram.",
      goc_camera: { position: [0, 1.15, 2.55], target: [0, 0.92, 0] },
    },
    {
      ma_bo_phan: "bp_tim_buong_tim",
      ma_cum: "tim_phoi",
      ma_cha: null,
      ma_mesh_3d: "tim_buong_tim",
      ten_vi: "Tim (4 buồng)",
      ten_latin: "Cor",
      mo_ta:
        "Cơ quan trung tâm hệ tuần hoàn gồm 2 tâm nhĩ và 2 tâm thất, co bóp nhịp nhàng ~72 lần/phút bơm máu đi nuôi cơ thể.",
      goc_camera: { position: [0.15, 1.32, 0.72], target: [0.02, 1.3, -0.02] },
    },
    {
      ma_bo_phan: "bp_tim_dong_mach_chu",
      ma_cum: "tim_phoi",
      ma_cha: "bp_tim_buong_tim",
      ma_mesh_3d: "tim_dong_mach_chu",
      ten_vi: "Động mạch chủ",
      ten_latin: "Aorta",
      mo_ta:
        "Động mạch lớn nhất cơ thể xuất phát từ tâm thất trái, phân phối máu giàu oxy.",
      goc_camera: { position: [0.18, 1.36, 0.68], target: [0.01, 1.34, 0] },
    },
    {
      ma_bo_phan: "bp_tim_tinh_mach_chu",
      ma_cum: "tim_phoi",
      ma_cha: "bp_tim_buong_tim",
      ma_mesh_3d: "tim_tinh_mach_chu",
      ten_vi: "Tĩnh mạch chủ trên",
      ten_latin: "Vena Cava Superior",
      mo_ta:
        "Tĩnh mạch lớn dẫn máu nghèo oxy từ phần trên cơ thể trở về tâm nhĩ phải.",
      goc_camera: { position: [-0.15, 1.36, 0.68], target: [-0.01, 1.35, 0] },
    },
    {
      ma_bo_phan: "bp_hohap_phoi_trai",
      ma_cum: "tim_phoi",
      ma_cha: null,
      ma_mesh_3d: "hohap_phoi_trai",
      ten_vi: "Phổi trái",
      ten_latin: "Pulmo Sinister",
      mo_ta:
        "Gồm 2 thùy và khuyết tim ôm sát quả tim, thực hiện trao đổi khí O2 và CO2.",
      goc_camera: { position: [0.28, 1.34, 0.85], target: [0.04, 1.32, 0] },
    },
    {
      ma_bo_phan: "bp_hohap_phoi_phai",
      ma_cum: "tim_phoi",
      ma_cha: null,
      ma_mesh_3d: "hohap_phoi_phai",
      ten_vi: "Phổi phải",
      ten_latin: "Pulmo Dexter",
      mo_ta:
        "Gồm 3 thùy (trên, giữa, dưới), kích thước lớn hơn phổi trái một chút.",
      goc_camera: { position: [-0.28, 1.34, 0.85], target: [-0.04, 1.32, 0] },
    },
    {
      ma_bo_phan: "bp_hohap_khi_quan",
      ma_cum: "tim_phoi",
      ma_cha: null,
      ma_mesh_3d: "hohap_khi_quan",
      ten_vi: "Khí quản & Phế quản",
      ten_latin: "Trachea et Bronchi",
      mo_ta:
        "Ống dẫn khí có các vòng sụn giữ đường thở luôn mở, chia nhánh vào hai lá phổi.",
      goc_camera: { position: [0, 1.42, 0.72], target: [0, 1.4, 0] },
    },
    {
      ma_bo_phan: "bp_hohap_co_hoanh",
      ma_cum: "tim_phoi",
      ma_cha: null,
      ma_mesh_3d: "hohap_co_hoanh",
      ten_vi: "Cơ hoành",
      ten_latin: "Diaphragma",
      mo_ta:
        "Cơ hô hấp chính dạng vòm ngăn cách khoang ngực và ổ bụng.",
      goc_camera: { position: [0, 1.24, 0.82], target: [0, 1.21, 0] },
    },
  ];

  for (const part of anatomyParts) {
    await prisma.boPhanGiaiPhau.upsert({
      where: { ma_mesh_3d: part.ma_mesh_3d },
      update: part,
      create: part,
    });
  }

  const scenarios = [
    {
      ma_kich_ban: "sc_cpr",
      phan_loai: PhanLoaiKichBan.SO_CUU,
      tieu_de: "Ép tim ngoài lồng ngực (CPR)",
      ten_animation: "cpr",
      danh_sach_buoc: [
        "Kiểm tra phản ứng và nhịp thở trong 10 giây; gọi 115 ngay nếu nạn nhân bất tỉnh.",
        "Đặt gót bàn tay vào chính giữa nửa dưới xương ức.",
        "Ấn sâu 5–6 cm thẳng đứng với tần số 100–120 lần/phút.",
        "Để lồng ngực nở hoàn toàn sau mỗi nhịp ép.",
      ],
    },
    {
      ma_kich_ban: "sc_heimlich",
      phan_loai: PhanLoaiKichBan.SO_CUU,
      tieu_de: "Nghiệm pháp Heimlich (Hóc dị vật)",
      ten_animation: "heimlich",
      danh_sach_buoc: [
        "Đứng phía sau nạn nhân, vòng hai tay qua eo.",
        "Đặt nắm đấm vào vùng thượng vị (trên rốn, dưới xương ức).",
        "Giật mạnh vào trong và chếch lên trên hình chữ J.",
        "Lặp lại dứt khoát để đẩy cơ hoành ép khí bật dị vật ra.",
      ],
    },
  ];

  for (const sc of scenarios) {
    await prisma.kichBanMoPhong.upsert({
      where: { ma_kich_ban: sc.ma_kich_ban },
      update: sc,
      create: sc,
    });
  }

  console.log("[OK] Đã nạp dữ liệu Giai đoạn 0 & 1 vào Neon PostgreSQL.");
}

main()
  .catch((e) => {
    console.error("[LỖI SEED]", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
