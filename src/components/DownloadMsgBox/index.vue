<template>
  <el-dialog
    v-model="downloadVisibled"
    :width="isMobile ? '100%' : 'min(1100px, 94vw)'"
    :fullscreen="isMobile"
    :title="translate('RSS下载器')"
    class="rule-dialog"
    draggable
    @close="close"
  >
    <div class="rule-layout">
      <aside class="rule-sidebar">
        <div class="sidebar-head">{{ translate("规则列表") }}</div>

        <!-- 移动端折叠入口：默认只显示当前规则 -->
        <button
          v-if="isMobile"
          type="button"
          class="rule-toggle"
          @click="rulesExpanded = !rulesExpanded"
        >
          <el-icon class="rule-state" :class="{ enabled: ruleData.enabled }">
            <CircleCheck v-if="ruleData.enabled" />
            <CircleClose v-else />
          </el-icon>
          <span class="rule-name">
            {{ selectRuleName || translate("请选择规则") }}
          </span>
          <span class="rule-toggle-text">
            {{ rulesExpanded ? translate("收起") : translate("展开") }}
          </span>
          <el-icon
            class="rule-toggle-arrow"
            :class="{ open: rulesExpanded }"
          >
            <ArrowDown />
          </el-icon>
        </button>

        <div v-show="!isMobile || rulesExpanded" class="rule-list">
          <button
            v-for="item in ruleNameList"
            :key="item"
            type="button"
            class="rule-item"
            :class="{ active: selectRuleName === item }"
            @click="selectRule(item)"
          >
            <el-icon
              class="rule-state"
              :class="{ enabled: ruleInfo[item]?.enabled }"
            >
              <CircleCheck v-if="ruleInfo[item]?.enabled" />
              <CircleClose v-else />
            </el-icon>
            <span class="rule-name" :title="item">{{ item }}</span>
            <span v-if="ruleInfo[item]?.enabled" class="rule-badge">
              {{ translate("已启用") }}
            </span>
          </button>
          <el-empty
            v-if="ruleNameList.length === 0"
            :image-size="56"
            :description="translate('暂无规则')"
          />
        </div>
        <el-button
          v-if="!isMobile || rulesExpanded"
          class="rule-add"
          :icon="Plus"
          @click="createRule"
        >
          {{ translate("新建规则") }}
        </el-button>
      </aside>

      <main class="rule-main">
        <div v-if="!selectRuleName" class="rule-placeholder">
          <el-empty :image-size="90" :description="translate('请选择规则')" />
          <el-button type="primary" :icon="Plus" @click="createRule">
            {{ translate("新建规则") }}
          </el-button>
        </div>

        <template v-else>
          <div class="rule-main-head">
            <div class="head-info">
              <span class="rule-title" :title="selectRuleName">
                {{ selectRuleName }}
              </span>
              <el-tag
                :type="ruleData.enabled ? 'success' : 'info'"
                size="small"
                effect="light"
              >
                {{ ruleData.enabled ? translate("已启用") : translate("未启用") }}
              </el-tag>
            </div>
            <el-switch
              v-model="ruleData.enabled"
              :active-text="translate('启用规则')"
            />
          </div>

          <el-scrollbar class="rule-body">
            <section class="rule-section">
              <div class="section-head">
                <span class="section-title">{{ translate("匹配条件") }}</span>
              </div>
              <el-form :model="ruleData" label-position="top" class="rule-form">
                <div class="form-grid">
                  <el-form-item :label="translate('必须包含')">
                    <el-input
                      v-model="ruleData.mustContain"
                      clearable
                      :placeholder="translate('必须包含')"
                    />
                  </el-form-item>
                  <el-form-item :label="translate('不能包含')">
                    <el-input
                      v-model="ruleData.mustNotContain"
                      clearable
                      :placeholder="translate('不能包含')"
                    />
                  </el-form-item>
                  <el-form-item :label="translate('集数过滤')">
                    <el-input
                      v-model="ruleData.episodes"
                      clearable
                      :placeholder="translate('集数过滤')"
                    />
                  </el-form-item>
                </div>
                <div class="switch-row">
                  <el-form-item :label="translate('使用正则表达式')">
                    <el-switch v-model="ruleData.useRegex" />
                  </el-form-item>
                  <el-form-item :label="translate('暂停添加')">
                    <el-switch v-model="ruleData.addPaused" />
                  </el-form-item>
                </div>
              </el-form>
            </section>

            <section class="rule-section">
              <div class="section-head">
                <span class="section-title">{{ translate("下载设置") }}</span>
              </div>
              <el-form :model="ruleData" label-position="top" class="rule-form">
                <el-form-item :label="translate('保存路径')">
                  <el-input
                    v-model="ruleData.savePath"
                    clearable
                    :placeholder="translate('保存路径')"
                  >
                    <template #append>
                      <el-button @click="openSavePathPicker">
                        {{ translate("浏览") }}
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-form>
            </section>

            <section class="rule-section">
              <div class="section-head">
                <span class="section-title">
                  {{ translate("对以下订阅源应用规则") }}
                </span>
                <span class="section-count">
                  {{ selectRssList.length }}/{{ SubscribeList.length }}
                </span>
              </div>
              <el-empty
                v-if="SubscribeList.length === 0"
                :image-size="56"
                :description="translate('没有订阅源')"
              />
              <el-checkbox-group
                v-else
                v-model="ruleData.feedIds"
                class="source-list"
                @change="handleFeedsChange"
              >
                <el-checkbox
                  v-for="item in SubscribeList"
                  :key="item.id"
                  :value="item.id"
                  class="source-item"
                >
                  <span class="source-text">
                    <span class="source-name" :title="item.title">{{ item.title }}</span>
                    <span class="source-url">{{ item.url }}</span>
                  </span>
                  <el-popover
                    trigger="click"
                    placement="top"
                    :width="280"
                    popper-class="source-name-popper"
                    @click.stop
                  >
                    <template #reference>
                      <el-icon
                        class="source-view"
                        :title="translate('查看完整名称')"
                        @click.stop.prevent
                      >
                        <View />
                      </el-icon>
                    </template>
                    <div class="source-pop-name">{{ item.title }}</div>
                    <div class="source-pop-url">{{ item.url }}</div>
                  </el-popover>
                </el-checkbox>
              </el-checkbox-group>
            </section>

            <section
              v-if="SubscribeList.length > 0"
              class="rule-section"
            >
              <div class="section-head">
                <span class="section-title">{{ translate("匹配的种子") }}</span>
                <span class="section-count">{{ matchingArticlesList.length }}</span>
              </div>
              <div class="matching-list" v-loading="matchingArticlesListLoading">
                <el-empty
                  v-if="!matchingArticlesListLoading && matchingArticlesList.length === 0"
                  :image-size="56"
                  :description="translate('没有匹配的种子')"
                />
                <div
                  v-for="article in matchingArticlesList"
                  :key="article.id"
                  class="matching-item"
                >
                  <el-icon><Document /></el-icon>
                  <span :title="article.title">{{ article.title }}</span>
                </div>
              </div>
            </section>
          </el-scrollbar>

          <div class="rule-footer">
            <el-button
              type="danger"
              plain
              :icon="Delete"
              @click="removeRuleBtn"
            >
              {{ translate("删除") }}
            </el-button>
            <div class="footer-right">
              <el-button @click="close">{{ translate("取消") }}</el-button>
              <el-button type="primary" @click="saveRuleBtn">
                {{ translate("保存") }}
              </el-button>
            </div>
          </div>
        </template>
      </main>
    </div>
  </el-dialog>

  <!-- 保存路径：通过文件夹选择弹窗浏览部署机目录 -->
  <FolderPicker
    v-model="folderPickerVisible"
    :title="translate('选择保存文件夹')"
    :initial-path="ruleData.savePath"
    @confirm="handleSavePathPicked"
  />
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useMediaQuery, useDebounceFn } from "@vueuse/core";
import { Plus, Delete } from "@element-plus/icons-vue";
import {
  getRssRules,
  saveRule,
  getRssFeeds,
  matchingArticles,
  removeRule,
  getDownloaderConfig,
} from "@/api/yzrServer";
import { translate } from "@/utils/translate";
import { ElMessageBox } from "element-plus";
import FolderPicker from "@/components/FolderPicker/index.vue";

