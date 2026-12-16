import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { CreateProductRequest, Product } from '@/types/product';

export const productService = {
  async getList(): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>('/product');
    return response.data.data ?? [];
  },

  async create(payload: CreateProductRequest): Promise<Product> {
    const response = await apiClient.post<ApiResponse<Product>>('/product', payload);
    return response.data.data;
  },
};
