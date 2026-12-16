import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { CreateUserRequest, LoginRequest, LoginResponse } from '@/types/auth';

export const authService = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/authorizer/login', payload);
    return response.data.data;
  },

  async register(payload: CreateUserRequest): Promise<string> {
    const response = await apiClient.post<ApiResponse<string>>('/user', payload);
    return response.data.data;
  },
};
