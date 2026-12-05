<template>
  <div>
    <!-- 下载器设置：默认使用内置下载器，也可切换到外部 qBittorrent -->
    <div class="setting-item">
      <el-text>{{ translate("下载器") }}</el-text>
      <div class="qb-actions">
        <el-text class="info-text">
          {{ downloaderInfo.name }}{{ downloaderInfo.version ? ` · ${downloaderInfo.version}` : "" }}
        </el-text>
        <el-button type="primary" @click="openDownloaderDialog">
          {{ translate("设置") }}
        </el-button>
      </div>
    </div>

    <el-dialog
      v-model="downloaderDialogVisible"
      :title="translate('下载器设置')"
      width="560px"
      destroy-on-close
    >
      <el-form label-width="110px">
        <el-form-item :label="translate('下载器类型')">
          <el-radio-group v-model="tempProvider">
            <el-radio value="builtin">{{ translate("内置下载器") }}</el-radio>
            <el-radio value="qbittorrent">{{ translate("外部 qBittorrent") }}</el-radio>
          </el-radio-group>
        </el-form-item>

        <template v-if="tempProvider === 'builtin'">
          <el-form-item :label="translate('保存路径')">
            <el-input v-model="tempSavePath" :placeholder="translate('留空使用默认路径')">
              <template #append>
                <el-button @click="savePathPickerVisible = true">
                  {{ translate("浏览") }}
                </el-button>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item :label="translate('监听端口')">
            <el-input v-model="tempListenPort" type="number" />
          </el-form-item>
          <el-form-item :label="translate('下载限速')">
            <el-input v-model="tempDownloadLimit" type="number">
              <template #append>KB/s</template>
            </el-input>
          </el-form-item>
          <el-form-item :label="translate('上传限速')">
            <el-input v-model="tempUploadLimit" type="number">
              <template #append>KB/s</template>
            </el-input>
          </el-form-item>
          <el-form-item :label="translate('RSS刷新间隔')">
            <el-input v-model="tempRssRefresh" type="number">
              <template #append>{{ translate("分钟") }}</template>
            </el-input>
          </el-form-item>
          <el-form-item :label="translate('做种')">
            <el-switch v-model="tempSeedEnabled" />
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item :label="translate('设备IP')">
            <el-input v-model="tempQBHost" :placeholder="translate('设备IP')" />
          </el-form-item>
          <el-form-item :label="translate('端口')">
            <el-input v-model="tempQBPort" :placeholder="translate('端口')" type="number" />
          </el-form-item>
          <el-form-item :label="translate('用户名')">
            <el-input v-model="tempQBUsername" :placeholder="translate('用户名')" />
          </el-form-item>
          <el-form-item :label="translate('密码')">
            <el-input
              v-model="tempQBPassword"
              :placeholder="translate('密码')"
              type="password"
              show-password
            />
          </el-form-item>
          <el-form-item>
            <el-button :loading="testingQB" @click="testQBConnection">
              {{ translate("测试连接") }}
            </el-button>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="downloaderDialogVisible = false">{{ translate("取消") }}</el-button>
        <el-button type="primary" @click="saveDownloaderConfigBtn" :loading="savingDownloader">
          {{ translate("保存") }}
        </el-button>
      </template>
    </el-dialog>

    <!-- dandanPlay 开放 API 凭证 -->
    <div class="setting-item">
      <el-text>dandanPlay</el-text>
      <div class="qb-actions">
        <el-text v-if="ddpInfo.appId" class="info-text">{{translate("已配置")}}</el-text>
        <el-button type="primary" @click="openDdpDialog">
          {{ddpInfo.appId ? translate("编辑") : translate("设置")}}
        </el-button>
      </div>
    </div>
    <el-dialog
      v-model="ddpDialogVisible"
      :title="'dandanPlay ' + translate('设置')"
      width="500px"
      destroy-on-close
    >
      <el-form label-width="100px">
        <el-form-item label="AppId">
          <el-input v-model="tempAppId" placeholder="AppId" />
        </el-form-item>
        <el-form-item label="AppSecret">
          <el-input
            v-model="tempAppSecret"
            :placeholder="ddpInfo.hasSecret ? translate('留空表示不修改') : 'AppSecret'"
            type="password"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ddpDialogVisible = false">{{translate("取消")}}</el-button>
        <el-button type="primary" @click="saveDdpConfig" :loading="savingDdp">{{translate("保存")}}</el-button>
      </template>
    </el-dialog>

    <!-- 重启后端：在「关于」中连续点击后端版本号 10 次后显示 -->
    <div class="setting-item" v-if="restartUnlocked">
      <el-text>{{translate("重启后端")}}</el-text>
      <el-button type="warning" :loading="restarting" @click="handleRestart">
        {{translate("重启")}}
      </el-button>
    </div>

    <!-- 内置下载器保存路径：浏览部署机目录 -->
    <FolderPicker
      v-model="savePathPickerVisible"
      :title="translate('选择保存文件夹')"
      :initial-path="tempSavePath"
      @confirm="handleSavePathPicked"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { translate } from '@/utils/translate';
