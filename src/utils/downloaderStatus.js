// 下载器可用状态：未绑定外部 qBittorrent 时默认使用内置下载器
// 仅在后端不可用时视为不可用，用于隐藏「订阅」「下载」页面及搜索页入口
import { ref } from "vue";
import { getDownloaderStatus } from "@/api/yzrServer";

export const downloaderEnabled = ref(false);

// 仅在后端成功返回后置为已加载；后端不可用时不缓存，便于恢复后重试
let loaded = false;
let pending = null;

export function loadDownloaderStatus(force = false) {
  if (loaded && !force) return Promise.resolve(downloaderEnabled.value);
  if (pending && !force) return pending;

  pending = getDownloaderStatus()
    .then((res) => {
      downloaderEnabled.value = !!(res && res.code === 200 && res.data);
      loaded = true;
      return downloaderEnabled.value;
    })
    .catch(() => {
      // 后端不可用时按不可用处理
      downloaderEnabled.value = false;
      return false;
    })
    .finally(() => {
      pending = null;
    });

  return pending;
}
