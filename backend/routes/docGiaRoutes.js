
const express = require("express");
const router = express.Router();

const {
  layDanhSachDocGia,
  layDocGiaTheoId,
  themDocGia,
  capNhatDocGia,
  xoaDocGia,
} = require("../controllers/docGiaController");

const {
  xacThuc,
  phanQuyen,
} = require("../middleware/authMiddleware");

// Xem danh sách và chi tiết độc giả: cần đăng nhập
router.get("/", xacThuc, layDanhSachDocGia);
router.get("/:id", xacThuc, layDocGiaTheoId);

// Thêm và cập nhật độc giả: admin hoặc nhân viên
router.post("/", xacThuc, phanQuyen("admin", "nhanvien"), themDocGia);
router.put("/:id", xacThuc, phanQuyen("admin", "nhanvien"), capNhatDocGia);

// Xóa độc giả: chỉ admin
router.delete("/:id", xacThuc, phanQuyen("admin"), xoaDocGia);

module.exports = router;
