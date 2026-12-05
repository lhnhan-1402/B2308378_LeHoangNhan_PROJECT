<template>
  <div class="auth-page">
    <div class="auth-card">
      <!-- Bên trái: hình ảnh thư viện -->
      <section class="auth-visual">
        <div class="visual-brand">
          <span class="brand-icon">TV</span>
          <span>THƯ VIỆN TRỰC TUYẾN</span>
        </div>

        <div class="visual-content">
          <span class="visual-label">MỞ RA CHÂN TRỜI MỚI</span>
          <h2>Khám phá<br />Thế giới Tri Thức</h2>
          <p>
            Đăng ký tài khoản để lưu lại hành trình đọc sách, khám phá những
            cuốn sách thú vị và phát triển mỗi ngày.
          </p>
          <div class="visual-decoration">
            <span>✦</span>
            <span>Một tài khoản · Ngàn khám phá</span>
          </div>
        </div>
      </section>

      <!-- Bên phải: biểu mẫu đăng ký -->
      <section class="auth-panel register-panel">
        <div class="form-heading">
          <span class="heading-icon">📖</span>
          <div>
            <h1>Tạo tài khoản mới</h1>
            <p>Trở thành thành viên của thư viện trực tuyến.</p>
          </div>
        </div>

        <div class="step-indicator">
          <span class="step-number">1</span>
          <span>Thông tin tài khoản</span>
          <span class="step-line"></span>
          <span class="step-number muted">2</span>
          <span class="step-muted">Thông tin cá nhân</span>
        </div>

        <form @submit.prevent="dangKy" class="auth-form">
          <!-- Ngày sinh -->
          <div class="field-group">
            <label for="ngaySinh">Ngày sinh</label>
            <input
              id="ngaySinh"
              v-model="form.ngaySinh"
              type="date"
              :max="ngayHienTai"
            />
          </div>

          <!-- Họ và tên lót -->
          <div class="field-group">
            <label for="hoLot">Họ và tên lót <span>*</span></label>
            <input
              id="hoLot"
              v-model.trim="form.hoLot"
              type="text"
              placeholder="Nhập họ và tên lót"
              required
            />
          </div>

          <!-- Tên -->
          <div class="field-group">
            <label for="ten">Tên <span>*</span></label>
            <input
              id="ten"
              v-model.trim="form.ten"
              type="text"
              placeholder="Nhập tên của bạn"
              required
            />
          </div>

          <!-- Địa chỉ -->
          <div class="field-group">
            <label for="diaChi">Địa chỉ</label>
            <input
              id="diaChi"
              v-model.trim="form.diaChi"
              type="text"
              placeholder="Nhập địa chỉ"
            />
          </div>

          <!-- Số điện thoại -->
          <div class="field-group">
            <label for="dienThoai">Số điện thoại</label>
            <input
              id="dienThoai"
              v-model.trim="form.dienThoai"
              type="tel"
              placeholder="Nhập số điện thoại"
            />
          </div>

          <!-- Email -->
          <div class="field-group">
            <label for="email">Email <span>*</span></label>
            <input
              id="email"
              v-model.trim="form.email"
              type="email"
              placeholder="vidu@example.com"
              autocomplete="email"
              required
            />
          </div>

          <!-- Mật khẩu -->
          <div class="field-group">
            <label for="matKhau">Mật khẩu <span>*</span></label>
            <input
              id="matKhau"
              v-model="form.matKhau"
              type="password"
              placeholder="Ít nhất 8 ký tự"
              minlength="8"
              autocomplete="new-password"
              required
            />
          </div>

          <!-- Xác nhận mật khẩu -->
          <div class="field-group">
            <label for="xacNhanMatKhau">
              Xác nhận mật khẩu <span>*</span>
            </label>
            <input
              id="xacNhanMatKhau"
              v-model="xacNhanMatKhau"
              type="password"
              placeholder="Nhập lại mật khẩu"
              minlength="8"
              autocomplete="new-password"
              required
            />
          </div>

          <!-- Nút đăng ký -->
          <button type="submit" class="submit-btn" :disabled="dangXuLy">
            {{ dangXuLy ? "Đang đăng ký..." : "Tạo tài khoản →" }}
          </button>

          <!-- Thông báo -->
          <p
            v-if="thongBao"
            class="message"
            :class="{ success: dangKyThanhCong }"
            role="status"
          >
            {{ thongBao }}
          </p>

          <!-- Chuyển đến đăng nhập -->
          <p v-if="dangKyThanhCong" class="success-action">
            <router-link to="/login"> Đến trang đăng nhập → </router-link>
          </p>
        </form>

        <div v-if="!dangKyThanhCong" class="form-footer">
          <span>Đã có tài khoản?</span>
          <router-link to="/login">Đăng nhập ngay</router-link>
        </div>

        <p class="privacy-note">© Thư viện trực tuyến · Kết nối tri thức</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import api from "../services/api";

