import { ArrowRight, DollarSign, FileText, Package, PlusCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useInvoiceHistoryQuery } from '@/hooks/use-invoices';
import { useProductsQuery } from '@/hooks/use-products';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardPage() {
  const { data: products = [], isLoading: isLoadingProducts } = useProductsQuery();
  const { data: invoices = [] } = useInvoiceHistoryQuery();

  const sentCount = invoices.filter((inv) => inv.status === 'sent' || inv.status === 'paid').length;
  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const recentInvoices = invoices.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tổng quan hệ thống</h1>
          <p className="text-sm text-muted-foreground">
            Quản lý danh mục sản phẩm, lập hóa đơn điện tử và gửi thanh toán qua Stripe & Email.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/products">
              <Package className="h-4 w-4" />
              Sản phẩm
            </Link>
          </Button>
          <Button asChild>
            <Link to="/invoices/create">
              <PlusCircle className="h-4 w-4" />
              Tạo hóa đơn mới
            </Link>
          </Button>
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
            <p className="text-xs text-muted-foreground mt-1">Từ Product Service (PostgreSQL)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hóa đơn đã tạo</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{invoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Lưu trong lịch sử trình duyệt</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hóa đơn đã gửi</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sentCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Đã phát hành PDF & Email</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Tổng giá trị hóa đơn</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Bao gồm thuế VAT</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Hóa đơn gần đây</CardTitle>
            <CardDescription>Các hóa đơn bạn đã tạo trên trình duyệt này</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/invoices">
              Xem tất cả
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FileText className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Chưa có hóa đơn nào</p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Tạo hóa đơn đầu tiên để sinh PDF và gửi link thanh toán Stripe cho khách hàng.
              </p>
              <Button size="sm" asChild>
                <Link to="/invoices/create">Tạo hóa đơn ngay</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y">
              {recentInvoices.map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between py-3 gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {invoice.client.name}{' '}
                      <span className="text-xs text-muted-foreground font-normal">#{invoice.id.slice(-8)}</span>
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {invoice.client.email} • {formatDateTime(invoice.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold">{formatCurrency(invoice.totalAmount)}</span>
                    <Badge variant={invoice.status === 'sent' ? 'info' : invoice.status === 'paid' ? 'success' : 'warning'}>
                      {invoice.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
