import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type {
  CreateInvoiceRequest,
  Invoice,
  InvoiceQueryParams,
  SagaInstance,
  UpdateInvoiceRequest,
} from '@/types/invoice';

export const invoiceService = {
  async getAll(params?: InvoiceQueryParams): Promise<Invoice[]> {
    const response = await apiClient.get<ApiResponse<Invoice[]>>('/invoice', {
      params: {
        status: params?.status || undefined,
        search: params?.search?.trim() || undefined,
      },
    });
    return response.data.data ?? [];
  },

  async getById(id: string): Promise<Invoice> {
    const response = await apiClient.get<ApiResponse<Invoice>>(`/invoice/${id}`);
    return response.data.data;
  },

  async getSagas(id: string): Promise<SagaInstance[]> {
    const response = await apiClient.get<ApiResponse<SagaInstance[]>>(`/invoice/${id}/sagas`);
    return response.data.data ?? [];
  },

  async create(payload: CreateInvoiceRequest): Promise<Invoice> {
    const response = await apiClient.post<ApiResponse<Invoice>>('/invoice', payload);
    return response.data.data;
  },

  async update(id: string, payload: UpdateInvoiceRequest): Promise<Invoice> {
    const response = await apiClient.patch<ApiResponse<Invoice>>(`/invoice/${id}`, payload);
    return response.data.data;
  },

  async delete(id: string): Promise<string> {
    const response = await apiClient.delete<ApiResponse<string>>(`/invoice/${id}`);
    return response.data.data;
  },

  async sendById(id: string): Promise<string> {
    const response = await apiClient.post<ApiResponse<string>>(`/invoice/${id}/send`);
    return response.data.data;
  },
};
