// 用户角色：第一个创建的用户为管理员
// 下载、订阅、AI 以及设置页的全局配置项仅管理员可用
import { computed, ref } from "vue";
import { getCurrentUser } from "@/api/yzrServer";
import { username } from "@/utils/user";
import { downloaderEnabled } from "@/utils/downloaderStatus";

export const isAdmin = ref(false);
export const adminUsername = ref("");

let loadedFor = "";
let pending = null;

export function resetUserRole() {
  isAdmin.value = false;
  adminUsername.value = "";
  loadedFor = "";
  pending = null;
}

// 按当前用户名加载角色；force 用于切换用户后强制刷新
export function loadUserRole(force = false) {
  const name = String(username.value || "").trim();
  if (!name) {
    resetUserRole();
    return Promise.resolve(false);
  }
  if (!force && loadedFor === name) return Promise.resolve(isAdmin.value);
  if (pending) return pending;

  pending = getCurrentUser({ username: name })
    .then((res) => {
      const data = (res && res.data) || {};
      isAdmin.value = !!data.isAdmin;
      adminUsername.value = data.admin || "";
      loadedFor = name;
      return isAdmin.value;
    })
    .catch(() => {
      // 后端不可用时按普通用户处理，避免误开放管理员功能
      isAdmin.value = false;
      return false;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}

// 下载相关入口：管理员且下载器可用
export const canUseDownloader = computed(
  () => isAdmin.value && downloaderEnabled.value
);
