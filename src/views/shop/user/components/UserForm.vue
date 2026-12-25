<template>
  <el-form
    ref="formRef"
    :model="formData"
    :rules="rules"
    label-width="100px"
    label-position="right"
  >
    <el-form-item label="登录账号" prop="username">
      <el-input
        v-model="formData.username"
        placeholder="请输入登录账号"
        maxlength="50"
      />
    </el-form-item>

    <el-form-item label="联系电话" prop="contact_phone">
      <el-input
        v-model="formData.contact_phone"
        placeholder="请输入联系电话"
        maxlength="11"
      />
    </el-form-item>

    <el-form-item label="角色" prop="role_ids">
      <el-select
        v-model="formData.role_ids"
        multiple
        :loading="roleLoading"
        placeholder="请选择角色"
        class="w-full!"
      >
        <el-option
          v-for="role in roleOptions"
          :key="role.id"
          :label="role.name"
          :value="role.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="密码" prop="password">
      <el-input
        v-model="formData.password"
        type="password"
        :placeholder="isEdit ? '不修改请留空' : '请输入密码（8-20位）'"
        maxlength="20"
        show-password
      />
    </el-form-item>

    <el-form-item label="状态" prop="status">
      <el-switch
        v-model="formData.status"
        inline-prompt
        :active-value="1"
        :inactive-value="0"
        active-text="启用"
        inactive-text="禁用"
      />
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import type { FormInstance, FormRules } from "element-plus";
import type { ShopStaff, StaffPayload } from "@/api/user";
import { getRoles, type Role } from "@/api/role";
import { useUserStoreHook } from "@/store/modules/user";

// 手机号正则：1 开头 + 3-9 第二位 + 9 位数字
const PHONE_REGEX = /^1[3-9]\d{9}$/;

interface Props {
  /** 编辑时传入的当前行数据（有值则为编辑模式） */
  row?: ShopStaff | null;
}

const props = withDefaults(defineProps<Props>(), {
  row: null
});

const userStore = useUserStoreHook();
const isEdit = computed(() => !!props.row);

const formRef = ref<FormInstance>();
const roleLoading = ref(false);
const roleOptions = ref<Role[]>([]);

const formData = reactive({
  id: props.row?.id ?? undefined,
  username: props.row?.username ?? "",
  contact_phone: props.row?.contact_phone ?? "",
  role_ids: props.row?.roles?.map(role => role.id) ?? [],
  password: "",
  status: (props.row?.status ?? 1) as 0 | 1
});

/** 密码校验：新增必填；编辑时留空表示不修改；填写时必须 8-20 位 */
const validatePassword = (
  _rule: any,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!isEdit.value && !value) {
    return callback(new Error("请输入密码"));
  }
  if (value && (value.length < 8 || value.length > 20)) {
    return callback(new Error("密码长度为8-20位"));
  }
  callback();
};

const rules: FormRules = {
  username: [
    { required: true, message: "请输入登录账号", trigger: "blur" },
    { max: 50, message: "登录账号不能超过50个字符", trigger: "blur" }
  ],
  contact_phone: [
    { required: true, message: "请输入联系电话", trigger: "blur" },
    { pattern: PHONE_REGEX, message: "请输入正确的手机号", trigger: "blur" }
  ],
  role_ids: [
    { type: "array", required: true, message: "请选择角色", trigger: "change" }
  ],
  password: [{ validator: validatePassword, trigger: "blur" }]
};

/** 获取当前店铺下的角色列表（用于角色下拉） */
const fetchRoles = async () => {
  roleLoading.value = true;
  try {
    const res = await getRoles({
      page: 1,
      limit: 100,
      keyword: "",
      shop_id: userStore.userInfo?.shop_id ?? undefined
    });
    if (res.code === 200) {
      // 过滤保留角色，避免被分配给员工
      roleOptions.value = res.data.filter(role => role.name !== "超级管理员");
    }
  } catch (error) {
    console.error("获取角色列表失败:", error);
  } finally {
    roleLoading.value = false;
  }
};

/** 获取表单数据（供 dialog beforeSure 回调调用） */
const getFormData = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return null;

  const payload: StaffPayload = {
    username: formData.username.trim(),
    contact_phone: formData.contact_phone.trim(),
    role_ids: formData.role_ids.join(","),
    status: formData.status
  };
  // 编辑时不填密码则不提交该字段，后端保持原密码不变
  if (formData.password) {
    payload.password = formData.password;
  }

  return { id: formData.id, ...payload };
};

onMounted(() => {
  fetchRoles();
});

defineExpose({ getFormData });
</script>