const isMobile = useMediaQuery("(max-width: 768px)");

const ruleNameList = ref([]);
const ruleInfo = ref({});
const SubscribeList = ref([]);
const selectRuleName = ref("");
// 移动端规则列表是否展开（默认折叠，只显示当前规则）
const rulesExpanded = ref(false);
const matchingArticlesList = ref([]);
const matchingArticlesListLoading = ref(false);
// 下载器默认保存位置，新建规则时用于拼出「下载位置/规则名称」
const downloaderSavePath = ref("");

const props = defineProps({
  downloadVisible: {
    type: Boolean,
    default: false,
  },
});
const downloadVisibled = ref(false);
const emit = defineEmits(["close"]);

// 规则的完整默认结构：后端返回的规则可能缺字段，读取时统一补全
const createEmptyRule = () => ({
  enabled: false, // 是否启用
  mustContain: "", // 必须包含
  mustNotContain: "", // 不能包含
  useRegex: false, // 使用正则
  episodes: "", // 集数过滤
  feedIds: [], // 生效的订阅源
  savePath: "", // 保存路径
  addPaused: false, // 暂停模式下添加匹配的种子
});

const normalizeRule = (def = {}) => ({
  ...createEmptyRule(),
  ...def,
  feedIds: Array.isArray(def.feedIds) ? def.feedIds : [],
});

