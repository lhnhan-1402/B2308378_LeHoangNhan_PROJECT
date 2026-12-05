<template>
  <div class="history-page">
    <!-- Header -->
    <header class="topbar">
      <router-link to="/doc-gia/trang-chu" class="brand">
        <span class="brand-icon">📚</span>
        <span>
          <strong>Thư viện trực tuyến</strong>
          <small>Lịch sử mượn sách của bạn</small>
        </span>
      </router-link>

      <router-link to="/doc-gia/trang-chu" class="back-link">
        ← Quay lại trang chủ
      </router-link>
    </header>

    <main class="container">
      <section class="page-heading">
        <div>
          <p class="eyebrow">TÀI KHOẢN ĐỘC GIẢ</p>
          <h1>Lịch sử mượn sách</h1>
          <p class="subtitle">
            Theo dõi các yêu cầu mượn và tình trạng sách của bạn.
          </p>
        </div>

        <button class="refresh-btn" @click="taiLichSu" :disabled="dangTai">
          {{ dangTai ? "Đang tải..." : "↻ Làm mới" }}
        </button>
      </section>

      <!-- Thống kê -->
      <section class="stats">
        <button
          v-for="item in cacTrangThai"
          :key="item.value"
          class="stat-card"
          :class="{ selected: boLoc === item.value }"
          @click="boLoc = item.value"
        >
          <span class="stat-icon">{{ item.icon }}</span>
          <span class="stat-info">
            <strong>{{ demTheoTrangThai(item.value) }}</strong>
            <small>{{ item.label }}</small>
          </span>
        </button>
      </section>

      <!-- Tìm kiếm -->
      <section class="content-card">
        <div class="toolbar">
          <div>
            <h2>Danh sách mượn sách</h2>
            <p>Tra cứu theo tên sách hoặc mã sách.</p>
          </div>

          <input
            v-model.trim="tuKhoa"
            class="search-input"
            placeholder="🔎 Tìm kiếm sách..."
            type="search"
          />
        </div>

        <div v-if="loi" class="alert error">
          {{ loi }}
        </div>

        <div v-if="dangTai" class="empty-state">
          <span class="loading-icon">⏳</span>
          <p>Đang tải lịch sử mượn sách...</p>
        </div>

        <div v-else-if="!loi && danhSachLoc.length === 0" class="empty-state">
          <span class="empty-icon">📖</span>
          <h3>Chưa có phiếu mượn phù hợp</h3>
          <p>
            {{
              tuKhoa || boLoc !== "tat-ca"
                ? "Em hãy thử thay đổi từ khóa hoặc trạng thái lọc."
                : "Lịch sử mượn sách của em sẽ xuất hiện tại đây."
            }}
          </p>
          <router-link to="/doc-gia/trang-chu" class="primary-btn">
            Khám phá sách
          </router-link>
        </div>

        <div v-else class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sách</th>
                <th>Ngày mượn</th>
                <th>Ngày hẹn trả</th>
                <th>Ngày thực trả</th>
                <th>Trạng thái</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="phieu in danhSachLoc" :key="phieu._id">
                <td>
                  <div class="book-cell">
                    <div class="book-icon">📚</div>
                    <div>
                      <strong>{{ tenSach(phieu) }}</strong>
                      <small>Mã sách: {{ maSach(phieu) }}</small>
                    </div>
                  </div>
                </td>

                <td>{{ dinhDangNgay(phieu.ngayMuon) }}</td>
                <td>{{ dinhDangNgay(phieu.ngayTra) }}</td>
                <td>{{ dinhDangNgay(phieu.ngayThucTra) }}</td>

                <td>
                  <span class="status" :class="'status-' + trangThai(phieu)">
                    {{ nhanTrangThai(phieu) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="!dangTai && !loi && danhSachLoc.length" class="result-count">
          Hiển thị {{ danhSachLoc.length }} phiếu mượn
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const danhSachPhieuMuon = ref([]);
const tuKhoa = ref("");
const boLoc = ref("tat-ca");
const dangTai = ref(false);
const loi = ref("");

const cacTrangThai = [
  { value: "tat-ca", label: "Tất cả phiếu", icon: "📚" },
  { value: "choxacnhan", label: "Chờ xác nhận", icon: "⏳" },
  { value: "dangmuon", label: "Đang mượn", icon: "📘" },
  { value: "datra", label: "Đã trả", icon: "✅" },
  { value: "quahan", label: "Quá hạn", icon: "⚠️" },
];

function xoaPhienDangNhap() {
  localStorage.removeItem("token");
  localStorage.removeItem("vaiTro");
  localStorage.removeItem("email");
}

function layMangDuLieu(data) {
  let result = data?.duLieu ?? data?.data ?? data;

  if (!Array.isArray(result) && result && typeof result === "object") {
    result =
      result.phieuMuon ??
      result.danhSach ??
      result.lichSu ??
      result.items ??
      [];
  }

  return Array.isArray(result) ? result : [];
}

async function taiLichSu() {
  dangTai.value = true;
  loi.value = "";

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      xoaPhienDangNhap();
      await router.replace("/login");
      return;
    }

    const response = await api.get("/phieu-muon/lich-su-cua-toi", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const body = response.data;

    if (body?.thanhCong === false) {
      throw new Error(body.thongBao || "Không thể tải lịch sử mượn sách.");
    }

    danhSachPhieuMuon.value = layMangDuLieu(body);
  } catch (error) {
    console.error("Lỗi tải lịch sử mượn sách:", error);

    if (error.response?.status === 401) {
      xoaPhienDangNhap();
      await router.replace("/login");
      return;
    }

    loi.value =
      error.response?.data?.thongBao ||
      error.message ||
      "Không thể tải lịch sử mượn sách. Em hãy thử lại.";
  } finally {
    dangTai.value = false;
  }
}

function ngayHetHan(phieu) {
  if (!phieu.ngayTra) return null;

  const date = new Date(phieu.ngayTra);
  if (Number.isNaN(date.getTime())) return null;

  date.setHours(0, 0, 0, 0);
  return date;
}

function trangThai(phieu) {
  const status = String(phieu.trangThai || "").toLowerCase();

  if (status === "choxacnhan") {
    return "choxacnhan";
  }

  if (status === "datra" || phieu.ngayThucTra) {
    return "datra";
  }

  if (status === "quahan") {
    return "quahan";
  }

  if (status === "dangmuon") {
    const dueDate = ngayHetHan(phieu);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dueDate && dueDate < today) {
      return "quahan";
    }

    return "dangmuon";
  }

  return status || "khongxacdinh";
}

