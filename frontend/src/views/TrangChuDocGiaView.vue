<template>
  <div class="reader-page">
    <!-- HEADER -->
    <header class="topbar">
      <router-link to="/doc-gia/trang-chu" class="brand">
        <span class="brand-icon">📚</span>
        <span class="brand-text">
          <strong>Thư viện trực tuyến</strong>
          <small>Không gian đọc sách của bạn</small>
        </span>
      </router-link>

      <nav class="header-actions">
        <router-link
          to="/doc-gia/trang-chu"
          class="nav-link"
          active-class="active"
          exact-active-class="active"
        >
          <span>⌂</span>
          Trang chủ
        </router-link>

        <router-link
          to="/doc-gia/lich-su-muon"
          class="nav-link"
          active-class="active"
        >
          <span>📖</span>
          Lịch sử mượn
        </router-link>

        <div class="account">
          <div class="avatar">Đ</div>
          <span class="welcome">
            <small>Xin chào,</small>
            <strong>Độc giả</strong>
          </span>
          <button class="logout-btn" @click="dangXuat">Đăng xuất</button>
        </div>
      </nav>
    </header>

    <!-- NỘI DUNG -->
    <main class="container">
      <!-- BANNER -->
      <section class="hero">
        <div class="hero-content">
          <span class="eyebrow">KHÁM PHÁ TRI THỨC</span>
          <h1>Tìm cuốn sách dành cho bạn</h1>
          <p>
            Khám phá kho sách và tìm những cuốn sách phù hợp với sở thích của
            bạn.
          </p>
          <a href="#danh-muc-sach" class="hero-button">
            Khám phá sách <span>→</span>
          </a>
        </div>

        <div class="hero-art" aria-hidden="true">
          <div class="hero-circle"></div>
          <span class="hero-book">📖</span>
          <span class="hero-star star-one">✦</span>
          <span class="hero-star star-two">✧</span>
        </div>
      </section>

      <!-- DANH MỤC SÁCH -->
      <section id="danh-muc-sach" class="catalog">
        <div class="section-heading">
          <div>
            <span class="section-kicker">KHO SÁCH THƯ VIỆN</span>
            <h2>Danh mục sách</h2>
            <p>Tìm kiếm và khám phá những cuốn sách yêu thích.</p>
          </div>

          <div class="book-count">
            <span>📚</span>
            <div>
              <strong>{{ sachDaLoc.length }}</strong>
              <small>cuốn sách</small>
            </div>
          </div>
        </div>

        <!-- TÌM KIẾM -->
        <div class="search-box">
          <span class="search-icon">⌕</span>
          <input
            v-model.trim="tuKhoa"
            type="search"
            placeholder="Tìm theo tên sách, tác giả, mã sách..."
            aria-label="Tìm kiếm sách"
          />
          <button
            v-if="tuKhoa"
            class="clear-btn"
            type="button"
            @click="tuKhoa = ''"
          >
            Xóa
          </button>
        </div>

        <div class="result-caption" v-if="!dangTai && !thongBaoLoi">
          <span>
            {{ tuKhoa ? "Kết quả tìm kiếm" : "Tất cả sách" }}
          </span>
          <span>{{ sachDaLoc.length }} kết quả</span>
        </div>

        <!-- TRẠNG THÁI TẢI -->
        <div v-if="dangTai" class="state-panel">
          <span class="state-icon">📚</span>
          <h3>Đang tải danh sách sách...</h3>
          <p>Vui lòng chờ trong giây lát.</p>
        </div>

        <div v-else-if="thongBaoLoi" class="state-panel error-panel">
          <span class="state-icon">⚠️</span>
          <h3>Không thể tải danh sách sách</h3>
          <p>{{ thongBaoLoi }}</p>
          <button class="primary-btn retry-btn" @click="layDanhSachSach">
            Thử lại
          </button>
        </div>

        <!-- LƯỚI SÁCH -->
        <div v-else-if="sachDaLoc.length" class="book-grid">
          <article
            v-for="sach in sachDaLoc"
            :key="sach._id || sach.maSach"
            class="book-card"
          >
            <div class="book-cover">
              <img
                v-if="sach.hinhAnh"
                :src="sach.hinhAnh"
                :alt="sach.tenSach || 'Bìa sách'"
                @error="loiAnh"
              />
              <span v-else class="cover-placeholder">📚</span>

              <span
                class="stock-badge"
                :class="{
                  unavailable: Number(sach.soQuyen) <= 0,
                }"
              >
                <span class="stock-dot"></span>
                {{ Number(sach.soQuyen) > 0 ? "Còn sách" : "Hết sách" }}
              </span>
            </div>

            <div class="book-info">
              <span class="book-code">
                {{ sach.maSach || "Chưa có mã" }}
              </span>

              <h3 :title="sach.tenSach">
                {{ sach.tenSach || "Chưa có tên sách" }}
              </h3>

              <p class="author">
                <span>✍</span>
                {{ sach.tacGia || "Chưa cập nhật tác giả" }}
              </p>

              <div class="book-details">
                <p>
                  <span>Thể loại</span>
                  <strong>{{ sach.theLoai || "Chưa cập nhật" }}</strong>
                </p>

                <p>
                  <span>Nhà xuất bản</span>
                  <strong>{{ tenNhaXuatBan(sach.nhaXuatBan) }}</strong>
                </p>

                <p>
                  <span>Năm xuất bản</span>
                  <strong>{{ sach.namXuatBan || "Chưa cập nhật" }}</strong>
                </p>

                <p>
                  <span>Số lượng còn</span>
                  <strong
                    :class="{
                      'out-of-stock': Number(sach.soQuyen) <= 0,
                    }"
                  >
                    {{ sach.soQuyen ?? 0 }} quyển
                  </strong>
                </p>
              </div>

              <button
                class="detail-btn"
                type="button"
                @click="xemChiTiet(sach)"
              >
                Xem chi tiết
                <span>→</span>
              </button>
            </div>
          </article>
        </div>

        <!-- KHÔNG CÓ KẾT QUẢ -->
        <div v-else class="state-panel">
          <span class="state-icon">🔎</span>
          <h3>Không tìm thấy sách</h3>
          <p>Em thử nhập từ khóa khác nhé.</p>
          <button v-if="tuKhoa" class="secondary-btn" @click="tuKhoa = ''">
            Xem tất cả sách
          </button>
        </div>
      </section>
    </main>

    <!-- CHI TIẾT SÁCH -->
    <Teleport to="body">
      <div
        v-if="sachDangXem"
        class="modal-overlay"
        @click.self="dongChiTiet"
        @keydown.esc="dongChiTiet"
      >
        <section
          class="detail-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-detail-title"
        >
          <button
            class="close-btn"
            type="button"
            aria-label="Đóng chi tiết"
            @click="dongChiTiet"
          >
            ✕
          </button>

          <div class="modal-cover">
            <img
              v-if="sachDangXem.hinhAnh"
              :src="sachDangXem.hinhAnh"
              :alt="sachDangXem.tenSach || 'Bìa sách'"
              @error="loiAnh"
            />
            <span v-else class="modal-cover-placeholder">📚</span>

            <span
              class="stock-badge modal-stock"
              :class="{
                unavailable: Number(sachDangXem.soQuyen) <= 0,
              }"
            >
              {{ Number(sachDangXem.soQuyen) > 0 ? "Còn sách" : "Hết sách" }}
            </span>
          </div>

          <div class="modal-info">
            <span class="section-kicker">THÔNG TIN SÁCH</span>
            <h2 id="book-detail-title">
              {{ sachDangXem.tenSach || "Chưa có tên sách" }}
            </h2>

            <div class="detail-list">
              <p>
                <span>Mã sách</span>
                <strong>{{ sachDangXem.maSach || "—" }}</strong>
              </p>
              <p>
                <span>Tác giả</span>
                <strong>{{ sachDangXem.tacGia || "Chưa cập nhật" }}</strong>
              </p>
              <p>
                <span>Thể loại</span>
                <strong>{{ sachDangXem.theLoai || "Chưa cập nhật" }}</strong>
              </p>
              <p>
                <span>Nhà xuất bản</span>
                <strong>{{ tenNhaXuatBan(sachDangXem.nhaXuatBan) }}</strong>
              </p>
              <p>
                <span>Năm xuất bản</span>
                <strong>{{ sachDangXem.namXuatBan || "Chưa cập nhật" }}</strong>
              </p>
              <p>
                <span>Số lượng còn</span>
                <strong>{{ sachDangXem.soQuyen ?? 0 }} quyển</strong>
              </p>
            </div>

            <div class="borrow-form">
              <div class="form-heading">
                <span class="form-icon">📅</span>
                <div>
                  <strong>Yêu cầu mượn sách</strong>
                  <small>Chọn ngày dự kiến trả sách.</small>
                </div>
              </div>

              <label for="ngayTraMuon">Ngày hẹn trả sách</label>
              <input
                id="ngayTraMuon"
                v-model="ngayTraMuon"
                type="date"
                :min="ngayToiThieu"
                :disabled="Number(sachDangXem.soQuyen) <= 0 || dangGuiYeuCau"
              />

              <p
                v-if="thongBaoMuon"
                class="borrow-message"
                :class="{ success: guiThanhCong }"
                role="status"
              >
                {{ thongBaoMuon }}
              </p>

              <p
                v-if="Number(sachDangXem.soQuyen) <= 0"
                class="unavailable-note"
              >
                Hiện tại sách đã hết. Em có thể xem thông tin nhưng chưa thể gửi
                yêu cầu mượn.
              </p>

              <button
                class="primary-btn borrow-btn"
                type="button"
                :disabled="
                  dangGuiYeuCau ||
                  Number(sachDangXem.soQuyen) <= 0 ||
                  !ngayTraMuon
                "
                @click="guiYeuCauMuon"
              >
                {{
                  dangGuiYeuCau
                    ? "Đang gửi yêu cầu..."
                    : Number(sachDangXem.soQuyen) <= 0
                      ? "Sách đã hết"
                      : "Yêu cầu mượn sách"
                }}
              </button>

              <button
                class="secondary-btn close-detail-btn"
                type="button"
                @click="dongChiTiet"
              >
                Đóng chi tiết
              </button>
            </div>
          </div>
        </section>
      </div>
    </Teleport>

    <footer class="footer">
      <span>📚</span>
      <p>Thư viện trực tuyến</p>
      <small>Khám phá tri thức mỗi ngày</small>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const danhSachSach = ref([]);
