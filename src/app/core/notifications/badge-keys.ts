import { Application } from '../../models/application.model';
import { UserRole } from '../../models/user.model';

/**
 * Mỗi "tin mới" là một khóa, lưu các khóa đã xem vào users/{uid}.seen.
 * Sinh viên: đơn vừa có kết quả. Nhà tuyển dụng: đơn mới nộp (kể cả nộp lại).
 */
export function noticeKey(role: UserRole, application: Application): string | null {
  if (role === 'student') {
    return application.status === 'pending' ? null : `${application.id}:${application.status}`;
  }
  return application.status === 'pending'
    ? `${application.id}:${application.createdAt.getTime()}`
    : null;
}

export function unseen(
  role: UserRole,
  applications: readonly Application[],
  seen: ReadonlySet<string>,
): { application: Application; key: string }[] {
  return applications.flatMap((application) => {
    const key = noticeKey(role, application);
    return key && !seen.has(key) ? [{ application, key }] : [];
  });
}

export interface Notice {
  application: Application;
  isNew: boolean;
}

/** Danh sách thông báo: mục chưa xem lên đầu, sau đó đơn nộp gần nhất. */
export function notices(
  role: UserRole,
  applications: readonly Application[],
  seen: ReadonlySet<string>,
): Notice[] {
  return applications
    .flatMap((application) => {
      const key = noticeKey(role, application);
      return key ? [{ application, isNew: !seen.has(key) }] : [];
    })
    .sort(
      (a, b) =>
        Number(b.isNew) - Number(a.isNew) ||
        b.application.createdAt.getTime() - a.application.createdAt.getTime(),
    );
}
