import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { userService } from '@/services/user.service';
import { getApiErrorMessage } from '@/lib/axios';

export const USER_QUERY_KEYS = {
  me: ['user', 'me'] as const,
  users: ['users'] as const,
  roles: ['roles'] as const,
};

export function useMeQuery(enabled: boolean) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.me,
    queryFn: () => userService.getMe(),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUsersQuery(enabled = true) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.users,
    queryFn: () => userService.getAllUsers(),
    enabled,
  });
}

export function useRolesQuery() {
  return useQuery({
    queryKey: USER_QUERY_KEYS.roles,
    queryFn: () => userService.getAllRoles(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateUserRolesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, roles }: { id: string; roles: string[] }) => userService.updateUserRoles(id, roles),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.users });
      toast.success('Đã cập nhật vai trò người dùng thành công.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Không thể cập nhật vai trò người dùng.'));
    },
  });
}