const tuKhoa = ref("");
const dangTai = ref(false);
const thongBaoLoi = ref("");
const sachDangXem = ref(null);

const ngayTraMuon = ref("");
const dangGuiYeuCau = ref(false);
const thongBaoMuon = ref("");
const guiThanhCong = ref(false);

const ngayToiThieu = computed(() => {
  const ngay = new Date();
  ngay.setDate(ngay.getDate() + 1);

  const nam = ngay.getFullYear();
  const thang = String(ngay.getMonth() + 1).padStart(2, "0");
  const ngayTrongThang = String(ngay.getDate()).padStart(2, "0");

  return `${nam}-${thang}-${ngayTrongThang}`;
});

const sachDaLoc = computed(() => {
  const tuKhoaTim = tuKhoa.value.trim().toLocaleLowerCase("vi");

  return danhSachSach.value.filter((sach) => {
    const noiDung = [
      sach.maSach,
      sach.tenSach,
      sach.tacGia,
      sach.theLoai,
      tenNhaXuatBan(sach.nhaXuatBan),
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase("vi");

    return noiDung.includes(tuKhoaTim);
  });
});

function tenNhaXuatBan(nhaXuatBan) {
  if (!nhaXuatBan) return "Chưa cập nhật";

  if (typeof nhaXuatBan === "object") {
    return nhaXuatBan.tenNhaXuatBan || "Chưa cập nhật";
  }

  return nhaXuatBan;
}

function layToken() {
  const token = localStorage.getItem("token");

  if (!token) {
    router.replace("/login");
    return null;
  }

  return token;
}

async function layDanhSachSach() {
  const token = layToken();
  if (!token) return;

  dangTai.value = true;
  thongBaoLoi.value = "";

  try {
    const response = await api.get("/sach", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ketQua = response.data;
    const duLieu = ketQua.duLieu ?? ketQua;

    if (Array.isArray(duLieu)) {
      danhSachSach.value = duLieu;
    } else if (Array.isArray(duLieu.sach)) {
      danhSachSach.value = duLieu.sach;
    } else if (Array.isArray(duLieu.data)) {
      danhSachSach.value = duLieu.data;
    } else {
      danhSachSach.value = [];
    }
  } catch (error) {
    thongBaoLoi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể tải danh sách sách. Em hãy kiểm tra backend.";
  } finally {
    dangTai.value = false;
  }
}

function xemChiTiet(sach) {
  sachDangXem.value = sach;
  ngayTraMuon.value = "";
  thongBaoMuon.value = "";
  guiThanhCong.value = false;
}

function dongChiTiet() {
  if (dangGuiYeuCau.value) return;

  sachDangXem.value = null;
  ngayTraMuon.value = "";
  thongBaoMuon.value = "";
  guiThanhCong.value = false;
}

function loiAnh(event) {
  event.target.style.display = "none";
}

async function dangXuat() {
  localStorage.removeItem("token");
  localStorage.removeItem("vaiTro");
  localStorage.removeItem("email");

  await router.replace("/login");
}

async function guiYeuCauMuon() {
  if (!sachDangXem.value || dangGuiYeuCau.value) return;

  const token = layToken();
  if (!token) return;

  if (Number(sachDangXem.value.soQuyen) <= 0) {
    thongBaoMuon.value = "Sách hiện đã hết.";
    guiThanhCong.value = false;
    return;
  }

  if (!ngayTraMuon.value || ngayTraMuon.value < ngayToiThieu.value) {
    thongBaoMuon.value = "Vui lòng chọn ngày trả ở tương lai.";
    guiThanhCong.value = false;
    return;
  }

  dangGuiYeuCau.value = true;
  thongBaoMuon.value = "";
  guiThanhCong.value = false;

  try {
    const response = await api.post(
      "/phieu-muon/yeu-cau",
      {
        maSach: sachDangXem.value.maSach,
        ngayTra: ngayTraMuon.value,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    thongBaoMuon.value =
      response.data?.thongBao || "Đã gửi yêu cầu mượn sách thành công.";
    guiThanhCong.value = true;

    window.alert(thongBaoMuon.value);

    sachDangXem.value = null;
    ngayTraMuon.value = "";
    thongBaoMuon.value = "";
    guiThanhCong.value = false;

    await layDanhSachSach();
  } catch (error) {
    thongBaoMuon.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể gửi yêu cầu. Em hãy thử lại.";
    guiThanhCong.value = false;
  } finally {
    dangGuiYeuCau.value = false;
  }
}

onMounted(layDanhSachSach);
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.reader-page {
  min-height: 100vh;
  color: #172b4d;
  background: #f5f7fc;
  font-family: Inter, Arial, sans-serif;
}

/* HEADER */
.topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  width: 100%;
  min-height: 88px;
  padding: 14px clamp(20px, 5vw, 76px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  background: rgba(255, 255, 255, 0.97);
  border-bottom: 1px solid #e7ecf4;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.025);
}

.brand {
  display: flex;
  align-items: center;
  gap: 13px;
  color: inherit;
  text-decoration: none;
  flex-shrink: 0;
}

.brand-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  font-size: 32px;
  border-radius: 14px;
  background: #eef2ff;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.brand-text strong {
  font-size: 20px;
  line-height: 1.2;
}

.brand-text small {
  color: #7a879b;
  font-size: 13px;
}

.header-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 14px;
  color: #52627b;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  border-radius: 10px;
  transition: 0.2s ease;
}

.nav-link:hover,
.nav-link.active {
  color: #2457d6;
  background: #eef3ff;
}

.account {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 18px;
  margin-left: 5px;
  border-left: 1px solid #e5eaf2;
}

.avatar {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #3465e9, #7663f4);
  border-radius: 50%;
  font-weight: 700;
}

.welcome {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-right: 6px;
  white-space: nowrap;
}

.welcome small {
  color: #7a879b;
  font-size: 11px;
}

.welcome strong {
  font-size: 13px;
}

.logout-btn {
  padding: 10px 15px;
  border: 1px solid #fee2e2;
  border-radius: 9px;
  color: #dc2626;
  background: #fff5f5;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: 0.2s ease;
}

.logout-btn:hover {
  color: #fff;
  background: #dc2626;
}

/* NỘI DUNG CHÍNH */
.container {
  width: min(1240px, 92%);
  margin: 30px auto 52px;
}

/* BANNER */

.hero {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  min-height: 310px;
  padding: 48px 64px;
  margin-bottom: 48px;
  overflow: hidden;
  border-radius: 26px;

  /* Chỉ dùng ảnh thư viện, không phủ màu xanh */

  /* Ảnh thư viện hơi mờ, không phủ màu xanh */
  background-image:
    linear-gradient(rgba(250, 240, 220, 0.28), rgba(250, 240, 220, 0.28)),
    url("https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1800&q=90");

  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;

  border-radius: 32px;
  position: relative;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
}

.hero-content h1 {
  color: #493526;
  text-shadow: 0 1px 3px rgba(255, 255, 255, 0.35);
}

.hero-content p {
  color: #fffaf3;
  text-shadow: 0 2px 5px rgba(40, 27, 18, 0.8);
}

.eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.8px;
}

.hero h1 {
  margin: 15px 0 12px;
  font-size: clamp(28px, 3.4vw, 42px);
  line-height: 1.18;
  letter-spacing: -0.8px;
}

.hero p {
  max-width: 600px;
  margin: 0;
  color: #e5eaff;
  font-size: 16px;
  line-height: 1.8;
}

.hero-button {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  margin-top: 22px;
  padding: 12px 18px;
  color: #244ed0;
  background: white;
  border-radius: 10px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;
  transition: 0.2s ease;
}

.hero-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 7px 18px #182c7940;
}