function nhanTrangThai(phieu) {
  const status = trangThai(phieu);

  const trangThaiMap = {
    choxacnhan: "Chờ xác nhận",
    dangmuon: "Đang mượn",
    datra: "Đã trả",
    quahan: "Quá hạn",
  };

  return trangThaiMap[status] || "Không xác định";
}

function demTheoTrangThai(status) {
  if (status === "tat-ca") {
    return danhSachPhieuMuon.value.length;
  }

  return danhSachPhieuMuon.value.filter((phieu) => trangThai(phieu) === status)
    .length;
}

const danhSachLoc = computed(() => {
  const keyword = tuKhoa.value.toLocaleLowerCase("vi").trim();

  return danhSachPhieuMuon.value.filter((phieu) => {
    const matchStatus =
      boLoc.value === "tat-ca" || trangThai(phieu) === boLoc.value;

    const book = phieu.maSach;

    const title =
      typeof book === "object" && book !== null
        ? book.tenSach || book.tieuDe || ""
        : phieu.tenSach || "";

    const code =
      typeof book === "object" && book !== null
        ? book.maSach || ""
        : book || phieu.maSach || "";

    const matchKeyword =
      !keyword ||
      String(title).toLocaleLowerCase("vi").includes(keyword) ||
      String(code).toLocaleLowerCase("vi").includes(keyword);

    return matchStatus && matchKeyword;
  });
});

function tenSach(phieu) {
  const book = phieu.maSach;

  if (book && typeof book === "object") {
    return book.tenSach || book.tieuDe || "Sách chưa có thông tin";
  }

  return phieu.tenSach || "Sách chưa có thông tin";
}

function maSach(phieu) {
  const book = phieu.maSach;

  if (book && typeof book === "object") {
    return book.maSach || "—";
  }

  return book || "—";
}

function dinhDangNgay(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN").format(date);
}

onMounted(taiLichSu);
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.history-page {
  min-height: 100vh;
  background: #f4f7fc;
  color: #172b4d;
  font-family: Inter, Arial, sans-serif;
}

.topbar {
  min-height: 86px;
  padding: 16px max(5%, calc((100% - 1380px) / 2));
  background: #fff;
  border-bottom: 1px solid #e6ebf3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: #172b4d;
}

.brand-icon {
  font-size: 34px;
  background: #edf2ff;
  border-radius: 14px;
  padding: 8px;
}

