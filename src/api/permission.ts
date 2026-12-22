import { http } from "@/utils/http";
import { Timestamped } from "./types/common";

/** 权限类型：1=菜单/目录  2=按钮/权限点 */
export type PermissionType = 1 | 2;

/** 归属端（Spatie guard_name）：sanctum=系统权限  shop=店铺权限 */
export type PermissionGuard = "sanctum" | "shop";

/** 权限项数据结构 */
export type Permission = {
  id: number;
  key: string;
  name: string;
  path: string;
  icon: string;
  /** 1=菜单/目录  2=按钮/权限点 */
  type: PermissionType;
  /** 归属端 guard_name：sanctum=系统权限 shop=店铺权限 */
  guard_name: PermissionGuard;
  sort: number;
  remark: string;
  parent_id: number;
  children: Permission[];
} & Timestamped;

/** 获取权限列表：商家端固定返回 shop 归属端的权限树 */
export const getPermissions = () => {
  return http.request<ApiResponse<Permission[]>>("get", "/shop/v1/role/permissions");
};
