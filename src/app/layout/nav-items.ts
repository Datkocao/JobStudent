import { briefcaseOutline, homeOutline } from 'ionicons/icons';

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  /** Chỉ sáng khi đúng đường dẫn (dùng cho trang chủ). */
  exact?: boolean;
}

/** Menu dùng chung cho sidebar và footer. Mỗi chức năng sau thêm mục của mình vào đây. */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Trang chủ', path: '/', icon: homeOutline, exact: true },
  { label: 'Việc làm', path: '/jobs', icon: briefcaseOutline },
];
