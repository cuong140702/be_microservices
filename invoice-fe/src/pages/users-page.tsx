import { RefreshCw, Shield, Users } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { useRolesQuery, useUpdateUserRolesMutation, useUsersQuery } from '@/hooks/use-users';
import { formatDateTime } from '@/lib/format';
import { getApiErrorMessage } from '@/lib/axios';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export function UsersPage() {
  const { hasPermission } = useAuth();
  const canUpdateRoles = hasPermission('user.update');
  const { data: users = [], isLoading, isError, error, refetch, isFetching } = useUsersQuery();
  const { data: roles = [] } = useRolesQuery();
  const updateUserRoles = useUpdateUserRolesMutation();

  const handleChangeRole = (userId: string, roleId: string) => {
    updateUserRoles.mutate({ id: userId, roles: [roleId] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quản lý người dùng & Phân quyền</h1>
          <p className="text-sm text-muted-foreground">
            Danh sách tài khoản hệ thống và cấu hình vai trò (RBAC) từ User-Access Service.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {/* Roles overview */}
      {roles.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {roles.map((role) => (
            <Card key={role._id || role.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base capitalize flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" />
                    {role.name}
                  </CardTitle>
                  <Badge variant="outline">{role.permissions.length} quyền</Badge>
                </div>
                {role.description && <CardDescription>{role.description}</CardDescription>}
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5">
                  {role.permissions.slice(0, 8).map((perm) => (
                    <Badge key={perm} variant="secondary" className="text-[11px] font-mono">
                      {perm}
                    </Badge>
                  ))}
                  {role.permissions.length > 8 && (
                    <Badge variant="outline" className="text-[11px]">
                      +{role.permissions.length - 8} quyền khác
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách tài khoản ({users.length})</CardTitle>
          <CardDescription>Dữ liệu đồng bộ trực tiếp từ API GET /api/v1/user</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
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
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-10 w-10 text-muted-foreground/50 mb-3" />
              <p className="text-sm font-medium">Chưa có người dùng nào</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Họ và tên</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Vai trò hiện tại</TableHead>
                    <TableHead>Ngày tạo</TableHead>
                    {canUpdateRoles && <TableHead className="text-right">Đổi vai trò</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const userId = u.id || u._id;
                    const primaryRoleId = u.roles?.[0]?.id || u.roles?.[0]?._id || '';

                    return (
                      <TableRow key={userId}>
                        <TableCell className="font-medium">
                          {u.lastName} {u.firstName}
                        </TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {(u.roles ?? []).map((r) => (
                              <Badge key={r._id || r.id} variant="info" className="capitalize">
                                {r.name}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{formatDateTime(u.createdAt)}</TableCell>
                        {canUpdateRoles && (
                          <TableCell className="text-right">
                            <div className="inline-block w-44">
                              <Select
                                value={primaryRoleId}
                                disabled={updateUserRoles.isPending || roles.length === 0}
                                onValueChange={(roleId) => handleChangeRole(userId, roleId)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Chọn vai trò" />
                                </SelectTrigger>
                                <SelectContent>
                                  {roles.map((r) => {
                                    const rId = r.id || r._id;
                                    return (
                                      <SelectItem key={rId} value={rId} className="capitalize">
                                        {r.name}
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                            </div>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
