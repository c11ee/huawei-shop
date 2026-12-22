<template>
  <div class="h-full w-full flex flex-col gap-y-3">
    <el-card shadow="never">
      <div class="card-header flex items-center justify-between">
        <span class="text-lg font-bold">个人信息</span>
      </div>
    </el-card>

    <el-card v-loading="loading" shadow="never" class="flex-1 min-h-0">
      <!-- 没有 shop.user.update 权限时仅可查看，不能编辑 -->
      <el-alert
        v-if="!canEdit"
        title="当前账号没有编辑权限，仅可查看个人信息"
        type="info"
        :closable="false"
        show-icon
        class="mb-4 max-w-[480px]"
      />

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        label-position="right"
        class="max-w-[480px]"
        :disabled="!canEdit"
      >
        <el-form-item label="所属店铺">
          <el-input :model-value="formData.shop_name || '-'" disabled />
        </el-form-item>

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

        <el-form-item label="新密码" prop="password">
          <el-input
            v-model="formData.password"
            type="password"
            placeholder="不修改请留空"
            maxlength="20"
            show-password
          />
        </el-form-item>

        <el-form-item v-if="canEdit">
          <el-button type="primary" :loading="saving" @click="handleSave"
            >保存</el-button
          >
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import type { FormInstance, FormRules } from "element-plus";
import { getUserInfo, updateStaff, type StaffPayload } from "@/api/user";
import { useUserStoreHook } from "@/store/modules/user";
import { hasPerms } from "@/utils/auth.js";

defineOptions({ name: "ShopProfile" });

// 手机号正则：1 开头 + 3-9 第二位 + 9 位数字
const PHONE_REGEX = /^1[3-9]\d{9}$/;

const userStore = useUserStoreHook();
const formRef = ref<FormInstance>();
const loading = ref(false);
const saving = ref(false);

// 是否可编辑：沿用员工编辑接口的 shop.user.update 权限判断
const canEdit = computed(() => hasPerms("shop.user.update"));

/** 编辑接口必传但个人信息页不修改的字段（登录者 id / 角色 / 状态） */
const extraData = reactive({
  id: 0,
  role_id: 0,
  status: 1 as 0 | 1
});

const formData = reactive({
  shop_name: "",
  username: "",
  contact_phone: "",
  password: ""
});

/** 新密码留空表示不修改，填写时必须 8-20 位 */
const validatePassword = (
  _rule: any,
  value: string,
  callback: (error?: Error) => void
) => {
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
  password: [{ validator: validatePassword, trigger: "blur" }]
};

/** 获取当前登录账号信息（复用 user/info 接口） */
const fetchProfile = async () => {
  loading.value = true;
  try {
    const res = await getUserInfo();
    if (res.code === 200) {
      extraData.id = res.data.id;
      extraData.role_id = res.data.role_id ?? 0;
      extraData.status = res.data.status ?? 1;
      formData.shop_name = res.data.shop_name ?? "";
      formData.username = res.data.username ?? "";
      formData.contact_phone = res.data.contact_phone ?? "";
    }
  } catch (error) {
    console.error("获取个人信息失败:", error);
  } finally {
    loading.value = false;
  }
};

/** 保存个人信息（复用员工编辑接口） */
const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  const payload: StaffPayload = {
    username: formData.username.trim(),
    contact_phone: formData.contact_phone.trim(),
    role_id: extraData.role_id,
    status: extraData.status
  };
  // 未填写新密码时不提交该字段，后端保持原密码不变
  if (formData.password) {
    payload.password = formData.password;
  }

  saving.value = true;
  try {
    const res = await updateStaff(extraData.id, payload);
    if (res.code === 200) {
      ElMessage.success(res.msg || "保存成功");
      formData.password = "";
      // 同步刷新登录者缓存信息
      await userStore.getUserInfo().catch(() => {});
    } else {
      ElMessage.error(res.msg || "保存失败");
    }
  } catch (error) {
    console.error("保存个人信息失败:", error);
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  fetchProfile();
});
</script>
