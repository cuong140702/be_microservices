import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, Plus, Send, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import {
  useCreateInvoiceMutation,
  useInvoiceByIdQuery,
  useSendInvoiceMutation,
  useUpdateInvoiceMutation,
} from '@/hooks/use-invoices';
import { useProductsQuery } from '@/hooks/use-products';
import { formatCurrency } from '@/lib/format';
import type { Invoice } from '@/types/invoice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

const invoiceItemSchema = z.object({
  productId: z.string().trim().min(1, 'Chọn sản phẩm'),
  name: z.string().trim().min(1, 'Nhập tên sản phẩm'),
  quantity: z.number({ invalid_type_error: 'Nhập số' }).min(1, 'SL >= 1'),
  unitPrice: z.number({ invalid_type_error: 'Nhập số' }).min(0, 'Giá >= 0'),
  vatRate: z.number({ invalid_type_error: 'Nhập số' }).min(0, 'VAT >= 0').max(100, 'VAT <= 100'),
});

const createInvoiceSchema = z.object({
  client: z.object({
    name: z.string().trim().min(1, 'Vui lòng nhập tên khách hàng'),
    email: z.string().trim().email('Email khách hàng không hợp lệ'),
    address: z.string().trim().min(1, 'Vui lòng nhập địa chỉ khách hàng'),
  }),
  items: z.array(invoiceItemSchema).min(1, 'Cần ít nhất 1 sản phẩm'),
});

type CreateInvoiceFormValues = z.infer<typeof createInvoiceSchema>;