const ruleData = ref(createEmptyRule());

// 保存路径文件夹选择弹窗
const folderPickerVisible = ref(false);
const openSavePathPicker = () => {
  folderPickerVisible.value = true;
};
const handleSavePathPicked = (path) => {
  ruleData.value.savePath = path;
};

const selectRssList = computed(() => {
  const ids = Array.isArray(ruleData.value.feedIds) ? ruleData.value.feedIds : [];
  return SubscribeList.value.filter((item) => ids.includes(item.id));
});

const close = () => {
  emit("close", false);
};

watch(
  () => props.downloadVisible,
  async (newVal) => {
    if (!newVal) {
      downloadVisibled.value = false;
      return;
    }
    resetAll();
    downloadVisibled.value = true;
    await Promise.all([getRules(), getSubscribeList(), getDownloaderSavePath()]);
    // 打开时默认选中第一条规则，避免右侧空白
    if (!selectRuleName.value && ruleNameList.value.length > 0) {
      selectRule(ruleNameList.value[0]);
    }
  }
);

// 重置全部变量
const resetAll = () => {
  ruleNameList.value = [];
  ruleInfo.value = {};
  ruleData.value = createEmptyRule();
  selectRuleName.value = "";
  rulesExpanded.value = false;
  matchingArticlesList.value = [];
  matchingArticlesListLoading.value = false;
  SubscribeList.value = [];
  downloaderSavePath.value = "";
};

const getSubscribeList = () =>
  getRssFeeds({ withData: false })
    .then((res) => {
      if (res.code === 200 && Array.isArray(res.data)) {
        SubscribeList.value = res.data.map((feed) => ({
          ...feed,
          title: feed.name || feed.url || feed.id,
        }));
      }
    })
    .catch(() => {});

// 下载器默认保存位置：新建规则时作为默认目录的父级
const getDownloaderSavePath = () =>
  getDownloaderConfig()
    .then((res) => {
      if (res.code === 200 && res.data) {
        downloaderSavePath.value = String(res.data.save_path || "");
      }
    })
    .catch(() => {});

