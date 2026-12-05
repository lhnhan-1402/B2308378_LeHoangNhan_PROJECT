
const mongoose = require("mongoose");

const taiKhoanSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    matKhau: {
      type: String,
      required: true
    },
    vaiTro: {
      type: String,
      enum: ["admin", "nhanvien", "docgia"],
      default: "docgia"
    },
    docGia: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DocGia",
      default: null
    },
    nhanVien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NhanVien",
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("TaiKhoan", taiKhoanSchema);
