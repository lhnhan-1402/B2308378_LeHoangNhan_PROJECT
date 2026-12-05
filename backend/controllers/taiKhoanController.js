
const TaiKhoan = require("../models/TaiKhoan");
const DocGia = require("../models/DocGia");
const NhanVien = require("../models/NhanVien");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Chuẩn hóa email
const chuanHoaEmail = (email) => {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
};

// Kiểm tra email
const emailHopLe = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Tự động tạo mã độc giả
const taoMaDocGiaTuDong = async () => {
  const soLuongDocGia = await DocGia.countDocuments();
  let soThuTu = soLuongDocGia + 1;
  let maDocGia;

  // Kiểm tra mã đã tồn tại hay chưa
  do {
    maDocGia = `DG${String(soThuTu).padStart(3, "0")}`;
    soThuTu++;
  } while (await DocGia.exists({ maDocGia }));

  return maDocGia;
};

// Đăng nhập
exports.dangNhap = async (req, res) => {
  try {
    const email = chuanHoaEmail(req.body.email);
    const { matKhau } = req.body;

    if (!email || typeof matKhau !== "string" || !matKhau) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập email và mật khẩu",
      });
    }

    if (!emailHopLe(email)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Email không hợp lệ",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        thanhCong: false,
        thongBao: "Chưa cấu hình JWT_SECRET trong file .env",
      });
    }

    const taiKhoan = await TaiKhoan.findOne({ email });

    if (!taiKhoan) {
      return res.status(401).json({
        thanhCong: false,
        thongBao: "Email hoặc mật khẩu không chính xác",
      });
    }

    const dungMatKhau = await bcrypt.compare(
      matKhau,
      taiKhoan.matKhau
    );

    if (!dungMatKhau) {
      return res.status(401).json({
        thanhCong: false,
        thongBao: "Email hoặc mật khẩu không chính xác",
      });
    }

    // Kiểm tra hồ sơ liên kết theo vai trò
    if (taiKhoan.vaiTro === "docgia") {
      const docGiaHopLe =
        taiKhoan.docGia &&
        (await DocGia.exists({ _id: taiKhoan.docGia }));

      if (!docGiaHopLe || taiKhoan.nhanVien) {
        return res.status(403).json({
          thanhCong: false,
          thongBao:
            "Tài khoản độc giả chưa được liên kết hồ sơ hợp lệ",
        });
      }
    }

    if (taiKhoan.vaiTro === "nhanvien") {
      const nhanVienHopLe =
        taiKhoan.nhanVien &&
        (await NhanVien.exists({ _id: taiKhoan.nhanVien }));

      if (!nhanVienHopLe || taiKhoan.docGia) {
        return res.status(403).json({
          thanhCong: false,
          thongBao:
            "Tài khoản nhân viên chưa được liên kết hồ sơ hợp lệ",
        });
      }
    }

    if (!["admin", "nhanvien", "docgia"].includes(taiKhoan.vaiTro)) {
      return res.status(403).json({
        thanhCong: false,
        thongBao: "Vai trò tài khoản không hợp lệ",
      });
    }

    const token = jwt.sign(
      {
        id: taiKhoan._id,
        vaiTro: taiKhoan.vaiTro,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      thanhCong: true,
      thongBao: "Đăng nhập thành công",
      token,
      taiKhoan: {
        id: taiKhoan._id,
        email: taiKhoan.email,
        vaiTro: taiKhoan.vaiTro,
      },
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi đăng nhập",
    });
  }
};

// Lấy danh sách tài khoản
exports.layDanhSachTaiKhoan = async (req, res) => {
  try {
    const danhSach = await TaiKhoan.find()
      .select("-matKhau")
      .populate("docGia")
      .populate("nhanVien")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      thanhCong: true,
      duLieu: danhSach,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách tài khoản:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi lấy danh sách tài khoản",
    });
  }
};

// Lấy danh sách nhân viên chưa được cấp tài khoản
// GET /api/tai-khoan/nhan-vien-chua-co-tai-khoan
exports.layNhanVienChuaCoTaiKhoan = async (req, res) => {
  try {
    const danhSachTaiKhoan = await TaiKhoan.find({
      nhanVien: { $ne: null },
    }).distinct("nhanVien");

    const danhSachNhanVien = await NhanVien.find({
      _id: { $nin: danhSachTaiKhoan },
    })
      .select("msnv hoTenNhanVien chucVu diaChi soDienThoai")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      thanhCong: true,
      duLieu: danhSachNhanVien,
    });
  } catch (error) {
    console.error("Lỗi lấy nhân viên chưa có tài khoản:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao:
        "Không thể lấy danh sách nhân viên chưa có tài khoản",
    });
  }
};

