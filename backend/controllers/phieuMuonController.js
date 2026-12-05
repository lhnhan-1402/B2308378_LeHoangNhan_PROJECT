
const mongoose = require("mongoose");

const TheoDoiMuonSach = require("../models/TheoDoiMuonSach");
const DocGia = require("../models/DocGia");
const Sach = require("../models/Sach");
const TaiKhoan = require("../models/TaiKhoan");

// ==========================================
// HÀM HỖ TRỢ
// ==========================================

// Kiểm tra ObjectId hợp lệ
const kiemTraObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Cập nhật các phiếu đã quá hạn
const capNhatPhieuQuaHan = async (maDocGia = null) => {
  const homNay = new Date();

  const dieuKien = {
    trangThai: "dangmuon",
    ngayTra: { $lt: homNay },
    ngayThucTra: null,
  };

  // Nếu truyền mã độc giả thì chỉ cập nhật phiếu của độc giả đó
  if (maDocGia) {
    dieuKien.maDocGia = maDocGia;
  }

  await TheoDoiMuonSach.updateMany(dieuKien, {
    $set: { trangThai: "quahan" },
  });
};

// Lấy phiếu mượn kèm thông tin độc giả và sách
const layThongTinPhieuMuon = async (id) => {
  return await TheoDoiMuonSach.findById(id)
    .populate("maDocGia", "maDocGia hoLot ten dienThoai")
    .populate("maSach", "maSach tenSach tacGia soQuyen");
};

// ==========================================
// 1. LẤY DANH SÁCH PHIẾU MƯỢN
// ==========================================

exports.layDanhSachPhieuMuon = async (req, res) => {
  try {
    // Cập nhật trạng thái quá hạn trước khi lấy danh sách
    await capNhatPhieuQuaHan();

    const danhSach = await TheoDoiMuonSach.find()
      .populate("maDocGia", "maDocGia hoLot ten dienThoai")
      .populate("maSach", "maSach tenSach tacGia soQuyen")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      thanhCong: true,
      soLuong: danhSach.length,
      duLieu: danhSach,
    });
  } catch (error) {
    console.error("Lỗi lấy danh sách phiếu mượn:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy danh sách phiếu mượn",
      loi: error.message,
    });
  }
};

// ==========================================
// 2. LẤY CHI TIẾT PHIẾU MƯỢN THEO ID
// ==========================================

exports.layPhieuMuonTheoId = async (req, res) => {
  try {
    const { id } = req.params;

    if (!kiemTraObjectId(id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID phiếu mượn không hợp lệ",
      });
    }

    let phieuMuon = await TheoDoiMuonSach.findById(id);

    if (!phieuMuon) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy phiếu mượn",
      });
    }

    // Kiểm tra và cập nhật trạng thái quá hạn
    if (
      phieuMuon.trangThai === "dangmuon" &&
      phieuMuon.ngayTra < new Date() &&
      !phieuMuon.ngayThucTra
    ) {
      phieuMuon.trangThai = "quahan";
      await phieuMuon.save();
    }

    // Lấy thông tin đầy đủ sau khi cập nhật
    phieuMuon = await layThongTinPhieuMuon(id);

    return res.status(200).json({
      thanhCong: true,
      duLieu: phieuMuon,
    });
  } catch (error) {
    console.error("Lỗi lấy chi tiết phiếu mượn:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy chi tiết phiếu mượn",
      loi: error.message,
    });
  }
};

// ==========================================
// 3. NHÂN VIÊN TẠO PHIẾU MƯỢN TRỰC TIẾP
// ==========================================

