<template>
  <div class="page">
    <header class="header">
      <h2>👨‍💼 Quản lý nhân viên</h2>
      <button class="back-button" @click="quayLai">Quay lại</button>
    </header>

    <main class="content">
      <div class="title-row">
        <h1>Danh sách nhân viên</h1>
        <button class="add-button" @click="moFormThem">+ Thêm nhân viên</button>
      </div>

      <p v-if="thongBao" class="success">{{ thongBao }}</p>
      <p v-if="loi" class="error">{{ loi }}</p>

      <!-- Tìm kiếm -->
      <div class="search-box">
        <input
          v-model="tuKhoa"
          placeholder="Tìm theo mã, họ tên hoặc số điện thoại..."
        />
      </div>

      <p v-if="dangTai" class="message">Đang tải danh sách nhân viên...</p>

      <!-- Danh sách nhân viên -->
      <div v-else-if="nhanVienTimDuoc.length > 0" class="table-container">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã nhân viên</th>
              <th>Họ tên</th>
              <th>Chức vụ</th>
              <th>Địa chỉ</th>
              <th>Số điện thoại</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in nhanVienTimDuoc" :key="item._id">
              <td>{{ index + 1 }}</td>
              <td>{{ item.msnv }}</td>
              <td>{{ item.hoTenNhanVien }}</td>
              <td>{{ item.chucVu || "Nhân viên" }}</td>
              <td>{{ item.diaChi || "—" }}</td>
              <td>{{ item.soDienThoai || "—" }}</td>

              <td class="actions">
                <button class="edit-button" @click="moFormSua(item)">
                  Sửa
                </button>

                <button
                  class="delete-button"
                  :disabled="dangXoa === item._id"
                  @click="xoaNhanVien(item)"
                >
                  {{ dangXoa === item._id ? "Đang xóa..." : "Xóa" }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p v-else-if="!dangTai && nhanVien.length > 0" class="message">
        Không tìm thấy nhân viên phù hợp.
      </p>

      <p v-else-if="!dangTai && !loi" class="message">
        Chưa có nhân viên trong hệ thống.
      </p>

      <!-- Form thêm / sửa -->
      <div v-if="hienForm" class="modal-overlay">
        <div class="modal">
          <h2>
            {{ dangSua ? "Cập nhật nhân viên" : "Thêm nhân viên mới" }}
          </h2>

          <p v-if="loiForm" class="error">
            {{ loiForm }}
          </p>

          <form @submit.prevent="luuNhanVien">
            <!-- Thông tin nhân viên -->
            <h3 class="form-section-title">Thông tin nhân viên</h3>

            <div class="form-group">
              <label>Mã nhân viên *</label>
              <input
                v-model.trim="form.msnv"
                required
                placeholder="Ví dụ: NV001"
              />
            </div>

            <div class="form-group">
              <label>Họ tên nhân viên *</label>
              <input
                v-model.trim="form.hoTenNhanVien"
                required
                placeholder="Nhập họ tên nhân viên"
              />
            </div>

            <div class="form-group">
              <label>Chức vụ</label>
              <input
                v-model.trim="form.chucVu"
                placeholder="Ví dụ: Nhân viên thư viện"
              />
            </div>

            <div class="form-group">
              <label>Địa chỉ</label>
              <textarea
                v-model.trim="form.diaChi"
                rows="2"
                placeholder="Nhập địa chỉ"
              ></textarea>
            </div>

            <div class="form-group">
              <label>Số điện thoại</label>
              <input
                v-model.trim="form.soDienThoai"
                placeholder="Nhập số điện thoại"
              />
            </div>

            <!-- Thông tin tài khoản: chỉ hiện khi thêm -->
            <template v-if="!dangSua">
              <div class="account-section">
                <h3 class="form-section-title">
                  Thông tin tài khoản đăng nhập
                </h3>

                <div class="form-group">
                  <label>Email đăng nhập *</label>
                  <input
                    v-model.trim="form.email"
                    type="email"
                    required
                    placeholder="Nhập email nhân viên"
                  />
                </div>

                <div class="form-group">
                  <label>Mật khẩu *</label>
                  <input
                    v-model="form.matKhau"
                    type="password"
                    required
                    minlength="8"
                    autocomplete="new-password"
                    placeholder="Nhập mật khẩu ít nhất 8 ký tự"
                  />
                </div>

                <p class="account-note">
                  Tài khoản sẽ được tạo tự động với quyền Nhân viên.
                </p>
              </div>
            </template>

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
                      : "Thêm nhân viên và cấp tài khoản"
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

const nhanVien = ref([]);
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
  msnv: "",
  hoTenNhanVien: "",
  chucVu: "Nhân viên",
  diaChi: "",
  soDienThoai: "",
  email: "",
  matKhau: "",
});