// Thông tin đăng ký
const form = reactive({
  hoLot: "",
  ten: "",
  ngaySinh: "",
  diaChi: "",
  dienThoai: "",
  email: "",
  matKhau: "",
});

// Các biến trạng thái
const xacNhanMatKhau = ref("");
const thongBao = ref("");
const dangXuLy = ref(false);
const dangKyThanhCong = ref(false);

// Lấy ngày hiện tại để giới hạn ngày sinh
const ngayHienTai = computed(() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
});

// Hàm đăng ký tài khoản
async function dangKy() {
  thongBao.value = "";
  dangKyThanhCong.value = false;

  // Kiểm tra mật khẩu
  if (form.matKhau.length < 8) {
    thongBao.value = "Mật khẩu phải có ít nhất 8 ký tự.";
    return;
  }

  // Kiểm tra xác nhận mật khẩu
  if (form.matKhau !== xacNhanMatKhau.value) {
    thongBao.value = "Mật khẩu xác nhận không khớp.";
    return;
  }

  dangXuLy.value = true;

  try {
    // Dữ liệu gửi đến backend
    // Không gửi maDocGia vì backend sẽ tự động tạo mã
    const duLieuGuiDi = {
      hoLot: form.hoLot,
      ten: form.ten,
      ngaySinh: form.ngaySinh || undefined,
      diaChi: form.diaChi,
      dienThoai: form.dienThoai,
      email: form.email,
      matKhau: form.matKhau,
    };

    const response = await api.post("/tai-khoan/dang-ky-doc-gia", duLieuGuiDi);

    const ketQua = response.data;

    if (ketQua.thanhCong === false) {
      thongBao.value = ketQua.thongBao || "Đăng ký thất bại.";
      return;
    }

    // Đăng ký thành công
    dangKyThanhCong.value = true;
    thongBao.value =
      ketQua.thongBao || "Đăng ký thành công! Bạn có thể đăng nhập.";

    // Xóa thông tin mật khẩu
    form.matKhau = "";
    xacNhanMatKhau.value = "";
  } catch (error) {
    thongBao.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Đăng ký thất bại. Vui lòng kiểm tra thông tin và backend.";
  } finally {
    dangXuLy.value = false;
  }
}
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap");
* {
  box-sizing: border-box;
}

.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  background:
    radial-gradient(ellipse at top left, #fff8ed 0%, transparent 45%),
    linear-gradient(135deg, #f6f3ed, #edf1fa);
  font-family: "Be Vietnam Pro", sans-serif;
}

.auth-card {
  width: min(1120px, 100%);
  display: grid;
  grid-template-columns: 0.85fr 1.15fr;
  overflow: hidden;
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 22px;
  box-shadow: 0 22px 65px rgba(45, 49, 66, 0.14);
}

/* Hình ảnh thư viện */
.auth-visual {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  min-height: 700px;
  padding: 30px;
  color: #fff;
  background:
    linear-gradient(
      180deg,
      rgba(27, 30, 35, 0.18) 0%,
      rgba(24, 28, 33, 0.25) 35%,
      rgba(20, 25, 30, 0.86) 100%
    ),
    url("https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1100&q=85")
      center / cover no-repeat;
}

.visual-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 1px;
}

.brand-icon {
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  border-radius: 10px;
  background: #fff;
  color: #5544db;
  font-size: 12px;
  letter-spacing: 0;
}

.visual-content {
  max-width: 360px;
  padding-bottom: 18px;
}

.visual-label {
  display: inline-block;
  margin-bottom: 15px;
  padding: 7px 11px;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 10px;
  letter-spacing: 2px;
}

.visual-content h2 {
  margin: 0 0 16px;
  font-size: clamp(27px, 3vw, 38px);
  line-height: 1.2;
  font-weight: 800;
  letter-spacing: -0.8px;
}

.visual-content p {
  max-width: 330px;
  margin: 0;
  color: #f0eee9;
  font-size: 14px;
  line-height: 1.8;
}

.visual-decoration {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 25px;
  color: #f4dfb5;
  font-size: 11px;
}

/* Form đăng ký */
.auth-panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 35px clamp(22px, 4vw, 48px);
  background: #fff;
}

.register-panel {
  justify-content: flex-start;
}

.form-heading {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  margin-bottom: 20px;
}

.heading-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: #f0edff;
  font-size: 21px;
}

