export interface RoleOption {
  id: string;
  code: 'administrator' | 'accountant';
  label: string;
  description: string;
}

export const ROLE_OPTIONS: RoleOption[] = [
  {
    id: '68a3f2f1b3e811435a8ad004',
    code: 'administrator',
    label: 'Administrator',
    description: 'Toàn quyền quản lý hóa đơn (tạo, gửi), sản phẩm, người dùng',
  },
  {
    id: '68a3f2f1b3e811435a8ad005',
    code: 'accountant',
    label: 'Accountant',
    description: 'Quyền xem hóa đơn, sản phẩm và người dùng',
  },
];
