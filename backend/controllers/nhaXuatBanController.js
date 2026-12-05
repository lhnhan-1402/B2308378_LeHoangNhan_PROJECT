
const NhaXuatBan = require("../models/NhaXuatBan");

// Lấy danh sách nhà xuất bản
exports.layDanhSachNhaXuatBan = async (req, res) => {
  try {
    const danhSach = await NhaXuatBan.find().sort({ createdAt: -1 });

    res.status(200).json({
      thanhCong: true,
      duLieu: danhSach
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy danh sách nhà xuất bản",
      loi: error.message
    });
  }
};

// Lấy một nhà xuất bản theo ID MongoDB
exports.layNhaXuatBanTheoId = async (req, res) => {
  try {
    const nhaXuatBan = await NhaXuatBan.findById(req.params.id);

    if (!nhaXuatBan) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhà xuất bản"
      });
    }

    res.status(200).json({
      thanhCong: true,
      duLieu: nhaXuatBan
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "ID nhà xuất bản không hợp lệ",
      loi: error.message
    });
  }
};

// Thêm nhà xuất bản
exports.themNhaXuatBan = async (req, res) => {
  try {
    const { maNhaXuatBan, tenNhaXuatBan, diaChi } = req.body;

    if (!maNhaXuatBan || !tenNhaXuatBan) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập mã và tên nhà xuất bản"
      });
    }

    const daTonTai = await NhaXuatBan.findOne({ maNhaXuatBan });

    if (daTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Mã nhà xuất bản đã tồn tại"
      });
    }

    const nhaXuatBanMoi = await NhaXuatBan.create({
      maNhaXuatBan,
      tenNhaXuatBan,
      diaChi
    });

    res.status(201).json({
      thanhCong: true,
      thongBao: "Thêm nhà xuất bản thành công",
      duLieu: nhaXuatBanMoi
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể thêm nhà xuất bản",
      loi: error.message
    });
  }
};

// Cập nhật nhà xuất bản
exports.capNhatNhaXuatBan = async (req, res) => {
  try {
    const nhaXuatBan = await NhaXuatBan.findById(req.params.id);

    if (!nhaXuatBan) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhà xuất bản"
      });
    }

    const { maNhaXuatBan, tenNhaXuatBan, diaChi } = req.body;

    if (maNhaXuatBan !== undefined) {
      const maBiTrung = await NhaXuatBan.findOne({
        maNhaXuatBan,
        _id: { $ne: nhaXuatBan._id }
      });

      if (maBiTrung) {
        return res.status(409).json({
          thanhCong: false,
          thongBao: "Mã nhà xuất bản đã được sử dụng"
        });
      }

      nhaXuatBan.maNhaXuatBan = maNhaXuatBan;
    }

    if (tenNhaXuatBan !== undefined) {
      nhaXuatBan.tenNhaXuatBan = tenNhaXuatBan;
    }

    if (diaChi !== undefined) {
      nhaXuatBan.diaChi = diaChi;
    }

    await nhaXuatBan.save();

    res.status(200).json({
      thanhCong: true,
      thongBao: "Cập nhật nhà xuất bản thành công",
      duLieu: nhaXuatBan
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể cập nhật nhà xuất bản",
      loi: error.message
    });
  }
};

// Xóa nhà xuất bản
exports.xoaNhaXuatBan = async (req, res) => {
  try {
    const nhaXuatBan = await NhaXuatBan.findById(req.params.id);

    if (!nhaXuatBan) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy nhà xuất bản"
      });
    }

    // Không cho xóa nếu còn sách đang liên kết
    const Sach = require("../models/Sach");
    const sachDangSuDung = await Sach.exists({
      nhaXuatBan: nhaXuatBan._id
    });

    if (sachDangSuDung) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Không thể xóa nhà xuất bản đang có sách liên kết"
      });
    }

    await NhaXuatBan.findByIdAndDelete(req.params.id);

    res.status(200).json({
      thanhCong: true,
      thongBao: "Xóa nhà xuất bản thành công"
    });
  } catch (error) {
    res.status(400).json({
      thanhCong: false,
      thongBao: "Không thể xóa nhà xuất bản",
      loi: error.message
    });
  }
};
