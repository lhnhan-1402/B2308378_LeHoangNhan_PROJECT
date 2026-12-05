
const express = require("express");
const router = express.Router();

const {
  dangNhap,
  dangKyDocGia,
  layDanhSachTaiKhoan,
  themTaiKhoan,
  layNhanVienChuaCoTaiKhoan
} = require("../controllers/taiKhoanController");

const {
  xacThuc,
  phanQuyen
} = require("../middleware/authMiddleware");

// Đăng nhập - không cần token
router.post("/dang-nhap", dangNhap);

// Đăng ký tài khoản độc giả - không cần token
router.post("/dang-ky-doc-gia", dangKyDocGia);

// Chỉ admin đã đăng nhập mới được xem danh sách tài khoản
router.get(
  "/",
  xacThuc,
  phanQuyen("admin"),
  layDanhSachTaiKhoan
);


// Chỉ Admin được xem danh sách nhân viên chưa có tài khoản
router.get(
  "/nhan-vien-chua-co-tai-khoan",
  xacThuc,
  phanQuyen("admin"),
  layNhanVienChuaCoTaiKhoan
);


// Chỉ admin đã đăng nhập mới được tạo tài khoản
router.post(
  "/",
  xacThuc,
  phanQuyen("admin"),
  themTaiKhoan
);

module.exports = router;
