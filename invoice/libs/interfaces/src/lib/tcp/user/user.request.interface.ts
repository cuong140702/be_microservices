import { CreateUserRequestDto } from '../../gateway/user';

export type CreateUserTcpRequest = CreateUserRequestDto;

export type UpdateUserRolesTcpRequest = {
  id: string;
  roles: string[];
};
