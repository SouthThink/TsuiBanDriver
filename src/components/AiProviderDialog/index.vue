<template>
  <el-dialog
    :model-value="modelValue"
    :title="translate('AI 服务商')"
    width="min(900px, 94vw)"
    append-to-body
    class="ai-provider-dialog"
    @update:model-value="(value) => emit('update:modelValue', value)"
    @open="load"
  >
    <div class="provider-layout">
      <aside class="provider-list">
        <div
          v-for="p in providerList"
          :key="p.id"
          :class="['provider-item', { active: p.id === activeId }]"
          @click="selectProvider(p.id)"
        >
          <span class="provider-name">{{ p.name }}</span>
          <span class="provider-switch" @click.stop>
            <el-switch
              :model-value="entryEnabled(p.id)"
              size="small"
              @change="(value) => setEnabled(p.id, value)"
            />
          </span>
        </div>
        <el-button class="add-provider-btn" :icon="Plus" @click="addProvider">
          {{ translate("新增服务商") }}
        </el-button>
      </aside>

      <section v-if="activeEntry" class="provider-editor">
        <div class="editor-form">
          <div class="form-row">
            <span class="form-label">{{ translate("名称") }}</span>
            <el-input
              v-if="!isPresetId(activeId)"
              v-model="activeEntry.name"
              class="form-control"
              :placeholder="translate('请输入服务商名称')"
              @change="persist(activeId)"
            />
            <span v-else class="form-static">{{ activePreset?.name }}</span>
          </div>

          <div class="form-row">
            <span class="form-label">{{ translate("API Key") }}</span>
            <el-input
              v-model="activeEntry.api_key"
              class="form-control"
              type="password"
              show-password
              :placeholder="translate('请输入 API Key')"
              @change="persist(activeId)"
            />
          </div>

          <div class="form-row">
            <span class="form-label">{{ translate("API 地址") }}</span>
            <el-input
              v-if="!isPresetId(activeId)"
              v-model="activeEntry.base_url"
              class="form-control"
              :placeholder="translate('请输入 API 地址，需兼容 OpenAI 接口')"
              @change="persist(activeId)"
            />
            <span v-else class="form-static">{{ activePreset?.base_url }}</span>
          </div>

          <div v-if="isPresetId(activeId) && activePreset?.key_url" class="form-row">
            <span class="form-label"></span>
            <el-button size="small" @click="openKeyUrl">{{ translate("获取 API Key") }}</el-button>
          </div>
        </div>

        <div class="editor-models">
          <div class="models-head">
            <span class="models-title">{{ translate("模型") }}</span>
            <el-button size="small" :loading="fetching" @click="fetchModels">
              {{ translate("获取模型") }}
            </el-button>
          </div>

          <div v-if="displayModels.length" class="models-tools">
            <el-input
              v-model="modelSearch"
              class="models-search"
              size="small"
              clearable
              :prefix-icon="Search"
              :placeholder="translate('搜索模型')"
            />
            <span class="models-count">{{ filteredModels.length }}</span>
          </div>

          <div v-if="filteredModels.length" class="model-list">
            <div v-for="m in filteredModels" :key="m.id" class="model-item">
              <span class="model-item-name" :title="m.id">{{ m.id }}</span>
              <span class="model-item-caps">
                <span v-if="m.context" class="model-cap-chip" :title="translate('上下文大小')">
                  {{ formatContext(m.context) }}
                </span>
                <el-tooltip v-if="m.vision" :content="translate('支持视觉')" placement="top">
                  <el-icon class="model-cap-icon cap-vision"><View /></el-icon>
                </el-tooltip>
                <el-tooltip v-if="m.reasoning" :content="translate('支持思考')" placement="top">
                  <el-icon class="model-cap-icon cap-reasoning"><Opportunity /></el-icon>
                </el-tooltip>
                <el-tooltip v-if="m.tools" :content="translate('支持工具调用')" placement="top">
                  <el-icon class="model-cap-icon cap-tools"><Tools /></el-icon>
                </el-tooltip>
              </span>
              <span class="model-item-action">
                <el-tooltip :content="translate('编辑')" placement="top">
                  <el-button link :icon="EditPen" size="small" @click="openModelEdit(m)" />
                </el-tooltip>
                <el-tooltip
                  v-if="m.saved"
                  :content="translate('移除')"
                  placement="top"
                >
                  <el-button
                    link
                    type="danger"
                    :icon="Delete"
                    size="small"
                    @click="removeModel(m.id)"
                  />
                </el-tooltip>
                <el-tooltip v-else :content="translate('添加')" placement="top">
                  <el-button
                    link
                    type="primary"
                    :icon="Plus"
                    size="small"
                    @click="addModel(m)"
                  />
                </el-tooltip>
              </span>
            </div>
          </div>
          <div v-else class="models-empty">
            {{
              modelSearch.trim()
                ? translate("未找到匹配的模型")
                : translate("暂无模型，请填写 API Key 后点击获取模型")
            }}
          </div>
        </div>

        <div v-if="!isPresetId(activeId)" class="editor-footer">
          <el-button type="danger" plain @click="deleteProvider(activeId)">
            {{ translate("删除服务商") }}
          </el-button>
        </div>
      </section>
    </div>

    <el-dialog
      v-model="modelEditVisible"
      :title="translate('编辑模型')"
      width="420px"
      append-to-body
    >
      <div class="model-edit">
        <div class="model-edit-name">{{ modelEdit.id }}</div>
        <div class="model-edit-row">
          <span>{{ translate("上下文大小") }}</span>
          <el-input-number
            v-model="modelEdit.context"
            :min="0"
            :step="1024"
            controls-position="right"
            style="width: 160px"
          />
        </div>
        <div class="model-edit-row">
          <span>{{ translate("支持视觉") }}</span>
          <el-switch v-model="modelEdit.vision" />
        </div>
        <div class="model-edit-row">
          <span>{{ translate("支持思考") }}</span>
          <el-switch v-model="modelEdit.reasoning" />
        </div>
        <div class="model-edit-row">
          <span>{{ translate("支持工具调用") }}</span>
          <el-switch v-model="modelEdit.tools" />
        </div>
      </div>
      <template #footer>
        <el-button @click="modelEditVisible = false">{{ translate("取消") }}</el-button>
        <el-button type="primary" @click="saveModelEdit">{{ translate("确定") }}</el-button>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script setup>
