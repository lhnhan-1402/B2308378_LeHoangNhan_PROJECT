
const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB da ket noi thanh cong!");
  } catch (error) {
    console.error("Loi ket noi MongoDB:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
