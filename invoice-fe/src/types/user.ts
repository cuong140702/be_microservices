export interface RoleItem {
  id?: string;
  _id: string;
  name: string;
  description?: string;
  permissions: string[];
}

export interface UserItem {
  id?: string;
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  userId?: string;
  roles: RoleItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CurrentUserMe {
  userId: string;
  user: UserItem;
  permissions: string[];
}
