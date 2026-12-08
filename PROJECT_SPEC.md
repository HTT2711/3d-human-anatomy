# NỀN TẢNG GIẢI PHẪU CƠ THỂ NGƯỜI 3D & MÔ PHỎNG SỨC KHỎE TƯƠNG TÁC

> Bản đặc tả kiến trúc chốt hạ (Final Master Plan) — Chạy mượt 60 FPS trên trình duyệt, lưu trữ miễn phí tốc độ cao tại Việt Nam, Cơ sở dữ liệu siêu gọn < 5MB, dựng mô hình 3D cuốn chiếu từng phần.

---

## 1. Công nghệ & Hạ tầng đã chốt

| Thành phần | Phương án tối ưu | Ghi chú |
| :--- | :--- | :--- |
| **Dựng mô hình 3D** | Blender 4.x + Python (`bpy`) + Rigify -> `.glb` nén Draco | Stylized Blockout, mỗi tệp cơ quan 300KB - 1.5MB (< 2.5MB) |
| **Giao diện Web 3D** | React 18 + TypeScript + Three.js (React Three Fiber) + Zustand + Tailwind CSS | 60 FPS trên GPU trình duyệt, đồng bộ 2 chiều qua Zustand |
| **Đồ họa & Ánh sáng** | GLSL Shader toán học + Studio IBL | Dung lượng 0 KB texture nặng |
| **Lưu trữ tệp 3D (.glb)** | Cloudflare R2 (Gói Free 10GB + CDN biên tại Việt Nam) | Miễn phí 100% băng thông tải ra |
| **Cơ sở dữ liệu (DB)** | PostgreSQL trên Neon.tech (hoặc Supabase Free) + Prisma ORM | Tổng < 5MB, 4 bảng duy nhất, có `fallbackAnatomy.json` offline |
| **Máy chủ & Trợ lý AI** | Node.js (Express/Fastify) + Gemini API | Giấu API key, không lưu lịch sử chat vào DB |

## 2. Tính năng Bắt buộc vs. Loại bỏ

**Bắt buộc làm:**
1. Trình xem Giải phẫu Đa lớp (bật/tắt lớp, thanh trượt độ mờ 0-100%, Exploded View, Clipping Plane, tìm kiếm + Camera Lerp).
2. Chuyển động Cơ thể Thực tế (thở, tim đập, đi bộ, chạy, cúi gập, tua chậm 0.25x, kéo khớp + Shape Keys).
3. Bản đồ Điểm đau Tương tác (Multi-hit Raycasting xuyên lớp da, cơ, xương, tạng, thần kinh).
4. Mô phỏng Tư thế & Lối sống (góc cúi cổ 0°-60°, gù lưng, đĩa đệm Xanh -> Vàng -> Đỏ, phổi sạch vs hút thuốc, Squat/Chống đẩy).
5. Hướng dẫn Sơ cứu & Giãn cơ (CPR, Heimlich, giãn cơ cổ vai gáy/thắt lưng).
6. Trợ lý AI Giải phẫu Ngữ cảnh (tiếng Việt, lưu tạm trên `sessionStorage`).

**Loại bỏ (KHÔNG LÀM):**
- Không làm biến đổi béo/gầy theo BMI/cân nặng/3 vòng.
- Không làm sổ theo dõi xét nghiệm máu/huyết áp/đồng hồ thông minh.

## 3. Luồng dữ liệu chống lag (60 FPS)

1. **Luồng 1 — GPU Client:** Tệp `.glb` nén Draco tải 1 lần từ Cloudflare R2, cache trình duyệt 1 năm.
2. **Luồng 2 — Lazy Loading:** Mở trang chỉ tải 2 tệp nhẹ nhất (~2MB): vỏ cơ thể + tim phổi. Các cụm khác tải khi bật lớp.
3. **Luồng 3 — Client-Side Math:** Raycasting, mặt phẳng cắt, kéo khớp, đổi màu đĩa đệm tính 100% trên RAM/GPU. Chỉ gửi 1 mã định danh ngắn lên Backend khi cần giải thích tiếng Việt.

## 4. Cơ sở dữ liệu (4 bảng PostgreSQL duy nhất)

1. `cum_mo_hinh_3d`: 6 dòng tương ứng 6 tệp `.glb` (`ma_cum`, `ten_hien_thi`, `url_glb`, `do_mo_mac_dinh`, `thu_tu_tai`, `kich_hoat`).
2. `bo_phan_giai_phau`: Cây tự tham chiếu `ma_cha` cho 7 hệ cơ quan (`ma_bo_phan`, `ma_cum`, `ma_cha`, `ma_mesh_3d`, `ten_vi`, `ten_latin`, `mo_ta`, `goc_camera`).
3. `ban_do_diem_dau`: (`ma_vung`, `ten_vung`, `toa_do_xyz`, `danh_sach_mesh_ben_duoi`, `nguyen_nhan`, `loi_khuyen`).
4. `kich_ban_mo_phong`: (`ma_kich_ban`, `phan_loai` [`TU_THE`/`BAI_TAP`/`SO_CUU`], `tieu_de`, `ten_animation`, `danh_sach_buoc`).

## 5. Quy chuẩn kỹ thuật 3D bắt buộc

- Chiều cao chuẩn: `1.75m` (1 đơn vị Blender = 1m). Hệ trục Y-up (`export_yup=True`), gốc tọa độ `(0, 0, 0)` giữa hai gót chân trên mặt sàn.
- Đa giác & Dung lượng: Tổng toàn cơ thể < `180.000` triangles. Mỗi `.glb` nén Draco < `2.5MB`.
- Tiền tố tên Mesh 3D (tiếng Việt không dấu): `vo_co_the_`, `tim_`, `hohap_`, `xuong_`, `co_`, `thankinh_`, `tieuhoa_`.
- Một bộ xương duy nhất `Master_Armature` (Rigify chuẩn ở Giai đoạn 0).

## 6. Lộ trình 6 Giai đoạn

- **Giai đoạn 0 (Nền móng):** `Master_Armature` (1.75m) + Vỏ cơ thể (`vo_co_the.glb`) + Khung Web 3D + Shader kính mờ Hologram (60 FPS).
- **Giai đoạn 1 (Tim & Phổi):** `tim_phoi.glb` + nhịp đập/thở + sơ cứu CPR & Heimlich.
- **Giai đoạn 2 (Xương Trục):** `xuong_truc.glb` + làm mờ đa lớp + bóc tách + mô phỏng cúi cổ/gù lưng.
- **Giai đoạn 3 (Não & Thần kinh):** `than_kinh.glb` + hiệu ứng xung điện thần kinh + bản đồ điểm đau đầu, cổ, vai gáy, thắt lưng.
- **Giai đoạn 4 (Tiêu hóa & Bài tiết):** `tieu_hoa.glb` + 100% nội tạng vùng thân + bản đồ điểm đau bụng + cắt ngang/dọc.
- **Giai đoạn 5 (Tứ chi & Hệ Cơ):** `tay_chan_co.glb` + chạy/đi bộ/squat + kéo khớp + Shape Keys + thư viện giãn cơ & Trợ lý AI.
