
const mongoose = require("mongoose");

const docGiaSchema = new mongoose.Schema(
  {
    maDocGia: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    hoLot: {
      type: String,
      required: true,
      trim: true
    },
    ten: {
      type: String,
      required: true,
      trim: true
    },
    ngaySinh: {
      type: Date
    },
    diaChi: {
      type: String,
      default: ""
    },
    dienThoai: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("DocGia", docGiaSchema);
