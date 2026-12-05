<template>
  <div class="setting-item">
    <el-text>{{ translate("启用代理") }}</el-text>
    <el-switch v-model="enabled" @change="saveProxy" />
  </div>
  <template v-if="enabled">
    <div class="setting-item">
      <el-text>{{ translate("代理协议") }}</el-text>
      <el-select
        v-model="protocol"
        :placeholder="translate('请选择代理协议')"
        style="max-width: 60%; width: 240px"
        @change="saveProxy"
      >
        <el-option label="HTTP" value="http" />
        <el-option label="SOCKS5" value="socks5" />
      </el-select>
    </div>
    <div class="setting-item">
      <el-text>{{ translate("代理服务器") }}</el-text>
      <el-input
        v-model="host"
        :placeholder="translate('请输入代理服务器地址')"
        style="max-width: 60%; width: 240px"
        @change="saveProxy"
      />
    </div>
    <div class="setting-item">
      <el-text>{{ translate("代理端口") }}</el-text>
      <el-input
        v-model="port"
        :placeholder="translate('请输入代理端口')"
        style="max-width: 60%; width: 240px"
        type="number"
        @change="saveProxy"
      />
    </div>
    <div class="setting-item">
      <el-text>{{ translate("测试代理") }}</el-text>
      <el-button type="default" :loading="proxyTesting" @click="testProxyConnection">
        {{ translate("测试") }}
      </el-button>
    </div>
    <div class="setting-item">
      <el-text>{{ translate("搜索 / 番剧信息") }}</el-text>
      <el-switch v-model="routeSearch" @change="saveProxy" />
    </div>
    <div class="setting-item">
      <el-text>{{ translate("AI 对话") }}</el-text>
      <el-switch v-model="routeAi" @change="saveProxy" />
    </div>
    <div v-if="proxyTestResult" class="proxy-test-result">
      <el-alert
        :title="proxyTestResult.success ? translate('测试成功') : translate('测试失败')"
        :type="proxyTestResult.success ? 'success' : 'error'"
        :closable="true"
        @close="proxyTestResult = null"
      >
        <template v-if="proxyTestResult.success">
          {{ translate("延迟") }} : {{ proxyTestResult.latency }}ms
        </template>
        <template v-else>
          {{ proxyTestResult.error }}
        </template>
      </el-alert>
    </div>
  </template>
  <div class="setting-item">
    <el-text>{{ translate("BT 上传下载走代理") }}</el-text>
    <el-switch v-model="torrent" @change="saveProxy" />
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import {
  getProxyConfig,
  saveProxyConfig as saveProxyConfigApi,
  testProxy,
} from "@/api/yzrServer.js";
import { translate } from "@/utils/translate";

const enabled = ref(false);
const protocol = ref("http");
const host = ref("");
const port = ref("");
const routeSearch = ref(true);
const routeAi = ref(true);
const torrent = ref(false);
const proxyTesting = ref(false);
const proxyTestResult = ref(null);

const loadProxyConfig = () => {
  getProxyConfig()
    .then((res) => {
      if (res.code !== 200 || !res.data) return;
      const config = res.data;
      enabled.value = !!config.enabled;
      protocol.value = config.protocol || "http";
      host.value = config.host || "";
      port.value = config.port || "";
      routeSearch.value = config.routes?.search !== false;
      routeAi.value = config.routes?.ai !== false;
      torrent.value = !!config.torrent;
    })
    .catch(() => {});
};

const saveProxy = () => {
  saveProxyConfigApi({
    enabled: enabled.value,
    protocol: protocol.value,
    host: host.value.trim(),
    port: String(port.value || "").trim(),
    torrent: torrent.value,
    routes: {
      search: routeSearch.value,
      ai: routeAi.value,
    },
  })
    .then((res) => {
      if (res.code === 200) {
        ElMessage({ message: translate("保存成功"), type: "success" });
      }
    })
    .catch(() => {});
};

const testProxyConnection = () => {
  if (!host.value || !port.value) {
    ElMessage({
      message: translate("请输入代理服务器和端口"),
      type: "warning",
    });
    return;
  }

  proxyTesting.value = true;
  proxyTestResult.value = null;

  testProxy({
    proxy_protocol: protocol.value,
    proxy_host: host.value,
    proxy_port: port.value,
  })
    .then((res) => {
      proxyTesting.value = false;
      if (res.code === 200 && res.data && res.data.success) {
        proxyTestResult.value = { success: true, latency: res.data.latency };
        ElMessage({
          message: `${translate("测试成功")} - ${res.data.latency}ms`,
          type: "success",
        });
      } else if (res.data) {
        proxyTestResult.value = {
          success: false,
          error: res.data.error || translate("测试失败"),
        };
        ElMessage({
          message: proxyTestResult.value.error,
          type: "error",
        });
      } else {
        proxyTestResult.value = {
          success: false,
          error: res.msg || translate("测试失败"),
        };
        ElMessage({ message: translate("测试失败"), type: "error" });
      }
    })
    .catch((error) => {
      proxyTesting.value = false;
      proxyTestResult.value = {
        success: false,
        error: `${translate("网络错误")}: ${error.message}`,
      };
    });
};

onMounted(() => {
  loadProxyConfig();
});
</script>

<style scoped>
.proxy-test-result {
  margin: 10px;
}
</style>
