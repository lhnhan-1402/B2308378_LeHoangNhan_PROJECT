<template>
  <div class="page">
    <header class="header">
      <h2>👥 Quản lý độc giả</h2>
      <button class="back-button" @click="quayLai">Quay lại</button>
    </header>

    <main class="content">
      <div class="title-row">
        <div>
          <h1>Danh sách độc giả</h1>
          <p class="subtitle">
            Quản lý và tra cứu thông tin độc giả đã đăng ký.
          </p>
        </div>
        <span class="total-badge"> {{ docGiaTimDuoc.length }} độc giả </span>
      </div>

      <div class="search-box">
        <span class="search-icon">🔎</span>
        <input
          v-model="tuKhoa"
          type="text"
          placeholder="Tìm theo mã, họ tên hoặc số điện thoại..."
        />
        <button
          v-if="tuKhoa"
          type="button"
          class="clear-search"
          @click="tuKhoa = ''"
        >
          Xóa tìm kiếm
        </button>
      </div>

      <div v-if="dangTai" class="state-card">
        <span class="loading-icon">⏳</span>
        <p>Đang tải danh sách độc giả...</p>
      </div>

      <div v-else-if="loi" class="state-card error">
        <p>{{ loi }}</p>
        <button class="retry-button" @click="layDanhSachDocGia">Thử lại</button>
      </div>

      <div v-else-if="docGias.length === 0" class="state-card">
        <span class="empty-icon">📚</span>
        <h3>Chưa có độc giả</h3>
        <p>
          Độc giả sẽ xuất hiện tại đây sau khi đăng ký tài khoản thành công.
        </p>
      </div>

      <div v-else-if="docGiaTimDuoc.length === 0" class="state-card">
        <span class="empty-icon">🔍</span>
        <h3>Không tìm thấy độc giả</h3>
        <p>Thử tìm kiếm bằng mã, họ tên hoặc số điện thoại khác.</p>
        <button class="retry-button" @click="tuKhoa = ''">Xóa bộ lọc</button>
      </div>

      <div v-else class="table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã độc giả</th>
              <th>Họ tên</th>
              <th>Địa chỉ</th>
              <th>Điện thoại</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(docGia, index) in docGiaTimDuoc"
              :key="docGia._id || index"
            >
              <td>{{ index + 1 }}</td>

              <td>
                <span class="code-badge">
                  {{ docGia.maDocGia || "—" }}
                </span>
              </td>

              <td>
                <div class="reader-name">
                  <span class="reader-avatar">👤</span>
                  <span>
                    {{
                      docGia.hoTen ||
                      [docGia.hoLot, docGia.ten].filter(Boolean).join(" ") ||
                      "—"
                    }}
                  </span>
                </div>
              </td>

              <td>{{ docGia.diaChi || "—" }}</td>
              <td>{{ docGia.dienThoai || "—" }}</td>

              <td>
                <div class="action-buttons">
                  <button class="edit-button" @click="suaDocGia(docGia)">
                    ✏️ Sửa
                  </button>

                  <button
                    v-if="vaiTro === 'admin'"
                    class="delete-button"
                    :disabled="dangXoa"
                    @click="xoaDocGia(docGia)"
                  >
                    {{ dangXoaId === docGia._id ? "Đang xóa..." : "🗑 Xóa" }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="table-footer">
          Hiển thị {{ docGiaTimDuoc.length }} / {{ docGias.length }} độc giả
        </div>
      </div>
    </main>

    <!-- Chỉ giữ form SỬA, không còn form THÊM -->
    <Teleport to="body">
      <div v-if="hienFormSua" class="modal-overlay" @click.self="dongFormSua">
        <section
          class="edit-form"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-title"
        >
          <div class="modal-header">
            <div>
              <h2 id="edit-title">Cập nhật độc giả</h2>
              <p>Chỉnh sửa thông tin hồ sơ độc giả.</p>
            </div>

            <button
              type="button"
              class="close-button"
              :disabled="dangCapNhat"
              @click="dongFormSua"
            >
              ✕
            </button>
          </div>

          <form @submit.prevent="capNhatDocGia">
            <label for="suaMaDocGia">Mã độc giả</label>
            <input id="suaMaDocGia" v-model.trim="form.maDocGia" required />

            <label for="suaHoLot">Họ lót</label>
            <input id="suaHoLot" v-model.trim="form.hoLot" required />

            <label for="suaTen">Tên</label>
            <input id="suaTen" v-model.trim="form.ten" required />

            <label for="suaNgaySinh">Ngày sinh</label>
            <input id="suaNgaySinh" v-model="form.ngaySinh" type="date" />

            <label for="suaDiaChi">Địa chỉ</label>
            <input id="suaDiaChi" v-model.trim="form.diaChi" />

            <label for="suaDienThoai">Điện thoại</label>
            <input id="suaDienThoai" v-model.trim="form.dienThoai" type="tel" />

            <p
              v-if="thongBao"
              :class="thanhCong ? 'success' : 'error-text'"
              class="form-message"
            >
              {{ thongBao }}
            </p>

            <div class="form-actions">
              <button type="submit" class="save-button" :disabled="dangCapNhat">
                {{ dangCapNhat ? "Đang lưu..." : "💾 Lưu thay đổi" }}
              </button>

              <button
                type="button"
                class="cancel-button"
                :disabled="dangCapNhat"
                @click="dongFormSua"
              >
                Hủy
              </button>
            </div>
          </form>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const vaiTro = localStorage.getItem("vaiTro") || "";

const docGias = ref([]);
const dangTai = ref(false);
const loi = ref("");
const tuKhoa = ref("");

const hienFormSua = ref(false);
const dangCapNhat = ref(false);
const thongBao = ref("");
const thanhCong = ref(false);
const idDangSua = ref("");

const dangXoa = ref(false);
const dangXoaId = ref("");

const form = ref({
  maDocGia: "",
  hoLot: "",
  ten: "",
  ngaySinh: "",
  diaChi: "",
  dienThoai: "",
});

const docGiaTimDuoc = computed(() => {
  const tuKhoaChuanHoa = tuKhoa.value.trim().toLocaleLowerCase("vi");

  if (!tuKhoaChuanHoa) {
    return docGias.value;
  }

  return docGias.value.filter((docGia) => {
    const maDocGia = String(docGia.maDocGia || "").toLocaleLowerCase("vi");

    const hoLot = String(docGia.hoLot || "").toLocaleLowerCase("vi");

    const ten = String(docGia.ten || "").toLocaleLowerCase("vi");

    const hoTen = String(
      docGia.hoTen || [docGia.hoLot, docGia.ten].filter(Boolean).join(" "),
    ).toLocaleLowerCase("vi");

    const dienThoai = String(docGia.dienThoai || "").toLocaleLowerCase("vi");

    return (
      maDocGia.includes(tuKhoaChuanHoa) ||
      hoLot.includes(tuKhoaChuanHoa) ||
      ten.includes(tuKhoaChuanHoa) ||
      hoTen.includes(tuKhoaChuanHoa) ||
      dienThoai.includes(tuKhoaChuanHoa)
    );
  });
});

function layToken() {
  return localStorage.getItem("token");
}

// Lấy danh sách độc giả từ backend
async function layDanhSachDocGia() {
  dangTai.value = true;
  loi.value = "";

  try {
    const token = layToken();

    if (!token) {
      loi.value = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
      return;
    }

    const response = await api.get("/doc-gia", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ketQua = response.data;
    const duLieu = ketQua?.duLieu ?? ketQua;

    if (Array.isArray(duLieu)) {
      docGias.value = duLieu;
    } else if (Array.isArray(duLieu?.docGias)) {
      docGias.value = duLieu.docGias;
    } else if (Array.isArray(duLieu?.data)) {
      docGias.value = duLieu.data;
    } else {
      docGias.value = [];
    }
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể tải danh sách độc giả.";
  } finally {
    dangTai.value = false;
  }
}

// Mở form sửa thông tin
function suaDocGia(docGia) {
  idDangSua.value = docGia._id;

  form.value = {
    maDocGia: docGia.maDocGia || "",
    hoLot: docGia.hoLot || "",
    ten: docGia.ten || "",
    ngaySinh: "",
    diaChi: docGia.diaChi || "",
    dienThoai: docGia.dienThoai || "",
  };

  if (docGia.ngaySinh) {
    const ngaySinh = new Date(docGia.ngaySinh);

    if (!Number.isNaN(ngaySinh.getTime())) {
      const nam = ngaySinh.getFullYear();
      const thang = String(ngaySinh.getMonth() + 1).padStart(2, "0");
      const ngay = String(ngaySinh.getDate()).padStart(2, "0");

      form.value.ngaySinh = `${nam}-${thang}-${ngay}`;
    }
  }

  thongBao.value = "";
  thanhCong.value = false;
  hienFormSua.value = true;
}

// Lưu thông tin đã sửa
async function capNhatDocGia() {
  if (dangCapNhat.value) return;

  if (!idDangSua.value) {
    thongBao.value = "Không tìm thấy ID độc giả cần sửa.";
    thanhCong.value = false;
    return;
  }

  const token = layToken();

  if (!token) {
    thongBao.value = "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
    thanhCong.value = false;
    return;
  }

  dangCapNhat.value = true;
  thongBao.value = "";
  thanhCong.value = false;

  try {
    const duLieuCapNhat = {
      maDocGia: form.value.maDocGia,
      hoLot: form.value.hoLot,
      ten: form.value.ten,
      ngaySinh: form.value.ngaySinh || null,
      diaChi: form.value.diaChi,
      dienThoai: form.value.dienThoai,
    };

    const response = await api.put(
      `/doc-gia/${idDangSua.value}`,
      duLieuCapNhat,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    thongBao.value = response.data?.thongBao || "Cập nhật độc giả thành công.";

    thanhCong.value = true;

    await layDanhSachDocGia();
    dongFormSua();
  } catch (error) {
    thongBao.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Cập nhật độc giả thất bại.";

    thanhCong.value = false;
  } finally {
    dangCapNhat.value = false;
  }
}

function dongFormSua() {
  if (dangCapNhat.value) return;

  hienFormSua.value = false;
  idDangSua.value = "";
  thongBao.value = "";
  thanhCong.value = false;
}

// Xóa độc giả: chỉ hiển thị nút cho admin.
// Backend vẫn cần kiểm tra quyền xóa.
async function xoaDocGia(docGia) {
  if (vaiTro !== "admin" || dangXoa.value) return;

  const hoTen =
    [docGia.hoLot, docGia.ten].filter(Boolean).join(" ") ||
    docGia.hoTen ||
    docGia.maDocGia ||
    "độc giả này";

  const dongY = window.confirm(`Bạn có chắc chắn muốn xóa "${hoTen}" không?`);

  if (!dongY) return;

  const token = layToken();

  if (!token) {
    window.alert("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.");
    return;
  }

  dangXoa.value = true;
  dangXoaId.value = docGia._id;

  try {
    const response = await api.delete(`/doc-gia/${docGia._id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    window.alert(response.data?.thongBao || "Xóa độc giả thành công.");

    await layDanhSachDocGia();
  } catch (error) {
    let message =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Xóa độc giả thất bại.";

    if (error.response?.status === 401) {
      message = "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
    } else if (error.response?.status === 403) {
      message = "Bạn không có quyền xóa độc giả.";
    }

    window.alert(message);
  } finally {
    dangXoa.value = false;
    dangXoaId.value = "";
  }
}

function quayLai() {
  router.push("/");
}

onMounted(layDanhSachDocGia);
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.page {
  min-height: 100vh;
  background: #f1f5f9;
  font-family: Arial, sans-serif;
  color: #1e293b;
}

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
  font-size: 26px;
}

button {
  padding: 10px 16px;
  border: none;
  border-radius: 7px;
  cursor: pointer;
  font-weight: 600;
  transition:
    background 0.2s,
    transform 0.2s;
}

button:hover:not(:disabled) {
  transform: translateY(-1px);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.back-button {
  background: white;
  color: #1d4ed8;
}

.back-button:hover {
  background: #dbeafe;
}

.content {
  padding: 30px;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.title-row h1 {
  margin: 0;
  color: #1e293b;
  font-size: 36px;
}

.subtitle {
  margin: 8px 0 0;
  color: #64748b;
}

.total-badge {
  padding: 10px 15px;
  border: 1px solid #bfdbfe;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 700;
  white-space: nowrap;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 22px;
  padding: 5px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: white;
}

.search-icon {
  font-size: 18px;
}

.search-box input {
  flex: 1;
  min-width: 0;
  padding: 12px 4px;
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
}

.clear-search {
  background: #e2e8f0;
  color: #334155;
  white-space: nowrap;
}

.clear-search:hover {
  background: #cbd5e1;
}

.state-card {
  padding: 45px 20px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: white;
  text-align: center;
  color: #64748b;
}

.state-card h3 {
  margin: 12px 0 8px;
  color: #1e293b;
}

.state-card p {
  margin: 8px 0;
}

.loading-icon,
.empty-icon {
  font-size: 34px;
}

.state-card.error {
  color: #dc2626;
}

.retry-button {
  margin-top: 12px;
  background: #2563eb;
  color: white;
}

.table-container {
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  box-shadow: 0 6px 20px rgba(15, 23, 42, 0.04);
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

th,
td {
  padding: 16px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
}

th {
  background: #dbeafe;
  color: #1e3a8a;
  white-space: nowrap;
}

tbody tr {
  transition: background 0.2s;
}

tbody tr:hover {
  background: #f8fafc;
}

tbody tr:last-child td {
  border-bottom: none;
}

.code-badge {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 6px;
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 700;
}

.reader-name {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 180px;
  font-weight: 600;
}

.reader-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #eff6ff;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.edit-button {
  background: #2563eb;
  color: white;
}

.edit-button:hover {
  background: #1d4ed8;
}

.delete-button {
  background: #fee2e2;
  color: #b91c1c;
}

.delete-button:hover {
  background: #fecaca;
}

.table-footer {
  padding: 14px 18px;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #64748b;
  text-align: right;
  font-size: 14px;
}

/* Form sửa thông tin */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.55);
  overflow-y: auto;
}

.edit-form {
  width: 100%;
  max-width: 600px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  margin: auto;
  padding: 26px;
  border-radius: 16px;
  background: white;
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.22);
  animation: hienForm 0.2s ease-out;
}

@keyframes hienForm {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 22px;
}

.modal-header h2 {
  margin: 0;
  color: #1e3a8a;
  font-size: 24px;
}

.modal-header p {
  margin: 7px 0 0;
  color: #64748b;
  font-size: 14px;
}

.close-button {
  flex-shrink: 0;
  padding: 8px 12px;
  background: #fee2e2;
  color: #b91c1c;
}

.close-button:hover {
  background: #fecaca;
}

.edit-form form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.edit-form label {
  margin-top: 5px;
  color: #334155;
  font-weight: 600;
}

.edit-form input {
  width: 100%;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 15px;
}

.edit-form input:focus {
  outline: 2px solid #bfdbfe;
  border-color: #2563eb;
}

.form-message {
  margin: 8px 0 0;
}

.success {
  color: #15803d;
}

.error-text {
  color: #dc2626;
}

.form-actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.save-button {
  flex: 1;
  background: #16a34a;
  color: white;
}

.save-button:hover {
  background: #15803d;
}

.cancel-button {
  background: #e2e8f0;
  color: #334155;
}

.cancel-button:hover {
  background: #cbd5e1;
}

@media (max-width: 700px) {
  .header {
    padding: 16px;
  }

  .header h2 {
    font-size: 20px;
  }

  .content {
    padding: 16px;
  }

  .title-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .title-row h1 {
    font-size: 28px;
  }

  .search-box {
    flex-wrap: wrap;
  }

  .clear-search {
    margin-bottom: 6px;
  }

  th,
  td {
    padding: 12px;
  }

  .modal-overlay {
    padding: 12px;
  }

  .edit-form {
    max-height: calc(100vh - 24px);
    padding: 18px;
  }

  .modal-header h2 {
    font-size: 20px;
  }

  .form-actions {
    flex-wrap: wrap;
  }
}
</style>
