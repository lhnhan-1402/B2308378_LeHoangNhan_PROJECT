<template>
  <div class="page">
    <header class="header">
      <h2>📚 Quản lý sách</h2>
      <button class="back-button" @click="quayLai">Quay lại</button>
    </header>

    <main class="content">
      <div class="title-row">
        <h1>Danh sách sách</h1>
        <button class="add-button" @click="moFormThem">+ Thêm sách</button>
      </div>

      <!-- Thông báo -->
      <p v-if="thongBao" class="success">{{ thongBao }}</p>
      <p v-if="loi" class="error">{{ loi }}</p>

      <!-- Tìm kiếm -->
      <div class="search-box">
        <input
          v-model="tuKhoa"
          placeholder="Tìm mã sách, tên sách hoặc tác giả..."
        />
      </div>

      <p v-if="dangTai" class="message">Đang tải danh sách sách...</p>

      <div v-else-if="sachTimDuoc.length > 0" class="table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã sách</th>
              <th>Tên sách</th>
              <th>Tác giả</th>
              <th>Đơn giá</th>
              <th>Số quyển</th>
              <th>Năm XB</th>
              <th>Nhà xuất bản</th>
              <th>Thể loại</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in sachTimDuoc" :key="item._id">
              <td>{{ index + 1 }}</td>
              <td>{{ item.maSach || "—" }}</td>
              <td>{{ item.tenSach || "—" }}</td>
              <td>{{ item.tacGia || "—" }}</td>
              <td>{{ dinhDangTien(item.donGia) }}</td>
              <td>{{ item.soQuyen ?? 0 }}</td>
              <td>{{ item.namXuatBan || "—" }}</td>
              <td>
                {{ item.nhaXuatBan?.tenNhaXuatBan || "—" }}
              </td>
              <td>{{ item.theLoai || "—" }}</td>
              <td class="actions">
                <button class="edit-button" @click="moFormSua(item)">
                  Sửa
                </button>

                <button
                  v-if="vaiTro === 'admin'"
                  class="delete-button"
                  :disabled="dangXoa === item._id"
                  @click="xoaSach(item)"
                >
                  {{ dangXoa === item._id ? "Đang xóa..." : "Xóa" }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-else-if="!dangTai && sach.length > 0" class="message">
        Không tìm thấy sách phù hợp.
      </p>

      <p v-else-if="!dangTai && !loi" class="message">
        Chưa có sách trong hệ thống.
      </p>

      <!-- Form thêm / sửa -->
      <div v-if="hienForm" class="modal-overlay">
        <div class="modal">
          <h2>{{ dangSua ? "Cập nhật sách" : "Thêm sách mới" }}</h2>

          <p v-if="loiForm" class="error">{{ loiForm }}</p>

          <form @submit.prevent="luuSach">
            <div class="form-grid">
              <div class="form-group">
                <label>Mã sách *</label>
                <input
                  v-model.trim="form.maSach"
                  required
                  placeholder="Ví dụ: SACH001"
                />
              </div>

              <div class="form-group">
                <label>Tên sách *</label>
                <input
                  v-model.trim="form.tenSach"
                  required
                  placeholder="Nhập tên sách"
                />
              </div>

              <div class="form-group">
                <label>Tác giả *</label>
                <input
                  v-model.trim="form.tacGia"
                  required
                  placeholder="Nhập tên tác giả"
                />
              </div>

              <div class="form-group">
                <label>Đơn giá *</label>
                <input
                  v-model.number="form.donGia"
                  type="number"
                  min="0"
                  required
                  placeholder="Nhập đơn giá"
                />
              </div>

              <div class="form-group">
                <label>Số quyển</label>
                <input
                  v-model.number="form.soQuyen"
                  type="number"
                  min="0"
                  placeholder="Nhập số quyển"
                />
              </div>

              <div class="form-group">
                <label>Năm xuất bản</label>
                <input
                  v-model.number="form.namXuatBan"
                  type="number"
                  min="0"
                  placeholder="Nhập năm xuất bản"
                />
              </div>

              <div class="form-group">
                <label>Mã nhà xuất bản *</label>
                <input
                  v-model.trim="form.maNhaXuatBan"
                  required
                  placeholder="Ví dụ: NXB001"
                />
                <small> Nhập mã nhà xuất bản đã tồn tại trong hệ thống. </small>
              </div>

              <div class="form-group">
                <label>Thể loại</label>
                <input
                  v-model.trim="form.theLoai"
                  placeholder="Nhập thể loại sách"
                />
              </div>

              <div class="form-group full-width">
                <label>Đường dẫn hình ảnh</label>
                <input
                  v-model.trim="form.hinhAnh"
                  placeholder="Nhập URL hình ảnh (nếu có)"
                />
              </div>
            </div>

            <div class="modal-actions">
              <button
                type="button"
                class="cancel-button"
                @click="dongForm"
                :disabled="dangLuu"
              >
                Hủy
              </button>

              <button type="submit" class="save-button" :disabled="dangLuu">
                {{
                  dangLuu ? "Đang lưu..." : dangSua ? "Cập nhật" : "Thêm sách"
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
import { ref, computed, onMounted, reactive } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const sach = ref([]);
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

const vaiTro = localStorage.getItem("vaiTro");

const formMacDinh = () => ({
  maSach: "",
  tenSach: "",
  donGia: 0,
  soQuyen: 0,
  namXuatBan: "",
  tacGia: "",
  maNhaXuatBan: "",
  theLoai: "",
  hinhAnh: "",
});

const form = reactive(formMacDinh());

// Lấy token đăng nhập
function layToken() {
  return localStorage.getItem("token");
}

// Tìm kiếm theo mã sách, tên sách, tác giả
const sachTimDuoc = computed(() => {
  const tuKhoaChuan = tuKhoa.value.trim().toLocaleLowerCase("vi");

  if (!tuKhoaChuan) return sach.value;

  return sach.value.filter((item) => {
    const ma = String(item.maSach || "").toLocaleLowerCase("vi");
    const ten = String(item.tenSach || "").toLocaleLowerCase("vi");
    const tacGia = String(item.tacGia || "").toLocaleLowerCase("vi");

    return (
      ma.includes(tuKhoaChuan) ||
      ten.includes(tuKhoaChuan) ||
      tacGia.includes(tuKhoaChuan)
    );
  });
});

// Định dạng tiền
function dinhDangTien(gia) {
  if (gia === undefined || gia === null || gia === "") return "—";

  return Number(gia).toLocaleString("vi-VN") + " đ";
}

// Tải danh sách sách
async function layDanhSachSach() {
  dangTai.value = true;
  loi.value = "";

  try {
    const token = layToken();

    if (!token) {
      loi.value = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
      return;
    }

    const response = await api.get("/sach", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const ketQua = response.data;
    const duLieu = ketQua.duLieu ?? ketQua;

    if (Array.isArray(duLieu)) {
      sach.value = duLieu;
    } else if (Array.isArray(duLieu.sach)) {
      sach.value = duLieu.sach;
    } else if (Array.isArray(duLieu.data)) {
      sach.value = duLieu.data;
    } else {
      sach.value = [];
    }
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể tải danh sách sách.";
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
  Object.assign(form, formMacDinh(), {
    maSach: item.maSach || "",
    tenSach: item.tenSach || "",
    donGia: item.donGia ?? 0,
    soQuyen: item.soQuyen ?? 0,
    namXuatBan: item.namXuatBan ?? "",
    tacGia: item.tacGia || "",
    maNhaXuatBan: item.nhaXuatBan?.maNhaXuatBan || "",
    theLoai: item.theLoai || "",
    hinhAnh: item.hinhAnh || "",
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

// Thêm hoặc cập nhật sách
async function luuSach() {
  loiForm.value = "";
  thongBao.value = "";

  const token = layToken();

  if (!token) {
    loiForm.value = "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.";
    return;
  }

  if (!form.maSach || !form.tenSach || !form.tacGia || !form.maNhaXuatBan) {
    loiForm.value = "Vui lòng nhập đầy đủ các trường bắt buộc.";
    return;
  }

  if (Number(form.donGia) < 0 || Number(form.soQuyen) < 0) {
    loiForm.value = "Đơn giá và số quyển không được âm.";
    return;
  }

  const duLieu = {
    maSach: form.maSach,
    tenSach: form.tenSach,
    donGia: Number(form.donGia),
    soQuyen: Number(form.soQuyen),
    tacGia: form.tacGia,
    maNhaXuatBan: form.maNhaXuatBan,
    theLoai: form.theLoai,
    hinhAnh: form.hinhAnh,
  };

  if (form.namXuatBan !== "" && form.namXuatBan !== null) {
    duLieu.namXuatBan = Number(form.namXuatBan);
  }

  dangLuu.value = true;

  try {
    const cauHinh = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };

    if (dangSua.value) {
      await api.put(`/sach/${idDangSua.value}`, duLieu, cauHinh);

      thongBao.value = "Cập nhật sách thành công!";
    } else {
      await api.post("/sach", duLieu, cauHinh);

      thongBao.value = "Thêm sách thành công!";
    }

    hienForm.value = false;
    await layDanhSachSach();
  } catch (error) {
    loiForm.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể lưu sách. Vui lòng kiểm tra thông tin.";
  } finally {
    dangLuu.value = false;
  }
}

// Xóa sách

async function xoaSach(item) {
  // Chỉ admin được xóa sách
  if (vaiTro !== "admin") {
    loi.value = "Bạn không có quyền xóa sách.";
    return;
  }

  const dongY = window.confirm(
    `Bạn có chắc muốn xóa sách "${item.tenSach}" (${item.maSach}) không?`,
  );

  if (!dongY) return;

  const token = layToken();

  if (!token) {
    loi.value = "Bạn chưa đăng nhập. Vui lòng đăng nhập lại.";
    return;
  }

  loi.value = "";
  thongBao.value = "";
  dangXoa.value = item._id;

  try {
    const response = await api.delete(`/sach/${item._id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    thongBao.value = response.data?.thongBao || "Xóa sách thành công!";

    await layDanhSachSach();
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao ||
      error.response?.data?.message ||
      "Không thể xóa sách.";
  } finally {
    dangXoa.value = "";
  }
}

function quayLai() {
  router.push("/");
}

onMounted(layDanhSachSach);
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
  font-size: 26px;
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
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 22px;
}

.title-row h1 {
  margin: 0;
  font-size: 30px;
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
  outline: none;
}

.search-box input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px #dbeafe;
}

.table-container {
  width: 100%;
  overflow-x: auto;
  border-radius: 8px;
  background: white;
}

table {
  width: 100%;
  min-width: 1100px;
  border-collapse: collapse;
}

th,
td {
  padding: 12px;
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

/* Form dạng cửa sổ */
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
  max-width: 760px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  border-radius: 12px;
  background: white;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
}

.modal h2 {
  margin-top: 0;
  margin-bottom: 22px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-group label {
  font-size: 14px;
  font-weight: 600;
}

.form-group input {
  box-sizing: border-box;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}

.form-group input:focus {
  outline: none;
  border-color: #2563eb;
}

.form-group small {
  color: #64748b;
  font-size: 12px;
}

.full-width {
  grid-column: 1 / -1;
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

.cancel-button:hover {
  background: #cbd5e1;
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
    font-size: 20px;
  }

  .content {
    padding: 16px;
  }

  .title-row h1 {
    font-size: 25px;
  }

  .add-button {
    width: 100%;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .modal {
    padding: 18px;
  }
}
</style>
