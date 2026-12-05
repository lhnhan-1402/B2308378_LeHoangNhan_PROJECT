<template>
  <div class="page">
    <header class="header">
      <div>
        <h1>📚 Quản lý mượn và trả sách</h1>
        <p>Theo dõi phiếu mượn, hạn trả và tình trạng sách</p>
      </div>
      <button class="btn btn-light" @click="quayLai">Quay lại</button>
    </header>

    <main class="container">
      <div class="stats">
        <div class="stat-card">
          <span>Tổng phiếu mượn</span>
          <strong>{{ danhSach.length }}</strong>
        </div>
        <div class="stat-card">
          <span>Chờ duyệt</span>
          <strong>{{ demChoDuyet }}</strong>
        </div>
        <div class="stat-card">
          <span>Đang mượn</span>
          <strong>{{ demDangMuon }}</strong>
        </div>
        <div class="stat-card">
          <span>Quá hạn</span>
          <strong>{{ demQuaHan }}</strong>
        </div>
        <div class="stat-card">
          <span>Đã trả</span>
          <strong>{{ demDaTra }}</strong>
        </div>
      </div>

      <section class="panel">
        <div class="panel-heading">
          <div>
            <h2>Danh sách phiếu mượn</h2>
            <p>Tra cứu và quản lý tình trạng mượn sách</p>
          </div>
          <button class="btn btn-primary" @click="moFormThem">
            + Tạo phiếu mượn
          </button>
        </div>

        <div class="filters">
          <input
            v-model="tuKhoa"
            type="text"
            placeholder="Tìm mã độc giả, tên độc giả, mã sách, tên sách..."
          />

          <select v-model="locTrangThai">
            <option value="">Tất cả trạng thái</option>
            <option value="choxacnhan">Chờ duyệt</option>
            <option value="dangmuon">Đang mượn</option>
            <option value="quahan">Quá hạn</option>
            <option value="datra">Đã trả</option>
          </select>

          <button class="btn btn-secondary" @click="taiDanhSach">
            ↻ Làm mới
          </button>
        </div>

        <p v-if="dangTai" class="notice">Đang tải dữ liệu...</p>
        <p v-if="loi" class="error">{{ loi }}</p>
        <p v-if="thongBao" class="success">{{ thongBao }}</p>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Độc giả</th>
                <th>Sách</th>
                <th>Ngày mượn</th>
                <th>Hạn trả</th>
                <th>Ngày thực trả</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="(phieu, index) in danhSachLoc"
                :key="phieu._id"
                :class="{
                  'row-overdue': trangThaiHienThi(phieu) === 'quahan',
                }"
              >
                <td>{{ index + 1 }}</td>

                <td>
                  <strong>
                    {{ phieu.maDocGia?.hoLot }}
                    {{ phieu.maDocGia?.ten }}
                  </strong>
                  <small>{{ phieu.maDocGia?.maDocGia || "—" }}</small>
                </td>

                <td>
                  <strong>
                    {{ phieu.maSach?.tenSach || "Sách không còn tồn tại" }}
                  </strong>
                  <small>{{ phieu.maSach?.maSach || "—" }}</small>
                </td>

                <td>{{ dinhDangNgay(phieu.ngayMuon) }}</td>
                <td>{{ dinhDangNgay(phieu.ngayTra) }}</td>
                <td>{{ dinhDangNgay(phieu.ngayThucTra) }}</td>

                <td>
                  <div>
                    <span :class="['badge', trangThaiHienThi(phieu)]">
                      {{ tenTrangThai(trangThaiHienThi(phieu)) }}
                    </span>

                    <small
                      v-if="trangThaiHienThi(phieu) === 'quahan'"
                      class="overdue-text"
                    >
                      Quá hạn {{ soNgayQuaHan(phieu) }} ngày
                    </small>
                  </div>
                </td>

                <td class="actions">
                  <button
                    v-if="phieu.trangThai === 'choxacnhan'"
                    class="btn btn-confirm"
                    :disabled="dangXuLy === phieu._id"
                    @click="xacNhanYeuCau(phieu)"
                  >
                    {{
                      dangXuLy === phieu._id
                        ? "Đang xử lý..."
                        : "Xác nhận yêu cầu"
                    }}
                  </button>

                  <button
                    v-else-if="
                      phieu.trangThai === 'dangmuon' ||
                      trangThaiHienThi(phieu) === 'quahan'
                    "
                    class="btn btn-return"
                    :disabled="dangXuLy === phieu._id"
                    @click="xacNhanTra(phieu)"
                  >
                    {{ dangXuLy === phieu._id ? "Đang xử lý..." : "Trả sách" }}
                  </button>

                  <span v-else class="muted">Hoàn tất</span>
                </td>
              </tr>

              <tr v-if="!dangTai && danhSachLoc.length === 0">
                <td colspan="8" class="empty">
                  Không tìm thấy phiếu mượn nào.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <!-- Form tạo phiếu mượn trực tiếp dành cho nhân viên -->
    <div v-if="hienForm" class="overlay" @click.self="dongForm">
      <div class="modal">
        <div class="modal-heading">
          <div>
            <h2>Tạo phiếu mượn sách</h2>
            <p>Chọn độc giả, sách và ngày hẹn trả</p>
          </div>
          <button class="close-btn" @click="dongForm">✕</button>
        </div>

        <form @submit.prevent="themPhieuMuon">
          <label for="docGia">Độc giả <span>*</span></label>
          <select id="docGia" v-model="form.maDocGia" required>
            <option value="">-- Chọn độc giả --</option>
            <option
              v-for="dg in danhSachDocGia"
              :key="dg._id"
              :value="dg.maDocGia"
            >
              {{ dg.maDocGia }} - {{ dg.hoLot }} {{ dg.ten }}
            </option>
          </select>

          <label for="sach">Sách <span>*</span></label>
          <select id="sach" v-model="form.maSach" required>
            <option value="">-- Chọn sách --</option>
            <option
              v-for="sach in sachCon"
              :key="sach._id"
              :value="sach.maSach"
            >
              {{ sach.maSach }} - {{ sach.tenSach }} (Còn
              {{ sach.soQuyen }} quyển)
            </option>
          </select>

          <p v-if="form.maSach && sachDuocChon" class="book-info">
            Tác giả: {{ sachDuocChon.tacGia || "Chưa cập nhật" }}. Số lượng hiện
            có: {{ sachDuocChon.soQuyen }} quyển.
          </p>

          <label for="ngayTra">Ngày hẹn trả <span>*</span></label>
          <input
            id="ngayTra"
            v-model="form.ngayTra"
            type="date"
            :min="ngayNhoNhat"
            required
          />

          <p v-if="loiForm" class="error">{{ loiForm }}</p>

          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" @click="dongForm">
              Hủy
            </button>
            <button type="submit" class="btn btn-primary" :disabled="dangTao">
              {{ dangTao ? "Đang tạo..." : "Xác nhận mượn" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const danhSach = ref([]);
const danhSachDocGia = ref([]);
const danhSachSach = ref([]);

const tuKhoa = ref("");
const locTrangThai = ref("");

const dangTai = ref(false);
const dangTao = ref(false);
const dangXuLy = ref("");
const hienForm = ref(false);

const loi = ref("");
const loiForm = ref("");
const thongBao = ref("");

const form = ref({
  maDocGia: "",
  maSach: "",
  ngayTra: "",
});

const demChoDuyet = computed(
  () => danhSach.value.filter((p) => p.trangThai === "choxacnhan").length,
);

const demDangMuon = computed(
  () => danhSach.value.filter((p) => trangThaiHienThi(p) === "dangmuon").length,
);

const demQuaHan = computed(
  () => danhSach.value.filter((p) => trangThaiHienThi(p) === "quahan").length,
);

const demDaTra = computed(
  () => danhSach.value.filter((p) => trangThaiHienThi(p) === "datra").length,
);

const sachCon = computed(() =>
  danhSachSach.value.filter((s) => Number(s.soQuyen) > 0),
);

const sachDuocChon = computed(() =>
  danhSachSach.value.find((s) => s.maSach === form.value.maSach),
);

const ngayNhoNhat = computed(() => {
  const ngay = new Date();
  ngay.setDate(ngay.getDate() + 1);

  const nam = ngay.getFullYear();
  const thang = String(ngay.getMonth() + 1).padStart(2, "0");
  const ngayTrongThang = String(ngay.getDate()).padStart(2, "0");

  return `${nam}-${thang}-${ngayTrongThang}`;
});

const danhSachLoc = computed(() => {
  const tuKhoaTim = tuKhoa.value.trim().toLowerCase();

  return danhSach.value.filter((p) => {
    const docGia = p.maDocGia || {};
    const sach = p.maSach || {};

    const noiDung = [
      docGia.maDocGia,
      docGia.hoLot,
      docGia.ten,
      sach.maSach,
      sach.tenSach,
      sach.tacGia,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const khopTuKhoa = noiDung.includes(tuKhoaTim);
    const trangThai = trangThaiHienThi(p);

    const khopTrangThai =
      !locTrangThai.value ||
      trangThai === locTrangThai.value ||
      (locTrangThai.value === "dangmuon" &&
        p.trangThai === "dangmuon" &&
        trangThai === "quahan");

    return khopTuKhoa && khopTrangThai;
  });
});

function layToken() {
  const token = localStorage.getItem("token");

  if (!token) {
    router.push("/login");
    return null;
  }

  return token;
}

function cauHinhAuth() {
  const token = layToken();
  if (!token) return null;

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

function xuLyLoi(error, macDinh) {
  return (
    error.response?.data?.thongBao ||
    error.response?.data?.message ||
    error.message ||
    macDinh
  );
}

async function taiDanhSach() {
  const config = cauHinhAuth();
  if (!config) return;

  dangTai.value = true;
  loi.value = "";

  try {
    const [resPhieu, resDocGia, resSach] = await Promise.all([
      api.get("/phieu-muon", config),
      api.get("/doc-gia", config),
      api.get("/sach", config),
    ]);

    danhSach.value = resPhieu.data.duLieu || [];
    danhSachDocGia.value = resDocGia.data.duLieu || [];
    danhSachSach.value = resSach.data.duLieu || [];
  } catch (error) {
    loi.value = xuLyLoi(error, "Không thể tải dữ liệu.");
  } finally {
    dangTai.value = false;
  }
}

function moFormThem() {
  loiForm.value = "";
  thongBao.value = "";

  form.value = {
    maDocGia: "",
    maSach: "",
    ngayTra: "",
  };

  hienForm.value = true;
}

function dongForm() {
  if (dangTao.value) return;

  hienForm.value = false;
  loiForm.value = "";
}

async function themPhieuMuon() {
  const config = cauHinhAuth();
  if (!config) return;

  loiForm.value = "";
  thongBao.value = "";

  if (!form.value.maDocGia || !form.value.maSach || !form.value.ngayTra) {
    loiForm.value = "Vui lòng điền đầy đủ thông tin.";
    return;
  }

  if (form.value.ngayTra < ngayNhoNhat.value) {
    loiForm.value = "Ngày hẹn trả phải từ ngày mai trở đi.";
    return;
  }

  if (!sachDuocChon.value || Number(sachDuocChon.value.soQuyen) <= 0) {
    loiForm.value = "Sách đã hết hoặc không còn khả dụng.";
    return;
  }

  dangTao.value = true;

  try {
    const res = await api.post(
      "/phieu-muon",
      {
        maDocGia: form.value.maDocGia,
        maSach: form.value.maSach,
        ngayTra: form.value.ngayTra,
      },
      config,
    );

    thongBao.value = res.data.thongBao || "Tạo phiếu mượn thành công.";

    hienForm.value = false;
    await taiDanhSach();
  } catch (error) {
    loiForm.value = xuLyLoi(error, "Không thể tạo phiếu mượn.");
  } finally {
    dangTao.value = false;
  }
}

async function xacNhanYeuCau(phieu) {
  const dongY = window.confirm(
    `Xác nhận yêu cầu mượn sách "${phieu.maSach?.tenSach || ""}" của độc giả ` +
      `"${phieu.maDocGia?.hoLot || ""} ${phieu.maDocGia?.ten || ""}"?`,
  );

  if (!dongY) return;

  const config = cauHinhAuth();
  if (!config) return;

  dangXuLy.value = phieu._id;
  loi.value = "";
  thongBao.value = "";

  try {
    const res = await api.put(`/phieu-muon/${phieu._id}/xac-nhan`, {}, config);

    thongBao.value = res.data.thongBao || "Đã xác nhận yêu cầu mượn sách.";

    await taiDanhSach();
  } catch (error) {
    loi.value = xuLyLoi(error, "Không thể xác nhận yêu cầu mượn sách.");
  } finally {
    dangXuLy.value = "";
  }
}

async function xacNhanTra(phieu) {
  const dongY = window.confirm(
    `Xác nhận trả sách "${phieu.maSach?.tenSach || ""}" của độc giả ` +
      `"${phieu.maDocGia?.hoLot || ""} ${phieu.maDocGia?.ten || ""}"?`,
  );

  if (!dongY) return;

  const config = cauHinhAuth();
  if (!config) return;

  dangXuLy.value = phieu._id;
  loi.value = "";
  thongBao.value = "";

  try {
    const res = await api.put(`/phieu-muon/${phieu._id}/tra-sach`, {}, config);

    thongBao.value = res.data.thongBao || "Trả sách thành công.";
    await taiDanhSach();
  } catch (error) {
    loi.value = xuLyLoi(error, "Không thể trả sách.");
  } finally {
    dangXuLy.value = "";
  }
}

function dinhDangNgay(ngay) {
  if (!ngay) return "—";

  const date = new Date(ngay);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("vi-VN");
}

function trangThaiHienThi(phieu) {
  // Yêu cầu đang chờ duyệt không được tính là đang mượn hoặc quá hạn.
  if (phieu.trangThai === "choxacnhan") {
    return "choxacnhan";
  }

  if (phieu.trangThai === "datra" || phieu.ngayThucTra) {
    return "datra";
  }

  if (phieu.trangThai === "quahan") {
    return "quahan";
  }

  if (phieu.trangThai === "dangmuon" && phieu.ngayTra) {
    const hanTra = new Date(phieu.ngayTra);
    const homNay = new Date();

    hanTra.setHours(0, 0, 0, 0);
    homNay.setHours(0, 0, 0, 0);

    if (hanTra < homNay) {
      return "quahan";
    }
  }

  return phieu.trangThai || "khongxacdinh";
}

function tenTrangThai(trangThai) {
  const trangThaiMap = {
    choxacnhan: "Chờ duyệt",
    dangmuon: "Đang mượn",
    quahan: "Quá hạn",
    datra: "Đã trả",
  };

  return trangThaiMap[trangThai] || "Không xác định";
}

function soNgayQuaHan(phieu) {
  if (trangThaiHienThi(phieu) !== "quahan" || !phieu.ngayTra) {
    return 0;
  }

  const hanTra = new Date(phieu.ngayTra);
  const homNay = new Date();

  hanTra.setHours(0, 0, 0, 0);
  homNay.setHours(0, 0, 0, 0);

  return Math.max(0, Math.floor((homNay - hanTra) / (1000 * 60 * 60 * 24)));
}

function quayLai() {
  router.push("/");
}

onMounted(taiDanhSach);
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.page {
  min-height: 100vh;
  background: #f1f5f9;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 22px 32px;
  color: white;
  background: #1d4ed8;
}

.header h1 {
  margin: 0 0 8px;
  font-size: 25px;
}

.header p {
  margin: 0;
  color: #dbeafe;
}

.container {
  max-width: 1500px;
  margin: auto;
  padding: 28px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.stat-card {
  padding: 22px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px #00000008;
}

.stat-card span {
  display: block;
  color: #64748b;
  font-size: 14px;
}

.stat-card strong {
  display: block;
  margin-top: 12px;
  font-size: 30px;
  color: #1d4ed8;
}

.panel {
  padding: 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px #00000008;
}

.panel-heading,
.modal-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.panel-heading h2,
.modal-heading h2 {
  margin: 0 0 7px;
  font-size: 21px;
}

.panel-heading p,
.modal-heading p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

.filters {
  display: flex;
  gap: 12px;
  margin: 24px 0;
}

input,
select {
  width: 100%;
  min-width: 0;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  font: inherit;
  background: white;
}

.filters input {
  flex: 2;
}

.filters select {
  flex: 1;
}

.btn {
  padding: 10px 15px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #1d4ed8;
  color: white;
}

.btn-primary:hover {
  background: #1e40af;
}

.btn-light {
  background: white;
  color: #1d4ed8;
}

.btn-secondary {
  background: #e2e8f0;
  color: #334155;
}

.btn-confirm {
  background: #fef3c7;
  color: #92400e;
}

.btn-confirm:hover:not(:disabled) {
  background: #fde68a;
}

.btn-return {
  background: #dcfce7;
  color: #166534;
}

.table-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 1050px;
  border-collapse: collapse;
}

th,
td {
  padding: 14px 12px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  font-size: 14px;
}

th {
  background: #f8fafc;
  color: #475569;
  white-space: nowrap;
}

td strong,
td small {
  display: block;
}

td small {
  margin-top: 5px;
  color: #64748b;
}

.badge {
  display: inline-block;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.badge.choxacnhan {
  background: #fef3c7;
  color: #92400e;
}

.badge.dangmuon {
  background: #dbeafe;
  color: #1d4ed8;
}

.badge.quahan {
  background: #fee2e2;
  color: #b91c1c;
}

.badge.datra {
  background: #dcfce7;
  color: #166534;
}

.actions {
  white-space: nowrap;
}

.muted {
  color: #64748b;
  font-size: 13px;
}

.empty,
.notice {
  padding: 25px;
  color: #64748b;
  text-align: center;
}

.error,
.success {
  padding: 12px;
  margin: 12px 0;
  border-radius: 7px;
}

.error {
  color: #b91c1c;
  background: #fee2e2;
}

.success {
  color: #166534;
  background: #dcfce7;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
  background: #0f172a99;
}

.modal {
  width: 100%;
  max-width: 540px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 26px;
  border-radius: 14px;
  background: white;
  box-shadow: 0 15px 50px #00000025;
}

.close-btn {
  border: none;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
}

.modal form {
  margin-top: 25px;
}

.modal label {
  display: block;
  margin: 17px 0 8px;
  font-size: 14px;
  font-weight: 700;
}

.modal label span {
  color: #dc2626;
}

.book-info {
  margin: 8px 0;
  color: #64748b;
  font-size: 13px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 25px;
}

.row-overdue {
  background: #fff1f2;
}

.row-overdue:hover {
  background: #ffe4e6;
}

.overdue-text {
  display: block;
  margin-top: 5px;
  color: #dc2626;
  font-size: 12px;
  font-weight: 600;
}

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filters {
    flex-direction: column;
  }
}

@media (max-width: 600px) {
  .header {
    align-items: flex-start;
    padding: 18px;
  }

  .header h1 {
    font-size: 20px;
  }

  .container {
    padding: 15px;
  }

  .panel {
    padding: 15px;
  }

  .panel-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .stats {
    gap: 10px;
  }

  .stat-card {
    padding: 15px;
  }

  .stat-card strong {
    font-size: 24px;
  }

  .modal {
    padding: 20px;
  }
}
</style>
