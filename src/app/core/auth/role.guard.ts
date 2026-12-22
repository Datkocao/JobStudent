import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../../models/user.model';
import { AuthService } from './auth.service';

/** Chỉ cho đúng vai trò. Dùng: `canActivate: [roleGuard('employer')]`. */
export function roleGuard(role: UserRole): CanActivateFn {
  return async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = await auth.loadUser();
    if (!user) {
      return router.createUrlTree(['/login']);
    }
    return user.role === role ? true : router.createUrlTree(['/']);
  };
}
