<template>
  <div class="h-full w-full flex">
    <el-card shadow="never" class="h-full w-full">
      <template #header>
        <div class="card-header flex items-center justify-between">
          <span class="text-lg font-bold">商品品牌</span>
          <div class="flex items-center">
            <el-button :icon="Refresh" :loading="loading" @click="fetchBrands"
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
          :data="brandList"
          :pagination="listParams"
          @pagination-change="handlePaginationChange"
        >
          <!-- Logo列自定义渲染 -->
          <template #logo-default="{ row }">
            <div class="flex justify-center">
              <el-image
                v-if="row.logo"
                :src="row.logo"
                class="size-8"
                fit="contain"
                :preview-src-list="[row.logo]"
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
        </XVirtualTable>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { Refresh } from "@element-plus/icons-vue";
import { getBrands, type Brand } from "@/api/brand";
import XVirtualTable from "@/components/XVirtualTable/index.vue";
import { DEFAULT_PAGE_LIMIT } from "@/config/pagination";

defineOptions({
  name: "ProductBrand"
});

const loading = ref(false);
const brandList = ref<Brand[]>([]);
const tableRef = ref();

/** 分页参数 */
const listParams = ref({
  page: 1,
  limit: DEFAULT_PAGE_LIMIT,
  total: 0
});

/** 列配置 */
const columnsConfig = ref<Column[]>([
  {
    field: "name",
    title: "品牌名称",
    minWidth: 180
  },
  {
    field: "logo",
    title: "Logo",
    width: 100,
    slots: { default: "logo-default" }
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

/** 获取品牌列表 */
const fetchBrands = async () => {
  loading.value = true;
  try {
    const res = await getBrands(listParams.value);
    if (res.code === 200) {
      brandList.value = res.data;
      listParams.value.total = res.total;
    }
  } catch (error) {
    console.error("获取品牌列表失败:", error);
  } finally {
    loading.value = false;
  }
};

/** 分页变化 */
const handlePaginationChange = (pagination: typeof listParams.value) => {
  listParams.value = { ...listParams.value, ...pagination };
  fetchBrands();
};

onMounted(() => {
  fetchBrands();
});
</script>
