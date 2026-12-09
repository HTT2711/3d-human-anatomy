import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { GoogleGenAI } from "@google/genai";

const router = Router();
const prisma = new PrismaClient();

// Khởi tạo Gemini client khi có khóa API
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
};

router.get("/health", (_req, res) => {
  res.json({ status: "ok", message: "Máy chủ Giải phẫu 3D đang hoạt động" });
});

// Lấy danh sách 6 cụm mô hình 3D
router.get("/clusters", async (_req, res) => {
  try {
    const clusters = await prisma.cumMoHinh3D.findMany({
      orderBy: { thu_tu_tai: "asc" },
    });
    res.json(clusters);
  } catch (err) {
    res.status(500).json({ error: "Không thể tải danh sách cụm mô hình 3D" });
  }
});

// Lấy danh sách bộ phận giải phẫu hoặc tra cứu theo ma_mesh_3d
router.get("/anatomy", async (req, res) => {
  try {
    const meshId = req.query.ma_mesh_3d as string | undefined;
    if (meshId) {
      const item = await prisma.boPhanGiaiPhau.findUnique({
        where: { ma_mesh_3d: meshId },
      });
      return res.json(item);
    }
    const items = await prisma.boPhanGiaiPhau.findMany();
    return res.json(items);
  } catch (err) {
    return res.status(500).json({ error: "Không thể tải dữ liệu giải phẫu" });
  }
});

// Trợ lý AI giải phẫu theo ngữ cảnh (không lưu lịch sử chat vào Database)
router.post("/ai/ask", async (req, res) => {
  const { question, selectedMeshId, selectedNameVi } = req.body ?? {};
  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "Vui lòng nhập câu hỏi tiếng Việt." });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: "Chưa cấu hình GEMINI_API_KEY trong file 03-backend-api/.env",
    });
  }

  try {
    const contextText = selectedNameVi
      ? `Người dùng đang chọn bộ phận 3D: "${selectedNameVi}" (mã mesh: ${selectedMeshId || "không rõ"}).`
      : "Người dùng đang xem tổng quan cơ thể người 3D.";

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${contextText}\n\nHãy trả lời ngắn gọn, dễ hiểu bằng tiếng Việt mang tính tham khảo y khoa (không thay thế bác sĩ) cho câu hỏi sau:\n${question}`,
    });

    return res.json({ answer: response.text ?? "Không có phản hồi từ AI." });
  } catch (err) {
    return res.status(500).json({ error: "Lỗi khi gọi Gemini API." });
  }
});

export default router;
