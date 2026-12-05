
const mongoose = require("mongoose");

const theoDoiMuonSachSchema = new mongoose.Schema(
  {
    maDocGia: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DocGia",
      required: [true, "Vui lòng chọn độc giả"],
    },

    maSach: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sach",
      required: [true, "Vui lòng chọn sách"],
    },

    ngayMuon: {
      type: Date,
      default: Date.now,
      required: true,
    },

    ngayTra: {
      type: Date,
      required: [true, "Vui lòng nhập ngày hẹn trả"],
      validate: {
        validator: function (ngayTra) {
          return (
            ngayTra instanceof Date &&
            !Number.isNaN(ngayTra.getTime()) &&
            ngayTra > this.ngayMuon
          );
        },
        message: "Ngày hẹn trả phải sau ngày mượn",
      },
    },

    ngayThucTra: {
      type: Date,
      default: null,
    },

    trangThai: {
      type: String,
      enum: ["choxacnhan", "dangmuon", "datra", "quahan"],
      default: "choxacnhan",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "TheoDoiMuonSach",
  theoDoiMuonSachSchema
);
