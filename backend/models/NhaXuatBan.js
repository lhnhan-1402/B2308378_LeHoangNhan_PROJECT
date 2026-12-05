
const mongoose = require("mongoose");

const nhaXuatBanSchema = new mongoose.Schema(
  {
    maNhaXuatBan: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    tenNhaXuatBan: {
      type: String,
      required: true,
      trim: true
    },
    diaChi: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "NhaXuatBan",
  nhaXuatBanSchema
);
