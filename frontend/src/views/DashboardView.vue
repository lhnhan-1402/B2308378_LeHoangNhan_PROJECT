<template>
  <div class="dashboard">
    <!-- Thanh tiêu đề -->
    <header class="header">
      <h2>📚 Quản lý mượn sách</h2>

      <div class="header-right">
        <div class="user-info">
          <span class="user-email">{{ emailNguoiDung }}</span>
          <span class="user-role">
            {{ tenChucVu }}
          </span>
        </div>

        <button @click="dangXuat">Đăng xuất</button>
      </div>
    </header>

    <main class="content">
      <h1>Trang tổng quan</h1>
      <p class="welcome">Chào mừng bạn đến với hệ thống quản lý mượn sách.</p>

      <!-- Thông báo lỗi -->
      <div v-if="loi" class="error-message">
        {{ loi }}
        <button @click="taiThongKe">Thử lại</button>
      </div>

      <!-- Thống kê -->
      <section class="stats">
        <div class="stat-card blue">
          <div class="stat-icon">📚</div>
          <div>
            <p>Tổng đầu sách</p>
            <h2>{{ dangTai ? "..." : thongKe.tongDauSach }}</h2>
            <small>{{ thongKe.tongSoQuyen }} quyển trong kho</small>
          </div>
        </div>

        <div class="stat-card green">
          <div class="stat-icon">👥</div>
          <div>
            <p>Tổng độc giả</p>
            <h2>{{ dangTai ? "..." : thongKe.tongDocGia }}</h2>
            <small>Độc giả trong hệ thống</small>
          </div>
        </div>

        <div class="stat-card orange">
          <div class="stat-icon">📝</div>
          <div>
            <p>Đang mượn</p>
            <h2>{{ dangTai ? "..." : thongKe.dangMuon }}</h2>
            <small>Phiếu chưa trả sách</small>
          </div>
        </div>

        <div class="stat-card red">
          <div class="stat-icon">⚠️</div>
          <div>
            <p>Phiếu quá hạn</p>
            <h2>{{ dangTai ? "..." : thongKe.quaHan }}</h2>
            <small>Cần kiểm tra và xử lý</small>
          </div>
        </div>

        <div class="stat-card purple">
          <div class="stat-icon">✅</div>
          <div>
            <p>Đã trả sách</p>
            <h2>{{ dangTai ? "..." : thongKe.daTra }}</h2>
            <small>Phiếu đã hoàn tất</small>
          </div>
        </div>
      </section>

      <!-- Các chức năng -->
      <section class="function-section">
        <h2>Chức năng quản lý</h2>

        <div class="menu">
          <div class="menu-item" @click="moTrangSach">
            <span class="menu-icon">📖</span>
            <h3>Quản lý sách</h3>
            <p>Thêm, sửa, xóa và tìm kiếm sách.</p>
            <span class="menu-link">Truy cập →</span>
          </div>

          <div class="menu-item" @click="moTrangDocGia">
            <span class="menu-icon">👥</span>
            <h3>Quản lý độc giả</h3>
            <p>Quản lý thông tin độc giả.</p>
            <span class="menu-link">Truy cập →</span>
          </div>

          <div class="menu-item" @click="moTrangNhaXuatBan">
            <span class="menu-icon">🏢</span>
            <h3>Quản lý nhà xuất bản</h3>
            <p>Thêm, sửa và tìm kiếm nhà xuất bản.</p>
            <span class="menu-link">Truy cập →</span>
          </div>

          <div class="menu-item" @click="moTrangMuonTra">
            <span class="menu-icon">📝</span>
            <h3>Mượn và trả sách</h3>
            <p>Quản lý phiếu mượn và trả sách.</p>
            <span class="menu-link">Truy cập →</span>
          </div>

          <!-- Chỉ Admin mới nhìn thấy -->
          <div
            v-if="vaiTro === 'admin'"
            class="menu-item"
            @click="moTrangNhanVien"
          >
            <span class="menu-icon">👨‍💼</span>
            <h3>Quản lý nhân viên</h3>
            <p>Thêm, sửa, xóa và quản lý thông tin nhân viên.</p>
            <span class="menu-link">Truy cập →</span>
          </div>
        </div>
      </section>

      <!-- Thông báo và làm mới -->
      <div class="last-updated" v-if="daTaiThanhCong">
        <span class="status-dot"></span>
        Dữ liệu được tải từ hệ thống
        <button class="refresh-button" @click="taiThongKe">↻ Làm mới</button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

// Thông tin người đang đăng nhập
const emailNguoiDung = ref(localStorage.getItem("email") || "");

const vaiTro = ref(localStorage.getItem("vaiTro") || "");

const tenChucVu =
  {
    admin: "Quản trị viên",
    nhanvien: "Nhân viên",
    docgia: "Độc giả",
  }[vaiTro.value] || "Người dùng";

const dangTai = ref(true);
const loi = ref("");
const daTaiThanhCong = ref(false);

const thongKe = reactive({
  tongDauSach: 0,
  tongSoQuyen: 0,
  tongDocGia: 0,
  dangMuon: 0,
  quaHan: 0,
  daTra: 0,
});

// Đăng xuất
function dangXuat() {
  localStorage.removeItem("token");
  localStorage.removeItem("vaiTro");
  localStorage.removeItem("email");

  router.push("/login");
}

