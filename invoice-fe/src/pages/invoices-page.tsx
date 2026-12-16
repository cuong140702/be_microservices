import { Eye, FileText, Loader2, PlusCircle, Send } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInvoiceHistoryQuery, useSendInvoiceMutation } from '@/hooks/use-invoices';
import { formatCurrency, formatDateTime } from '@/lib/format';
import type { Invoice, InvoiceStatus } from '@/types/invoice';
import { InvoiceDetailDialog } from '@/components/invoices/invoice-detail-dialog';
import { SendInvoiceByIdDialog } from '@/components/invoices/send-invoice-by-id-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const statusBadgeMap: Record<InvoiceStatus, { label: string; variant: 'warning' | 'info' | 'success' }> = {
  created: { label: 'Mới tạo', variant: 'warning' },
  sent: { label: 'Đã gửi', variant: 'info' },
  paid: { label: 'Đã thanh toán', variant: 'success' },
};

export function InvoicesPage() {
  const { data: invoices = [] } = useInvoiceHistoryQuery();
  const sendInvoice = useSendInvoiceMutation();

  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sendByIdOpen, setSendByIdOpen] = useState(false);

  const handleSend = async (invoiceId: string) => {
    setSendingId(invoiceId);
    try {
      await sendInvoice.mutateAsync(invoiceId);
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quản lý hóa đơn</h1>
          <p className="text-sm text-muted-foreground">
            Theo dõi hóa đơn đã lập và kích hoạt gửi PDF + Stripe Checkout qua email.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setSendByIdOpen(true)}>
            <Send className="h-4 w-4" />
            Gửi theo ID
          </Button>
          <Button asChild>
            <Link to="/invoices/create">
              <PlusCircle className="h-4 w-4" />
              Tạo hóa đơn mới
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử hóa đơn ({invoices.length})</CardTitle>
          <CardDescription>
            Hiển thị các hóa đơn đã tạo trên trình duyệt này. Bạn cũng có thể dùng nút &ldquo;Gửi theo ID&rdquo; để gửi
            bất kỳ hóa đơn nào đang có trong MongoDB.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Chưa có hóa đơn nào trong lịch sử</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Tạo hóa đơn mới để bắt đầu quy trình xuất PDF và gửi thanh toán.
              </p>
              <Button size="sm" asChild>
                <Link to="/invoices/create">
                  <PlusCircle className="h-4 w-4" />
                  Tạo hóa đơn mới
                </Link>
              </Button>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Mã hóa đơn</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead className="text-right">VAT</TableHead>
                    <TableHead className="text-right">Tổng cộng</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => {
                    const statusInfo = statusBadgeMap[invoice.status] ?? {
                      label: invoice.status,
                      variant: 'info' as const,
                    };
                    const isSendingThis = sendingId === invoice.id && sendInvoice.isPending;

                    return (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-mono text-xs">#{invoice.id}</TableCell>
                        <TableCell>
                          <div className="font-medium">{invoice.client.name}</div>
                          <div className="text-xs text-muted-foreground">{invoice.client.email}</div>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(invoice.vatAmount)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(invoice.totalAmount)}</TableCell>
                        <TableCell>
                          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(invoice.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedInvoice(invoice)}
                              title="Xem chi tiết"
                            >
                              <Eye className="h-4 w-4" />
                              Chi tiết
                            </Button>
                            <Button
                              size="sm"
                              disabled={invoice.status !== 'created' || sendInvoice.isPending}
                              onClick={() => handleSend(invoice.id)}
                            >
                              {isSendingThis ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Send className="h-4 w-4" />
                              )}
                              {invoice.status === 'created' ? 'Gửi hóa đơn' : 'Đã gửi'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <InvoiceDetailDialog
        invoice={selectedInvoice}
        open={Boolean(selectedInvoice)}
        onOpenChange={(open) => {
          if (!open) setSelectedInvoice(null);
        }}
      />

      <SendInvoiceByIdDialog open={sendByIdOpen} onOpenChange={setSendByIdOpen} />
    </div>
  );
}
