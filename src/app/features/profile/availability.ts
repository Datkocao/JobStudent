import { inject, Signal, signal } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { ProfileService } from './profile.service';

/** Lịch rảnh của sinh viên đang đăng nhập, rỗng với nhà tuyển dụng. Gọi khi khởi tạo component. */
export function injectAvailability(): Signal<readonly string[]> {
  const user = inject(AuthService).user();
  const profiles = inject(ProfileService);
  const availability = signal<readonly string[]>([]);
  if (user?.role === 'student') {
    void profiles.get(user.uid).then((profile) => availability.set(profile?.availability ?? []));
  }
  return availability.asReadonly();
}
