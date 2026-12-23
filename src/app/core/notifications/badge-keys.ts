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