import FolderPicker from '@/components/FolderPicker/index.vue';
import {
  getUrlConfig,
  saveUrlConfig,
  getDownloaderConfig,
  saveDownloaderConfig,
  testDownloaderConnection,
  getDownloaderStatus,
  restartBackend,
} from '@/api/yzrServer';
import { loadDownloaderStatus } from '@/utils/downloaderStatus';
import { restartUnlocked } from '@/utils/backendRestart';
import { ElMessage, ElMessageBox } from 'element-plus';

const savingDownloader = ref(false);
const testingQB = ref(false);
const downloaderDialogVisible = ref(false);
const savePathPickerVisible = ref(false);

const handleSavePathPicked = (path) => {
  tempSavePath.value = path;
};

const downloaderInfo = ref({ name: '', version: '' });
const downloaderConfig = ref({
  provider: 'builtin',
  save_path: '',
  listen_port: 6881,
  download_limit: 0,
  upload_limit: 0,
  seed_enabled: true,
  rss_refresh_minutes: 15,
  external: { host: '', port: 8080, username: '', password: '' },
});

const tempProvider = ref('builtin');
const tempSavePath = ref('');
const tempListenPort = ref(6881);
const tempDownloadLimit = ref(0);
const tempUploadLimit = ref(0);
const tempRssRefresh = ref(15);
const tempSeedEnabled = ref(true);
const tempQBHost = ref('');
const tempQBPort = ref(8080);
const tempQBUsername = ref('');
const tempQBPassword = ref('');

// dandanPlay 开放 API 凭证（签名模式）
const savingDdp = ref(false);
const ddpDialogVisible = ref(false);
const ddpInfo = ref({ appId: '', hasSecret: false });
const tempAppId = ref('');
const tempAppSecret = ref('');

// 加载配置
const loadConfig = async () => {
  try {
    const res = await getUrlConfig();
    if (res.code === 200 && res.data) {
      ddpInfo.value.appId = res.data.dandanPlay_app_id || '';
      ddpInfo.value.hasSecret = !!res.data.dandanPlay_has_secret;
    }
  } catch {
    // 错误已由 request 统一提示
  }
  await loadDownloader();
};

// 加载下载器配置与运行状态
const loadDownloader = async () => {
  try {
    const res = await getDownloaderConfig();
    if (res.code === 200 && res.data) {
      downloaderConfig.value = res.data;
    }
  } catch {
    // 错误已由 request 统一提示
  }
  try {
    const res = await getDownloaderStatus();
    if (res.code === 200 && res.data) {
      downloaderInfo.value = {
        name: res.data.name || '',
        version: res.data.version || '',
      };
    }
  } catch {
    downloaderInfo.value = { name: '', version: '' };
  }
};

// 打开下载器设置弹窗，把当前配置复制到临时表单
const openDownloaderDialog = () => {
  const config = downloaderConfig.value;
  tempProvider.value = config.provider || 'builtin';
  tempSavePath.value = config.save_path || '';
  tempListenPort.value = config.listen_port;
  tempDownloadLimit.value = config.download_limit;
  tempUploadLimit.value = config.upload_limit;
  tempRssRefresh.value = config.rss_refresh_minutes;
  tempSeedEnabled.value = !!config.seed_enabled;
  const external = config.external || {};
  tempQBHost.value = external.host || '';
  tempQBPort.value = external.port || 8080;
  tempQBUsername.value = external.username || '';
  tempQBPassword.value = external.password || '';
  downloaderDialogVisible.value = true;
};

