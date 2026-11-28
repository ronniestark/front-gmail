import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';

/** Protege las rutas privadas y recuerda a dónde quería ir el usuario. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  return auth.isSessionValid()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};