const form = reactive(formMacDinh());

// Tìm kiếm nhân viên
const nhanVienTimDuoc = computed(() => {
  const tuKhoaChuan = tuKhoa.value.trim().toLocaleLowerCase("vi");

  if (!tuKhoaChuan) {
    return nhanVien.value;
  }

  return nhanVien.value.filter((item) => {
    const msnv = String(item.msnv || "").toLocaleLowerCase("vi");

    const hoTen = String(item.hoTenNhanVien || "").toLocaleLowerCase("vi");

    const dienThoai = String(item.soDienThoai || "").toLocaleLowerCase("vi");

    return (
      msnv.includes(tuKhoaChuan) ||
      hoTen.includes(tuKhoaChuan) ||
      dienThoai.includes(tuKhoaChuan)
    );
  });
});

// Cấu hình xác thực
function layCauHinh() {
  const token = localStorage.getItem("token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

// Lấy danh sách nhân viên
async function layDanhSachNhanVien() {
  dangTai.value = true;
  loi.value = "";

  try {
    const response = await api.get("/nhan-vien", layCauHinh());

    nhanVien.value = response.data.duLieu || [];
  } catch (error) {
    loi.value =
      error.response?.data?.thongBao || "Không thể tải danh sách nhân viên.";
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
    msnv: item.msnv || "",
    hoTenNhanVien: item.hoTenNhanVien || "",
    chucVu: item.chucVu || "",
    diaChi: item.diaChi || "",
    soDienThoai: item.soDienThoai || "",
    email: "",
    matKhau: "",
  });

  dangSua.value = true;
  idDangSua.value = item._id;
  loiForm.value = "";
  hienForm.value = true;
}

// Đóng form
function dongForm() {
  hienForm.value = false;
  loiForm.value = "";
  Object.assign(form, formMacDinh());
}

// Thêm hoặc cập nhật nhân viên
async function luuNhanVien() {
  if (dangLuu.value) return;

  dangLuu.value = true;
  loiForm.value = "";

  try {
    let duLieu;

    if (dangSua.value) {
      // Khi sửa chỉ gửi thông tin hồ sơ
      duLieu = {
        msnv: form.msnv,
        hoTenNhanVien: form.hoTenNhanVien,
        chucVu: form.chucVu,
        diaChi: form.diaChi,
        soDienThoai: form.soDienThoai,
      };

      await api.put(`/nhan-vien/${idDangSua.value}`, duLieu, layCauHinh());

      thongBao.value = "Cập nhật nhân viên thành công.";
    } else {
      // Khi thêm gửi cả thông tin nhân viên và tài khoản
      if (form.matKhau.length < 8) {
        loiForm.value = "Mật khẩu phải có ít nhất 8 ký tự.";
        return;
      }

      duLieu = {
        msnv: form.msnv,
        hoTenNhanVien: form.hoTenNhanVien,
        chucVu: form.chucVu,
        diaChi: form.diaChi,
        soDienThoai: form.soDienThoai,
        email: form.email,
        matKhau: form.matKhau,
      };

      await api.post("/nhan-vien", duLieu, layCauHinh());

      thongBao.value = "Thêm nhân viên và cấp tài khoản thành công.";
    }

    dongForm();
    await layDanhSachNhanVien();
  } catch (error) {
    loiForm.value =
      error.response?.data?.thongBao || "Không thể lưu thông tin nhân viên.";
  } finally {
    dangLuu.value = false;
  }
}

// Xóa nhân viên
async function xoaNhanVien(item) {
  const xacNhan = window.confirm(
    `Bạn có chắc chắn muốn xóa nhân viên "${item.hoTenNhanVien}" không?`,
  );

  if (!xacNhan) return;

  dangXoa.value = item._id;
  loi.value = "";
  thongBao.value = "";

  try {
    await api.delete(`/nhan-vien/${item._id}`, layCauHinh());

    thongBao.value = "Xóa nhân viên thành công.";
    await layDanhSachNhanVien();
  } catch (error) {
    loi.value = error.response?.data?.thongBao || "Không thể xóa nhân viên.";
  } finally {
    dangXoa.value = "";
  }
}

// Quay lại trang tổng quan
function quayLai() {
  router.push("/");
}

onMounted(() => {
  layDanhSachNhanVien();
});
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
  padding: 20px 35px;
  background: #1d4ed8;
  color: white;
}

