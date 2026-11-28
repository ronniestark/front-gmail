import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';

/** Login y registro solo para quien NO ha iniciado sesión. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  return auth.isSessionValid() ? router.createUrlTree(['/dashboard']) : true;
};