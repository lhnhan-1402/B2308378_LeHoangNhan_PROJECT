
const express = require("express");
const router = express.Router();

const {
  layDanhSachPhieuMuon,
  layPhieuMuonTheoId,
  themPhieuMuon,
  traSach,
  docGiaYeuCauMuonSach,
  xacNhanYeuCauMuon,
  layLichSuMuonCuaDocGia,
} = require("../controllers/phieuMuonController");

const {
  xacThuc,
  phanQuyen,
} = require("../middleware/authMiddleware");

// ===== API dành riêng cho Độc giả =====

// Gửi yêu cầu mượn sách
router.post(
  "/yeu-cau",
  xacThuc,
  phanQuyen("docgia"),
  docGiaYeuCauMuonSach
);

router.get(
  "/lich-su-cua-toi",
  xacThuc,
  phanQuyen("docgia"),
  layLichSuMuonCuaDocGia
);

// ===== API dành cho Admin và Nhân viên =====

// Xác nhận yêu cầu mượn của độc giả
router.put(
  "/:id/xac-nhan",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  xacNhanYeuCauMuon
);

// Danh sách phiếu mượn
router.get(
  "/",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  layDanhSachPhieuMuon
);

// Chi tiết phiếu mượn
router.get(
  "/:id",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  layPhieuMuonTheoId
);

// Tạo phiếu mượn trực tiếp bởi nhân viên
router.post(
  "/",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  themPhieuMuon
);

// Xác nhận trả sách
router.put(
  "/:id/tra-sach",
  xacThuc,
  phanQuyen("admin", "nhanvien"),
  traSach
);

module.exports = router;