export function CreateInvoicePage() {
  const { id: editInvoiceId } = useParams<{ id: string }>();
  const isEditMode = Boolean(editInvoiceId);
  const location = useLocation();
  const duplicateFrom = (location.state as { duplicateFrom?: Invoice } | null)?.duplicateFrom;

  const navigate = useNavigate();
  const { data: products = [], isLoading: isLoadingProducts } = useProductsQuery();
  const { data: editingInvoice, isLoading: isLoadingInvoice } = useInvoiceByIdQuery(editInvoiceId);

  const createInvoice = useCreateInvoiceMutation();
  const updateInvoice = useUpdateInvoiceMutation();
  const sendInvoice = useSendInvoiceMutation();
  const [createdInvoice, setCreatedInvoice] = useState<Invoice | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<CreateInvoiceFormValues>({
    resolver: zodResolver(createInvoiceSchema),
    defaultValues: {
      client: {
        name: '',
        email: '',
        address: '',
      },
      items: [
        {
          productId: '',
          name: '',
          quantity: 1,
          unitPrice: 0,
          vatRate: 10,
        },
      ],
    },
  });

  useEffect(() => {
    const source = isEditMode ? editingInvoice : duplicateFrom;
    if (source) {
      reset({
        client: {
          name: source.client.name,
          email: source.client.email,
          address: source.client.address,
        },
        items: source.items.map((item) => ({
          productId: String(item.productId),
          name: item.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          vatRate: Number(item.vatRate),
        })),
      });
    }
  }, [isEditMode, editingInvoice, duplicateFrom, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = watch('items');

  const summary = watchedItems.reduce(
    (acc, item) => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.unitPrice) || 0;
      const vatRate = Number(item.vatRate) || 0;
      const subtotal = qty * price;
      const vat = subtotal * (vatRate / 100);
      return {
        subtotal: acc.subtotal + subtotal,
        vat: acc.vat + vat,
        total: acc.total + subtotal + vat,
      };
    },
    { subtotal: 0, vat: 0, total: 0 },
  );

  const handleSelectProduct = (index: number, productId: string) => {
    const product = products.find((p) => String(p.id) === productId);
    if (!product) return;
    setValue(`items.${index}.productId`, String(product.id), { shouldValidate: true });
    setValue(`items.${index}.name`, product.name, { shouldValidate: true });
    setValue(`items.${index}.unitPrice`, Number(product.price), { shouldValidate: true });
    setValue(`items.${index}.vatRate`, Number(product.vatRate), { shouldValidate: true });
  };

  const onSubmit = async (values: CreateInvoiceFormValues) => {
    const payload = {
      client: values.client,
      items: values.items.map((item) => {
        const subtotal = item.quantity * item.unitPrice;
        const total = Number((subtotal + subtotal * (item.vatRate / 100)).toFixed(2));
        return {
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
          total,
        };
      }),
    };

    if (isEditMode && editInvoiceId) {
      await updateInvoice.mutateAsync({ id: editInvoiceId, data: payload });
      navigate('/invoices');
      return;
    }

    const invoice = await createInvoice.mutateAsync(payload);
    setCreatedInvoice(invoice);
  };

  const handleSendNow = async () => {
    if (!createdInvoice) return;
    await sendInvoice.mutateAsync(createdInvoice.id || createdInvoice._id || '');
    navigate('/invoices');
  };

  if (isEditMode && isLoadingInvoice) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (createdInvoice) {
    const createdId = createdInvoice.id || createdInvoice._id || '';
    return (
      <div className="max-w-xl mx-auto space-y-6 py-6">
        <Card>
          <CardHeader>
            <CardTitle>Tạo hóa đơn thành công!</CardTitle>
            <CardDescription>
              Hóa đơn <span className="font-mono font-semibold text-foreground">#{createdId}</span> đã được lưu với
              trạng thái <strong>created</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Khách hàng:</span>
              <span className="font-medium">{createdInvoice.client.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email nhận hóa đơn:</span>
              <span className="font-medium">{createdInvoice.client.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tổng thanh toán:</span>
              <span className="font-bold text-base">{formatCurrency(createdInvoice.totalAmount)}</span>
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-2 justify-end">
            <Button variant="outline" onClick={() => navigate('/invoices')}>
              Về danh sách hóa đơn
            </Button>
            <Button onClick={handleSendNow} disabled={sendInvoice.isPending}>
              {sendInvoice.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Gửi hóa đơn ngay (PDF + Email)
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const isSubmitting = createInvoice.isPending || updateInvoice.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/invoices">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditMode
              ? `Chỉnh sửa hóa đơn #${editInvoiceId?.slice(-8)}`
              : duplicateFrom
                ? 'Nhân bản hóa đơn'
                : 'Tạo hóa đơn mới'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEditMode
              ? 'Cập nhật thông tin hóa đơn đang ở trạng thái bản nháp (created).'
              : 'Nhập thông tin khách hàng và chọn sản phẩm cho hóa đơn.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Client Info */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin khách hàng</CardTitle>
            <CardDescription>Email này sẽ nhận file PDF hóa đơn và đường dẫn thanh toán Stripe.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="client-name">Tên khách hàng *</Label>
              <Input id="client-name" placeholder="VD: Công ty TNHH ABC" {...register('client.name')} />
              {errors.client?.name && <p className="text-xs text-destructive">{errors.client.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="client-email">Email khách hàng *</Label>
              <Input id="client-email" type="email" placeholder="client@example.com" {...register('client.email')} />
              {errors.client?.email && <p className="text-xs text-destructive">{errors.client.email.message}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="client-address">Địa chỉ *</Label>
              <Input id="client-address" placeholder="123 Nguyễn Huệ, Quận 1, TP.HCM" {...register('client.address')} />
              {errors.client?.address && <p className="text-xs text-destructive">{errors.client.address.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Chi tiết sản phẩm / dịch vụ</CardTitle>
              <CardDescription>Chọn từ danh mục sản phẩm để tự động điền giá và thuế suất VAT.</CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                append({
                  productId: '',
                  name: '',
                  quantity: 1,
                  unitPrice: 0,
                  vatRate: 10,
                })
              }
            >
              <Plus className="h-4 w-4" />
              Thêm dòng
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            {fields.map((field, index) => {
              const row = watchedItems[index];
              const rowSubtotal = (Number(row?.quantity) || 0) * (Number(row?.unitPrice) || 0);
              const rowTotal = rowSubtotal + rowSubtotal * ((Number(row?.vatRate) || 0) / 100);
              const itemErrors = errors.items?.[index];

              return (
                <div key={field.id} className="rounded-lg border p-4 space-y-3 bg-muted/20">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Dòng #{index + 1}
                    </span>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive h-7 px-2"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Xóa
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-4 space-y-1.5">
                      <Label>Chọn sản phẩm *</Label>
                      <Controller
                        control={control}
                        name={`items.${index}.productId`}
                        render={({ field: selectField }) => (
                          <Select
                            value={selectField.value}
                            onValueChange={(val) => handleSelectProduct(index, val)}
                            disabled={isLoadingProducts}
                          >
                            <SelectTrigger>
                              <SelectValue
                                placeholder={isLoadingProducts ? 'Đang tải sản phẩm...' : 'Chọn sản phẩm'}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map((product) => (
                                <SelectItem key={product.id} value={String(product.id)}>
                                  {product.name} ({product.sku}) - {formatCurrency(product.price)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {itemErrors?.productId && (
                        <p className="text-xs text-destructive">{itemErrors.productId.message}</p>
                      )}
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <Label>Tên hiển thị *</Label>
                      <Input placeholder="Tên sản phẩm" {...register(`items.${index}.name`)} />
                      {itemErrors?.name && <p className="text-xs text-destructive">{itemErrors.name.message}</p>}
                    </div>

                    <div className="md:col-span-1 space-y-1.5">
                      <Label>SL *</Label>
                      <Input type="number" min="1" step="1" {...register(`items.${index}.quantity`, { valueAsNumber: true })} />
                      {itemErrors?.quantity && (
                        <p className="text-xs text-destructive">{itemErrors.quantity.message}</p>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <Label>Đơn giá (USD) *</Label>
                      <Input type="number" min="0" step="0.01" {...register(`items.${index}.unitPrice`, { valueAsNumber: true })} />
                      {itemErrors?.unitPrice && (
                        <p className="text-xs text-destructive">{itemErrors.unitPrice.message}</p>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-1.5">
                      <Label>VAT (%) *</Label>
                      <Input type="number" min="0" max="100" step="0.1" {...register(`items.${index}.vatRate`, { valueAsNumber: true })} />
                      {itemErrors?.vatRate && <p className="text-xs text-destructive">{itemErrors.vatRate.message}</p>}
                    </div>
                  </div>

                  <div className="flex justify-end text-sm">
                    <span className="text-muted-foreground mr-2">Thành tiền (gồm VAT):</span>
                    <span className="font-semibold">{formatCurrency(rowTotal)}</span>
                  </div>
                </div>
              );
            })}

            {errors.items?.root && <p className="text-xs text-destructive">{errors.items.root.message}</p>}

            <Separator />

            <div className="flex flex-col items-end space-y-1.5 text-sm">
              <div className="flex w-full max-w-xs justify-between text-muted-foreground">
                <span>Tạm tính:</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="flex w-full max-w-xs justify-between text-muted-foreground">
                <span>Tổng thuế VAT:</span>
                <span>{formatCurrency(summary.vat)}</span>
              </div>
              <div className="flex w-full max-w-xs justify-between text-lg font-bold text-foreground pt-1">
                <span>Tổng thanh toán:</span>
                <span>{formatCurrency(summary.total)}</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => navigate('/invoices')}>
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditMode ? 'Lưu thay đổi' : 'Tạo hóa đơn'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