// 规则名称转换成合法的文件夹名
const sanitizeFolderName = (name) =>
  String(name || "")
    .replace(/[<>:"/\\|?*]/g, "_")
    .replace(/[. ]+$/, "")
    .trim() || "未命名规则";

// 拼接路径时沿用原始路径的分隔符
const joinPath = (base, folder) => {
  const trimmed = String(base || "").replace(/[\\/]+$/, "");
  if (!trimmed) return folder;
  const separator = trimmed.includes("\\") ? "\\" : "/";
  return `${trimmed}${separator}${folder}`;
};

const selectRule = (name) => {
  matchingArticlesList.value = [];
  selectRuleName.value = name;
  ruleData.value = normalizeRule(ruleInfo.value[name]);
  if (isMobile.value) rulesExpanded.value = false;
  getMatchingArticles();
};

const handleFeedsChange = () => {
  if (ruleData.value.feedIds.length > 0) getMatchingArticles();
  else matchingArticlesList.value = [];
};

const createRule = () => {
  ElMessageBox.prompt(translate("请输入规则名称"), translate("新建规则"), {
    confirmButtonText: translate("确定"),
    cancelButtonText: translate("取消"),
    inputPattern: /\S/,
    inputErrorMessage: translate("规则名称不能为空"),
  })
    .then(({ value }) => {
      const ruleName = String(value || "").trim();
      const rule = createEmptyRule();
      // 默认保存位置：下载位置/规则名称
      if (downloaderSavePath.value) {
        rule.savePath = joinPath(
          downloaderSavePath.value,
          sanitizeFolderName(ruleName)
        );
      }
      ElNotification({
        title: translate("正在新建"),
        message: translate("请稍等"),
        type: "info",
      });
      saveRule({ name: ruleName, rule })
        .then((res) => {
          if (res.code === 200) {
            ElNotification({
              title: translate("提示"),
              message: translate("新建成功"),
              type: "success",
            });
            getRules().then(() => {
              if (ruleNameList.value.includes(ruleName)) selectRule(ruleName);
            });
          }
        })
        .catch(() => {});
    })
    .catch(() => {});
};

const getRules = () =>
  getRssRules()
    .then((res) => {
      if (res && Array.isArray(res.data)) {
        ruleNameList.value = res.data.map((rule) => rule.name);
        ruleInfo.value = res.data.reduce((map, rule) => {
          const { name, ...rest } = rule;
          map[name] = rest;
          return map;
        }, {});
      } else {
        ruleNameList.value = [];
        ruleInfo.value = {};
      }
    })
    .catch(() => {
      ruleNameList.value = [];
      ruleInfo.value = {};
    });

const getMatchingArticles = (silent = false) => {
  if (!selectRuleName.value) {
    matchingArticlesList.value = [];
    return;
  }
  if (!silent) matchingArticlesListLoading.value = true;
  matchingArticles({ rule: ruleData.value })
    .then((res) => {
      matchingArticlesList.value = Array.isArray(res.data) ? res.data : [];
    })
    .catch(() => {
      // 错误已由 request 统一提示
    })
    .finally(() => {
      matchingArticlesListLoading.value = false;
    });
};

// 编辑规则条件时实时刷新匹配列表：匹配在后端本地完成，防抖避免频繁请求
const refreshMatchesDebounced = useDebounceFn(() => {
  if (!downloadVisibled.value || !selectRuleName.value) return;
  getMatchingArticles(true);
}, 400);

watch(
  () => [
    ruleData.value.mustContain,
    ruleData.value.mustNotContain,
    ruleData.value.useRegex,
    ruleData.value.episodes,
  ],
  () => {
    refreshMatchesDebounced();
  }
);

const removeRuleBtn = () => {
  ElMessageBox.confirm(translate("将永久删除该规则, 是否继续?"), translate("提示"), {
    confirmButtonText: translate("确定"),
    cancelButtonText: translate("取消"),
    type: "warning",
  })
    .then(() => {
      ElNotification({
        title: translate("正在删除"),
        message: translate("请稍等"),
        type: "info",
      });
      removeRule({ name: selectRuleName.value })
        .then((res) => {
          if (res.code === 200) {
            ElNotification({
              title: translate("提示"),
              message: translate("删除成功"),
              type: "success",
            });
            selectRuleName.value = "";
            ruleData.value = createEmptyRule();
            matchingArticlesList.value = [];
            getRules().then(() => {
              if (ruleNameList.value.length > 0) {
                selectRule(ruleNameList.value[0]);
              }
            });
          }
        })
        .catch(() => {});
    })
    .catch(() => {});
};

const saveRuleBtn = () => {
  if (!selectRuleName.value) return;
  ElNotification({
    title: translate("正在保存"),
    message: translate("请稍等"),
    type: "info",
  });
  saveRule({
    name: selectRuleName.value,
    rule: ruleData.value,
  })
    .then((res) => {
      if (res.code === 200) {
        ElNotification({
          title: translate("提示"),
          message: translate("保存成功"),
          type: "success",
        });
        getRules();
        getMatchingArticles();
      }
    })
    .catch(() => {});
};
</script>

<style scoped>
.rule-layout {
  display: flex;
  gap: 14px;
  height: min(68vh, 620px);
}

.rule-sidebar {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  width: 220px;
  min-height: 0;
  padding-right: 12px;
  border-right: 1px solid var(--el-border-color-lighter);
}

.sidebar-head {
  padding: 0 6px;
  color: var(--el-text-color-secondary);
  font-weight: 600;
  font-size: 12px;
  letter-spacing: 0.04em;
}

.rule-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
}

.rule-list::-webkit-scrollbar {
  display: none;
}

.rule-item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--el-text-color-regular);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.2s,
    border-color 0.2s,
    color 0.2s;
}

.rule-item:hover {
  background-color: var(--el-fill-color-light);
}

.rule-item.active {
  border-color: var(--el-color-primary-light-7);
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
}

.rule-state {
  flex-shrink: 0;
  color: var(--el-text-color-placeholder);
}

.rule-state.enabled {
  color: var(--el-color-success);
}

.rule-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rule-badge {
  flex-shrink: 0;
  color: var(--el-color-success);
  font-size: 11px;
}

.rule-add {
  flex-shrink: 0;
  width: 100%;
}

.rule-toggle {
  display: none;
}