exports.themPhieuMuon = async (req, res) => {
  try {
    const { maDocGia, maSach, ngayTra } = req.body;

    // 1. Kiểm tra dữ liệu đầu vào
    if (!maDocGia || !maSach || !ngayTra) {
      return res.status(400).json({
        thanhCong: false,
        thongBao:
          "Vui lòng nhập mã độc giả, mã sách và ngày hẹn trả",
      });
    }

    // 2. Kiểm tra ngày hẹn trả
    const hanTra = new Date(ngayTra);

    if (
      Number.isNaN(hanTra.getTime()) ||
      hanTra <= new Date()
    ) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Ngày hẹn trả phải là ngày trong tương lai",
      });
    }

    // 3. Tìm độc giả
    const docGia = await DocGia.findOne({ maDocGia });

    if (!docGia) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: `Không tìm thấy độc giả có mã ${maDocGia}`,
      });
    }

    // 4. Tìm sách
    const sach = await Sach.findOne({ maSach });

    if (!sach) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: `Không tìm thấy sách có mã ${maSach}`,
      });
    }

    // 5. Trừ kho có điều kiện để tránh số lượng âm
    const sachCon = await Sach.findOneAndUpdate(
      {
        _id: sach._id,
        soQuyen: { $gt: 0 },
      },
      {
        $inc: { soQuyen: -1 },
      },
      {
        new: true,
      }
    );

    if (!sachCon) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Sách đã hết, không thể cho mượn",
      });
    }

    // 6. Tạo phiếu mượn
    // Chỉ hoàn kho nếu thao tác tạo phiếu thất bại
    let phieuMuon;

    try {
      phieuMuon = await TheoDoiMuonSach.create({
        maDocGia: docGia._id,
        maSach: sach._id,
        ngayMuon: new Date(),
        ngayTra: hanTra,
        ngayThucTra: null,
        trangThai: "dangmuon",
      });
    } catch (errorTaoPhieu) {
      await Sach.updateOne(
        { _id: sach._id },
        { $inc: { soQuyen: 1 } }
      );

      throw errorTaoPhieu;
    }

    // 7. Lấy thông tin phiếu sau khi tạo
    const ketQua = await layThongTinPhieuMuon(phieuMuon._id);

    return res.status(201).json({
      thanhCong: true,
      thongBao: "Tạo phiếu mượn và xác nhận cho mượn thành công",
      duLieu: ketQua,
    });
  } catch (error) {
    console.error("Lỗi tạo phiếu mượn:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi tạo phiếu mượn",
      loi: error.message,
    });
  }
};

// ==========================================
// 4. NHÂN VIÊN XÁC NHẬN TRẢ SÁCH
// ==========================================

exports.traSach = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Kiểm tra ID phiếu mượn
    if (!kiemTraObjectId(id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID phiếu mượn không hợp lệ",
      });
    }

    // 2. Lấy trạng thái ban đầu của phiếu
    const phieuBanDau = await TheoDoiMuonSach.findOne({
      _id: id,
      trangThai: { $in: ["dangmuon", "quahan"] },
      ngayThucTra: null,
    });

    if (!phieuBanDau) {
      const phieuTonTai = await TheoDoiMuonSach.findById(id);

      if (!phieuTonTai) {
        return res.status(404).json({
          thanhCong: false,
          thongBao: "Không tìm thấy phiếu mượn",
        });
      }

      return res.status(400).json({
        thanhCong: false,
        thongBao: "Phiếu đã được trả hoặc không thể trả",
      });
    }

    const trangThaiBanDau = phieuBanDau.trangThai;
    const thoiGianTra = new Date();

    // 3. Cập nhật trạng thái có điều kiện
    // Điều kiện giúp tránh trường hợp hai nhân viên trả cùng một phiếu
    const phieuMuon = await TheoDoiMuonSach.findOneAndUpdate(
      {
        _id: id,
        trangThai: trangThaiBanDau,
        ngayThucTra: null,
      },
      {
        $set: {
          ngayThucTra: thoiGianTra,
          trangThai: "datra",
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!phieuMuon) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Phiếu mượn đã được xử lý bởi thao tác khác",
      });
    }

    // 4. Cộng lại số lượng sách
    try {
      const ketQuaCapNhat = await Sach.updateOne(
        { _id: phieuMuon.maSach },
        { $inc: { soQuyen: 1 } }
      );

      if (ketQuaCapNhat.matchedCount === 0) {
        throw new Error("Không tìm thấy sách để cập nhật số lượng");
      }
    } catch (errorCapNhatSach) {
      // 5. Nếu cộng kho thất bại, hoàn tác trạng thái phiếu
      try {
        await TheoDoiMuonSach.updateOne(
          {
            _id: phieuMuon._id,
            trangThai: "datra",
            ngayThucTra: thoiGianTra,
          },
          {
            $set: {
              trangThai: trangThaiBanDau,
              ngayThucTra: null,
            },
          }
        );
      } catch (errorHoanTac) {
        console.error("Lỗi hoàn tác phiếu trả sách:", errorHoanTac);
      }

      throw errorCapNhatSach;
    }

    // 6. Lấy thông tin phiếu sau khi trả sách
    const ketQua = await layThongTinPhieuMuon(id);

    return res.status(200).json({
      thanhCong: true,
      thongBao: "Trả sách thành công",
      duLieu: ketQua,
    });
  } catch (error) {
    console.error("Lỗi trả sách:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi trả sách",
      loi: error.message,
    });
  }
};

