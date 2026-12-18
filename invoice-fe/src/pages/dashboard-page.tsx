import { ArrowRight, CheckCircle2, DollarSign, FileText, Package, PlusCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { useInvoicesQuery } from '@/hooks/use-invoices';
import { useProductsQuery } from '@/hooks/use-products';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardPage() {
  const { hasPermission } = useAuth();
  const { data: products = [], isLoading: isLoadingProducts } = useProductsQuery();
  const { data: invoices = [], isLoading: isLoadingInvoices } = useInvoicesQuery();

  const createdInvoices = invoices.filter((inv) => inv.status === 'created');
  const sentInvoices = invoices.filter((inv) => inv.status === 'sent');
  const paidInvoices = invoices.filter((inv) => inv.status === 'paid');

  const paidRevenue = paidInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const pendingRevenue = sentInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const draftRevenue = createdInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const totalRevenue = paidRevenue + pendingRevenue + draftRevenue;

  const recentInvoices = invoices.slice(0, 5);

  const revenueBars = [
    { label: 'Đã thanh toán (Paid)', amount: paidRevenue, count: paidInvoices.length, color: 'bg-emerald-500' },
    { label: 'Chờ thanh toán (Sent)', amount: pendingRevenue, count: sentInvoices.length, color: 'bg-blue-500' },
    { label: 'Bản nháp (Created)', amount: draftRevenue, count: createdInvoices.length, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tổng quan hệ thống</h1>
          <p className="text-sm text-muted-foreground">
            Dữ liệu trực tiếp từ Product Service (PostgreSQL) và Invoice Service (MongoDB).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/products">
              <Package className="h-4 w-4" />
              Sản phẩm
            </Link>
          </Button>
          {hasPermission('invoice.create') && (
            <Button asChild>
              <Link to="/invoices/create">
                <PlusCircle className="h-4 w-4" />
                Tạo hóa đơn mới
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng sản phẩm</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingProducts ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{products.length}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">Product Service</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng hóa đơn</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoadingInvoices ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{invoices.length}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {createdInvoices.length} nháp • {sentInvoices.length} đã gửi • {paidInvoices.length} đã thu
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Doanh thu đã thu (Paid)</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            {isLoadingInvoices ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-emerald-600">{formatCurrency(paidRevenue)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">{paidInvoices.length} hóa đơn đã thanh toán Stripe</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Chờ thanh toán (Sent)</CardTitle>
            <Send className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            {isLoadingInvoices ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold text-blue-600">{formatCurrency(pendingRevenue)}</div>
            )}
            <p className="text-xs text-muted-foreground mt-1">{sentInvoices.length} hóa đơn đã gửi email</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Breakdown */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-primary" />
              Phân bổ doanh thu theo trạng thái
            </CardTitle>
            <CardDescription>Tổng giá trị tất cả hóa đơn: {formatCurrency(totalRevenue)}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {revenueBars.map((bar) => {
            const pct = totalRevenue > 0 ? Math.round((bar.amount / totalRevenue) * 100) : 0;
            return (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {bar.label} <span className="text-xs text-muted-foreground">({bar.count} hóa đơn)</span>
                  </span>
                  <span className="font-semibold">
                    {formatCurrency(bar.amount)} <span className="text-xs text-muted-foreground">({pct}%)</span>
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div className={`h-full rounded-full ${bar.color} transition-all`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Hóa đơn gần đây</CardTitle>
            <CardDescription>5 hóa đơn mới nhất từ MongoDB</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/invoices">
              Xem tất cả
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoadingInvoices ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : recentInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Chưa có hóa đơn nào</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Tạo hóa đơn đầu tiên để sinh PDF và gửi link thanh toán Stripe cho khách hàng.
              </p>
              {hasPermission('invoice.create') && (
                <Button size="sm" asChild>
                  <Link to="/invoices/create">Tạo hóa đơn ngay</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y">
              {recentInvoices.map((invoice) => {
                const invId = invoice.id || invoice._id || '';
                return (
                  <div key={invId} className="flex items-center justify-between py-3 gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {invoice.client.name}{' '}
                        <span className="text-xs text-muted-foreground font-normal">#{invId.slice(-8)}</span>
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {invoice.client.email} • {formatDateTime(invoice.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold">{formatCurrency(invoice.totalAmount)}</span>
                      <Badge
                        variant={invoice.status === 'sent' ? 'info' : invoice.status === 'paid' ? 'success' : 'warning'}
                      >
                        {invoice.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
