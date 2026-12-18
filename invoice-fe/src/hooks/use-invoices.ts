import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invoiceService } from '@/services/invoice.service';
import { getApiErrorMessage } from '@/lib/axios';
import type { CreateInvoiceRequest, InvoiceQueryParams, UpdateInvoiceRequest } from '@/types/invoice';

export const INVOICE_QUERY_KEYS = {
  all: ['invoices'] as const,
  list: (params?: InvoiceQueryParams) => ['invoices', 'list', params ?? {}] as const,
  detail: (id: string) => ['invoices', 'detail', id] as const,
  sagas: (id: string) => ['invoices', 'sagas', id] as const,
};

export function useInvoicesQuery(params?: InvoiceQueryParams) {
  return useQuery({
    queryKey: INVOICE_QUERY_KEYS.list(params),
    queryFn: () => invoiceService.getAll(params),
    refetchInterval: 15_000,
  });
}

export function useInvoiceByIdQuery(id: string | undefined) {
  return useQuery({
    queryKey: INVOICE_QUERY_KEYS.detail(id ?? ''),
    queryFn: () => invoiceService.getById(id!),
    enabled: Boolean(id),
  });
}

export function useInvoiceSagasQuery(id: string | undefined) {
  return useQuery({
    queryKey: INVOICE_QUERY_KEYS.sagas(id ?? ''),
    queryFn: () => invoiceService.getSagas(id!),
    enabled: Boolean(id),
  });
}

export function useCreateInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInvoiceRequest) => invoiceService.create(payload),
    onSuccess: (invoice) => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEYS.all });
      toast.success(`Đã tạo hóa đơn #${invoice.id} thành công.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể tạo hóa đơn.'));
    },
  });
}

export function useUpdateInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvoiceRequest }) => invoiceService.update(id, data),
    onSuccess: (invoice) => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEYS.all });
      toast.success(`Đã cập nhật hóa đơn #${invoice.id}.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật hóa đơn.'));
    },
  });
}

export function useDeleteInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => invoiceService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEYS.all });
      toast.success('Đã xóa hóa đơn thành công.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể xóa hóa đơn.'));
    },
  });
}

export function useSendInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => invoiceService.sendById(invoiceId),
    onSuccess: (_data, invoiceId) => {
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: INVOICE_QUERY_KEYS.sagas(invoiceId) });
      toast.success(`Đã gửi hóa đơn #${invoiceId} (PDF + Email + Stripe) thành công!`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể gửi hóa đơn.'));
    },
  });
}
