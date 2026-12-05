<template>
  <div class="side-menu">
    <el-menu :default-active="route.path" :router="true" class="menu-main">
      <el-menu-item v-for="item in visibleMainMenuItems" :key="item.path" :index="item.path">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ translate(item.label) }}</span>
      </el-menu-item>
    </el-menu>
    <el-menu :default-active="route.path" :router="true" class="menu-bottom">
      <el-menu-item v-for="item in bottomMenuItems" :key="item.path" :index="item.path">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ translate(item.label) }}</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { mainMenuItems, bottomMenuItems } from "@/utils/menu";
import { translate } from "@/utils/translate";
import { downloaderEnabled } from "@/utils/downloaderStatus";
import { isAdmin } from "@/utils/userRole";

const route = useRoute();

// 普通用户不显示下载、订阅与 AI；下载器不可用时也隐藏订阅、下载
const visibleMainMenuItems = computed(() =>
  mainMenuItems.filter((item) => {
    if (item.adminOnly && !isAdmin.value) return false;
    if (item.qbitOnly && !downloaderEnabled.value) return false;
    return true;
  })
);
</script>

<style scoped>
.side-menu {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.menu-main {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  border-right: none;
}

.menu-bottom {
  border-right: none;
  border-top: 1px solid var(--el-border-color);
}
</style>
