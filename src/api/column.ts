import { http } from "@/utils/http";

/** 获取列配置 */
export const getColumnsPreference = (key: string) => {
  return http.request<ApiResponse<Column[]>>(
    "get",
    "/admin/v1/common/user-column-preference/" + key
  );
};

/** 设置列配置 */
export const setColumnsPreference = (data: {
  key: string;
  columns: Column[];
}) => {
  return http.request<ApiResponse<[]>>(
    "post",
    "/admin/v1/common/user-column-preference",
    {
      data
    }
  );
};
