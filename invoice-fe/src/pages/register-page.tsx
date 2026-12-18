import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Loader2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ROLE_OPTIONS } from '@/constants/roles';
import { useAuth } from '@/contexts/auth-context';
import { useRegisterMutation } from '@/hooks/use-auth';
import { useRolesQuery } from '@/hooks/use-users';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const registerSchema = z.object({
  firstName: z.string().trim().min(1, 'Vui lòng nhập tên'),
  lastName: z.string().trim().min(1, 'Vui lòng nhập họ'),
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  roleId: z.string().min(1, 'Vui lòng chọn vai trò'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();
  const { data: apiRoles = [], isLoading: isLoadingRoles } = useRolesQuery();

  const roleChoices = useMemo(() => {
    if (apiRoles.length > 0) {
      return apiRoles.map((r) => ({
        id: r.id || r._id,
        label: r.name.charAt(0).toUpperCase() + r.name.slice(1),
      }));
    }
    return ROLE_OPTIONS.map((r) => ({ id: r.id, label: r.label }));
  }, [apiRoles]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      roleId: ROLE_OPTIONS[0].id,
    },
  });

  const currentRoleId = watch('roleId');

  useEffect(() => {
    if (roleChoices.length > 0 && !roleChoices.some((r) => r.id === currentRoleId)) {
      setValue('roleId', roleChoices[0].id);
    }
  }, [roleChoices, currentRoleId, setValue]);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    await registerMutation.mutateAsync({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
      roles: [values.roleId],
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <FileText className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Tạo tài khoản mới</CardTitle>
          <CardDescription>Đăng ký tài khoản để truy cập hệ thống quản lý hóa đơn điện tử</CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="reg-lastName">Họ</Label>
                <Input id="reg-lastName" placeholder="Nguyễn" {...register('lastName')} />
                {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-firstName">Tên</Label>
                <Input id="reg-firstName" placeholder="Văn A" {...register('firstName')} />
                {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email</Label>
              <Input id="reg-email" type="email" placeholder="user@example.com" {...register('email')} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Mật khẩu</Label>
              <Input id="reg-password" type="password" placeholder="Tối thiểu 6 ký tự" {...register('password')} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label>Vai trò (Role)</Label>
              <Controller
                control={control}
                name="roleId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={isLoadingRoles}>
                    <SelectTrigger>
                      <SelectValue placeholder={isLoadingRoles ? 'Đang tải vai trò...' : 'Chọn vai trò'} />
                    </SelectTrigger>
                    <SelectContent>
                      {roleChoices.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.roleId && <p className="text-xs text-destructive">{errors.roleId.message}</p>}
              <p className="text-xs text-muted-foreground">
                Danh sách vai trò được tải trực tiếp từ API <code>GET /api/v1/role</code>.
              </p>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-3">
            <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
              {registerMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Đăng ký tài khoản
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Đăng nhập
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
