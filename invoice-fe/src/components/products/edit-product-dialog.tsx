import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useUpdateProductMutation } from '@/hooks/use-products';
import type { Product } from '@/types/product';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const editProductSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm'),
  sku: z.string().trim().min(1, 'Vui lòng nhập mã SKU'),
  unit: z.string().trim().min(1, 'Vui lòng nhập đơn vị tính'),
  price: z.number({ invalid_type_error: 'Vui lòng nhập số hợp lệ' }).min(0, 'Đơn giá phải >= 0'),
  vatRate: z.number({ invalid_type_error: 'Vui lòng nhập số hợp lệ' }).min(0, 'VAT >= 0').max(100, 'VAT <= 100%'),
  description: z.string().trim().optional(),
});

type EditProductFormValues = z.infer<typeof editProductSchema>;

interface EditProductDialogProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditProductDialog({ product, open, onOpenChange }: EditProductDialogProps) {
  const updateProduct = useUpdateProductMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditProductFormValues>({
    resolver: zodResolver(editProductSchema),
  });

  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        sku: product.sku,
        unit: product.unit,
        price: Number(product.price),
        vatRate: Number(product.vatRate),
        description: product.description ?? '',
      });
    }
  }, [product, reset]);

  const onSubmit = async (values: EditProductFormValues) => {
    if (!product) return;
    await updateProduct.mutateAsync({
      id: product.id,
      data: {
        name: values.name,
        sku: values.sku,
        unit: values.unit,
        price: values.price,
        vatRate: values.vatRate,
        description: values.description || undefined,
      },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Chỉnh sửa sản phẩm</DialogTitle>
          <DialogDescription>Cập nhật thông tin cho sản phẩm #{product?.id}.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-product-name">Tên sản phẩm *</Label>
              <Input id="edit-product-name" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-product-sku">Mã SKU *</Label>
              <Input id="edit-product-sku" {...register('sku')} />
              {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-product-unit">Đơn vị *</Label>
              <Input id="edit-product-unit" {...register('unit')} />
              {errors.unit && <p className="text-xs text-destructive">{errors.unit.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-product-price">Đơn giá (USD) *</Label>
              <Input id="edit-product-price" type="number" step="0.01" min="0" {...register('price', { valueAsNumber: true })} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-product-vat">Thuế VAT (%) *</Label>
              <Input id="edit-product-vat" type="number" step="0.1" min="0" max="100" {...register('vatRate', { valueAsNumber: true })} />
              {errors.vatRate && <p className="text-xs text-destructive">{errors.vatRate.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-product-description">Mô tả</Label>
            <Textarea id="edit-product-description" {...register('description')} />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={updateProduct.isPending}>
              {updateProduct.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Cập nhật
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
