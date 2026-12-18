import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { productService } from '@/services/product.service';
import { getApiErrorMessage } from '@/lib/axios';
import type { CreateProductRequest, UpdateProductRequest } from '@/types/product';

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

export function useUpdateProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateProductRequest }) => productService.update(id, data),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
      toast.success(`Đã cập nhật sản phẩm "${product.name}".`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật sản phẩm.'));
    },
  });
}

export function useDeleteProductMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => productService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCT_QUERY_KEYS.all });
      toast.success('Đã xóa sản phẩm thành công.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể xóa sản phẩm.'));
    },
  });
}
