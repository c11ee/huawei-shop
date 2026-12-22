import { http } from "@/utils/http";
import type { Timestamped } from "./types/common";

/** 分类状态：0=禁用 1=启用 */
export type CategoryStatus = 0 | 1;

/** 是否在首页展示：0=否 1=是 */
export type CategoryIsHome = 0 | 1;

/** 分类数据结构 */
export type Category = {
  id: number;
  /** 分类名称 */
  category_name: string;
  /** 父分类ID，0 表示顶级分类 */
  parent_id: number;
  /** 分类图标 */
  icon: string;
  /** 状态：0=禁用 1=启用 */
  status: CategoryStatus;
  /** 是否在首页展示：0=否 1=是 */
  is_home: CategoryIsHome;
  /** 排序值，越小越靠前 */
  sort: number;
  children?: Category[];
} & Timestamped;

/** 获取分类列表（树形，不分页） */
export const getCategories = () => {
  return http.request<ApiResponse<Category[]>>("get", "/shop/v1/category");
};
