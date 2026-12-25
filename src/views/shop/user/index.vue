<template>
  <div class="h-full w-full flex gap-x-3">
    <div class="flex-1 h-full flex flex-col gap-y-3 min-w-0">
      <el-card shadow="never" class="flex-1 flex flex-col min-h-0 pager-card">
        <template #header>
          <div class="card-header flex items-center justify-between">
            <span class="text-lg font-bold">员工列表</span>
            <div class="flex items-center">
              <el-button
                v-perms="['shop.user.store']"
                type="primary"
                :icon="Plus"
                @click="handleCreate"
                >添加员工</el-button
              >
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
          <XPopperProxy @confirm="handleDeleteConfirm">
            <XVirtualTable
              ref="tableRef"
              row-key="id"
              :columns="COLUMNS_CONFIG"
              :data="staffList"
              :pagination="listParams"
              @pagination-change="handlePaginationChange"
            >
              <template #roles-default="{ row }">
                {{ row.roles?.map(role => role.name).join("、") || "-" }}
              </template>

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

              <template #operation-default="{ row }">
                <div class="operation-actions inline-flex items-center">
                  <el-button
                    v-perms="['shop.user.update']"
                    link
                    type="primary"
                    @click="handleEdit(row)"
                    >编辑</el-button
                  >
                  <el-divider direction="vertical" />
                  <el-button
                    v-perms="['shop.user.destroy']"
                    link
                    type="danger"
                    data-proxy-popover
                    data-popover-title="确定删除此员工吗？"
                    :data-row-data="JSON.stringify({ id: row.id })"
                  >
                    删除
                  </el-button>
                </div>
              </template>
            </XVirtualTable>
          </XPopperProxy>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from "vue";
import { ElMessage } from "element-plus";
import { Refresh, Plus } from "@element-plus/icons-vue";
import {
  getStaffs,
  createStaff,
  updateStaff,
  deleteStaff,
  updateStaffStatus,
  type ShopStaff
} from "@/api/user";
import XVirtualTable from "@/components/XVirtualTable/index.vue";
import { DEFAULT_PAGE_LIMIT } from "@/config/pagination";
import XPopperProxy from "@/components/XPopperProxy/index.vue";
import { addDialog, closeDialog } from "@/components/ReDialog";
import UserForm from "./components/UserForm.vue";
import { hasPerms } from "@/utils/auth.js";

defineOptions({ name: "ShopUsers" });

// --- 静态常量配置 ---
const COLUMNS_CONFIG: any[] = [
  { field: "username", title: "登录账号", minWidth: 150 },
  { field: "contact_phone", title: "联系电话", width: 140 },
  {
    field: "roles",
    title: "角色",
    width: 160,
    slots: { default: "roles-default" }
  },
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
  { field: "created_at", title: "创建时间", width: 180 },
  {
    field: "operation",
    title: "操作",
    width: 140,
    slots: { default: "operation-default" },
    params: { noSetColumn: true }
  }
];

// --- 响应式状态 ---
const loading = ref(false);
const staffList = ref<ShopStaff[]>([]);
const tableRef = ref();
const loadingStatusMap = ref<Record<number, boolean>>({});

const listParams = ref({
  page: 1,
  limit: DEFAULT_PAGE_LIMIT,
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

/** 打开新增/编辑员工弹窗 */
const openStaffDialog = (row?: ShopStaff | null) => {
  const isEdit = !!row;
  addDialog({
    title: isEdit ? "编辑员工" : "添加员工",
    width: "560px",
    closeOnClickModal: false,
    sureBtnLoading: true,
    contentRenderer: ({ options }) =>
      h(UserForm, {
        row,
        ref: (el: any) => {
          if (el) options.formComponent = el;
        }
      }),
    beforeSure: async (done, { options, index, closeLoading }) => {
      const formComponent = options.formComponent;
      if (!formComponent) return closeLoading();

      const data = await formComponent.getFormData();
      if (!data) return closeLoading();

      try {
        const res = isEdit
          ? await updateStaff(data.id, data)
          : await createStaff(data);
        if (res.code === 200) {
          closeDialog(options, index);
          ElMessage.success(res.msg || "操作成功");
          fetchStaffs();
        } else {
          ElMessage.error(res.msg || "操作失败");
        }
      } catch (error) {
        console.error("操作失败:", error);
      } finally {
        closeLoading();
      }
    }
  });
};

const handleCreate = () => openStaffDialog(null);
const handleEdit = (row: ShopStaff) => openStaffDialog(row);

const handleDeleteConfirm = async (row: { id: number }) => {
  try {
    const res = await deleteStaff(row.id);
    if (res.code === 200) {
      ElMessage.success(res.msg || "删除成功");
      fetchStaffs();
    } else {
      ElMessage.error(res.msg || "删除失败");
    }
  } catch (error) {
    console.error("删除员工失败:", error);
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
