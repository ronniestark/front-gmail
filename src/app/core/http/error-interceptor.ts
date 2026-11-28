import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../auth/auth-store';
import { Notifier } from '../notifications/notifier';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const notifier = inject(Notifier);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const isAuthEndpoint = req.url.includes('/auth/');
        if (error.status === 401 && !isAuthEndpoint) {
          auth.logout('unauthorized');
        } else if (error.status === 403) {
          notifier.error('No tienes permiso para realizar esta acción.');
        }
      }
      return throwError(() => error);
    }),
  );
};