<template>
  <div class="h-full w-full flex">
    <el-card shadow="never" class="h-full w-full">
      <template #header>
        <div class="card-header flex items-center justify-between">
          <span class="text-lg font-bold">商品分类</span>
          <div class="flex items-center">
            <el-button
              :icon="Refresh"
              :loading="loading"
              @click="fetchCategories"
              >刷新</el-button
            >
          </div>
        </div>
      </template>

      <div v-loading="loading" class="h-full min-h-0 overflow-hidden">
        <XVirtualTable
          ref="tableRef"
          row-key="id"
          :columns="columnsConfig"
          :data="categoryTree"
          :extra-grid-options="{
            treeConfig: { childrenField: 'children', expandAll: true }
          }"
        >
          <!-- 图标列自定义渲染 -->
          <template #icon-default="{ row }">
            <div class="flex justify-center">
              <el-image
                v-if="row.icon"
                :src="row.icon"
                class="size-8"
                fit="contain"
                :preview-src-list="[row.icon]"
                preview-teleported
              />
              <span v-else class="text-(--el-text-color-placeholder)">-</span>
            </div>
          </template>

          <!-- 状态列自定义渲染 -->
          <template #status-default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? "启用" : "禁用" }}
            </el-tag>
          </template>

          <!-- 首页展示列自定义渲染 -->
          <template #is_home-default="{ row }">
            <el-tag :type="row.is_home === 1 ? 'success' : 'info'" size="small">
              {{ row.is_home === 1 ? "展示" : "隐藏" }}
            </el-tag>
          </template>
        </XVirtualTable>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { Refresh } from "@element-plus/icons-vue";
import { getCategories, type Category } from "@/api/category";
import XVirtualTable from "@/components/XVirtualTable/index.vue";

defineOptions({
  name: "ProductCategory"
});

const loading = ref(false);
const categoryTree = ref<Category[]>([]);
const tableRef = ref();

/** 列配置 */
const columnsConfig = ref<Column[]>([
  {
    field: "category_name",
    title: "分类名称",
    minWidth: 240,
    treeNode: true,
    align: "left"
  },
  {
    field: "icon",
    title: "图标",
    width: 100,
    slots: { default: "icon-default" }
  },
  {
    field: "status",
    title: "状态",
    width: 100,
    slots: { default: "status-default" },
    params: {
      localFilter: true,
      filterConfig: { 0: "禁用", 1: "启用" }
    }
  },
  {
    field: "is_home",
    title: "首页展示",
    width: 100,
    slots: { default: "is_home-default" }
  },
  {
    field: "sort",
    title: "排序",
    width: 100
  },
  {
    field: "created_at",
    title: "创建时间",
    width: 180
  },
  {
    field: "updated_at",
    title: "更新时间",
    width: 180
  }
]);

/** 获取分类列表（树形） */
const fetchCategories = async () => {
  loading.value = true;
  try {
    const res = await getCategories();
    if (res.code === 200) {
      categoryTree.value = res.data;
    }
  } catch (error) {
    console.error("获取分类列表失败:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchCategories();
});
</script>
