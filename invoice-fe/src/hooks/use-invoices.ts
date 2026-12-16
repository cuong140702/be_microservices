import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { invoiceLocalStore, invoiceService } from '@/services/invoice.service';
import { getApiErrorMessage } from '@/lib/axios';
import type { CreateInvoiceRequest } from '@/types/invoice';

export const INVOICE_QUERY_KEYS = {
  localHistory: ['invoices', 'local-history'] as const,
};

export function useInvoiceHistoryQuery() {
  return useQuery({
    queryKey: INVOICE_QUERY_KEYS.localHistory,
    queryFn: () => invoiceLocalStore.getAll(),
    staleTime: Infinity,
  });
}

export function useCreateInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateInvoiceRequest) => invoiceService.create(payload),
    onSuccess: (invoice) => {
      const updated = invoiceLocalStore.add(invoice);
      queryClient.setQueryData(INVOICE_QUERY_KEYS.localHistory, updated);
      toast.success(`Đã tạo hóa đơn #${invoice.id} thành công.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể tạo hóa đơn.'));
    },
  });
}

export function useSendInvoiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invoiceId: string) => invoiceService.sendById(invoiceId),
    onSuccess: (_data, invoiceId) => {
      const updated = invoiceLocalStore.markAsSent(invoiceId);
      queryClient.setQueryData(INVOICE_QUERY_KEYS.localHistory, updated);
      toast.success(`Đã gửi hóa đơn #${invoiceId} (PDF + Email + Stripe) thành công!`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể gửi hóa đơn.'));
    },
  });
}
