import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { VerificationService } from '../../features/verification/verification.service';

export const adminGuard: CanActivateFn = async () => {
  const service = inject(VerificationService);
  const router = inject(Router);
  return (await service.isAdmin()) ? true : router.createUrlTree(['/']);
};
