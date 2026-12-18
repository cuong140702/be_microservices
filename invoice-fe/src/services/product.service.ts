import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { CreateProductRequest, Product, UpdateProductRequest } from '@/types/product';

export const productService = {
  async getList(): Promise<Product[]> {
    const response = await apiClient.get<ApiResponse<Product[]>>('/product');
    return response.data.data ?? [];
  },

  async getById(id: number): Promise<Product> {
    const response = await apiClient.get<ApiResponse<Product>>(`/product/${id}`);
    return response.data.data;
  },

  async create(payload: CreateProductRequest): Promise<Product> {
    const response = await apiClient.post<ApiResponse<Product>>('/product', payload);
    return response.data.data;
  },

  async update(id: number, payload: UpdateProductRequest): Promise<Product> {
    const response = await apiClient.patch<ApiResponse<Product>>(`/product/${id}`, payload);
    return response.data.data;
  },

  async delete(id: number): Promise<string> {
    const response = await apiClient.delete<ApiResponse<string>>(`/product/${id}`);
    return response.data.data;
  },
};
