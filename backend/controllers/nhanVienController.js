const NhanVien = require("../models/NhanVien");
const TaiKhoan = require("../models/TaiKhoan");
const bcrypt = require("bcryptjs");

// Lấy danh sách nhân viên
exports.layDanhSachNhanVien = async (req, res) => {
  try {
    const danhSach = await NhanVien.find().sort({ createdAt: -1 });

    res.status(200).json({
      thanhCong: true,
      duLieu: danhSach
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy danh sách nhân viên",
      loi: error.message
    });
  }
};

// Lấy nhân viên theo ID
exports.layNhanVienTheoId = async (req, res) => {
  try {
    const nhanVien = await NhanVien.findById(req.params.id);

    if (!nhanVien) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhân viên"
      });
    }

    res.status(200).json({
      thanhCong: true,
      duLieu: nhanVien
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "ID nhân viên không hợp lệ",
      loi: error.message
    });
  }
};


// Thêm nhân viên và cấp tài khoản đăng nhập
exports.themNhanVien = async (req, res) => {
  let nhanVienMoi = null;

  try {
    const {
      msnv,
      hoTenNhanVien,
      chucVu,
      diaChi,
      soDienThoai,
      email,
      matKhau,
    } = req.body;

    // Chuẩn hóa dữ liệu
    const maNhanVien = String(msnv || "").trim();
    const hoTen = String(hoTenNhanVien || "").trim();
    const emailChuanHoa = String(email || "").trim().toLowerCase();

    // Kiểm tra thông tin bắt buộc
    if (!maNhanVien || !hoTen || !emailChuanHoa || !matKhau) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập mã nhân viên, họ tên, email và mật khẩu",
      });
    }

    // Kiểm tra email
    const emailHopLe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailChuanHoa);

    if (!emailHopLe) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Email không hợp lệ",
      });
    }

    // Kiểm tra mật khẩu
    if (typeof matKhau !== "string" || matKhau.length < 8) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Mật khẩu phải có ít nhất 8 ký tự",
      });
    }

    // Kiểm tra mã nhân viên trùng
    const maDaTonTai = await NhanVien.exists({
      msnv: maNhanVien,
    });

    if (maDaTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Mã số nhân viên đã tồn tại",
      });
    }

    // Kiểm tra email trùng
    const emailDaTonTai = await TaiKhoan.exists({
      email: emailChuanHoa,
    });

    if (emailDaTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Email đã được sử dụng",
      });
    }

    // Tạo hồ sơ nhân viên
    nhanVienMoi = await NhanVien.create({
      msnv: maNhanVien,
      hoTenNhanVien: hoTen,
      chucVu: chucVu || "Nhân viên",
      diaChi: diaChi || "",
      soDienThoai: soDienThoai || "",
    });

    // Mã hóa mật khẩu
    const matKhauMaHoa = await bcrypt.hash(matKhau, 10);

    // Tạo tài khoản và liên kết với hồ sơ nhân viên
    const taiKhoanMoi = await TaiKhoan.create({
      email: emailChuanHoa,
      matKhau: matKhauMaHoa,
      vaiTro: "nhanvien",
      docGia: null,
      nhanVien: nhanVienMoi._id,
    });

    return res.status(201).json({
      thanhCong: true,
      thongBao: "Thêm nhân viên và cấp tài khoản thành công",
      duLieu: {
        nhanVien: nhanVienMoi,
        taiKhoan: {
          id: taiKhoanMoi._id,
          email: taiKhoanMoi.email,
          vaiTro: taiKhoanMoi.vaiTro,
        },
      },
    });
  } catch (error) {
    console.error("Lỗi thêm nhân viên:", error);

    // Nếu tạo tài khoản thất bại, xóa hồ sơ vừa tạo
    if (nhanVienMoi) {
      try {
        await NhanVien.deleteOne({ _id: nhanVienMoi._id });
      } catch (loiDonDep) {
        console.error("Lỗi xóa hồ sơ tạm:", loiDonDep.message);
      }
    }

    if (error.code === 11000) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Mã nhân viên hoặc email đã được sử dụng",
      });
    }

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Không thể thêm nhân viên và cấp tài khoản",
      loi: error.message,
    });
  }
};


// Cập nhật nhân viên
exports.capNhatNhanVien = async (req, res) => {
  try {
    const nhanVien = await NhanVien.findById(req.params.id);

    if (!nhanVien) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhân viên"
      });
    }

    const {
      msnv,
      hoTenNhanVien,
      chucVu,
      diaChi,
      soDienThoai
    } = req.body;

    if (msnv !== undefined) {
      const maBiTrung = await NhanVien.findOne({
        msnv,
        _id: { $ne: nhanVien._id }
      });

      if (maBiTrung) {
        return res.status(409).json({
          thanhCong: false,
          thongBao: "Mã số nhân viên đã được sử dụng"
        });
      }

      nhanVien.msnv = msnv;
    }

    if (hoTenNhanVien !== undefined) {
      nhanVien.hoTenNhanVien = hoTenNhanVien;
    }

    if (chucVu !== undefined) nhanVien.chucVu = chucVu;
    if (diaChi !== undefined) nhanVien.diaChi = diaChi;

    if (soDienThoai !== undefined) {
      nhanVien.soDienThoai = soDienThoai;
    }

    await nhanVien.save();

    res.status(200).json({
      thanhCong: true,
      thongBao: "Cập nhật nhân viên thành công",
      duLieu: nhanVien
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể cập nhật nhân viên",
      loi: error.message
    });
  }
};


// Xóa nhân viên
exports.xoaNhanVien = async (req, res) => {
  try {
    const nhanVien = await NhanVien.findById(req.params.id);

    if (!nhanVien) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhân viên",
      });
    }

    // Kiểm tra tài khoản đang liên kết
    const taiKhoan = await TaiKhoan.findOne({
      nhanVien: nhanVien._id,
    });

    if (taiKhoan) {
      return res.status(400).json({
        thanhCong: false,
        thongBao:
          "Nhân viên đang có tài khoản đăng nhập. Không thể xóa hồ sơ này.",
      });
    }

    await NhanVien.findByIdAndDelete(nhanVien._id);

    return res.status(200).json({
      thanhCong: true,
      thongBao: "Xóa nhân viên thành công",
    });
  } catch (error) {
    console.error("Lỗi xóa nhân viên:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Không thể xóa nhân viên",
    });
  }
};
