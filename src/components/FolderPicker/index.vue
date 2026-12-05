<template>
  <el-dialog
    :model-value="modelValue"
    :title="title || translate('选择文件夹')"
    :width="isMobile ? '100%' : '820px'"
    :top="isMobile ? '0' : '6vh'"
    :fullscreen="isMobile"
    destroy-on-close
    @update:model-value="close"
    @open="initPicker"
  >
    <div class="folder-picker">
      <!-- 顶部：上一级 + 地址栏，可直接输入部署机路径 -->
      <div class="picker-toolbar">
        <el-button :disabled="!selectedPath" @click="goUp">
          {{ translate("上一级") }}
        </el-button>
        <el-input
          v-model="address"
          :placeholder="translate('输入文件夹路径')"
          clearable
          @keyup.enter="goAddress"
        >
          <template #append>
            <el-button @click="goAddress">{{ translate("前往") }}</el-button>
          </template>
        </el-input>
      </div>

      <div class="picker-main">
        <!-- 左侧：所有磁盘的容量信息 -->
        <aside class="disk-panel">
          <div class="disk-panel-title">{{ translate("磁盘信息") }}</div>
          <div class="disk-list">
            <div
              v-for="disk in roots"
              :key="disk.path"
              class="disk-item"
              :class="{ active: disk.path.toUpperCase() === activeDrive.toUpperCase() }"
              :title="disk.path"
              @click="selectDrive(disk)"
            >
              <div class="disk-head">
                <span class="disk-name">{{ disk.name }}</span>
                <span class="disk-percent">{{ disk.disk?.percent || 0 }}%</span>
              </div>
              <el-progress
                :percentage="disk.disk?.percent || 0"
                :stroke-width="6"
                :show-text="false"
                :color="diskPercentColor(disk.disk?.percent)"
              />
              <div class="disk-foot">
                <span>{{ translate("总容量") }} {{ formatBytes(disk.disk?.total) }}</span>
              </div>
              <div class="disk-foot">
                <span>{{ translate("已用") }} {{ formatBytes(disk.disk?.used) }}</span>
                <span>{{ translate("剩余") }} {{ formatBytes(disk.disk?.free) }}</span>
              </div>
            </div>
            <el-empty
              v-if="roots.length === 0"
              :image-size="56"
              :description="translate('读取磁盘列表失败')"
            />
          </div>
        </aside>

        <!-- 右侧：只显示当前选中磁盘内的文件树 -->
        <div class="picker-tree">
          <el-tree
            ref="treeRef"
            :key="treeVersion"
            lazy
            :load="loadTreeNode"
            node-key="path"
            :props="treeProps"
            :empty-text="translate('没有子文件夹')"
            highlight-current
            :expand-on-click-node="false"
            @node-click="handleNodeClick"
          >
            <template #default="{ data }">
              <span class="tree-node">
                <el-icon><Folder /></el-icon>
                <span class="tree-node-name" :title="data.path">{{ data.name }}</span>
              </span>
            </template>
          </el-tree>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="picker-footer">
        <el-button :disabled="!selectedPath" @click="openMkdir">
          {{ translate("新建文件夹") }}
        </el-button>
        <span class="selected-hint" :title="selectedPath">
          {{ translate("当前选择") }}：{{ selectedPath || "--" }}
        </span>
        <div class="footer-buttons">
          <el-button @click="close">{{ translate("取消") }}</el-button>
          <el-button type="primary" :disabled="!selectedPath" @click="confirm">
            {{ translate("确定") }}
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getFsRoots,
  getFsList,
  createFsFolder,
  getDownloaderConfig,
} from "@/api/yzrServer";
import { translate } from "@/utils/translate";
import { username } from "@/utils/user";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: "" },
  initialPath: { type: String, default: "" },
});

const emit = defineEmits(["update:modelValue", "confirm"]);

const isMobile = useMediaQuery("(max-width: 768px)");
const treeRef = ref(null);
const treeProps = { label: "name", children: "children", isLeaf: "leaf" };

const address = ref("");
const roots = ref([]);
const selectedPath = ref("");
// 当前选中的磁盘（文件树只展示该磁盘内的内容）
const activeDrive = ref("");
const treeRoots = ref([]);
const treeVersion = ref(0);

const close = () => emit("update:modelValue", false);

