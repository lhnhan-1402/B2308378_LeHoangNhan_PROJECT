
const mongoose = require("mongoose");

const nhanVienSchema = new mongoose.Schema(
  {
    msnv: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    hoTenNhanVien: {
      type: String,
      required: true,
      trim: true
    },
    chucVu: {
      type: String,
      default: "Nhân viên"
    },
    diaChi: {
      type: String,
      default: ""
    },
    soDienThoai: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("NhanVien", nhanVienSchema);
