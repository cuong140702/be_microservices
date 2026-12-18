import {
  Copy,
  Download,
  Eye,
  FileText,
  Loader2,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { useDeleteInvoiceMutation, useInvoicesQuery, useSendInvoiceMutation } from '@/hooks/use-invoices';
import { exportInvoicesToCsv } from '@/lib/export-csv';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { getApiErrorMessage } from '@/lib/axios';
import type { Invoice, InvoiceStatus } from '@/types/invoice';
import { InvoiceDetailDialog } from '@/components/invoices/invoice-detail-dialog';
import { SendInvoiceByIdDialog } from '@/components/invoices/send-invoice-by-id-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const statusBadgeMap: Record<InvoiceStatus, { label: string; variant: 'warning' | 'info' | 'success' }> = {
  created: { label: 'Mới tạo', variant: 'warning' },
  sent: { label: 'Đã gửi', variant: 'info' },
  paid: { label: 'Đã thanh toán', variant: 'success' },
};

export function InvoicesPage() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission('invoice.create');
  const canUpdate = hasPermission('invoice.update');
  const canDelete = hasPermission('invoice.delete');
  const canSend = hasPermission('invoice.send');

  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [search, setSearch] = useState('');

  const {
    data: invoices = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useInvoicesQuery({
    status: statusFilter === 'all' ? undefined : statusFilter,
    search: search.trim() || undefined,
  });

  const sendInvoice = useSendInvoiceMutation();
  const deleteInvoice = useDeleteInvoiceMutation();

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

  const handleDelete = (invoice: Invoice) => {
    const id = invoice.id || invoice._id || '';
    if (!window.confirm(`Bạn có chắc muốn xóa hóa đơn #${id} của ${invoice.client.name}?`)) return;
    deleteInvoice.mutate(id);
  };

  const handleDuplicate = (invoice: Invoice) => {
    navigate('/invoices/create', { state: { duplicateFrom: invoice } });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quản lý hóa đơn</h1>
          <p className="text-sm text-muted-foreground">
            Dữ liệu đồng bộ trực tiếp từ MongoDB (tự làm mới mỗi 15 giây để cập nhật trạng thái thanh toán).
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={invoices.length === 0}
            onClick={() => exportInvoicesToCsv(invoices)}
          >
            <Download className="h-4 w-4" />
            Xuất CSV
          </Button>
          {canSend && (
            <Button variant="outline" size="sm" onClick={() => setSendByIdOpen(true)}>
              <Send className="h-4 w-4" />
              Gửi theo ID
            </Button>
          )}
          {canCreate && (
            <Button asChild>
              <Link to="/invoices/create">
                <PlusCircle className="h-4 w-4" />
                Tạo hóa đơn mới
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle>Danh sách hóa đơn ({invoices.length})</CardTitle>
            <CardDescription>Lọc theo trạng thái hoặc tìm kiếm theo tên/email khách hàng</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên / email khách..."
                className="pl-8"
              />
            </div>
            <div className="w-full sm:w-44">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as 'all' | InvoiceStatus)}>
                <SelectTrigger>
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả trạng thái</SelectItem>
                  <SelectItem value="created">Mới tạo (Created)</SelectItem>
                  <SelectItem value="sent">Đã gửi (Sent)</SelectItem>
                  <SelectItem value="paid">Đã thanh toán (Paid)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-medium text-destructive">{getApiErrorMessage(error)}</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>
                Thử lại
              </Button>
            </div>
          ) : invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Không có hóa đơn nào</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                {search || statusFilter !== 'all'
                  ? 'Thử đổi bộ lọc hoặc từ khóa tìm kiếm.'
                  : 'Tạo hóa đơn mới để bắt đầu quy trình xuất PDF và gửi thanh toán.'}
              </p>
              {canCreate && !search && statusFilter === 'all' && (
                <Button size="sm" asChild>
                  <Link to="/invoices/create">
                    <PlusCircle className="h-4 w-4" />
                    Tạo hóa đơn mới
                  </Link>
                </Button>
              )}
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
                    const invId = invoice.id || invoice._id || '';
                    const statusInfo = statusBadgeMap[invoice.status] ?? {
                      label: invoice.status,
                      variant: 'info' as const,
                    };
                    const isSendingThis = sendingId === invId && sendInvoice.isPending;
                    const isDraft = invoice.status === 'created';

                    return (
                      <TableRow key={invId}>
                        <TableCell className="font-mono text-xs">#{invId.slice(-8)}</TableCell>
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
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setSelectedInvoice(invoice)}
                              title="Chi tiết, PDF & Saga Timeline"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>

                            {canCreate && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDuplicate(invoice)}
                                title="Nhân bản hóa đơn"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            )}

                            {canUpdate && isDraft && (
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Sửa hóa đơn"
                                asChild
                              >
                                <Link to={`/invoices/${invId}/edit`}>
                                  <Pencil className="h-4 w-4" />
                                </Link>
                              </Button>
                            )}

                            {canDelete && isDraft && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-destructive hover:text-destructive"
                                title="Xóa hóa đơn"
                                disabled={deleteInvoice.isPending}
                                onClick={() => handleDelete(invoice)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}

                            {canSend && (
                              <Button
                                size="sm"
                                disabled={!isDraft || sendInvoice.isPending}
                                onClick={() => handleSend(invId)}
                              >
                                {isSendingThis ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Send className="h-4 w-4" />
                                )}
                                {isDraft ? 'Gửi' : invoice.status === 'paid' ? 'Đã thu' : 'Đã gửi'}
                              </Button>
                            )}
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