// 测试外部 qBittorrent 连接
const testQBConnection = async () => {
  const host = tempQBHost.value.trim();
  const port = String(tempQBPort.value || '').trim();
  if (!host || !port) {
    ElMessage.error(translate('请输入完整的连接信息'));
    return;
  }
  testingQB.value = true;
  try {
    await testDownloaderConnection({
      host,
      port,
      username: tempQBUsername.value.trim(),
      password: tempQBPassword.value,
    });
    ElMessage.success(translate('连接成功'));
  } catch {
    // 错误已由 request 统一提示
  } finally {
    testingQB.value = false;
  }
};

// 保存下载器配置：外部模式先验证连接，内置模式直接保存
const saveDownloaderConfigBtn = async () => {
  savingDownloader.value = true;
  try {
    const payload = { provider: tempProvider.value };
    if (tempProvider.value === 'qbittorrent') {
      const host = tempQBHost.value.trim();
      const port = String(tempQBPort.value || '').trim();
      if (!host || !port) {
        ElMessage.error(translate('请输入完整的连接信息'));
        return;
      }
      await testDownloaderConnection({
        host,
        port,
        username: tempQBUsername.value.trim(),
        password: tempQBPassword.value,
      });
      payload.external = {
        host,
        port: Number(port),
        username: tempQBUsername.value.trim(),
        password: tempQBPassword.value,
      };
    } else {
      payload.save_path = tempSavePath.value.trim();
      payload.listen_port = Number(tempListenPort.value) || 6881;
      payload.download_limit = Number(tempDownloadLimit.value) || 0;
      payload.upload_limit = Number(tempUploadLimit.value) || 0;
      payload.rss_refresh_minutes = Number(tempRssRefresh.value) || 15;
      payload.seed_enabled = tempSeedEnabled.value;
    }

    const res = await saveDownloaderConfig(payload);
    if (res.code === 200) {
      downloaderConfig.value = res.data || downloaderConfig.value;
      downloaderDialogVisible.value = false;
      ElMessage.success(translate('保存成功'));
      await loadDownloader();
      await loadDownloaderStatus(true);
    }
  } catch {
    // 错误已由 request 统一提示
  } finally {
    savingDownloader.value = false;
  }
};

// 打开 dandanPlay 凭证弹窗
const openDdpDialog = () => {
  tempAppId.value = ddpInfo.value.appId;
  tempAppSecret.value = '';
  ddpDialogVisible.value = true;
};

// 保存 dandanPlay 凭证：密钥留空表示不修改
const saveDdpConfig = async () => {
  const appId = tempAppId.value.trim();
  if (!appId) {
    ElMessage.error(translate('请输入 AppId'));
    return;
  }
  savingDdp.value = true;
  try {
    const payload = { dandanPlay_app_id: appId };
    const secret = tempAppSecret.value.trim();
    if (secret) payload.dandanPlay_app_secret = secret;

    const res = await saveUrlConfig(payload);
    if (res.code === 200) {
      ddpInfo.value.appId = appId;
      if (secret) ddpInfo.value.hasSecret = true;
      ddpDialogVisible.value = false;
      ElMessage.success(translate('保存成功'));
    }
  } catch {
    // 错误已由 request 统一提示
  } finally {
    savingDdp.value = false;
  }
};

// 重启后端：后端启动新进程并退出旧进程，用于让改动生效或恢复异常状态
const restarting = ref(false);

const handleRestart = async () => {
  try {
    await ElMessageBox.confirm(
      translate('重启后连接会短暂中断，需要重新加载页面，确定要重启后端吗？'),
      translate('重启后端'),
      {
        type: 'warning',
        confirmButtonText: translate('确定'),
        cancelButtonText: translate('取消'),
      }
    );
  } catch {
    return; // 用户取消
  }

  restarting.value = true;
  try {
    await restartBackend();
    ElMessage.success(translate('后端正在重启，稍后请刷新页面'));
  } catch {
    // 错误已由 request 统一提示
  } finally {
    restarting.value = false;
  }
};

onMounted(() => {
  loadConfig();
});
</script>

<style scoped>
.qb-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.info-text {
  color: var(--el-text-color-secondary);
}

.qb-tip {
  margin: 0;
  padding: 6px 2px 10px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--el-text-color-secondary);
}
</style>
