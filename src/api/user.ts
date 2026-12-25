import { http } from "@/utils/http";
import { formatToken } from "@/utils/auth";
import type {
  ShopStaff,
  UserPermission,
  TokenResult,
  UserInfo
} from "./types/user";
export * from "./types/user";

/** 登录 */
export const getLogin = (data?: object) => {
  return http.request<ApiResponse<TokenResult>>("post", "/shop/v1/login", { data });
};

/** 退出登录 */
export const logout = () => {
  return http.request<ApiResponse<[]>>("post", "/shop/v1/logout");
};

/** 刷新`token`（`Authorization` 中携带 `refresh_token`） */
export const refreshTokenApi = (refreshToken: string) => {
  return http.request<ApiResponse<TokenResult>>("post", "/shop/v1/refresh-token", {
    headers: {
      Authorization: formatToken(refreshToken)
    }
  });
};

/** 当前登录账号信息 */
export const getUserInfo = () => {
  return http.request<ApiResponse<UserInfo>>("get", "/shop/v1/user/info");
};

/** 当前登录账号权限 */
export const getUserPermissions = () => {
  return http.request<ApiResponse<UserPermission>>("get", "/shop/v1/user/permissions");
};

// ─── 员工（子账号）─────────────────────────────────────────────────────

/** 获取员工列表 */
export const getStaffs = (params: { page: number; limit: number }) => {
  return http.request<PageData<ShopStaff[]>>("get", "/shop/v1/user", {
    params
  });
};

/** 批量更新员工状态 */
export const updateStaffStatus = (ids: string, status: 0 | 1) => {
  return http.request<ApiResponse<[]>>("put", "/shop/v1/user/status", {
    data: { ids, status }
  });
};

/** 员工新增/修改请求数据 */
export type StaffPayload = {
  username: string;
  contact_phone: string;
  /** 角色 ID 列表，多个用英文逗号分隔，必须都属于当前店铺 */
  role_ids: string;
  /** 登录密码，新增必填，修改时可不传表示不修改 */
  password?: string;
  status: 0 | 1;
};

/** 个人信息修改请求数据 */
export type ProfilePayload = {
  username: string;
  contact_phone: string;
  /** 新密码，不传表示不修改 */
  password?: string;
};

/** 新增员工 */
export const createStaff = (data: StaffPayload) => {
  return http.request<ApiResponse<[]>>("post", "/shop/v1/user", { data });
};

/** 修改员工 */
export const updateStaff = (id: number, data: StaffPayload) => {
  return http.request<ApiResponse<[]>>("put", `/shop/v1/user/${id}`, {
    data
  });
};

/** 修改当前登录账号个人信息 */
export const updateProfile = (data: ProfilePayload) => {
  return http.request<ApiResponse<[]>>("put", "/shop/v1/user/profile", {
    data
  });
};

/** 删除员工 */
export const deleteStaff = (id: number) => {
  return http.request<ApiResponse<[]>>("delete", `/shop/v1/user/${id}`);
};
