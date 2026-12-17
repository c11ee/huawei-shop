<template>
  <div class="h-full w-full flex">
    <el-card shadow="never" class="h-full w-full">
      <template #header>
        <div class="card-header flex items-center justify-between">
          <span class="text-lg font-bold">权限列表</span>
          <div class="flex items-center">
            <el-button
              :icon="Refresh"
              :loading="loading"
              @click="handleRefresh"
            >
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <div v-loading="loading" class="h-full min-h-0 overflow-hidden">
        <XVirtualTable
          ref="tableRef"
          row-key="id"
          :columns="columnsConfig"
          :data="permissionTree"
          :extra-grid-options="{
            treeConfig: { childrenField: 'children', expandAll: true }
          }"
        >
          <!-- 类型列自定义渲染 -->
          <template #type-default="{ row }">
            <el-tag
              :type="row.type === 1 ? 'primary' : 'success'"
              effect="plain"
            >
              {{ row.type === 1 ? "菜单" : "按钮" }}
            </el-tag>
          </template>
          <!-- 图标列自定义渲染 -->
          <template #icon-default="{ row }">
            <div class="flex justify-center">
              <IconifyIconOnline :icon="row.icon" />
            </div>
          </template>
        </XVirtualTable>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Refresh } from "@element-plus/icons-vue";
import { getPermissions, type Permission } from "@/api/permission";
import XVirtualTable from "@/components/XVirtualTable/index.vue";
import { initRouter } from "@/router/utils.js";

defineOptions({
  name: "ShopPermissions"
});

const loading = ref(false);
const permissionTree = ref<Permission[]>([]);
const tableRef = ref();

/** 列配置 */
const columnsConfig = ref<Column[]>([
  {
    field: "name",
    title: "权限名称",
    minWidth: 200,
    treeNode: true,
    align: "left"
  },
  {
    field: "key",
    title: "权限标识",
    width: 200
  },
  {
    field: "path",
    title: "路由路径",
    minWidth: 200
  },
  {
    field: "type",
    title: "类型",
    width: 100,
    slots: { default: "type-default" },
    params: {
      localFilter: true,
      filterConfig: {
        1: "菜单",
        2: "按钮"
      }
    }
  },
  {
    field: "icon",
    title: "图标",
    width: 100,
    slots: { default: "icon-default" }
  },
  {
    field: "sort",
    title: "排序",
    width: 70
  },
  {
    field: "remark",
    title: "备注",
    minWidth: 160
  },
  {
    field: "created_at",
    title: "创建时间",
    width: 180
  }
]);

/** 获取权限列表：后端固定返回店铺归属端的权限树 */
const fetchPermissions = async () => {
  loading.value = true;
  try {
    const res = await getPermissions();
    if (res.code === 200) {
      permissionTree.value = res.data;
    }
  } catch (error) {
    console.error("获取权限列表失败:", error);
    ElMessage.error("获取权限列表失败");
  } finally {
    loading.value = false;
  }
};

/** 刷新 */
const handleRefresh = () => {
  fetchPermissions();
  // 重新生成路由配置
  initRouter();
};

onMounted(() => {
  fetchPermissions();
});
</script>