.hero-art {
  position: relative;
  width: 205px;
  min-width: 150px;
  height: 170px;
  display: grid;
  place-items: center;
}

.hero-circle {
  position: absolute;
  width: 165px;
  height: 165px;
  border: 1px solid #ffffff35;
  border-radius: 50%;
  background: #ffffff12;
}

.hero-book {
  position: relative;
  z-index: 1;
  font-size: 94px;
  filter: drop-shadow(0 12px 8px #182c7935);
}

.hero-star {
  position: absolute;
  color: #fff3b0;
  font-size: 30px;
}

.star-one {
  top: 14px;
  right: 14px;
}

.star-two {
  bottom: 17px;
  left: 9px;
  font-size: 23px;
}

/* DANH MỤC */
.catalog {
  margin-top: 42px;
  scroll-margin-top: 110px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.section-kicker {
  color: #4b65d8;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.4px;
}

.section-heading h2 {
  margin: 7px 0;
  color: #172b4d;
  font-size: 28px;
  letter-spacing: -0.5px;
}

.section-heading p {
  margin: 0;
  color: #718096;
  font-size: 14px;
  line-height: 1.6;
}

.book-count {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 17px;
  color: #2457d6;
  background: #e8efff;
  border: 1px solid #dce6ff;
  border-radius: 14px;
  white-space: nowrap;
}

.book-count > span {
  font-size: 23px;
}

.book-count div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.book-count strong {
  font-size: 18px;
}

.book-count small {
  color: #6277ae;
  font-size: 11px;
}

/* TÌM KIẾM */
.search-box {
  display: flex;
  align-items: center;
  gap: 13px;
  min-height: 58px;
  padding: 0 17px;
  margin-bottom: 20px;
  background: white;
  border: 1px solid #dce4ef;
  border-radius: 13px;
  box-shadow: 0 3px 12px #1e293b05;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.search-box:focus-within {
  border-color: #7695f6;
  box-shadow: 0 0 0 4px #4169e910;
}

.search-icon {
  color: #647de2;
  font-size: 29px;
  line-height: 1;
}

.search-box input {
  flex: 1;
  min-width: 0;
  padding: 16px 0;
  color: #263750;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  font-size: 14px;
}

.search-box input::placeholder {
  color: #98a3b5;
}

.clear-btn {
  padding: 8px 12px;
  color: #3560d7;
  background: #eef3ff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.result-caption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin: 0 2px 17px;
  color: #8a96a8;
  font-size: 12px;
}

/* THẺ SÁCH */
.book-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}

.book-card {
  min-width: 0;
  overflow: hidden;
  background: white;
  border: 1px solid #e4e9f2;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(20, 37, 70, 0.035);
  transition:
    transform 0.22s ease,
    box-shadow 0.22s ease;
}

.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 15px 30px rgba(20, 37, 70, 0.09);
}

