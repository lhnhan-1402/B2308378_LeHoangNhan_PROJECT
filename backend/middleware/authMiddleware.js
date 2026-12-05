
const jwt = require("jsonwebtoken");

// Kiểm tra người dùng đã đăng nhập chưa
exports.xacThuc = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        thanhCong: false,
        thongBao: "Vui lòng đăng nhập để tiếp tục"
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        thanhCong: false,
        thongBao: "Token không hợp lệ"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.taiKhoan = {
      id: decoded.id,
      vaiTro: decoded.vaiTro
    };

    next();
  } catch (error) {
    return res.status(401).json({
      thanhCong: false,
      thongBao: "Token không hợp lệ hoặc đã hết hạn"
    });
  }
};

// Kiểm tra vai trò được phép truy cập
exports.phanQuyen = (...vaiTroDuocPhep) => {
  return (req, res, next) => {
    if (!req.taiKhoan) {
      return res.status(401).json({
        thanhCong: false,
        thongBao: "Vui lòng đăng nhập"
      });
    }

    if (!vaiTroDuocPhep.includes(req.taiKhoan.vaiTro)) {
      return res.status(403).json({
        thanhCong: false,
        thongBao: "Bạn không có quyền thực hiện chức năng này"
      });
    }

    next();
  };
};