// Tạo tài khoản mới
// Route cần được bảo vệ bằng xacThuc và phanQuyen("admin")
exports.themTaiKhoan = async (req, res) => {
  try {
    const { vaiTro, docGia, nhanVien } = req.body;
    const email = chuanHoaEmail(req.body.email);
    const matKhau = req.body.matKhau;

    if (!email || typeof matKhau !== "string" || !matKhau) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập email và mật khẩu",
      });
    }

    if (!emailHopLe(email)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Email không hợp lệ",
      });
    }

    if (matKhau.length < 8) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Mật khẩu phải có ít nhất 8 ký tự",
      });
    }

    const vaiTroMoi = vaiTro || "docgia";
    const vaiTroHopLe = ["admin", "nhanvien", "docgia"];

    if (!vaiTroHopLe.includes(vaiTroMoi)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vai trò không hợp lệ",
      });
    }

    if (await TaiKhoan.exists({ email })) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Email đã được sử dụng",
      });
    }

    let docGiaId = null;
    let nhanVienId = null;

    if (vaiTroMoi === "docgia") {
      if (!docGia || nhanVien) {
        return res.status(400).json({
          thanhCong: false,
          thongBao:
            "Tài khoản độc giả cần hồ sơ độc giả và không được liên kết hồ sơ nhân viên",
        });
      }

      const hoSoDocGia = await DocGia.findById(docGia);

      if (!hoSoDocGia) {
        return res.status(404).json({
          thanhCong: false,
          thongBao: "Không tìm thấy hồ sơ độc giả",
        });
      }

      if (await TaiKhoan.exists({ docGia: hoSoDocGia._id })) {
        return res.status(409).json({
          thanhCong: false,
          thongBao:
            "Hồ sơ độc giả đã được liên kết với tài khoản khác",
        });
      }

      docGiaId = hoSoDocGia._id;
    } else if (vaiTroMoi === "nhanvien") {
      if (!nhanVien || docGia) {
        return res.status(400).json({
          thanhCong: false,
          thongBao:
            "Tài khoản nhân viên cần hồ sơ nhân viên và không được liên kết hồ sơ độc giả",
        });
      }

      const hoSoNhanVien = await NhanVien.findById(nhanVien);

      if (!hoSoNhanVien) {
        return res.status(404).json({
          thanhCong: false,
          thongBao: "Không tìm thấy hồ sơ nhân viên",
        });
      }

      if (await TaiKhoan.exists({ nhanVien: hoSoNhanVien._id })) {
        return res.status(409).json({
          thanhCong: false,
          thongBao:
            "Hồ sơ nhân viên đã được liên kết với tài khoản khác",
        });
      }

      nhanVienId = hoSoNhanVien._id;
    } else {
      // Admin không cần liên kết hồ sơ độc giả hoặc nhân viên
      if (docGia || nhanVien) {
        return res.status(400).json({
          thanhCong: false,
          thongBao: "Tài khoản admin không cần liên kết hồ sơ",
        });
      }
    }

    const matKhauMaHoa = await bcrypt.hash(matKhau, 10);

    const taiKhoanMoi = await TaiKhoan.create({
      email,
      matKhau: matKhauMaHoa,
      vaiTro: vaiTroMoi,
      docGia: docGiaId,
      nhanVien: nhanVienId,
    });

    return res.status(201).json({
      thanhCong: true,
      thongBao: "Tạo tài khoản thành công",
      duLieu: {
        id: taiKhoanMoi._id,
        email: taiKhoanMoi.email,
        vaiTro: taiKhoanMoi.vaiTro,
      },
    });
  } catch (error) {
    console.error("Lỗi tạo tài khoản:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        thanhCong: false,
        thongBao:
          "Email hoặc hồ sơ đã được liên kết với tài khoản khác",
      });
    }

    if (error.name === "CastError") {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID hồ sơ không hợp lệ",
      });
    }

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Không thể tạo tài khoản",
    });
  }
};