.book-cover {
  position: relative;
  height: 205px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: linear-gradient(145deg, #edf2ff, #e5ecff);
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 16px;
}

.cover-placeholder {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: #4168d9;
  font-size: 66px;
}

.stock-badge {
  position: absolute;
  top: 13px;
  left: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  color: #167347;
  background: #e0f8e9;
  border: 1px solid #c8f0d7;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
}

.stock-dot {
  width: 6px;
  height: 6px;
  background: #22a565;
  border-radius: 50%;
}

.stock-badge.unavailable {
  color: #b42323;
  background: #ffebeb;
  border-color: #ffd4d4;
}

.stock-badge.unavailable .stock-dot {
  background: #dc2626;
}

.book-info {
  padding: 18px;
}

.book-code {
  display: inline-block;
  color: #8290a5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.book-info h3 {
  display: -webkit-box;
  min-height: 44px;
  margin: 8px 0 10px;
  overflow: hidden;
  color: #172b4d;
  font-size: 17px;
  line-height: 1.45;
  overflow-wrap: anywhere;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.author {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  min-height: 34px;
  margin: 0 0 17px;
  color: #52627b;
  font-size: 13px;
  line-height: 1.5;
}

.author span {
  color: #5573da;
}

.book-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 15px 0;
  border-top: 1px solid #edf0f6;
  border-bottom: 1px solid #edf0f6;
}

.book-details p {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
}

.book-details p > span {
  flex-shrink: 0;
  color: #8793a6;
}

.book-details strong {
  color: #43516a;
  text-align: right;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.book-details strong.out-of-stock {
  color: #dc2626;
}

.detail-btn {
  width: 100%;
  min-height: 43px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 17px;
  padding: 11px 14px;
  color: white;
  background: #2d5fe3;
  border: none;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s,
    transform 0.2s;
}

.detail-btn:hover {
  background: #214bc2;
}

.detail-btn:disabled,
.primary-btn:disabled {
  color: #8998b4;
  background: #dce4f4;
  cursor: not-allowed;
  transform: none;
}

/* TRẠNG THÁI RỖNG / LỖI */
.state-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 245px;
  padding: 35px 20px;
  text-align: center;
  background: white;
  border: 1px dashed #d8e0ed;
  border-radius: 16px;
}

.state-icon {
  font-size: 42px;
}

.state-panel h3 {
  margin: 14px 0 7px;
  color: #263750;
  font-size: 18px;
}

.state-panel p {
  max-width: 520px;
  margin: 0;
  color: #7b8799;
  font-size: 13px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.error-panel .state-icon {
  color: #dc2626;
}

.primary-btn,
.secondary-btn {
  min-height: 43px;
  padding: 11px 15px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
}

.primary-btn {
  color: white;
  background: #2d5fe3;
  border: none;
}

.primary-btn:hover:not(:disabled) {
  background: #214bc2;
}

.secondary-btn {
  color: #365ac0;
  background: white;
  border: 1px solid #d8e2f5;
}

.secondary-btn:hover {
  background: #f1f5ff;
}

.retry-btn {
  margin-top: 18px;
}

/* MODAL CHI TIẾT */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 22px;
  overflow-y: auto;
  background: rgba(13, 25, 48, 0.62);
  backdrop-filter: blur(5px);
}

.detail-modal {
  position: relative;
  display: grid;
  grid-template-columns: minmax(210px, 0.8fr) minmax(0, 1.2fr);
  gap: 28px;
  width: min(800px, 100%);
  padding: 30px;
  margin: auto;
  background: white;
  border: 1px solid #ffffff80;
  border-radius: 20px;
  box-shadow: 0 24px 80px #07152c40;
  animation: modal-in 0.18s ease-out;
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.99);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.close-btn {
  position: absolute;
  top: 13px;
  right: 13px;
  z-index: 2;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  color: #52627b;
  background: #f1f4f9;
  border: none;
  border-radius: 50%;
  font-size: 15px;
  cursor: pointer;
}

.close-btn:hover {
  color: #172b4d;
  background: #e5eaf2;
}

.modal-cover {
  position: relative;
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: linear-gradient(145deg, #eef2ff, #e5ecff);
  border-radius: 14px;
}

.modal-cover img {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  object-fit: contain;
  padding: 20px;
}

.modal-cover-placeholder {
  font-size: 76px;
}

.modal-stock {
  z-index: 1;
}

.modal-info {
  min-width: 0;
  padding-top: 8px;
}

.modal-info h2 {
  margin: 12px 34px 20px 0;
  color: #172b4d;
  font-size: 27px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
  padding-bottom: 18px;
  border-bottom: 1px solid #edf0f6;
}

.detail-list p {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
}

.detail-list p span {
  flex-shrink: 0;
  color: #7b8799;
}

.detail-list p strong {
  color: #263750;
  text-align: right;
  overflow-wrap: anywhere;
}

/* FORM MƯỢN */
.borrow-form {
  display: flex;
  flex-direction: column;
  gap: 11px;
  margin-top: 18px;
}

.form-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 4px;
}

.form-icon {
  width: 38px;
  height: 38px;
  display: grid;
  place-items: center;
  background: #edf2ff;
  border-radius: 10px;
  font-size: 19px;
}

.form-heading div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-heading strong {
  color: #263750;
  font-size: 14px;
}

.form-heading small {
  color: #8490a3;
  font-size: 11px;
}

.borrow-form label {
  color: #45546b;
  font-size: 12px;
  font-weight: 700;
}

.borrow-form input {
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  color: #263750;
  background: white;
  border: 1px solid #d8e0ec;
  border-radius: 9px;
  font: inherit;
  font-size: 13px;
}

.borrow-form input:focus {
  outline: 3px solid #3567e51c;
  border-color: #7b97f0;
}

.borrow-btn {
  width: 100%;
  margin-top: 3px;
}

.close-detail-btn {
  width: 100%;
}

.borrow-message,
.unavailable-note {
  margin: 0;
  padding: 11px 12px;
  color: #b42323;
  background: #fff0f0;
  border-radius: 9px;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.borrow-message.success {
  color: #166534;
  background: #eaf8ef;
}

.unavailable-note {
  color: #8a5a12;
  background: #fff7df;
}

/* FOOTER */
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  flex-wrap: wrap;
  padding: 25px 20px;
  color: #64748b;
  background: white;
  border-top: 1px solid #e7ecf4;
}

.footer > span {
  font-size: 19px;
}

.footer p {
  margin: 0;
  color: #52627b;
  font-size: 13px;
  font-weight: 700;
}

.footer small {
  width: 100%;
  text-align: center;
  color: #98a3b5;
  font-size: 11px;
}

/* RESPONSIVE */
@media (min-width: 1400px) {
  .book-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 1050px) {
  .topbar {
    padding-inline: 3%;
  }

  .header-actions {
    gap: 5px;
  }

  .nav-link {
    padding: 10px;
  }

  .account {
    padding-left: 10px;
    gap: 7px;
  }

  .book-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }

  .book-info {
    padding: 14px;
  }
}

