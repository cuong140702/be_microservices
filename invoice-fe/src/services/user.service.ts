import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { CurrentUserMe, RoleItem, UserItem } from '@/types/user';

export const userService = {
  async getMe(): Promise<CurrentUserMe> {
    const response = await apiClient.get<ApiResponse<CurrentUserMe>>('/user/me');
    return response.data.data;
  },

  async getAllUsers(): Promise<UserItem[]> {
    const response = await apiClient.get<ApiResponse<UserItem[]>>('/user');
    return response.data.data ?? [];
  },

  async updateUserRoles(id: string, roles: string[]): Promise<UserItem> {
    const response = await apiClient.patch<ApiResponse<UserItem>>(`/user/${id}/roles`, { roles });
    return response.data.data;
  },

  async getAllRoles(): Promise<RoleItem[]> {
    const response = await apiClient.get<ApiResponse<RoleItem[]>>('/role');
    return response.data.data ?? [];
  },
};