// ==========================================
// 5. ĐỘC GIẢ GỬI YÊU CẦU MƯỢN SÁCH
// ==========================================

exports.docGiaYeuCauMuonSach = async (req, res) => {
  try {
    const { maSach, ngayTra } = req.body;

    // 1. Kiểm tra dữ liệu đầu vào
    if (!maSach || !ngayTra) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng chọn sách và ngày hẹn trả",
      });
    }

    // 2. Lấy tài khoản đang đăng nhập
    const taiKhoan = await TaiKhoan.findById(req.taiKhoan.id);

    if (
      !taiKhoan ||
      taiKhoan.vaiTro !== "docgia" ||
      !taiKhoan.docGia
    ) {
      return res.status(403).json({
        thanhCong: false,
        thongBao: "Tài khoản chưa liên kết với hồ sơ độc giả",
      });
    }

    // 3. Kiểm tra ngày hẹn trả
    const hanTra = new Date(ngayTra);

    if (
      Number.isNaN(hanTra.getTime()) ||
      hanTra <= new Date()
    ) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Ngày hẹn trả phải là ngày trong tương lai",
      });
    }

    // 4. Tìm sách
    const sach = await Sach.findOne({ maSach });

    if (!sach) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy sách",
      });
    }

    if (sach.soQuyen <= 0) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Sách hiện đã hết",
      });
    }

    // 5. Tạo yêu cầu mượn
    // Chưa trừ kho ở bước này.
    const yeuCau = await TheoDoiMuonSach.create({
      maDocGia: taiKhoan.docGia,
      maSach: sach._id,
      ngayMuon: new Date(),
      ngayTra: hanTra,
      ngayThucTra: null,
      trangThai: "choxacnhan",
    });

    // 6. Lấy thông tin yêu cầu
    const duLieu = await layThongTinPhieuMuon(yeuCau._id);

    return res.status(201).json({
      thanhCong: true,
      thongBao:
        "Đã gửi yêu cầu mượn sách, vui lòng chờ nhân viên xác nhận",
      duLieu,
    });
  } catch (error) {
    console.error("Lỗi gửi yêu cầu mượn sách:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi gửi yêu cầu mượn sách",
      loi: error.message,
    });
  }
};

// ==========================================
// 6. NHÂN VIÊN XÁC NHẬN YÊU CẦU MƯỢN
// ==========================================

