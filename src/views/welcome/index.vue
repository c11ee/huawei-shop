<script setup lang="ts">
import { computed } from "vue";
import { useUserStoreHook } from "@/store/modules/user";

defineOptions({
  name: "Welcome"
});

const userStore = useUserStoreHook();

/** 当前登录店铺名称，未取到时回退为账号名 */
const shopName = computed(
  () => userStore.userInfo?.shop_name || userStore.userInfo?.username || "-"
);
</script>

<template>
  <div class="p-6">
    <el-card shadow="never">
      <h2 class="text-xl font-bold">欢迎使用商家后台</h2>
      <p class="mt-2 text-sm text-text-color-secondary">{{ shopName }}</p>
    </el-card>
  </div>
</template>
