<template>
  <div class="setting-item">
    <el-text>{{ translate("AI 服务商") }}</el-text>
    <el-button type="primary" @click="dialogVisible = true">
      {{ translate("配置服务商") }}
    </el-button>
  </div>
  <AiProviderDialog v-model="dialogVisible" />
</template>

<script setup>
import { ref } from "vue";
import AiProviderDialog from "@/components/AiProviderDialog/index.vue";
import { translate } from "@/utils/translate";

const dialogVisible = ref(false);
</script>