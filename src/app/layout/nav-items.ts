import {
  bookmarkOutline,
  briefcaseOutline,
  documentTextOutline,
  homeOutline,
  listOutline,
  paperPlaneOutline,
} from 'ionicons/icons';
import { UserRole } from '../models/user.model';

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  /** Chỉ sáng khi đúng đường dẫn (dùng cho trang chủ). */
  exact?: boolean;
  /** Chỉ hiện cho vai trò này. */
  role?: UserRole;
}

/** Menu dùng chung cho sidebar và footer. Mỗi chức năng sau thêm mục của mình vào đây. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Trang chủ', path: '/', icon: homeOutline, exact: true },
  { label: 'Việc làm', path: '/jobs', icon: briefcaseOutline },
  { label: 'Đơn của tôi', path: '/applications', icon: paperPlaneOutline, role: 'student' },
  { label: 'Đã lưu', path: '/saved', icon: bookmarkOutline, role: 'student' },
  { label: 'Tin của tôi', path: '/my-jobs', icon: listOutline, role: 'employer' },
  { label: 'Hồ sơ CV', path: '/profile', icon: documentTextOutline, role: 'student' },
];

export function navItemsFor(role: UserRole | undefined): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.role || item.role === role);
}
