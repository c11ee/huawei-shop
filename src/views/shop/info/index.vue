<template>
  <div class="h-full w-full flex flex-col gap-y-3">
    <el-card shadow="never">
      <div class="card-header flex items-center justify-between">
        <span class="text-lg font-bold">店铺信息</span>
      </div>
    </el-card>

    <el-card
      v-loading="loading"
      shadow="never"
      class="flex-1 min-h-0 overflow-y-auto"
    >
      <!-- 店铺被封禁时优先展示封禁信息 -->
      <el-alert
        v-if="shopStatus === 2"
        title="店铺已被封禁"
        type="error"
        :closable="false"
        show-icon
        class="!mb-4 max-w-[600px]"
      >
        <div class="text-sm leading-6">
          <div>封禁原因：{{ banInfo.ban_reason || "-" }}</div>
          <div>封禁时间：{{ banInfo.banned_at || "-" }}</div>
        </div>
      </el-alert>

      <!-- 没有 shop.update 权限时仅可查看，不能编辑 -->
      <el-alert
        v-if="!canEdit"
        title="当前账号没有编辑权限，仅可查看店铺信息"
        type="info"
        :closable="false"
        show-icon
        class="!mb-4 max-w-[600px]"
      />

      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="100px"
        label-position="right"
        class="max-w-[600px]"
        :disabled="!canEdit"
      >
        <el-form-item label="店铺Logo" prop="shop_logo">
          <XAttachmentPicker
            v-model="formData.shop_logo"
            title="选择店铺Logo"
            :size="96"
            @update:model-value="formRef?.clearValidate('shop_logo')"
          />
        </el-form-item>

        <el-form-item label="店铺名称" prop="shop_name">
          <el-input
            v-model="formData.shop_name"
            placeholder="请输入店铺名称"
            maxlength="128"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="店铺简介" prop="shop_intro">
          <el-input
            v-model="formData.shop_intro"
            type="textarea"
            :rows="3"
            placeholder="请输入店铺简介"
            maxlength="255"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="formData.region"
            :props="cascaderProps"
            placeholder="请选择省/市/区县，乡镇街道可不选"
            clearable
            class="w-full"
          />
        </el-form-item>

        <el-form-item label="详细地址" prop="address">
          <el-input
            v-model="formData.address"
            placeholder="请输入详细地址"
            maxlength="255"
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="contact_phone">
          <el-input
            v-model="formData.contact_phone"
            placeholder="请输入店铺联系电话"
            maxlength="11"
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
import type { CascaderProps, FormInstance, FormRules } from "element-plus";
import XAttachmentPicker from "@/components/XAttachmentPicker/index.vue";
import {
  getAreaOptions,
  getShopInfo,
  updateShopInfo,
  type AreaOption,
  type ShopInfoPayload
} from "@/api/shop";
import { useUserStoreHook } from "@/store/modules/user";
import { hasPerms } from "@/utils/auth.js";

defineOptions({ name: "ShopInfo" });

// 手机号正则：1 开头 + 3-9 第二位 + 9 位数字
const PHONE_REGEX = /^1[3-9]\d{9}$/;

const userStore = useUserStoreHook();
const formRef = ref<FormInstance>();
const loading = ref(false);
const saving = ref(false);

// 是否可编辑：沿用店铺编辑接口的 shop.update 权限判断
const canEdit = computed(() => hasPerms("shop.update"));

// 店铺状态与封禁信息（status=2 封禁时展示）
const shopStatus = ref<0 | 1 | 2>(1);
const banInfo = reactive({
  ban_reason: "",
  banned_at: ""
});

const formData = reactive({
  shop_name: "",
  shop_intro: "",
  shop_logo: "",
  // 级联选中路径：[省, 市, 区县, 乡镇街道]；省市区必选，乡镇街道可不选
  region: [] as number[],
  address: "",
  contact_phone: ""
});