exports.xacNhanYeuCauMuon = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Kiểm tra ID
    if (!kiemTraObjectId(id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID yêu cầu không hợp lệ",
      });
    }

    // 2. Chỉ lấy yêu cầu đang chờ xác nhận
    const yeuCau = await TheoDoiMuonSach.findOne({
      _id: id,
      trangThai: "choxacnhan",
    });

    if (!yeuCau) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy yêu cầu đang chờ xác nhận",
      });
    }

    // 3. Kiểm tra ngày hẹn trả
    if (yeuCau.ngayTra <= new Date()) {
      return res.status(400).json({
        thanhCong: false,
        thongBao:
          "Ngày hẹn trả đã qua. Không thể xác nhận yêu cầu này.",
      });
    }

    // 4. Trừ kho có điều kiện
    const sachCon = await Sach.findOneAndUpdate(
      {
        _id: yeuCau.maSach,
        soQuyen: { $gt: 0 },
      },
      {
        $inc: { soQuyen: -1 },
      },
      {
        new: true,
      }
    );

    if (!sachCon) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Sách đã hết, không thể xác nhận yêu cầu",
      });
    }

    // 5. Chuyển trạng thái yêu cầu sang đang mượn
    // Chỉ hoàn kho nếu thao tác cập nhật trạng thái thất bại
    let ketQua;

    try {
      ketQua = await TheoDoiMuonSach.findOneAndUpdate(
        {
          _id: id,
          trangThai: "choxacnhan",
        },
        {
          $set: { trangThai: "dangmuon" },
        },
        {
          new: true,
          runValidators: true,
        }
      );
    } catch (errorCapNhatPhieu) {
      await Sach.updateOne(
        { _id: yeuCau.maSach },
        { $inc: { soQuyen: 1 } }
      );

      throw errorCapNhatPhieu;
    }

    // 6. Nếu yêu cầu đã được nhân viên khác xử lý
    if (!ketQua) {
      await Sach.updateOne(
        { _id: yeuCau.maSach },
        { $inc: { soQuyen: 1 } }
      );

      return res.status(409).json({
        thanhCong: false,
        thongBao: "Yêu cầu đã được xử lý trước đó",
      });
    }

    // 7. Lấy thông tin phiếu sau khi xác nhận
    const duLieu = await layThongTinPhieuMuon(ketQua._id);

    return res.status(200).json({
      thanhCong: true,
      thongBao: "Đã xác nhận yêu cầu mượn sách",
      duLieu,
    });
  } catch (error) {
    console.error("Lỗi xác nhận yêu cầu mượn:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi xác nhận yêu cầu mượn",
      loi: error.message,
    });
  }
};

// ==========================================
// 7. ĐỘC GIẢ XEM LỊCH SỬ MƯỢN CỦA MÌNH
// ==========================================

exports.layLichSuMuonCuaDocGia = async (req, res) => {
  try {
    // 1. Kiểm tra quyền độc giả
    if (
      !req.taiKhoan ||
      req.taiKhoan.vaiTro !== "docgia"
    ) {
      return res.status(403).json({
        thanhCong: false,
        thongBao: "Chỉ độc giả mới được xem lịch sử mượn cá nhân",
      });
    }

    // 2. Lấy hồ sơ độc giả từ tài khoản đăng nhập
    const taiKhoan = await TaiKhoan.findById(req.taiKhoan.id)
      .select("docGia");

    if (!taiKhoan || !taiKhoan.docGia) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Tài khoản chưa được liên kết với hồ sơ độc giả",
      });
    }

    // 3. Cập nhật trạng thái quá hạn của độc giả này
    await capNhatPhieuQuaHan(taiKhoan.docGia);

    // 4. Lấy lịch sử mượn
    const danhSach = await TheoDoiMuonSach.find({
      maDocGia: taiKhoan.docGia,
    })
      .populate(
        "maSach",
        "maSach tenSach tacGia theLoai namXuatBan"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      thanhCong: true,
      soLuong: danhSach.length,
      duLieu: danhSach,
    });
  } catch (error) {
    console.error("Lỗi lấy lịch sử mượn sách:", error);

    return res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy lịch sử mượn sách",
      loi: error.message,
    });
  }
};
