import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Chỉ cho người đã đăng nhập. */
export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return (await auth.loadUser()) ? true : router.createUrlTree(['/login']);
};

/** Chỉ cho người chưa đăng nhập (trang đăng nhập, đăng ký). */
export const guestGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return (await auth.loadUser()) ? router.createUrlTree(['/']) : true;
};