// Tải thống kê từ backend
async function taiThongKe() {
  const token = localStorage.getItem("token");

  if (!token) {
    router.push("/login");
    return;
  }

  dangTai.value = true;
  loi.value = "";
  daTaiThanhCong.value = false;

  try {
    const [sachRes, docGiaRes, phieuMuonRes] = await Promise.all([
      api.get("/sach", {
        headers: { Authorization: `Bearer ${token}` },
      }),
      api.get("/doc-gia", {
        headers: { Authorization: `Bearer ${token}` },
      }),
      api.get("/phieu-muon", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ]);

    const danhSachSach = sachRes.data.duLieu || [];
    const danhSachDocGia = docGiaRes.data.duLieu || [];
    const danhSachPhieuMuon = phieuMuonRes.data.duLieu || [];

    // Thống kê sách
    thongKe.tongDauSach = danhSachSach.length;

    thongKe.tongSoQuyen = danhSachSach.reduce(
      (tong, sach) => tong + (Number(sach.soQuyen) || 0),
      0,
    );

    // Thống kê độc giả
    thongKe.tongDocGia = danhSachDocGia.length;

    // Thống kê phiếu mượn
    thongKe.dangMuon = danhSachPhieuMuon.filter(
      (phieu) => phieu.trangThai === "dangmuon",
    ).length;

    thongKe.quaHan = danhSachPhieuMuon.filter(
      (phieu) => phieu.trangThai === "quahan",
    ).length;

    thongKe.daTra = danhSachPhieuMuon.filter(
      (phieu) => phieu.trangThai === "datra",
    ).length;

    daTaiThanhCong.value = true;
  } catch (error) {
    console.error("Lỗi tải thống kê:", error);

    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("vaiTro");
      router.push("/login");
      return;
    }

    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể tải thống kê. Hãy kiểm tra backend và kết nối API.";
  } finally {
    dangTai.value = false;
  }
}

// Điều hướng đến các trang
function moTrangSach() {
  router.push("/sach");
}

function moTrangDocGia() {
  router.push("/doc-gia");
}

function moTrangNhaXuatBan() {
  router.push("/nha-xuat-ban");
}

function moTrangMuonTra() {
  router.push("/phieu-muon");
}

// Điều hướng đến trang quản lý nhân viên
function moTrangNhanVien() {
  if (vaiTro.value !== "admin") {
    router.push("/");
    return;
  }

  router.push("/nhan-vien");
}

onMounted(() => {
  taiThongKe();
});
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #f1f5f9;
  font-family: Arial, sans-serif;
  color: #1e293b;
}

/* Thanh tiêu đề */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 18px 30px;
  background: #1d4ed8;
  color: white;
}

.header h2 {
  margin: 0;
  font-size: 25px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
}

.user-email {
  color: white;
  font-size: 14px;
  font-weight: 600;
}

.user-role {
  color: #dbeafe;
  font-size: 12px;
}

.header button {
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  background: white;
  color: #1d4ed8;
  cursor: pointer;
  font-weight: 600;
}

.header button:hover {
  background: #dbeafe;
}

/* Nội dung */
.content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 30px;
}

.content > h1 {
  margin: 0 0 10px;
  font-size: 30px;
}

.welcome {
  margin-bottom: 28px;
  color: #64748b;
}

/* Các thẻ thống kê */
.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 35px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px #0000000a;
  border-left: 5px solid;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 54px;
  height: 54px;
  border-radius: 12px;
  font-size: 27px;
}

.stat-card p {
  margin: 0 0 8px;
  color: #64748b;
  font-size: 14px;
}

.stat-card h2 {
  margin: 0 0 6px;
  font-size: 29px;
}

.stat-card small {
  color: #94a3b8;
  font-size: 12px;
}

.blue {
  border-color: #3b82f6;
}

.blue .stat-icon {
  background: #dbeafe;
}

.green {
  border-color: #10b981;
}

.green .stat-icon {
  background: #d1fae5;
}

.orange {
  border-color: #f59e0b;
}

.orange .stat-icon {
  background: #fef3c7;
}

.red {
  border-color: #ef4444;
}

.red .stat-icon {
  background: #fee2e2;
}

.purple {
  border-color: #8b5cf6;
}

.purple .stat-icon {
  background: #ede9fe;
}

/* Chức năng quản lý */
.function-section > h2 {
  margin-bottom: 18px;
  font-size: 23px;
}

.menu {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.menu-item {
  padding: 28px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px #00000010;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    background 0.2s;
}

.menu-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 5px 15px #00000020;
  background: #f8fbff;
}

.menu-icon {
  font-size: 32px;
}

.menu-item h3 {
  margin: 14px 0 8px;
  color: #1d4ed8;
  font-size: 20px;
}

.menu-item p {
  margin-bottom: 16px;
  color: #64748b;
  line-height: 1.5;
}

.menu-link {
  color: #2563eb;
  font-size: 14px;
  font-weight: 600;
}

/* Thông báo và làm mới */
.error-message {
  margin-bottom: 20px;
  padding: 14px;
  border-radius: 8px;
  background: #fee2e2;
  color: #b91c1c;
}

.error-message button {
  margin-left: 12px;
  padding: 7px 12px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.last-updated {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 25px;
  color: #64748b;
  font-size: 13px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.refresh-button {
  margin-left: auto;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  color: #1d4ed8;
  cursor: pointer;
}

.refresh-button:hover {
  background: #dbeafe;
}

/* Máy tính bảng */
@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* Điện thoại */
@media (max-width: 600px) {
  .header {
    flex-wrap: wrap;
    padding: 16px;
  }

  .header h2 {
    font-size: 19px;
  }

  .header-right {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .user-info {
    align-items: flex-start;
  }

  .user-email {
    overflow-wrap: anywhere;
  }

  .content {
    padding: 16px;
  }

  .content > h1 {
    font-size: 25px;
  }

  .stats,
  .menu {
    grid-template-columns: 1fr;
  }

  .stat-card {
    padding: 18px;
  }

  .menu-item {
    padding: 22px;
  }
}
</style>
