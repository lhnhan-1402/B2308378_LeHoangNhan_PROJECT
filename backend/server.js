
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/database");

const docGiaRoutes = require("./routes/docGiaRoutes");
const sachRoutes = require("./routes/sachRoutes");
const nhaXuatBanRoutes = require("./routes/nhaXuatBanRoutes");
const nhanVienRoutes = require("./routes/nhanVienRoutes");
const taiKhoanRoutes = require("./routes/taiKhoanRoutes");
const phieuMuonRoutes = require("./routes/phieuMuonRoutes");


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/doc-gia", docGiaRoutes);
app.use("/api/sach", sachRoutes);
app.use("/api/nha-xuat-ban", nhaXuatBanRoutes);
app.use("/api/nhan-vien", nhanVienRoutes);
app.use("/api/tai-khoan", taiKhoanRoutes);
app.use("/api/phieu-muon", phieuMuonRoutes);


// API kiểm tra server
app.get("/", (req, res) => {
  res.json({
    message: "API Quan Ly Muon Sach dang hoat dong!",
    status: "success"
  });
});

// Khởi động server sau khi kết nối MongoDB
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server dang chay tai http://localhost:${PORT}`);
  });
};

startServer();
