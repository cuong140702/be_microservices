import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { authService } from '@/services/auth.service';
import { getApiErrorMessage } from '@/lib/axios';
import type { CreateUserRequest, LoginRequest } from '@/types/auth';

export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: LoginRequest) => authService.login(payload),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Đăng nhập thất bại.'));
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: CreateUserRequest) => authService.register(payload),
    onSuccess: () => {
      toast.success('Tạo tài khoản thành công! Vui lòng đăng nhập.');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Tạo tài khoản thất bại.'));
    },
  });
}
