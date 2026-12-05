
const express = require("express");
const router = express.Router();

const {
  layDanhSachNhanVien,
  layNhanVienTheoId,
  themNhanVien,
  capNhatNhanVien,
  xoaNhanVien,
} = require("../controllers/nhanVienController");

const {
  xacThuc,
  phanQuyen,
} = require("../middleware/authMiddleware");

// Chỉ Admin được quản lý nhân viên
router.get("/", xacThuc, phanQuyen("admin"), layDanhSachNhanVien);

router.get("/:id", xacThuc, phanQuyen("admin"), layNhanVienTheoId);

router.post("/", xacThuc, phanQuyen("admin"), themNhanVien);

router.put("/:id", xacThuc, phanQuyen("admin"), capNhatNhanVien);

router.delete("/:id", xacThuc, phanQuyen("admin"), xoaNhanVien);

module.exports = router;
