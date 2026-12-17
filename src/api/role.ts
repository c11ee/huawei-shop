import { http } from "@/utils/http";
import type { Timestamped } from "./types/common";

/** 角色状态：0=禁用 1=启用 */
export type RoleStatus = 0 | 1;

/** 角色数据结构 */
export type Role = {
  id: number;
  name: string;
  description: string;
  status: RoleStatus;
  permission_ids: number[];
} & Timestamped;

/** 获取角色列表（keyword 可选，后端模糊搜索 name / description） */
export const getRoles = (
  params: ListParams<{ keyword: string; shop_id?: number }>
) => {
  if (params.keyword?.trim()) {
    params.keyword = params.keyword.trim();
  }
  return http.request<PageData<Role[]>>("get", "/shop/v1/role", {
    params
  });
};

/** 添加角色 */
export const createRole = (data: object) => {
  return http.request<ApiResponse<[]>>("post", "/shop/v1/role", { data });
};

/** 更新角色 */
export const updateRole = (id: number, data: object) => {
  return http.request<ApiResponse<[]>>("put", `/shop/v1/role/${id}`, { data });
};

/** 删除角色 */
export const deleteRole = (id: number) => {
  return http.request<ApiResponse<null>>("delete", "/shop/v1/role", {
    data: { ids: String(id) }
  });
};
