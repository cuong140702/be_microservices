import { ExternalLink, Mail, MapPin, User } from 'lucide-react';
import type { Invoice, InvoiceStatus } from '@/types/invoice';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface InvoiceDetailDialogProps {
  invoice: Invoice | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const statusMap: Record<InvoiceStatus, { label: string; variant: 'warning' | 'info' | 'success' }> = {
  created: { label: 'Mới tạo', variant: 'warning' },
  sent: { label: 'Đã gửi', variant: 'info' },
  paid: { label: 'Đã thanh toán', variant: 'success' },
};

export function InvoiceDetailDialog({ invoice, open, onOpenChange }: InvoiceDetailDialogProps) {
  if (!invoice) return null;
  const statusInfo = statusMap[invoice.status] ?? { label: invoice.status, variant: 'info' as const };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[680px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle>Chi tiết hóa đơn #{invoice.id}</DialogTitle>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </div>
          <DialogDescription>Tạo lúc {formatDateTime(invoice.createdAt)}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/30 p-4 space-y-2 text-sm">
            <p className="font-semibold text-foreground">Thông tin khách hàng</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 shrink-0" />
                <span>{invoice.client.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <span>{invoice.client.email}</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>{invoice.client.address}</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead className="text-right">SL</TableHead>
                  <TableHead className="text-right">Đơn giá</TableHead>
                  <TableHead className="text-right">VAT</TableHead>
                  <TableHead className="text-right">Thành tiền</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoice.items.map((item, idx) => (
                  <TableRow key={`${item.productId}-${idx}`}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                    <TableCell className="text-right">{item.vatRate}%</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Separator />

          <div className="flex flex-col items-end space-y-1 text-sm">
            <div className="flex w-full max-w-xs justify-between text-muted-foreground">
              <span>Tổng thuế VAT:</span>
              <span>{formatCurrency(invoice.vatAmount)}</span>
            </div>
            <div className="flex w-full max-w-xs justify-between text-base font-bold text-foreground">
              <span>Tổng cộng:</span>
              <span>{formatCurrency(invoice.totalAmount)}</span>
            </div>
          </div>

          {invoice.fileUrl && (
            <div className="flex justify-end">
              <Button variant="outline" size="sm" asChild>
                <a href={invoice.fileUrl} target="_blank" rel="noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  Xem file PDF
                </a>
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
