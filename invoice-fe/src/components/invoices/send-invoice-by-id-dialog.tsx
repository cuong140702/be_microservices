import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSendInvoiceMutation } from '@/hooks/use-invoices';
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

const sendByIdSchema = z.object({
  invoiceId: z.string().trim().min(1, 'Vui lòng nhập Invoice ID'),
});

type SendByIdFormValues = z.infer<typeof sendByIdSchema>;

interface SendInvoiceByIdDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SendInvoiceByIdDialog({ open, onOpenChange }: SendInvoiceByIdDialogProps) {
  const sendInvoice = useSendInvoiceMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SendByIdFormValues>({
    resolver: zodResolver(sendByIdSchema),
    defaultValues: { invoiceId: '' },
  });

  const onSubmit = async (values: SendByIdFormValues) => {
    await sendInvoice.mutateAsync(values.invoiceId);
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Gửi hóa đơn theo ID</DialogTitle>
          <DialogDescription>
            Nhập MongoDB ID của hóa đơn đang ở trạng thái <code>created</code> để sinh PDF, tạo link Stripe và gửi email.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="send-invoice-id">Invoice ID *</Label>
            <Input
              id="send-invoice-id"
              placeholder="VD: 68a3f2f1b3e811435a8ad004"
              {...register('invoiceId')}
            />
            {errors.invoiceId && <p className="text-xs text-destructive">{errors.invoiceId.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={sendInvoice.isPending}>
              {sendInvoice.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Gửi hóa đơn
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
