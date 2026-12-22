import { http } from "@/utils/http";
import type { ShopInfo } from "./types/user";

/** 地区选项（sys_area） */
export type AreaOption = {
  id: number;
  parent_id: number;
  name: string;
};

/** 编辑店铺信息请求数据 */
export type ShopInfoPayload = Omit<ShopInfo, "id">;

/** 查看当前登录账号所属店铺信息 */
export const getShopInfo = () => {
  return http.request<ApiResponse<ShopInfo>>("get", "/shop/v1/shop");
};

/** 编辑当前登录账号所属店铺信息 */
export const updateShopInfo = (data: ShopInfoPayload) => {
  return http.request<ApiResponse<ShopInfo>>("put", "/shop/v1/shop", { data });
};

/** 获取指定父级下的地区列表（省/市/区县/乡镇，公共接口，上级传 0） */
export const getAreaOptions = (parentId: number) => {
  return http.request<ApiResponse<AreaOption[]>>(
    "get",
    "/api/v1/address/area",
    { params: { parent_id: parentId } }
  );
};
