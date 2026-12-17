<template>
  <div class="h-full w-full flex gap-x-3">
    <div class="flex-1 h-full flex flex-col gap-y-3 min-w-0">
      <el-card shadow="never" class="flex-1 flex flex-col min-h-0 pager-card">
        <template #header>
          <div class="card-header flex items-center justify-between">
            <span class="text-lg font-bold">员工列表</span>
            <div class="flex items-center">
              <el-button
                :icon="Refresh"
                :loading="loading"
                @click="fetchStaffs()"
                >刷新</el-button
              >
            </div>
          </div>
        </template>

        <div v-loading="loading" class="h-full min-h-0 overflow-hidden">
          <XVirtualTable
            ref="tableRef"
            row-key="id"
            :columns="COLUMNS_CONFIG"
            :data="staffList"
            :pagination="listParams"
            @pagination-change="handlePaginationChange"
          >
            <template #status-default="{ row }">
              <el-switch
                :model-value="row.status"
                :active-value="1"
                :inactive-value="0"
                inline-prompt
                :loading="loadingStatusMap[row.id]"
                active-text="启用"
                inactive-text="禁用"
                :disabled="!hasPerms('shop.user.updateStatus')"
                @change="handleStatusChange($event as 0 | 1, row)"
              />
            </template>
          </XVirtualTable>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Refresh } from "@element-plus/icons-vue";
import { getStaffs, updateStaffStatus, type ShopStaff } from "@/api/user";
import XVirtualTable from "@/components/XVirtualTable/index.vue";
import { hasPerms } from "@/utils/auth.js";

defineOptions({ name: "ShopUsers" });

// --- 静态常量配置 ---
const COLUMNS_CONFIG: any[] = [
  { field: "username", title: "登录账号", minWidth: 150 },
  { field: "contact_phone", title: "联系电话", width: 140 },
  {
    field: "status",
    title: "状态",
    width: 100,
    params: {
      localFilter: true,
      filterConfig: { 0: "禁用", 1: "启用" }
    },
    slots: { default: "status-default" }
  },
  { field: "last_login_at", title: "最后登录", width: 180 },
  { field: "created_at", title: "创建时间", width: 180 }
];

// --- 响应式状态 ---
const loading = ref(false);
const staffList = ref<ShopStaff[]>([]);
const tableRef = ref();
const loadingStatusMap = ref<Record<number, boolean>>({});

const listParams = ref({
  page: 1,
  limit: 10,
  total: 0
});

// --- 核心业务逻辑 ---

const fetchStaffs = async () => {
  loading.value = true;
  try {
    const res = await getStaffs(listParams.value);
    if (res.code === 200) {
      staffList.value = res.data;
      listParams.value.total = res.total;
    }
  } catch (error) {
    console.error("获取员工列表失败:", error);
  } finally {
    loading.value = false;
  }
};

const handleStatusChange = async (status: 0 | 1, row: ShopStaff) => {
  try {
    loadingStatusMap.value[row.id] = true;
    const res = await updateStaffStatus(String(row.id), status);
    if (res.code === 200) {
      ElMessage.success(res.msg || "操作成功");
      row.status = status;
    }
  } catch (error) {
    console.error("操作失败:", error);
  } finally {
    loadingStatusMap.value[row.id] = false;
  }
};

const handlePaginationChange = (pagination: typeof listParams.value) => {
  listParams.value = { ...listParams.value, ...pagination };
  fetchStaffs();
};

// --- 生命周期 ---
onMounted(() => {
  fetchStaffs();
});
</script>