@media (max-width: 760px) {
  .topbar {
    position: static;
    align-items: flex-start;
    flex-direction: column;
    gap: 15px;
    padding: 17px 5%;
  }

  .brand-icon {
    width: 42px;
    height: 42px;
    font-size: 27px;
  }

  .brand-text strong {
    font-size: 18px;
  }

  .header-actions {
    width: 100%;
    flex-wrap: wrap;
    justify-content: flex-start;
  }

  .nav-link {
    padding: 9px 10px;
    font-size: 12px;
  }

  .account {
    width: 100%;
    padding: 12px 0 0;
    margin: 4px 0 0;
    border-top: 1px solid #e7ecf4;
    border-left: none;
  }

  .welcome {
    flex: 1;
  }

  .container {
    width: 92%;
    margin-top: 20px;
  }

  .hero {
    min-height: 220px;
    padding: 28px;
    border-radius: 17px;
  }

  .hero h1 {
    font-size: 29px;
  }

  .hero p {
    font-size: 14px;
  }

  .hero-art {
    width: 100px;
    min-width: 80px;
  }

  .hero-circle {
    width: 95px;
    height: 95px;
  }

  .hero-book {
    font-size: 60px;
  }

  .hero-star {
    font-size: 19px;
  }

  .catalog {
    margin-top: 30px;
  }

  .section-heading h2 {
    font-size: 24px;
  }

  .book-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .book-cover {
    height: 165px;
  }

  .book-info h3 {
    font-size: 15px;
  }

  .book-details p {
    font-size: 11px;
  }

  .detail-modal {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    width: min(520px, 100%);
    padding: 22px;
  }

  .modal-cover {
    min-height: 180px;
    max-height: 220px;
  }

  .modal-info {
    padding-top: 0;
  }

  .modal-info h2 {
    font-size: 23px;
  }
}

@media (max-width: 450px) {
  .hero {
    padding: 24px 20px;
  }

  .hero h1 {
    font-size: 25px;
  }

  .hero-art {
    display: none;
  }

  .section-heading {
    align-items: flex-start;
  }

  .book-count {
    gap: 6px;
    padding: 9px 11px;
  }

  .book-count > span {
    font-size: 19px;
  }

  .book-count strong {
    font-size: 15px;
  }

  .book-count small {
    font-size: 10px;
  }

  .search-box {
    min-height: 52px;
    gap: 8px;
    padding-inline: 12px;
  }

  .search-box input {
    font-size: 12px;
  }

  .book-grid {
    grid-template-columns: 1fr;
    gap: 17px;
  }

  .book-cover {
    height: 210px;
  }

  .book-info {
    padding: 17px;
  }

  .book-info h3 {
    min-height: auto;
    font-size: 17px;
  }

  .book-details p {
    font-size: 12px;
  }

  .modal-overlay {
    align-items: flex-start;
    padding: 12px;
  }

  .detail-modal {
    padding: 18px;
    margin-block: auto;
    border-radius: 15px;
  }

  .detail-list p {
    font-size: 12px;
  }
}
</style>
