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
          <span class="visual-label">KHÔNG GIAN TRI THỨC</span>
          <h2>Khám phá<br />Thế giới Tri Thức</h2>
          <p>
            Mỗi cuốn sách là một hành trình mới. Hãy bắt đầu hành trình của bạn
            ngay hôm nay.
          </p>
          <div class="visual-decoration">
            <span>✦</span>
            <span>Đọc sách · Khám phá · Phát triển</span>
          </div>
        </div>
      </section>

      <!-- Bên phải: biểu mẫu đăng nhập -->
      <section class="auth-panel">
        <div class="form-heading">
          <span class="heading-icon">📚</span>
          <div>
            <h1>Chào mừng trở lại!</h1>
            <p>Đăng nhập để tiếp tục hành trình đọc sách.</p>
          </div>
        </div>

        <div class="welcome-note">
          <span>✦</span>
          <span>Tri thức bắt đầu từ một trang sách.</span>
        </div>

        <form @submit.prevent="dangNhap" class="auth-form">
          <div class="field-group">
            <label for="email">Địa chỉ email</label>
            <div class="input-wrap">
              <span class="input-icon">✉</span>
              <input
                id="email"
                v-model.trim="email"
                type="email"
                placeholder="Nhập email của bạn"
                autocomplete="email"
                required
              />
            </div>
          </div>

          <div class="field-group">
            <label for="matKhau">Mật khẩu</label>
            <div class="input-wrap">
              <span class="input-icon">♙</span>
              <input
                id="matKhau"
                v-model="matKhau"
                type="password"
                placeholder="Nhập mật khẩu"
                autocomplete="current-password"
                required
              />
            </div>
          </div>

          <button type="submit" class="submit-btn" :disabled="dangXuLy">
            {{ dangXuLy ? "Đang đăng nhập..." : "Đăng nhập →" }}
          </button>

          <p v-if="thongBao" class="message" role="alert">
            {{ thongBao }}
          </p>
        </form>

        <div class="form-footer">
          <span>Chưa có tài khoản?</span>
          <router-link to="/dang-ky">Đăng ký ngay</router-link>
        </div>

        <p class="privacy-note">© Thư viện trực tuyến · Kết nối tri thức</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const email = ref("");
const matKhau = ref("");
const thongBao = ref("");
const dangXuLy = ref(false);

async function dangNhap() {
  thongBao.value = "";
  dangXuLy.value = true;

  try {
    const response = await api.post("/tai-khoan/dang-nhap", {
      email: email.value,
      matKhau: matKhau.value,
    });

    const ketQua = response.data;
    const duLieu = ketQua.duLieu ?? ketQua;

    const token = duLieu.token ?? duLieu.accessToken;
    const taiKhoan = duLieu.taiKhoan ?? duLieu.user ?? duLieu;

    if (!token) {
      thongBao.value = "Không tìm thấy token đăng nhập. Vui lòng kiểm tra API.";
      return;
    }

    localStorage.setItem("token", token);

    if (taiKhoan.vaiTro) {
      localStorage.setItem("vaiTro", taiKhoan.vaiTro);
    }

    if (taiKhoan.email) {
      localStorage.setItem("email", taiKhoan.email);
    }

    if (taiKhoan.vaiTro === "docgia") {
      await router.push("/doc-gia/trang-chu");
    } else {
      await router.push("/");
    }
  } catch (error) {
    thongBao.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.";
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
  padding: 32px 20px;
  background:
    radial-gradient(ellipse at top left, #fff8ed 0%, transparent 45%),
    linear-gradient(135deg, #f6f3ed, #edf1fa);
  font-family: "Be Vietnam Pro", sans-serif;
}

.auth-card {
  width: min(1080px, 100%);
  min-height: 590px;
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  overflow: hidden;
  background: #fff;
  border: 1px solid rgba(255, 255, 255, 0.8);
  border-radius: 22px;
  box-shadow: 0 22px 65px rgba(45, 49, 66, 0.14);
}

/* Ảnh thư viện */
.auth-visual {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
  padding: 30px;
  color: #fff;
  background:
    linear-gradient(
      180deg,
      rgba(27, 30, 35, 0.18) 0%,
      rgba(24, 28, 33, 0.22) 35%,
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

/* Form đăng nhập */
.auth-panel {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 48px clamp(25px, 5vw, 62px);
  background: #fff;
}

.form-heading {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 25px;
}

.heading-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 47px;
  height: 47px;
  border-radius: 14px;
  background: #f0edff;
  font-size: 23px;
}

.form-heading h1 {
  margin: 1px 0 8px;
  color: #242b3d;
  font-size: clamp(22px, 2.5vw, 28px);
  line-height: 1.25;
  font-weight: 800;
}

.form-heading p {
  margin: 0;
  color: #81899a;
  font-size: 13px;
  line-height: 1.6;
}

.welcome-note {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 13px 14px;
  margin-bottom: 25px;
  border: 1px solid #eee9ff;
  border-radius: 10px;
  background: #faf9ff;
  color: #7262c9;
  font-size: 12px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  min-width: 0;
}

.field-group label {
  color: #333b4c;
  font-size: 13px;
  font-weight: 700;
}

.input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
  min-height: 52px;
  padding: 0 13px;

  box-sizing: border-box;
  border: 1px solid #e0e3ec;
  border-radius: 12px;
  background: #fff;

  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

/* Chỉ viền bên ngoài đổi màu khi focus */
.input-wrap:focus-within {
  border-color: #7966ed;
  box-shadow: 0 0 0 3px rgba(105, 85, 239, 0.12);
}

.input-icon {
  flex-shrink: 0;
  color: #8b82c8;
  font-size: 17px;
  line-height: 1;
}

/* Input không có viền riêng */
.input-wrap input {
  display: block;
  flex: 1;
  width: 0;
  min-width: 0;
  margin: 0;
  padding: 12px 0;

  box-sizing: border-box;
  border: none;
  border-radius: 0;
  outline: none;
  box-shadow: none;
  background: transparent;

  color: #30384a;
  font-family: inherit;
  font-size: 14px;
}

/* Vô hiệu hóa hiệu ứng focus của CSS chung */
.input-wrap input:focus {
  border: none;
  outline: none;
  box-shadow: none;
}

.input-wrap input::placeholder {
  color: #a3a9b5;
}

.submit-btn {
  width: 100%;
  margin-top: 3px;
  padding: 14px 18px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(110deg, #6850f4, #4e3adf);
  color: #fff;
  font-size: 14px;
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
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.form-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 26px;
  color: #858b99;
  font-size: 13px;
}

.form-footer a {
  color: #5945e8;
  font-weight: 700;
  text-decoration: none;
}

.form-footer a:hover {
  text-decoration: underline;
}

.privacy-note {
  margin: 35px 0 0;
  color: #a3a8b3;
  text-align: center;
  font-size: 10px;
}

@media (max-width: 720px) {
  .auth-page {
    padding: 20px 14px;
  }

  .auth-card {
    max-width: 480px;
    grid-template-columns: 1fr;
    min-height: auto;
    border-radius: 18px;
  }

  .auth-visual {
    min-height: 230px;
    padding: 22px;
  }

  .visual-content {
    padding: 25px 0 0;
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
    padding: 30px 23px;
  }

  .privacy-note {
    margin-top: 25px;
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