.header h2 {
  margin: 0;
  font-size: 25px;
}

.back-button {
  padding: 12px 20px;
  border: none;
  border-radius: 7px;
  background: white;
  color: #1d4ed8;
  font-weight: bold;
  cursor: pointer;
}

.content {
  padding: 35px;
}

.title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.title-row h1 {
  margin: 0;
  font-size: 30px;
}

.add-button,
.save-button {
  padding: 12px 18px;
  border: none;
  border-radius: 7px;
  background: #2563eb;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

.search-box {
  margin-bottom: 22px;
}

.search-box input {
  width: 100%;
  box-sizing: border-box;
  padding: 15px;
  border: 1px solid #cbd5e1;
  border-radius: 9px;
  font-size: 16px;
  outline: none;
}

.search-box input:focus {
  border-color: #2563eb;
}

.table-container {
  overflow-x: auto;
  background: white;
  border-radius: 9px;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}

th,
td {
  padding: 16px;
  border: 1px solid #e2e8f0;
  text-align: left;
}

th {
  background: #dbeafe;
  color: #1e40af;
}

.actions {
  white-space: nowrap;
}

.edit-button,
.delete-button {
  padding: 9px 15px;
  margin-right: 5px;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
}

.edit-button {
  background: #fef3c7;
  color: #92400e;
}

.delete-button {
  background: #fee2e2;
  color: #b91c1c;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  color: #64748b;
  margin-top: 20px;
}

.success {
  color: #059669;
  margin-bottom: 15px;
}

.error {
  color: #dc2626;
  margin-bottom: 15px;
}

.form-section-title {
  margin: 15px 0 18px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8f0;
  color: #1d4ed8;
  font-size: 17px;
}

.account-section {
  margin-top: 25px;
  padding: 15px;
  border: 1px solid #bfdbfe;
  border-radius: 8px;
  background: #eff6ff;
}

.account-section .form-section-title {
  margin-top: 0;
}

.account-note {
  margin: 0;
  color: #1d4ed8;
  font-size: 13px;
}

/* Form thêm / sửa */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 15px;
  background: #00000070;
}

.modal {
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 25px;
  border-radius: 12px;
  background: white;
  box-sizing: border-box;
}

.modal h2 {
  margin-top: 0;
  margin-bottom: 22px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-group label {
  font-weight: bold;
}

.form-group input,
.form-group textarea {
  padding: 11px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font: inherit;
  box-sizing: border-box;
  width: 100%;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 22px;
}

.cancel-button {
  padding: 11px 18px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  background: white;
  cursor: pointer;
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

  .title-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .modal-actions {
    flex-direction: column-reverse;
  }

  .modal-actions button {
    width: 100%;
  }
}
</style>
