import { apiClient } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { CreateInvoiceRequest, Invoice } from '@/types/invoice';

const INVOICE_HISTORY_KEY = 'einvoice_local_history';

export const invoiceLocalStore = {
  getAll(): Invoice[] {
    try {
      const raw = localStorage.getItem(INVOICE_HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as Invoice[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveAll(invoices: Invoice[]): void {
    localStorage.setItem(INVOICE_HISTORY_KEY, JSON.stringify(invoices));
  },

  add(invoice: Invoice): Invoice[] {
    const current = this.getAll();
    const updated = [invoice, ...current.filter((item) => item.id !== invoice.id)];
    this.saveAll(updated);
    return updated;
  },

  markAsSent(invoiceId: string): Invoice[] {
    const current = this.getAll();
    const updated = current.map((item) =>
      item.id === invoiceId
        ? { ...item, status: 'sent' as const, updatedAt: new Date().toISOString() }
        : item,
    );
    this.saveAll(updated);
    return updated;
  },
};

export const invoiceService = {
  async create(payload: CreateInvoiceRequest): Promise<Invoice> {
    const response = await apiClient.post<ApiResponse<Invoice>>('/invoice', payload);
    return response.data.data;
  },

  async sendById(id: string): Promise<string> {
    const response = await apiClient.post<ApiResponse<string>>(`/invoice/${id}/send`);
    return response.data.data;
  },
};