.form-heading h1 {
  margin: 1px 0 7px;
  color: #242b3d;
  font-size: clamp(21px, 2.4vw, 27px);
  line-height: 1.25;
  font-weight: 800;
}

.form-heading p {
  margin: 0;
  color: #81899a;
  font-size: 12px;
  line-height: 1.6;
}

/* Các bước */
.step-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 21px;
  color: #6653e7;
  font-size: 11px;
  font-weight: 600;
}

.step-number {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border: 1px solid #7763ed;
  border-radius: 50%;
  background: #f1eeff;
}

.step-number.muted {
  border-color: #d7dbe5;
  background: #fff;
  color: #858c9a;
}

.step-line {
  width: 25px;
  height: 1px;
  background: #dfe2ea;
}

.step-muted {
  color: #8a91a0;
  font-weight: 400;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 13px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 13px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.field-group label {
  color: #333b4c;
  font-size: 12px;
  font-weight: 700;
}

.field-group label span {
  color: #e24b63;
}

.field-group input {
  width: 100%;
  min-width: 0;
  padding: 12px 13px;
  border: 1px solid #dfe3ec;
  border-radius: 9px;
  outline: none;
  background: #fff;
  color: #30384a;
  font-family: inherit;
  font-size: 12px;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.field-group input::placeholder {
  color: #a3a9b5;
}

.field-group input:focus {
  border-color: #7966ed;
  box-shadow: 0 0 0 3px rgba(105, 85, 239, 0.1);
}

.submit-btn {
  width: 100%;
  margin-top: 5px;
  padding: 13px 18px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(110deg, #6850f4, #4e3adf);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(94, 71, 227, 0.2);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 9px 19px rgba(94, 71, 227, 0.28);
}

.submit-btn:disabled {
  opacity: 0.65;
  cursor: wait;
}

.message {
  margin: 0;
  color: #c12e3b;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.message.success {
  color: #15803d;
}

.success-action {
  margin: 0;
  text-align: center;
}

.success-action a {
  color: #5945e8;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}

.form-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 20px;
  color: #858b99;
  font-size: 12px;
}

.form-footer a {
  color: #5945e8;
  font-weight: 700;
  text-decoration: none;
}

.form-footer a:hover,
.success-action a:hover {
  text-decoration: underline;
}

.privacy-note {
  margin: 24px 0 0;
  color: #a3a8b3;
  text-align: center;
  font-size: 10px;
}

@media (max-width: 760px) {
  .auth-page {
    padding: 18px 12px;
  }

  .auth-card {
    max-width: 520px;
    grid-template-columns: 1fr;
    border-radius: 18px;
  }

  .auth-visual {
    min-height: 230px;
    padding: 22px;
  }

  .visual-content {
    padding-top: 22px;
  }

  .visual-content h2 {
    font-size: 28px;
  }

  .visual-content p {
    font-size: 12px;
  }

  .visual-label {
    margin-bottom: 10px;
  }

  .visual-decoration {
    margin-top: 13px;
  }

  .auth-panel {
    padding: 28px 22px;
  }
}

@media (max-width: 400px) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .step-indicator {
    gap: 5px;
    font-size: 10px;
  }

  .step-line {
    width: 12px;
  }

  .auth-panel {
    padding: 24px 17px;
  }
}

/* Font chung */
.auth-page,
.auth-page input,
.auth-page button {
  font-family: "Be Vietnam Pro", sans-serif;
}

/* Tiêu đề: đậm, hiện đại */
.form-heading h1 {
  font-family: "Be Vietnam Pro", sans-serif;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.8px;
  line-height: 1.4;
  color: #202b40;
}

/* Dòng mô tả dưới tiêu đề */
.form-heading p {
  font-family: "Be Vietnam Pro", sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.7;
  color: #78849b;
  letter-spacing: 0;
}

/* Tiêu đề bên trái ảnh thư viện */
.visual-content h2 {
  font-family: "Be Vietnam Pro", sans-serif;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.35;
  letter-spacing: -0.8px;
}

/* Chữ trong biểu mẫu */
.field-group label {
  font-family: "Be Vietnam Pro", sans-serif;
  font-size: 13px;
  font-weight: 600;
}

/* Chữ trong ô nhập liệu */
.auth-page input {
  font-size: 14px;
  font-weight: 400;
}

/* Chữ trên nút */
.submit-btn {
  font-size: 14px;
  font-weight: 700;
}

/* Chữ đăng ký / đăng nhập */
.form-footer {
  font-size: 13px;
  font-weight: 400;
}

.form-footer a {
  font-weight: 700;
}
</style>
