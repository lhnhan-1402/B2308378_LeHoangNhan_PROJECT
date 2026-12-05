
import { createRouter, createWebHistory } from "vue-router";

import LoginView from "../views/LoginView.vue";
import DangKyView from "../views/DangKyView.vue";
import DashboardView from "../views/DashboardView.vue";
import SachView from "../views/SachView.vue";
import DocGiaView from "../views/DocGiaView.vue";
import NhaXuatBanView from "../views/NhaXuatBanView.vue";
import PhieuMuonView from "../views/PhieuMuonView.vue";
import TrangChuDocGiaView from "../views/TrangChuDocGiaView.vue";
import LichSuMuonView from "../views/LichSuMuonView.vue";
import NhanVienView from "../views/NhanVienView.vue";
const routes = [
  {
    path: "/login",
    name: "Login",
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: "/dang-ky",
    name: "DangKy",
    component: DangKyView,
    meta: { guestOnly: true },
  },
  {
    path: "/",
    name: "Dashboard",
    component: DashboardView,
    meta: {
      requiresAuth: true,
      roles: ["admin", "nhanvien"],
    },
  },
  {
    path: "/sach",
    name: "Sach",
    component: SachView,
    meta: {
      requiresAuth: true,
      roles: ["admin", "nhanvien"],
    },
  },
  {
    path: "/doc-gia",
    name: "DocGia",
    component: DocGiaView,
    meta: {
      requiresAuth: true,
      roles: ["admin", "nhanvien"],
    },
  },
  {
    path: "/nha-xuat-ban",
    name: "NhaXuatBan",
    component: NhaXuatBanView,
    meta: {
      requiresAuth: true,
      roles: ["admin", "nhanvien"],
    },
  },
  {
    path: "/phieu-muon",
    name: "PhieuMuon",
    component: PhieuMuonView,
    meta: {
      requiresAuth: true,
      roles: ["admin", "nhanvien"],
    },
  },
  {
    path: "/nhan-vien",
    name: "NhanVien",
    component: NhanVienView,
    meta: {
      requiresAuth: true,
      roles: ["admin"],
    },
  },
  {
    path: "/doc-gia/trang-chu",
    name: "TrangChuDocGia",
    component: TrangChuDocGiaView,
    meta: {
      requiresAuth: true,
      roles: ["docgia"],
    },
  },
  {
    path: "/doc-gia/lich-su-muon",
    name: "LichSuMuon",
    component: LichSuMuonView,
    meta: {
      requiresAuth: true,
      roles: ["docgia"],
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const vaiTro = localStorage.getItem("vaiTro");

  // Chưa đăng nhập
  if (!token) {
    if (to.meta.requiresAuth) {
      return next("/login");
    }

    return next();
  }

  // Đã đăng nhập nhưng vai trò không hợp lệ
  const vaiTroHopLe = ["admin", "nhanvien", "docgia"];

  if (!vaiTroHopLe.includes(vaiTro)) {
    localStorage.removeItem("token");
    localStorage.removeItem("vaiTro");
    localStorage.removeItem("email");

    return next("/login");
  }

  // Điều hướng khi đã đăng nhập mà vào trang đăng nhập/đăng ký
  if (to.meta.guestOnly) {
    if (vaiTro === "docgia") {
      return next("/doc-gia/trang-chu");
    }

    return next("/");
  }

  // Kiểm tra quyền truy cập trang
  if (to.meta.roles && !to.meta.roles.includes(vaiTro)) {
    if (vaiTro === "docgia") {
      return next("/doc-gia/trang-chu");
    }

    return next("/");
  }

  next();
});

export default router;
