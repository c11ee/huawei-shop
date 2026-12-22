import { http } from "@/utils/http";
import type { Timestamped } from "./types/common";

/** 品牌状态：0=禁用 1=启用 */
export type BrandStatus = 0 | 1;

/** 品牌数据结构 */
export type Brand = {
  id: number;
  /** 品牌名称 */
  name: string;
  /** 品牌 logo */
  logo: string;
  /** 状态：0=禁用 1=启用 */
  status: BrandStatus;
  /** 排序值，越小越靠前 */
  sort: number;
} & Timestamped;

/** 获取品牌列表（分页） */
export const getBrands = (params: { page?: number; limit?: number }) => {
  return http.request<PageData<Brand[]>>("get", "/shop/v1/brand", {
    params
  });
};