import { computed, ref } from "vue";
import { Plus, View, Opportunity, Tools, Delete, EditPen, Search } from "@element-plus/icons-vue";
import {
  getAiChatConfig,
  getAiProviders,
  saveAiChatConfig,
  fetchAiModels,
} from "@/api/yzrServer.js";
import { translate } from "@/utils/translate";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue", "updated"]);

const presets = ref([]);
const localProviders = ref({});
const activeId = ref("");
const fetching = ref(false);
// 本次获取到的模型候选（未添加前不保存到本地）
const candidates = ref([]);
const modelSearch = ref("");
const modelEditVisible = ref(false);
const modelEdit = ref({ id: "", context: 0, vision: false, reasoning: false, tools: false });

const presetIds = computed(() => new Set(presets.value.map((p) => p.id)));
const isPresetId = (pid) => presetIds.value.has(pid);

const providerList = computed(() => {
  const list = presets.value.map((p) => ({ id: p.id, name: p.name }));
  for (const [id, entry] of Object.entries(localProviders.value)) {
    if (entry && entry.name && !presetIds.value.has(id)) {
      list.push({ id, name: entry.name });
    }
  }
  return list;
});

const activePreset = computed(() => presets.value.find((p) => p.id === activeId.value) || null);
const activeEntry = computed(() => localProviders.value[activeId.value] || null);

