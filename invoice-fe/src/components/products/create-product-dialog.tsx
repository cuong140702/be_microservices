import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateProductMutation } from '@/hooks/use-products';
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

const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm'),
  sku: z.string().trim().min(1, 'Vui lòng nhập mã SKU'),
  unit: z.string().trim().min(1, 'Vui lòng nhập đơn vị tính'),
  price: z.number({ invalid_type_error: 'Vui lòng nhập số hợp lệ' }).min(0, 'Đơn giá phải >= 0'),
  vatRate: z.number({ invalid_type_error: 'Vui lòng nhập số hợp lệ' }).min(0, 'VAT phải >= 0').max(100, 'VAT tối đa 100%'),
  description: z.string().trim().optional(),
});

type CreateProductFormValues = z.infer<typeof createProductSchema>;

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateProductDialog({ open, onOpenChange }: CreateProductDialogProps) {
  const createProduct = useCreateProductMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: {
      name: '',
      sku: '',
      unit: 'cái',
      price: 0,
      vatRate: 10,
      description: '',
    },
  });

  const onSubmit = async (values: CreateProductFormValues) => {
    await createProduct.mutateAsync({
      name: values.name,
      sku: values.sku,
      unit: values.unit,
      price: values.price,
      vatRate: values.vatRate,
      description: values.description || undefined,
    });
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Thêm sản phẩm mới</DialogTitle>
          <DialogDescription>Nhập thông tin sản phẩm để sử dụng khi tạo hóa đơn điện tử.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="product-name">Tên sản phẩm *</Label>
              <Input id="product-name" placeholder="VD: Dịch vụ tư vấn IT" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-sku">Mã SKU *</Label>
              <Input id="product-sku" placeholder="VD: SVC-001" {...register('sku')} />
              {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="product-unit">Đơn vị *</Label>
              <Input id="product-unit" placeholder="VD: giờ, cái, gói" {...register('unit')} />
              {errors.unit && <p className="text-xs text-destructive">{errors.unit.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-price">Đơn giá (USD) *</Label>
              <Input id="product-price" type="number" step="0.01" min="0" {...register('price', { valueAsNumber: true })} />
              {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="product-vat">Thuế VAT (%) *</Label>
              <Input id="product-vat" type="number" step="0.1" min="0" max="100" {...register('vatRate', { valueAsNumber: true })} />
              {errors.vatRate && <p className="text-xs text-destructive">{errors.vatRate.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="product-description">Mô tả</Label>
            <Textarea
              id="product-description"
              placeholder="Mô tả chi tiết sản phẩm hoặc dịch vụ (không bắt buộc)"
              {...register('description')}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={createProduct.isPending}>
              {createProduct.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Lưu sản phẩm
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
