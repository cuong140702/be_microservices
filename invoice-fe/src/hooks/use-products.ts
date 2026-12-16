import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { productService } from '@/services/product.service';
import { getApiErrorMessage } from '@/lib/axios';
import type { CreateProductRequest } from '@/types/product';

export const PRODUCT_QUERY_KEYS = {
  all: ['products'] as const,
};

export function useProductsQuery() {
  return useQuery({
    queryKey: PRODUCT_QUERY_KEYS.all,
    queryFn: () => productService.getList(),
  });
}

export function useCreateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateProductRequest) => productService.create(payload),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
      toast.success(`Đã tạo sản phẩm "${product.name}" thành công.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể tạo sản phẩm.'));
    },
  });
}