const rules: FormRules = {
  shop_logo: [{ required: true, message: "请上传店铺Logo", trigger: "change" }],
  shop_name: [
    { required: true, message: "请输入店铺名称", trigger: "blur" },
    { max: 128, message: "店铺名称不能超过128个字符", trigger: "blur" }
  ],
  shop_intro: [
    { required: true, message: "请输入店铺简介", trigger: "blur" },
    { max: 255, message: "店铺简介不能超过255个字符", trigger: "blur" }
  ],
  region: [
    {
      type: "array",
      required: true,
      min: 3,
      message: "请选择所在省市区县",
      trigger: "change"
    }
  ],
  address: [
    { required: true, message: "请输入详细地址", trigger: "blur" },
    { max: 255, message: "详细地址不能超过255个字符", trigger: "blur" }
  ],
  contact_phone: [
    { required: true, message: "请输入店铺联系电话", trigger: "blur" },
    { pattern: PHONE_REGEX, message: "请输入正确的手机号", trigger: "blur" }
  ]
};

// 地区级联懒加载：省 → 市 → 区县 → 乡镇街道
const cascaderProps: CascaderProps = {
  lazy: true,
  value: "id",
  label: "name",
  // 允许选择任意层级，满足乡镇街道可不选的需求
  checkStrictly: true,
  async lazyLoad(node, resolve) {
    const parentId = node.level === 0 ? 0 : (node.data as AreaOption).id;
    try {
      const res = await getAreaOptions(parentId);
      const list = res.code === 200 ? (res.data ?? []) : [];
      // 区县的下一级（乡镇/街道）为叶子节点
      const leaf = node.level >= 3;
      resolve(list.map(item => ({ ...item, leaf })));
    } catch {
      resolve([]);
    }
  }
};

/** 加载当前账号所属店铺信息并回显表单 */
const fetchShopInfo = async () => {
  try {
    const res = await getShopInfo();
    if (res.code !== 200) return;
    const shop = res.data;
    if (!shop) return;

    formData.shop_name = shop.shop_name ?? "";
    formData.shop_intro = shop.shop_intro ?? "";
    formData.shop_logo = shop.shop_logo ?? "";
    // 过滤未设置的地区 id（乡镇街道可为 0），级联选择器会自动按路径懒加载回显
    formData.region = [
      shop.province_id,
      shop.city_id,
      shop.district_id,
      shop.township_id
    ].filter(id => id > 0);
    formData.address = shop.address ?? "";
    formData.contact_phone = shop.contact_phone ?? "";
    shopStatus.value = shop.status ?? 1;
    banInfo.ban_reason = shop.ban_reason ?? "";
    banInfo.banned_at = shop.banned_at ?? "";
  } catch (error) {
    console.error("获取店铺信息失败:", error);
  }
};

/** 保存店铺信息 */
const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  const [provinceId, cityId, districtId, townshipId] = formData.region;
  const payload: ShopInfoPayload = {
    shop_name: formData.shop_name.trim(),
    shop_intro: formData.shop_intro.trim(),
    shop_logo: formData.shop_logo,
    province_id: provinceId,
    city_id: cityId,
    district_id: districtId,
    // 乡镇街道允许不选，提交 0
    township_id: townshipId ?? 0,
    address: formData.address.trim(),
    contact_phone: formData.contact_phone.trim()
  };

  saving.value = true;
  try {
    const res = await updateShopInfo(payload);
    if (res.code === 200) {
      ElMessage.success(res.msg || "保存成功");
      // 同步刷新登录者缓存信息（店铺名称会在导航栏等处展示）
      await userStore.getUserInfo().catch(() => {});
    } else {
      ElMessage.error(res.msg || "保存失败");
    }
  } catch (error) {
    console.error("保存店铺信息失败:", error);
  } finally {
    saving.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    await fetchShopInfo();
  } finally {
    loading.value = false;
  }
});
</script>