.rule-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.rule-placeholder {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.rule-main-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 2px 10px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.head-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.rule-title {
  overflow: hidden;
  color: var(--el-text-color-primary);
  font-weight: 600;
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rule-body {
  flex: 1;
  min-height: 0;
  margin-top: 8px;
}

.rule-section {
  margin-bottom: 10px;
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background-color: var(--el-bg-color);
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.section-title {
  color: var(--el-text-color-primary);
  font-weight: 600;
  font-size: 13px;
}

.section-count {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.rule-form :deep(.el-form-item) {
  margin-bottom: 12px;
}

.rule-form :deep(.el-form-item:last-child) {
  margin-bottom: 0;
}

.rule-form :deep(.el-form-item__label) {
  padding-bottom: 2px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 12px;
}

.switch-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0 32px;
}

.source-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.source-item {
  display: flex;
  align-items: center;
  min-width: 0;
  height: auto;
  margin-right: 0 !important;
  padding: 8px 10px;
  overflow: hidden;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  transition:
    border-color 0.2s,
    background-color 0.2s;
}

.source-item:hover {
  border-color: var(--el-border-color);
}

.source-item.is-checked {
  border-color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
}

.source-item :deep(.el-checkbox__label) {
  display: flex;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.source-text {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}

.source-name {
  overflow: hidden;
  color: var(--el-text-color-primary);
  font-weight: 500;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.source-url {
  overflow: hidden;
  color: var(--el-text-color-secondary);
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 移动端查看完整名称的入口，桌面端用 hover 的原生提示即可 */
.source-view {
  display: none;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-left: 4px;
  border-radius: 6px;
  color: var(--el-text-color-secondary);
  font-size: 16px;
  cursor: pointer;
}

.source-view:hover {
  background-color: var(--el-fill-color-light);
  color: var(--el-color-primary);
}

.source-pop-name {
  color: var(--el-text-color-primary);
  font-weight: 600;
  font-size: 13px;
  line-height: 1.5;
  word-break: break-all;
}

.source-pop-url {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
  font-size: 11px;
  line-height: 1.5;
  word-break: break-all;
}

.matching-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 200px;
  overflow-y: auto;
}

.matching-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  color: var(--el-text-color-regular);
  font-size: 13px;
}

.matching-item:hover {
  background-color: var(--el-fill-color-light);
}

.matching-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.matching-item .el-icon {
  flex-shrink: 0;
  color: var(--el-text-color-placeholder);
}

.rule-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 2px 12px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.footer-right {
  display: flex;
  gap: 8px;
}

@media (max-width: 768px) {
  .rule-layout {
    flex-direction: column;
    gap: 8px;
    height: calc(100vh - 108px);
    height: calc(100dvh - 108px);
  }

  .rule-sidebar {
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    padding: 0 0 8px;
    border-right: 0;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .sidebar-head {
    display: none;
  }

  .rule-toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 7px 10px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    background-color: var(--el-bg-color);
    color: var(--el-text-color-primary);
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
  }

  .rule-toggle .rule-name {
    flex: 1;
    text-align: left;
  }

  .rule-toggle-text {
    flex-shrink: 0;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  .rule-toggle-arrow {
    flex-shrink: 0;
    color: var(--el-text-color-secondary);
    transition: transform 0.2s;
  }

  .rule-toggle-arrow.open {
    transform: rotate(180deg);
  }

  .rule-list {
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    max-height: 220px;
    overflow-x: hidden;
    overflow-y: auto;
  }

  .rule-item {
    width: 100%;
    min-width: 0;
    padding: 7px 10px;
  }

  .rule-badge {
    display: none;
  }

  .rule-add {
    width: 100%;
    margin-top: 4px;
    align-self: stretch;
  }

  .rule-main-head {
    flex-wrap: wrap;
    gap: 8px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .switch-row {
    flex-direction: column;
    gap: 0;
  }

  .source-list {
    grid-template-columns: 1fr;
  }

  .source-name {
    display: -webkit-box;
    overflow: hidden;
    white-space: normal;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  .source-view {
    display: inline-flex;
  }

  .matching-list {
    max-height: 160px;
  }

  .rule-footer {
    padding-bottom: 8px;
  }
}

@media (max-width: 400px) {
  .rule-footer :deep(.el-button) {
    padding: 8px 12px;
  }
}
</style>

<style>
/* 弹窗本体被 teleport 到 body，内部尺寸与内边距需用全局样式调整 */
.rule-dialog.el-dialog {
  border-radius: 12px;
}

.rule-dialog .el-dialog__header {
  padding-bottom: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.rule-dialog .el-dialog__body {
  padding: 12px 16px 0;
}

.rule-dialog.is-fullscreen {
  border-radius: 0;
}

@media (max-width: 768px) {
  .rule-dialog .el-dialog__body {
    padding: 8px;
  }
}
</style>