// 列表数据：本次获取的候选 + 已保存但不在候选中的模型
const displayModels = computed(() => {
  const entry = activeEntry.value;
  if (!entry) return [];
  const saved = new Set(entry.models || []);
  const meta = entry.model_meta || {};
  const rows = [];
  const seen = new Set();
  const push = (id, info, isSaved) => {
    if (!id || seen.has(id)) return;
    seen.add(id);
    const savedMeta = meta[id] || {};
    rows.push({
      id,
      context: info?.context || savedMeta.context || null,
      vision: !!(info?.vision || savedMeta.vision),
      reasoning: !!(info?.reasoning || savedMeta.reasoning),
      tools: !!(info?.tools || savedMeta.tools),
      saved: isSaved,
    });
  };
  for (const item of candidates.value) push(item?.id, item, saved.has(item?.id));
  for (const name of entry.models || []) push(name, null, true);
  return rows;
});

const filteredModels = computed(() => {
  const keyword = modelSearch.value.trim().toLowerCase();
  if (!keyword) return displayModels.value;
  return displayModels.value.filter((m) => m.id.toLowerCase().includes(keyword));
});

const formatContext = (value) => {
  if (!value) return "";
  if (value >= 1000000) {
    const millions = value / 1000000;
    return `${Number.isInteger(millions) ? millions : millions.toFixed(1)}M`;
  }
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(value);
};

const openKeyUrl = () => {
  const url = activePreset.value?.key_url;
  if (url) window.open(url, "_blank", "noopener");
};

const ensureEntry = (pid) => {
  if (!localProviders.value[pid]) {
    localProviders.value[pid] = {
      api_key: "",
      models: [],
      enabled: false,
      ...(isPresetId(pid) ? {} : { name: translate("自定义服务商"), base_url: "" }),
    };
  }
  return localProviders.value[pid];
};

const entryEnabled = (pid) => !!localProviders.value[pid]?.enabled;

const load = async () => {
  if (!presets.value.length) {
    const providerRes = await getAiProviders().catch(() => null);
    if (providerRes?.code === 200 && providerRes.data) {
      presets.value = providerRes.data.presets || [];
    }
  }
  const configRes = await getAiChatConfig().catch(() => null);
  if (configRes?.code === 200 && configRes.data) {
    localProviders.value = JSON.parse(JSON.stringify(configRes.data.providers || {}));
    const savedId = configRes.data.provider || "";
    activeId.value = savedId && providerList.value.some((p) => p.id === savedId)
      ? savedId
      : presets.value[0]?.id || "";
  }
  if (activeId.value) ensureEntry(activeId.value);
  candidates.value = [];
  modelSearch.value = "";
};

const selectProvider = (pid) => {
  activeId.value = pid;
  ensureEntry(pid);
  candidates.value = [];
  modelSearch.value = "";
};

const persist = async (pid) => {
  const entry = localProviders.value[pid];
  if (!entry) return;
  await saveAiChatConfig({ providers: { [pid]: entry } }).catch(() => null);
  emit("updated");
};

const setEnabled = (pid, value) => {
  ensureEntry(pid).enabled = value;
  persist(pid);
};

const fetchModels = async () => {
  const pid = activeId.value;
  const entry = ensureEntry(pid);
  if (!entry.api_key?.trim()) {
    ElMessage.warning(translate("请先填写 API Key"));
    return;
  }
  const preset = activePreset.value;
  const baseUrl = isPresetId(pid) ? preset?.base_url || "" : entry.base_url?.trim() || "";
  fetching.value = true;
  try {
    const res = await fetchAiModels({
      provider: pid,
      base_url: baseUrl,
      api_key: entry.api_key.trim(),
    });
    const list = (res.data?.models || []).map((item) =>
      typeof item === "string"
        ? { id: item, vision: false, reasoning: false, tools: false }
        : item
    );
    if (!list.length) {
      ElMessage.warning(translate("未获取到模型"));
      return;
    }
    candidates.value = list;
    ElMessage.success(translate("获取模型成功"));
  } catch (e) {
    ElMessage.error(e?.data?.title || e?.data?.msg || e?.message || translate("获取模型失败"));
  } finally {
    fetching.value = false;
  }
};

const addModel = async (model) => {
  const entry = activeEntry.value;
  if (!entry) return;
  entry.models = Array.from(new Set([...(entry.models || []), model.id]));
  entry.model_meta = {
    ...(entry.model_meta || {}),
    [model.id]: {
      context: model.context || null,
      vision: !!model.vision,
      reasoning: !!model.reasoning,
      tools: !!model.tools,
    },
  };
  await persist(activeId.value);
};

