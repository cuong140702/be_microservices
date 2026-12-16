import { CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

interface PaymentResultPageProps {
  status: 'success' | 'cancel';
}

export function PaymentResultPage({ status }: PaymentResultPageProps) {
  const isSuccess = status === 'success';

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-3">
          <div className="mx-auto">
            {isSuccess ? (
              <CheckCircle2 className="h-14 w-14 text-emerald-600" />
            ) : (
              <XCircle className="h-14 w-14 text-destructive" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {isSuccess ? 'Thanh toán thành công!' : 'Thanh toán đã bị hủy'}
          </CardTitle>
          <CardDescription>
            {isSuccess
              ? 'Cảm ơn bạn! Hệ thống đã ghi nhận giao dịch và sẽ cập nhật trạng thái hóa đơn tự động qua Stripe Webhook.'
              : 'Giao dịch thanh toán chưa hoàn tất. Bạn có thể mở lại đường dẫn thanh toán trong email để thử lại.'}
          </CardDescription>
        </CardHeader>
        <CardContent />
        <CardFooter className="justify-center">
          <Button asChild>
            <Link to="/">Về trang chủ</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
