import type { Timestamped } from "./common";

export type TokenResult = {
  /** 短期 token */
  access_token: string;
  /** 长期 token */
  refresh_token: string;
  /** 短期 token的过期时间（时间戳），用于判断是否需要刷新 */
  expires_at: number;
  /** 长期 token的过期时间（时间戳），用于设置 cookie 的存活时间 */
  refresh_expires_at: number;
};

/** 店铺基本信息 */
export type ShopInfo = {
  id: number;
  /** 店铺名称 */
  shop_name: string;
  /** 店铺简介 */
  shop_intro: string;
  /** 店铺 Logo 图片地址 */
  shop_logo: string;
  /** 省份 ID（sys_area） */
  province_id: number;
  /** 城市 ID（sys_area） */
  city_id: number;
  /** 区县 ID（sys_area） */
  district_id: number;
  /** 乡镇/街道 ID（sys_area），无则为 0 */
  township_id: number;
  /** 详细地址 */
  address: string;
  /** 店铺联系电话 */
  contact_phone: string;
  /** 店铺状态：0=禁用 1=正常 2=封禁 */
  status: 0 | 1 | 2;
  /** 封禁原因，未封禁为 null */
  ban_reason: string | null;
  /** 封禁时间，未封禁为 null */
  banned_at: string | null;
};

/** 当前登录的商家账号信息 */
export type UserInfo = {
  id: number;
  user_type: "shop";
  username: string;
  contact_phone: string;
  /** 所属角色 ID，主账号为 0 */
  role_id: number;
  /** 所属店铺 ID */
  shop_id: number | null;
  /** 所属店铺名称 */
  shop_name: string | null;
  /** 店铺 Logo 图片地址 */
  shop_logo: string | null;
  status: 0 | 1;
};

/** 员工（子账号） */
export type ShopStaff = {
  id: number;
  /** 父级账号 ID：NULL 表示主账号 */
  parent_id: number | null;
  /** 所属角色列表（spatie 角色关联，列表接口预加载，无角色时为空数组） */
  roles: {
    id: number;
    name: string;
  }[];
  username: string;
  /** 联系电话，用于重置密码 */
  contact_phone: string;
  status: 0 | 1;
  last_login_at: string | null;
} & Timestamped;

export type Menu = {
  id: number;
  key: string;
  name: string;
  path: string;
  icon: string;
  /** 1菜单 2按钮 */
  type: 1 | 2;
  sort: number;
  remark: string;
  parent_id: number;
  children: Menu[];
} & Timestamped;

/** 关联的用户信息（创建人 / 更新人） */
export type Operator = {
  id: number;
  username: string;
  nickname?: string;
  avatar?: string;
};

/** 表单页保存提示类型 */
export interface UserPermission {
  button_permissions: string[];
  menu_permissions: Menu[];
}