const removeModel = async (modelName) => {
  const entry = activeEntry.value;
  if (!entry) return;
  entry.models = (entry.models || []).filter((m) => m !== modelName);
  if (entry.model_meta) delete entry.model_meta[modelName];
  await persist(activeId.value);
};

const openModelEdit = (model) => {
  modelEdit.value = {
    id: model.id,
    context: model.context || 0,
    vision: !!model.vision,
    reasoning: !!model.reasoning,
    tools: !!model.tools,
  };
  modelEditVisible.value = true;
};

const saveModelEdit = async () => {
  const id = modelEdit.value.id;
  if (!id) return;
  const info = {
    context: modelEdit.value.context || null,
    vision: !!modelEdit.value.vision,
    reasoning: !!modelEdit.value.reasoning,
    tools: !!modelEdit.value.tools,
  };
  const candidate = candidates.value.find((item) => item.id === id);
  if (candidate) Object.assign(candidate, info);
  const entry = activeEntry.value;
  if (entry && (entry.models || []).includes(id)) {
    entry.model_meta = { ...(entry.model_meta || {}), [id]: info };
    await persist(activeId.value);
  }
  modelEditVisible.value = false;
};

const addProvider = () => {
  const id = `custom_${Date.now().toString(36)}`;
  localProviders.value[id] = {
    name: translate("自定义服务商"),
    base_url: "",
    api_key: "",
    models: [],
    enabled: false,
  };
  activeId.value = id;
  candidates.value = [];
  modelSearch.value = "";
};

const deleteProvider = async (pid) => {
  if (isPresetId(pid)) return;
  delete localProviders.value[pid];
  activeId.value = presets.value[0]?.id || "";
  candidates.value = [];
  modelSearch.value = "";
  if (activeId.value) ensureEntry(activeId.value);
  await saveAiChatConfig({ providers: { [pid]: null } }).catch(() => null);
  emit("updated");
};
</script>

<style scoped>
.provider-layout {
  display: flex;
  height: 540px;
}

.provider-list {
  width: 220px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 16px;
  border-right: 1px solid var(--el-border-color-lighter);
  overflow-y: auto;
}

.provider-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.provider-item:hover {
  background: var(--el-fill-color-light);
}

.provider-item.active {
  background: var(--el-color-primary-light-9);
}

.provider-name {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.provider-switch {
  flex-shrink: 0;
  display: flex;
}

.add-provider-btn {
  margin-top: 8px;
  width: 100%;
}

.provider-editor {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-left: 24px;
  overflow: hidden;
}

.editor-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.form-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 32px;
}

.form-label {
  width: 72px;
  flex-shrink: 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.form-control {
  flex: 1;
  max-width: 460px;
}

.form-static {
  flex: 1;
  max-width: 460px;
  font-size: 13px;
  color: var(--el-text-color-regular);
  word-break: break-all;
}

.editor-models {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.models-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.models-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.models-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.models-search {
  width: 240px;
}

.models-count {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.model-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: var(--el-fill-color-blank);
}

.model-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 10px;
  border-radius: 8px;
}

.model-item:hover {
  background: var(--el-fill-color-light);
}

.model-item-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.model-item-caps {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.model-cap-chip {
  padding: 0 6px;
  height: 18px;
  line-height: 18px;
  border-radius: 4px;
  background: var(--el-fill-color);
  color: var(--el-text-color-secondary);
  font-size: 11px;
}

.model-cap-icon {
  font-size: 15px;
}

.cap-vision {
  color: var(--el-color-primary);
}

.cap-reasoning {
  color: var(--el-color-warning);
}

.cap-tools {
  color: var(--el-color-success);
}

.model-item-action {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.models-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  text-align: center;
}

.editor-footer {
  display: flex;
  justify-content: flex-end;
}

.model-edit {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.model-edit-name {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  word-break: break-all;
}

.model-edit-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}
</style>