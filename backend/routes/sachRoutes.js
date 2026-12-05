
const express = require("express");
const router = express.Router();

const {
  layDanhSachSach,
  laySachTheoId,
  themSach,
  capNhatSach,
  xoaSach
} = require("../controllers/sachController");

const {
  xacThuc,
  phanQuyen
} = require("../middleware/authMiddleware");

// Xem danh sách và chi tiết sách: phải đăng nhập
router.get("/", xacThuc, layDanhSachSach);
router.get("/:id", xacThuc, laySachTheoId);

// Thêm sách: admin hoặc nhân viên
router.post(
  "/",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  themSach
);

// Sửa sách: admin hoặc nhân viên
router.put(
  "/:id",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  capNhatSach
);

// Xóa sách: chỉ admin
router.delete(
  "/:id",
  xacThuc,
  phanQuyen("admin"),
  xoaSach
);

module.exports = router;
