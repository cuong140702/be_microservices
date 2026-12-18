import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  RotateCcw,
  User,
  Workflow,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { useInvoiceSagasQuery } from '@/hooks/use-invoices';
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
import { Skeleton } from '@/components/ui/skeleton';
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

function renderStepIcon(status: string) {
  switch (status) {
    case 'COMPLETED':
      return <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />;
    case 'FAILED':
      return <XCircle className="h-4 w-4 text-destructive shrink-0" />;
    case 'COMPENSATED':
    case 'COMPENSATING':
      return <RotateCcw className="h-4 w-4 text-amber-600 shrink-0" />;
    default:
      return <Clock className="h-4 w-4 text-muted-foreground shrink-0" />;
  }
}

function getSagaBadgeVariant(status: string): 'success' | 'destructive' | 'warning' | 'info' {
  if (status === 'COMPLETED') return 'success';
  if (status === 'FAILED') return 'destructive';
  if (status === 'COMPENSATED' || status === 'COMPENSATING') return 'warning';
  return 'info';
}

export function InvoiceDetailDialog({ invoice, open, onOpenChange }: InvoiceDetailDialogProps) {
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const invoiceId = invoice?.id || invoice?._id;
  const { data: sagas = [], isLoading: isLoadingSagas } = useInvoiceSagasQuery(open ? invoiceId : undefined);

  if (!invoice) return null;
  const statusInfo = statusMap[invoice.status] ?? { label: invoice.status, variant: 'info' as const };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setShowPdfPreview(false);
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="sm:max-w-[740px]">
        <DialogHeader>
          <div className="flex items-center gap-3 flex-wrap">
            <DialogTitle>Chi tiết hóa đơn #{invoiceId}</DialogTitle>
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
            <div className="space-y-3">
              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowPdfPreview((prev) => !prev)}>
                  <FileText className="h-4 w-4" />
                  {showPdfPreview ? 'Ẩn xem trước PDF' : 'Xem trước PDF'}
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={invoice.fileUrl} target="_blank" rel="noreferrer">
                    <ExternalLink className="h-4 w-4" />
                    Mở tab mới / Tải PDF
                  </a>
                </Button>
              </div>
              {showPdfPreview && (
                <div className="rounded-lg border overflow-hidden h-[420px] bg-muted/20">
                  <iframe src={invoice.fileUrl} title="Invoice PDF Preview" className="w-full h-full" />
                </div>
              )}
            </div>
          )}

          <Separator />

          {/* Saga Execution Timeline */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Workflow className="h-4 w-4 text-primary" />
              <span>Lịch sử thực thi Saga ({sagas.length})</span>
            </div>

            {isLoadingSagas ? (
              <Skeleton className="h-20 w-full" />
            ) : sagas.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Chưa có phiên Saga nào (hóa đơn chưa được kích hoạt gửi).
              </p>
            ) : (
              <div className="space-y-3">
                {sagas.map((saga) => (
                  <div key={saga._id} className="rounded-lg border p-3 space-y-2 bg-muted/20 text-xs">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mono text-muted-foreground">Saga #{saga._id.slice(-8)}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{formatDateTime(saga.createdAt)}</span>
                        <Badge variant={getSagaBadgeVariant(saga.status)}>{saga.status}</Badge>
                      </div>
                    </div>

                    {saga.error && <p className="text-destructive font-medium">Lỗi: {saga.error}</p>}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                      {saga.steps.map((step, idx) => (
                        <div
                          key={`${step.stepName}-${idx}`}
                          className="flex items-center justify-between rounded-md bg-background border px-2.5 py-1.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {renderStepIcon(step.status)}
                            <span className="font-medium truncate">{step.stepName}</span>
                          </div>
                          <span className="text-[11px] text-muted-foreground shrink-0 ml-2">{step.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
