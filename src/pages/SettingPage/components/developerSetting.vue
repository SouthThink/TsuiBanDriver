<template>
  <div class="setting-item">
    <el-text>{{ translate("后端当前版本") }}</el-text>
    <el-text>{{ version || "-" }}</el-text>
  </div>

  <div class="setting-item">
    <el-text>{{ translate("本地更新") }}</el-text>
    <div class="dev-update-actions">
      <el-select
        v-if="available.length"
        v-model="selected"
        class="dev-update-select"
        size="default"
      >
        <el-option
          v-for="item in available"
          :key="item.filename"
          :label="item.version"
          :value="item.filename"
        />
      </el-select>
      <el-button :loading="checking" @click="handleCheck">
        {{ translate("检查更新") }}
      </el-button>
      <el-button
        v-if="available.length"
        type="primary"
        :loading="updating"
        @click="handleUpdate"
      >
        {{ translate("更新并重启") }}
      </el-button>
    </div>
  </div>

  <!-- 重启后端：后端启动新进程并退出旧进程，用于让改动生效或恢复异常状态 -->
  <div class="setting-item">
    <el-text>{{ translate("重启后端") }}</el-text>
    <el-button type="warning" :loading="restarting" @click="handleRestart">
      {{ translate("重启") }}
    </el-button>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { translate } from "@/utils/translate";
import { username } from "@/utils/user";
import { checkLocalUpdate, applyLocalUpdate, restartBackend } from "@/api/yzrServer";

const version = ref("");
const frozen = ref(true);
const available = ref([]);
const selected = ref("");
const checking = ref(false);
const updating = ref(false);
const restarting = ref(false);

// 读取当前版本与可用更新；notify 为 true 时给出操作反馈
const refresh = async (notify = false) => {
  checking.value = true;
  try {
    const res = await checkLocalUpdate({ username: username.value });
    const data = res.data || {};
    version.value = data.current || "";
    frozen.value = !!data.frozen;
    available.value = Array.isArray(data.available) ? data.available : [];
    selected.value = available.value.length ? available.value[0].filename : "";

    if (!notify) return;
    if (!frozen.value) {
      ElMessage.warning(translate("本地更新仅支持打包运行"));
    } else if (!available.value.length) {
      ElMessage.success(translate("已是最新版本"));
    }
  } catch {
    // 错误已由 request 统一提示
  } finally {
    checking.value = false;
  }
};

const handleCheck = () => refresh(true);

const handleUpdate = async () => {
  if (!selected.value) return;
  try {
    await ElMessageBox.confirm(
      translate("将切换到新版本并重启后端，当前页面会短暂中断，确定继续吗？"),
      translate("更新并重启"),
      {
        type: "warning",
        confirmButtonText: translate("确定"),
        cancelButtonText: translate("取消"),
      }
    );
  } catch {
    return; // 用户取消
  }

  updating.value = true;
  try {
    await applyLocalUpdate({ username: username.value, filename: selected.value });
    ElMessage.success(translate("正在切换到新版本，稍后请刷新页面"));
  } catch {
    // 错误已由 request 统一提示
  } finally {
    updating.value = false;
  }
};

const handleRestart = async () => {
  try {
    await ElMessageBox.confirm(
      translate("重启后连接会短暂中断，需要重新加载页面，确定要重启后端吗？"),
      translate("重启后端"),
      {
        type: "warning",
        confirmButtonText: translate("确定"),
        cancelButtonText: translate("取消"),
      }
    );
  } catch {
    return; // 用户取消
  }

  restarting.value = true;
  try {
    await restartBackend();
    ElMessage.success(translate("后端正在重启，稍后请刷新页面"));
  } catch {
    // 错误已由 request 统一提示
  } finally {
    restarting.value = false;
  }
};

onMounted(() => {
  refresh(false);
});
</script>

<style scoped>
.dev-update-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dev-update-select {
  width: 160px;
}
</style>