const formatBytes = (bytes) => {
  const value = Number(bytes) || 0;
  if (value <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const index = Math.min(
    Math.floor(Math.log(value) / Math.log(1024)),
    units.length - 1
  );
  const size = value / Math.pow(1024, index);
  return `${size.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};

const diskPercentColor = (percent) => {
  const value = Number(percent) || 0;
  if (value >= 90) return "#f56c6c";
  if (value >= 75) return "#e6a23c";
  return "#67c23a";
};

// 当前选择所在磁盘根，用于高亮左侧磁盘卡片
const driveOf = (path) => {
  const text = String(path || "");
  const match = text.match(/^([A-Za-z]:)[\\/]/);
  if (match) return `${match[1].toUpperCase()}\\`;
  return "/";
};

const fetchRoots = async () => {
  const res = await getFsRoots({ username: username.value });
  roots.value = res?.data?.roots || [];
  return roots.value;
};

const fetchDirs = async (path) => {
  const res = await getFsList({ path, username: username.value });
  return res?.data?.dirs || [];
};

// 切换磁盘：重新加载该磁盘的顶层目录作为文件树根节点
const loadDriveTree = async (drive) => {
  activeDrive.value = drive;
  const dirs = await fetchDirs(drive);
  treeRoots.value = dirs.map((dir) => ({ ...dir, leaf: false }));
  // 通过 key 重建树，避免残留上一个磁盘的节点
  treeVersion.value += 1;
};

// el-tree 懒加载：根节点是该磁盘的顶层文件夹
const loadTreeNode = async (node, resolve) => {
  try {
    if (node.level === 0) {
      resolve(treeRoots.value);
      return;
    }
    const dirs = await fetchDirs(node.data.path);
    resolve(dirs.map((dir) => ({ ...dir, leaf: false })));
  } catch {
    resolve([]);
  }
};

// 在已加载的树节点中按路径查找（忽略大小写）
const findLoadedNode = (path) => {
  const tree = treeRef.value;
  if (!tree) return null;
  const target = String(path || "").toLowerCase();
  try {
    const queue = [...(tree.store?.root?.childNodes || [])];
    let index = 0;
    while (index < queue.length) {
      const node = queue[index++];
      if (String(node?.data?.path || "").toLowerCase() === target) return node;
      if (node?.childNodes?.length) queue.push(...node.childNodes);
    }
  } catch {
    // 忽略树内部结构差异
  }
  return tree.getNode(path) || null;
};

const waitNode = async (path, timeout = 2000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const node = findLoadedNode(path);
    if (node) return node;
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  return null;
};

// 路径拆成逐级前缀；不包含磁盘根，因为树的顶层就是磁盘内的文件夹
const pathSegments = (path) => {
  const text = String(path || "");
  const drive = text.match(/^([A-Za-z]:)[\\/]?/);
  if (drive) {
    let current = `${drive[1]}\\`;
    return text
      .slice(drive[0].length)
      .split(/[\\/]+/)
      .filter(Boolean)
      .map((segment) => {
        current = current.endsWith("\\")
          ? current + segment
          : `${current}\\${segment}`;
        return current;
      });
  }
  let current = "";
  return text
    .split("/")
    .filter(Boolean)
    .map((segment) => {
      current += `/${segment}`;
      return current;
    });
};

// 逐级展开文件树，定位到目标节点
const revealNode = async (path) => {
  const tree = treeRef.value;
  if (!tree) return;
  const segments = pathSegments(path);
  for (let i = 0; i < segments.length; i += 1) {
    const node = await waitNode(segments[i], i === 0 ? 2500 : 2000);
    if (!node) return;
    if (i === segments.length - 1) {
      tree.setCurrentKey(node.data.path);
    } else if (!node.expanded) {
      node.expand();
    }
  }
};

const applyPath = (path) => {
  if (!path) return;
  selectedPath.value = path;
  address.value = path;
  revealNode(path);
};

// 校验路径后应用；跨磁盘时先切换文件树范围
const gotoPath = async (path, silent = false) => {
  const text = String(path || "").trim();
  if (!text) return false;
  try {
    const res = await getFsList(
      { path: text, username: username.value },
      { silent }
    );
    const normalized = res?.data?.path || text;
    const drive = driveOf(normalized);
    if (drive !== activeDrive.value) {
      await loadDriveTree(drive);
    }
    applyPath(normalized);
    return true;
  } catch {
    return false;
  }
};

const initPicker = async () => {
  address.value = "";
  roots.value = [];
  selectedPath.value = "";
  activeDrive.value = "";
  treeRoots.value = [];
  treeVersion.value = 0;
  try {
    const list = await fetchRoots();

    // 1. 已有保存位置（移动文件、修改 RSS 保存路径等）直接打开该位置
    const preferred = String(props.initialPath || "").trim();
    if (preferred && (await gotoPath(preferred, true))) return;

    // 2. 没有或原位置已失效时，打开下载器默认保存位置
    let defaultPath = "";
    try {
      const res = await getDownloaderConfig();
      defaultPath = String(res?.data?.save_path || "").trim();
    } catch {
      // 获取默认保存位置失败时继续用下一个兜底
    }
    if (defaultPath && (await gotoPath(defaultPath, true))) return;

    // 3. 默认位置也不可用时，退回第一个磁盘
    if (list[0]?.path) {
      await gotoPath(list[0].path, true);
    }
  } catch {
    // 后端不可用时由请求层提示
  }
};

const handleNodeClick = (data) => applyPath(data.path);

// 点击左侧磁盘：文件树切换为该磁盘内的内容
const selectDrive = async (disk) => {
  if (disk.path === activeDrive.value) {
    applyPath(disk.path);
    return;
  }
  await loadDriveTree(disk.path);
  applyPath(disk.path);
};

const goAddress = () => {
  const path = address.value.trim();
  if (path) gotoPath(path);
};

const goUp = async () => {
  if (!selectedPath.value) return;
  try {
    const res = await getFsList({
      path: selectedPath.value,
      username: username.value,
    });
    const parent = res?.data?.parent;
    if (parent) applyPath(parent);
  } catch {
    // 错误提示由请求层统一处理
  }
};

const refreshTreeNode = (path) => {
  const node = findLoadedNode(path);
  if (!node) return;
  try {
    node.loaded = false;
    node.expanded = false;
    node.expand();
  } catch {
    // 忽略树内部状态差异
  }
};

const openMkdir = () => {
  const parent = selectedPath.value;
  if (!parent) return;
  ElMessageBox.prompt(
    translate("请输入文件夹名称"),
    translate("新建文件夹"),
    {
      confirmButtonText: translate("确定"),
      cancelButtonText: translate("取消"),
      inputPattern: /\S/,
      inputErrorMessage: translate("文件夹名称不能为空"),
    }
  )
    .then(async ({ value }) => {
      const res = await createFsFolder({
        path: parent,
        name: value.trim(),
        username: username.value,
      });
      if (!res || res.code !== 200) return;
      ElMessage.success(translate("新建成功"));
      if (parent === activeDrive.value || !findLoadedNode(parent)) {
        // 在磁盘根目录新建：重建整棵树的顶层
        await loadDriveTree(activeDrive.value);
      } else {
        refreshTreeNode(parent);
      }
      const created = res.data?.path;
      if (created && (await waitNode(created))) {
        applyPath(created);
      }
    })
    .catch(() => {});
};

const confirm = () => {
  if (!selectedPath.value) return;
  emit("confirm", selectedPath.value);
  close();
};
</script>

<style scoped>
.folder-picker {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.picker-toolbar {
  display: flex;
  gap: 8px;
}

.picker-main {
  display: flex;
  gap: 10px;
  height: 52vh;
  min-height: 280px;
}

/* ---- 左侧磁盘容量 ---- */
.disk-panel {
  width: 260px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  padding: 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: hidden;
}

.disk-panel-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.disk-list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
}

.disk-item {
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--el-fill-color-light);
  border: 1px solid transparent;
  cursor: pointer;
}

.disk-item:hover {
  border-color: var(--el-border-color);
}

.disk-item.active {
  border-color: var(--el-color-primary);
}

.disk-head,
.disk-foot {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.disk-head {
  margin-bottom: 6px;
}

.disk-name {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.disk-percent {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.disk-foot {
  margin-top: 5px;
}

/* ---- 右侧文件树 ---- */
.picker-tree {
  flex: 1;
  min-width: 0;
  padding: 6px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow: auto;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
  font-size: 13px;
}

.tree-node-name {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

/* ---- 底部操作区 ---- */
.picker-footer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-hint {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  text-align: left;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.footer-buttons {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .picker-main {
    flex-direction: column;
    height: 58vh;
  }

  .disk-panel {
    width: auto;
    height: 42%;
  }
}
</style>
