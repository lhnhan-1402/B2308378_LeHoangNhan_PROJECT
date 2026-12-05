
const express = require("express");
const router = express.Router();

const {
  layDanhSachNhaXuatBan,
  layNhaXuatBanTheoId,
  themNhaXuatBan,
  capNhatNhaXuatBan,
  xoaNhaXuatBan,
} = require("../controllers/nhaXuatBanController");

const {
  xacThuc,
  phanQuyen,
} = require("../middleware/authMiddleware");

// Xem danh sách và chi tiết: cần đăng nhập
router.get("/", xacThuc, layDanhSachNhaXuatBan);
router.get("/:id", xacThuc, layNhaXuatBanTheoId);

// Thêm, sửa: admin hoặc nhân viên
router.post("/", xacThuc, phanQuyen("admin", "nhanvien"), themNhaXuatBan);
router.put("/:id", xacThuc, phanQuyen("admin", "nhanvien"), capNhatNhaXuatBan);

// Xóa: chỉ admin
router.delete("/:id", xacThuc, phanQuyen("admin"), xoaNhaXuatBan);

module.exports = router;
