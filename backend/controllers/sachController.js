
const Sach = require("../models/Sach");
const NhaXuatBan = require("../models/NhaXuatBan");
const mongoose = require("mongoose");

// Lấy danh sách sách
exports.layDanhSachSach = async (req, res) => {
  try {
    const danhSach = await Sach.find()
      .populate("nhaXuatBan", "maNhaXuatBan tenNhaXuatBan diaChi")
      .sort({ createdAt: -1 });

    res.status(200).json({
      thanhCong: true,
      duLieu: danhSach
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy danh sách sách",
      loi: error.message
    });
  }
};

// Lấy thông tin một sách theo ID MongoDB
exports.laySachTheoId = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID sách không hợp lệ"
      });
    }

    const sach = await Sach.findById(req.params.id)
      .populate("nhaXuatBan", "maNhaXuatBan tenNhaXuatBan diaChi");

    if (!sach) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy sách"
      });
    }

    res.status(200).json({
      thanhCong: true,
      duLieu: sach
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy thông tin sách",
      loi: error.message
    });
  }
};

// Thêm sách mới
exports.themSach = async (req, res) => {
  try {
    const {
      maSach,
      tenSach,
      donGia,
      soQuyen,
      namXuatBan,
      tacGia,
      maNhaXuatBan,
      theLoai,
      hinhAnh
    } = req.body;

    if (
      !maSach ||
      !tenSach ||
      donGia === undefined ||
      !tacGia ||
      !maNhaXuatBan
    ) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập mã sách, tên sách, đơn giá, tác giả và mã nhà xuất bản"
      });
    }

    const sachDaTonTai = await Sach.findOne({ maSach });

    if (sachDaTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Mã sách đã tồn tại"
      });
    }

    // Tìm nhà xuất bản bằng mã, ví dụ NXB001
    const nhaXuatBan = await NhaXuatBan.findOne({
      maNhaXuatBan
    });

    if (!nhaXuatBan) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhà xuất bản có mã " + maNhaXuatBan
      });
    }

    const sachMoi = await Sach.create({
      maSach,
      tenSach,
      donGia,
      soQuyen,
      namXuatBan,
      tacGia,
      nhaXuatBan: nhaXuatBan._id,
      theLoai,
      hinhAnh
    });

    const sachSauKhiTao = await Sach.findById(sachMoi._id)
      .populate("nhaXuatBan", "maNhaXuatBan tenNhaXuatBan diaChi");

    res.status(201).json({
      thanhCong: true,
      thongBao: "Thêm sách thành công",
      duLieu: sachSauKhiTao
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể thêm sách",
      loi: error.message
    });
  }
};

// Cập nhật thông tin sách
exports.capNhatSach = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID sách không hợp lệ"
      });
    }

    const sach = await Sach.findById(req.params.id);

    if (!sach) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy sách"
      });
    }

    const {
      maSach,
      tenSach,
      donGia,
      soQuyen,
      namXuatBan,
      tacGia,
      maNhaXuatBan,
      theLoai,
      hinhAnh
    } = req.body;

    if (maSach !== undefined) {
      const sachTrungMa = await Sach.findOne({
        maSach,
        _id: { $ne: sach._id }
      });

      if (sachTrungMa) {
        return res.status(409).json({
          thanhCong: false,
          thongBao: "Mã sách đã được sử dụng"
        });
      }

      sach.maSach = maSach;
    }

    if (tenSach !== undefined) sach.tenSach = tenSach;
    if (donGia !== undefined) sach.donGia = donGia;
    if (soQuyen !== undefined) sach.soQuyen = soQuyen;
    if (namXuatBan !== undefined) {
      sach.namXuatBan = namXuatBan;
    }
    if (tacGia !== undefined) sach.tacGia = tacGia;
    if (theLoai !== undefined) sach.theLoai = theLoai;
    if (hinhAnh !== undefined) sach.hinhAnh = hinhAnh;

    // Nếu đổi nhà xuất bản, tìm theo mã nhà xuất bản
    if (maNhaXuatBan !== undefined) {
      const nhaXuatBan = await NhaXuatBan.findOne({
        maNhaXuatBan
      });

      if (!nhaXuatBan) {
        return res.status(404).json({
          thanhCong: false,
          thongBao: "Không tìm thấy nhà xuất bản có mã " + maNhaXuatBan
        });
      }

      sach.nhaXuatBan = nhaXuatBan._id;
    }

    await sach.save();

    const sachDaCapNhat = await Sach.findById(sach._id)
      .populate("nhaXuatBan", "maNhaXuatBan tenNhaXuatBan diaChi");

    res.status(200).json({
      thanhCong: true,
      thongBao: "Cập nhật sách thành công",
      duLieu: sachDaCapNhat
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể cập nhật sách",
      loi: error.message
    });
  }
};

// Xóa sách
exports.xoaSach = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "ID sách không hợp lệ"
      });
    }

    const sach = await Sach.findById(req.params.id);

    if (!sach) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy sách"
      });
    }

    await Sach.findByIdAndDelete(req.params.id);

    res.status(200).json({
      thanhCong: true,
      thongBao: "Xóa sách thành công"
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi xóa sách",
      loi: error.message
    });
  }
};