// Đăng ký tài khoản độc giả công khai
// POST /api/tai-khoan/dang-ky-doc-gia
exports.dangKyDocGia = async (req, res) => {
  let docGiaMoi = null;
  let daTaoTaiKhoan = false;

  try {
    const {
      hoLot,
      ten,
      ngaySinh,
      diaChi,
      dienThoai,
    } = req.body;

    const email = chuanHoaEmail(req.body.email);
    const matKhau = req.body.matKhau;

    // Kiểm tra các trường bắt buộc
    if (
      !hoLot ||
      !ten ||
      !email ||
      typeof matKhau !== "string" ||
      !matKhau
    ) {
      return res.status(400).json({
        thanhCong: false,
        thongBao:
          "Vui lòng nhập họ lót, tên, email và mật khẩu",
      });
    }

    if (matKhau.length < 8) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Mật khẩu phải có ít nhất 8 ký tự",
      });
    }

    const hoLotChuanHoa = String(hoLot).trim();
    const tenChuanHoa = String(ten).trim();

    if (!hoLotChuanHoa || !tenChuanHoa) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Họ lót và tên không được để trống",
      });
    }

    if (!emailHopLe(email)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Email không hợp lệ",
      });
    }

    // Kiểm tra ngày sinh
    let ngaySinhHopLe;

    if (ngaySinh) {
      ngaySinhHopLe = new Date(ngaySinh);

      if (Number.isNaN(ngaySinhHopLe.getTime())) {
        return res.status(400).json({
          thanhCong: false,
          thongBao: "Ngày sinh không hợp lệ",
        });
      }

      if (ngaySinhHopLe > new Date()) {
        return res.status(400).json({
          thanhCong: false,
          thongBao: "Ngày sinh không được ở tương lai",
        });
      }
    }

    // Kiểm tra email đã được sử dụng chưa
    const taiKhoanTonTai = await TaiKhoan.exists({ email });

    if (taiKhoanTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Email đã được sử dụng",
      });
    }

    // Tự động sinh mã độc giả
    const maDocGiaMoi = await taoMaDocGiaTuDong();

    // Tạo hồ sơ độc giả
    docGiaMoi = await DocGia.create({
      maDocGia: maDocGiaMoi,
      hoLot: hoLotChuanHoa,
      ten: tenChuanHoa,
      ...(ngaySinhHopLe && { ngaySinh: ngaySinhHopLe }),
      diaChi: typeof diaChi === "string" ? diaChi.trim() : "",
      dienThoai:
        typeof dienThoai === "string" ? dienThoai.trim() : "",
    });

    // Mã hóa mật khẩu
    const matKhauMaHoa = await bcrypt.hash(matKhau, 10);

    // Tạo tài khoản và liên kết với hồ sơ độc giả
    const taiKhoanMoi = await TaiKhoan.create({
      email,
      matKhau: matKhauMaHoa,
      vaiTro: "docgia",
      docGia: docGiaMoi._id,
      nhanVien: null,
    });

    daTaoTaiKhoan = true;

    return res.status(201).json({
      thanhCong: true,
      thongBao: `Đăng ký thành công! Mã độc giả của bạn là ${docGiaMoi.maDocGia}.`,
      duLieu: {
        docGia: {
          id: docGiaMoi._id,
          maDocGia: docGiaMoi.maDocGia,
          hoLot: docGiaMoi.hoLot,
          ten: docGiaMoi.ten,
        },
        taiKhoan: {
          id: taiKhoanMoi._id,
          email: taiKhoanMoi.email,
          vaiTro: taiKhoanMoi.vaiTro,
        },
      },
    });
  } catch (error) {
    console.error("Lỗi đăng ký độc giả:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        thanhCong: false,
        thongBao:
          "Email hoặc mã độc giả đã được sử dụng. Vui lòng thử lại.",
      });
    }

    if (
      error.name === "CastError" ||
      error.name === "ValidationError"
    ) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Dữ liệu đăng ký không hợp lệ",
      });
    }

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi đăng ký tài khoản độc giả",
    });
  } finally {
    // Nếu tạo hồ sơ nhưng tạo tài khoản thất bại,
    // xóa hồ sơ vừa tạo để tránh dữ liệu mồ côi.
    if (docGiaMoi && !daTaoTaiKhoan) {
      try {
        await DocGia.deleteOne({ _id: docGiaMoi._id });
      } catch (loiDonDep) {
        console.error(
          "Không thể xóa hồ sơ độc giả tạm:",
          loiDonDep.message
        );
      }
    }
  }
};
