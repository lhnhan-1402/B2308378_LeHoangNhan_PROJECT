
const DocGia = require("../models/DocGia");

// GET: Lấy danh sách độc giả
exports.layDanhSachDocGia = async (req, res) => {
  try {
    const danhSach = await DocGia.find().sort({ createdAt: -1 });

    res.status(200).json({
      thanhCong: true,
      duLieu: danhSach
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy danh sách độc giả",
      loi: error.message
    });
  }
};

// GET: Lấy thông tin một độc giả theo ID MongoDB
exports.layDocGiaTheoId = async (req, res) => {
  try {
    const docGia = await DocGia.findById(req.params.id);

    if (!docGia) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy độc giả"
      });
    }

    res.status(200).json({
      thanhCong: true,
      duLieu: docGia
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi lấy thông tin độc giả",
      loi: error.message
    });
  }
};

// POST: Thêm độc giả
exports.themDocGia = async (req, res) => {
  try {
    const {
      maDocGia,
      hoLot,
      ten,
      ngaySinh,
      diaChi,
      dienThoai
    } = req.body;

    if (!maDocGia || !hoLot || !ten) {
      return res.status(400).json({
        thanhCong: false,
        thongBao: "Vui lòng nhập mã độc giả, họ lót và tên"
      });
    }

    const daTonTai = await DocGia.findOne({ maDocGia });

    if (daTonTai) {
      return res.status(409).json({
        thanhCong: false,
        thongBao: "Mã độc giả đã tồn tại"
      });
    }

    const docGiaMoi = await DocGia.create({
      maDocGia,
      hoLot,
      ten,
      ngaySinh: ngaySinh || undefined,
      diaChi,
      dienThoai
    });

    res.status(201).json({
      thanhCong: true,
      thongBao: "Thêm độc giả thành công",
      duLieu: docGiaMoi
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi thêm độc giả",
      loi: error.message
    });
  }
};

// PUT: Cập nhật độc giả
exports.capNhatDocGia = async (req, res) => {
  try {
    const {
      maDocGia,
      hoLot,
      ten,
      ngaySinh,
      diaChi,
      dienThoai
    } = req.body;

    const docGia = await DocGia.findById(req.params.id);

    if (!docGia) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy độc giả"
      });
    }

    if (maDocGia) docGia.maDocGia = maDocGia;
    if (hoLot !== undefined) docGia.hoLot = hoLot;
    if (ten !== undefined) docGia.ten = ten;
    if (ngaySinh !== undefined) {
      docGia.ngaySinh = ngaySinh || null;
    }
    if (diaChi !== undefined) docGia.diaChi = diaChi;
    if (dienThoai !== undefined) {
      docGia.dienThoai = dienThoai;
    }

    await docGia.save();

    res.status(200).json({
      thanhCong: true,
      thongBao: "Cập nhật độc giả thành công",
      duLieu: docGia
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi cập nhật độc giả",
      loi: error.message
    });
  }
};

// DELETE: Xóa độc giả
exports.xoaDocGia = async (req, res) => {
  try {
    const docGia = await DocGia.findById(req.params.id);

    if (!docGia) {
      return res.status(404).json({
        thanhCong: false,
        thongBao: "Không tìm thấy độc giả"
      });
    }

    await DocGia.findByIdAndDelete(req.params.id);

    res.status(200).json({
      thanhCong: true,
      thongBao: "Xóa độc giả thành công"
    });
  } catch (error) {
    res.status(500).json({
      thanhCong: false,
      thongBao: "Lỗi khi xóa độc giả",
      loi: error.message
    });
  }
};
