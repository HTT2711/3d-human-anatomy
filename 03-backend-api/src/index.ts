import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import anatomyRoutes from "./routes/anatomy";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());
app.use("/api", anatomyRoutes);

app.listen(PORT, () => {
  console.log(`[Backend API] Đang chạy tại http://localhost:${PORT}`);
});
