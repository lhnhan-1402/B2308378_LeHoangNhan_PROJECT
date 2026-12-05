<template>
  <div class="page">
    <header class="header">
      <h2>🏢 Quản lý nhà xuất bản</h2>
      <button class="back-button" @click="quayLai">Quay lại</button>
    </header>

    <main class="content">
      <div class="title-row">
        <h1>Danh sách nhà xuất bản</h1>
        <button class="add-button" @click="moFormThem">
          + Thêm nhà xuất bản
        </button>
      </div>

      <!-- Thông báo -->
      <p v-if="thongBao" class="success">{{ thongBao }}</p>
      <p v-if="loi" class="error">{{ loi }}</p>

      <!-- Tìm kiếm -->
      <div class="search-box">
        <input
          v-model="tuKhoa"
          type="text"
          placeholder="Tìm theo mã, tên hoặc địa chỉ nhà xuất bản..."
        />
      </div>

      <p v-if="dangTai" class="message">Đang tải danh sách nhà xuất bản...</p>

      <!-- Bảng dữ liệu -->
      <div v-else-if="nhaXuatBanTimDuoc.length > 0" class="table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã nhà xuất bản</th>
              <th>Tên nhà xuất bản</th>
              <th>Địa chỉ</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in nhaXuatBanTimDuoc" :key="item._id">
              <td>{{ index + 1 }}</td>
              <td>{{ item.maNhaXuatBan || "—" }}</td>
              <td>{{ item.tenNhaXuatBan || "—" }}</td>
              <td>{{ item.diaChi || "—" }}</td>

              <td class="actions">
                <button class="edit-button" @click="moFormSua(item)">
                  Sửa
                </button>

                <button
                  v-if="vaiTro === 'admin'"
                  class="delete-button"
                  :disabled="dangXoa === item._id"
                  @click="xoaNhaXuatBan(item)"
                >
                  {{ dangXoa === item._id ? "Đang xóa..." : "Xóa" }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-else-if="!dangTai && nhaXuatBan.length > 0" class="message">
        Không tìm thấy nhà xuất bản phù hợp.
      </p>

      <p v-else-if="!dangTai && !loi" class="message">
        Chưa có nhà xuất bản trong hệ thống.
      </p>

      <!-- Form thêm / sửa -->
      <div v-if="hienForm" class="modal-overlay">
        <div class="modal">
          <h2>
            {{ dangSua ? "Cập nhật nhà xuất bản" : "Thêm nhà xuất bản mới" }}
          </h2>

          <p v-if="loiForm" class="error">{{ loiForm }}</p>

          <form @submit.prevent="luuNhaXuatBan">
            <div class="form-group">
              <label>Mã nhà xuất bản *</label>
              <input
                v-model.trim="form.maNhaXuatBan"
                required
                placeholder="Ví dụ: NXB001"
              />
            </div>

            <div class="form-group">
              <label>Tên nhà xuất bản *</label>
              <input
                v-model.trim="form.tenNhaXuatBan"
                required
                placeholder="Nhập tên nhà xuất bản"
              />
            </div>

            <div class="form-group">
              <label>Địa chỉ</label>
              <textarea
                v-model.trim="form.diaChi"
                rows="3"
                placeholder="Nhập địa chỉ nhà xuất bản"
              ></textarea>
            </div>

            <div class="modal-actions">
              <button
                type="button"
                class="cancel-button"
                :disabled="dangLuu"
                @click="dongForm"
              >
                Hủy
              </button>

              <button type="submit" class="save-button" :disabled="dangLuu">
                {{
                  dangLuu
                    ? "Đang lưu..."
                    : dangSua
                      ? "Cập nhật"
                      : "Thêm nhà xuất bản"
                }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const vaiTro = localStorage.getItem("vaiTro");

const nhaXuatBan = ref([]);
const dangTai = ref(false);
const dangLuu = ref(false);
const dangXoa = ref("");

const loi = ref("");
const loiForm = ref("");
const thongBao = ref("");
const tuKhoa = ref("");

const hienForm = ref(false);
const dangSua = ref(false);
const idDangSua = ref("");

const formMacDinh = () => ({
  maNhaXuatBan: "",
  tenNhaXuatBan: "",
  diaChi: "",
});

const form = reactive(formMacDinh());

// Tìm kiếm nhà xuất bản
const nhaXuatBanTimDuoc = computed(() => {
  const tuKhoaChuan = tuKhoa.value.trim().toLocaleLowerCase("vi");

  if (!tuKhoaChuan) {
    return nhaXuatBan.value;
  }

  return nhaXuatBan.value.filter((item) => {
    const ma = String(item.maNhaXuatBan || "").toLocaleLowerCase("vi");

    const ten = String(item.tenNhaXuatBan || "").toLocaleLowerCase("vi");

    const diaChi = String(item.diaChi || "").toLocaleLowerCase("vi");

    return (
      ma.includes(tuKhoaChuan) ||
      ten.includes(tuKhoaChuan) ||
      diaChi.includes(tuKhoaChuan)
    );
  });
});

// Lấy danh sách từ backend
async function layDanhSachNhaXuatBan() {
  dangTai.value = true;
  loi.value = "";

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      loi.value = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
      return;
    }

    const response = await api.get("/nha-xuat-ban", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ketQua = response.data;
    const duLieu = ketQua.duLieu ?? ketQua;

    if (Array.isArray(duLieu)) {
      nhaXuatBan.value = duLieu;
    } else if (Array.isArray(duLieu.nhaXuatBan)) {
      nhaXuatBan.value = duLieu.nhaXuatBan;
    } else if (Array.isArray(duLieu.data)) {
      nhaXuatBan.value = duLieu.data;
    } else {
      nhaXuatBan.value = [];
    }
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể tải danh sách nhà xuất bản.";
  } finally {
    dangTai.value = false;
  }
}

// Mở form thêm
function moFormThem() {
  Object.assign(form, formMacDinh());

  dangSua.value = false;
  idDangSua.value = "";
  loiForm.value = "";
  hienForm.value = true;
}

// Mở form sửa
function moFormSua(item) {
  Object.assign(form, {
    maNhaXuatBan: item.maNhaXuatBan || "",
    tenNhaXuatBan: item.tenNhaXuatBan || "",
    diaChi: item.diaChi || "",
  });

  dangSua.value = true;
  idDangSua.value = item._id;
  loiForm.value = "";
  hienForm.value = true;
}

// Đóng form
function dongForm() {
  if (dangLuu.value) return;

  hienForm.value = false;
  loiForm.value = "";
}

// Thêm hoặc cập nhật nhà xuất bản
async function luuNhaXuatBan() {
  loiForm.value = "";
  loi.value = "";
  thongBao.value = "";

  const token = localStorage.getItem("token");

  if (!token) {
    loiForm.value = "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.";
    return;
  }

  if (!form.maNhaXuatBan || !form.tenNhaXuatBan) {
    loiForm.value = "Vui lòng nhập mã và tên nhà xuất bản.";
    return;
  }

  const duLieu = {
    maNhaXuatBan: form.maNhaXuatBan,
    tenNhaXuatBan: form.tenNhaXuatBan,
    diaChi: form.diaChi,
  };

  dangLuu.value = true;

  try {
    const cauHinh = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    if (dangSua.value) {
      const response = await api.put(
        `/nha-xuat-ban/${idDangSua.value}`,
        duLieu,
        cauHinh,
      );

      thongBao.value =
        response.data?.thongBao || "Cập nhật nhà xuất bản thành công.";
    } else {
      const response = await api.post("/nha-xuat-ban", duLieu, cauHinh);

      thongBao.value =
        response.data?.thongBao || "Thêm nhà xuất bản thành công.";
    }

    hienForm.value = false;
    await layDanhSachNhaXuatBan();
  } catch (error) {
    loiForm.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể lưu nhà xuất bản.";
  } finally {
    dangLuu.value = false;
  }
}

// Xóa nhà xuất bản
async function xoaNhaXuatBan(item) {
  if (vaiTro !== "admin") {
    loi.value = "Bạn không có quyền xóa nhà xuất bản.";
    return;
  }

  const dongY = window.confirm(
    `Bạn có chắc muốn xóa nhà xuất bản "${item.tenNhaXuatBan}" không?`,
  );

  if (!dongY) return;

  const token = localStorage.getItem("token");

  if (!token) {
    loi.value = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
    return;
  }

  loi.value = "";
  thongBao.value = "";
  dangXoa.value = item._id;

  try {
    const response = await api.delete(`/nha-xuat-ban/${item._id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    thongBao.value = response.data?.thongBao || "Xóa nhà xuất bản thành công.";

    await layDanhSachNhaXuatBan();
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể xóa nhà xuất bản.";
  } finally {
    dangXoa.value = "";
  }
}

function quayLai() {
  router.push("/");
}

onMounted(layDanhSachNhaXuatBan);
</script>

<style scoped>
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
  font-size: 25px;
}

.back-button,
.add-button,
.edit-button,
.delete-button,
.cancel-button,
.save-button {
  padding: 10px 14px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}

.back-button {
  background: white;
  color: #1d4ed8;
}

.add-button,
.save-button {
  background: #2563eb;
  color: white;
}

.add-button:hover,
.save-button:hover {
  background: #1d4ed8;
}

.content {
  padding: 30px;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 22px;
}

.title-row h1 {
  margin: 0;
  font-size: 30px;
}

.search-box {
  margin-bottom: 20px;
}

.search-box input {
  box-sizing: border-box;
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 15px;
}

.search-box input:focus {
  outline: 2px solid #bfdbfe;
  border-color: #2563eb;
}

.table-container {
  width: 100%;
  overflow-x: auto;
  border-radius: 8px;
  background: white;
}

table {
  width: 100%;
  min-width: 700px;
  border-collapse: collapse;
}

th,
td {
  padding: 13px 15px;
  border: 1px solid #e2e8f0;
  text-align: left;
}

th {
  background: #dbeafe;
  color: #1e3a8a;
  white-space: nowrap;
}

tbody tr:hover {
  background: #f8fafc;
}

.actions {
  white-space: nowrap;
}

.edit-button {
  margin-right: 6px;
  background: #fef3c7;
  color: #92400e;
}

.delete-button {
  background: #fee2e2;
  color: #b91c1c;
}

.delete-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  color: #475569;
}

.success {
  padding: 12px;
  border-radius: 6px;
  background: #dcfce7;
  color: #166534;
}

.error {
  color: #dc2626;
}

/* Cửa sổ biểu mẫu */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  overflow-y: auto;
  background: rgba(15, 23, 42, 0.55);
}

.modal {
  box-sizing: border-box;
  width: 100%;
  max-width: 520px;
  padding: 25px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
}

.modal h2 {
  margin-top: 0;
  margin-bottom: 22px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 17px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.form-group input,
.form-group textarea {
  box-sizing: border-box;
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.form-group textarea {
  resize: vertical;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.cancel-button {
  background: #e2e8f0;
  color: #334155;
}

.save-button:disabled,
.cancel-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .header {
    padding: 16px;
  }

  .header h2 {
    font-size: 19px;
  }

  .content {
    padding: 16px;
  }

  .title-row h1 {
    font-size: 24px;
  }

  .add-button {
    width: 100%;
  }

  .modal {
    padding: 18px;
  }
}
</style>