.brand strong,
.brand small {
  display: block;
}

.brand strong {
  font-size: 19px;
}

.brand small {
  margin-top: 5px;
  color: #78869c;
}

.back-link {
  color: #2858df;
  text-decoration: none;
  font-weight: 600;
}

.container {
  max-width: 1380px;
  width: 90%;
  margin: 38px auto;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  margin-bottom: 28px;
}

.eyebrow {
  color: #4263eb;
  font-size: 12px;
  letter-spacing: 1.8px;
  font-weight: 800;
}

h1 {
  margin: 8px 0;
  font-size: clamp(26px, 3vw, 34px);
}

.subtitle,
.toolbar p {
  color: #78869c;
  margin: 8px 0 0;
}

.refresh-btn {
  border: 1px solid #dce5f5;
  background: white;
  color: #2858df;
  border-radius: 10px;
  padding: 12px 18px;
  cursor: pointer;
  font-weight: 700;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: wait;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  background: white;
  border: 1px solid #e5eaf3;
  border-radius: 16px;
  padding: 20px;
  cursor: pointer;
  color: #172b4d;
  transition:
    border-color 0.2s,
    transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: #91a9ff;
}

.stat-card.selected {
  border: 2px solid #4165f5;
  background: #f0f4ff;
}

.stat-icon {
  font-size: 28px;
}

.stat-info strong,
.stat-info small {
  display: block;
}

.stat-info strong {
  font-size: 25px;
}

.stat-info small {
  color: #78869c;
  margin-top: 4px;
}

.content-card {
  background: white;
  border: 1px solid #e7ebf3;
  border-radius: 18px;
  padding: 26px;
  box-shadow: 0 8px 28px #243c6710;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.toolbar h2 {
  font-size: 21px;
  margin: 0;
}

.search-input {
  width: min(360px, 100%);
  padding: 13px 16px;
  border: 1px solid #dce3ef;
  border-radius: 10px;
  outline: none;
  font-size: 14px;
}

.search-input:focus {
  border-color: #4165f5;
  box-shadow: 0 0 0 3px #4165f51a;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  white-space: nowrap;
}

th {
  padding: 15px 12px;
  color: #71809a;
  font-size: 12px;
  background: #f7f9fd;
  font-weight: 700;
}

td {
  padding: 17px 12px;
  border-bottom: 1px solid #edf0f6;
  font-size: 14px;
}

.book-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 210px;
}

.book-icon {
  width: 43px;
  height: 48px;
  display: grid;
  place-items: center;
  background: #edf2ff;
  border-radius: 9px;
  font-size: 23px;
}

.book-cell strong,
.book-cell small {
  display: block;
}

.book-cell strong {
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-cell small {
  color: #8995a9;
  margin-top: 5px;
}

.status {
  display: inline-block;
  border-radius: 20px;
  padding: 7px 11px;
  font-size: 12px;
  font-weight: 700;
}

.status-dangmuon {
  color: #2056c9;
  background: #e7efff;
}

.status-datra {
  color: #087d4b;
  background: #dcfce9;
}

.status-quahan {
  color: #c32626;
  background: #ffe5e5;
}

.alert {
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 18px;
}

.error {
  color: #b42318;
  background: #fff0ef;
}

.empty-state {
  text-align: center;
  padding: 55px 20px;
  color: #78869c;
}

.empty-icon,
.loading-icon {
  font-size: 42px;
}

.empty-state h3 {
  color: #172b4d;
  margin-bottom: 8px;
}

.primary-btn {
  display: inline-block;
  margin-top: 14px;
  padding: 12px 18px;
  border-radius: 9px;
  background: #2858df;
  color: white;
  text-decoration: none;
  font-weight: 700;
}

.result-count {
  text-align: right;
  margin-top: 18px;
  font-size: 13px;
  color: #78869c;
}

@media (max-width: 760px) {
  .topbar {
    padding: 15px 5%;
    align-items: flex-start;
  }

  .brand strong {
    font-size: 16px;
  }

  .back-link {
    font-size: 12px;
    text-align: right;
  }

  .container {
    width: 92%;
    margin: 24px auto;
  }

  .page-heading,
  .toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .refresh-btn {
    align-self: flex-start;
  }

  .stats {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .stat-card {
    padding: 14px;
  }

  .content-card {
    padding: 16px;
  }

  .search-input {
    width: 100%;
  }
}
.status-choxacnhan {
  color: #92400e;
  background: #fef3c7;
}
</style>
