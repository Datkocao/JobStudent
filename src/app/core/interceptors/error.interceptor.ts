import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../../shared/toast/toast.service';

/** Chỉ áp dụng cho lời gọi HttpClient. Lỗi Firebase được bắt trong từng service. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        void toast.error(messageFor(error.status));
      }
      return throwError(() => error);
    }),
  );
};

function messageFor(status: number): string {
  switch (status) {
    case 0:
      return 'errorNetwork';
    case 401:
      return 'errorSessionExpired';
    case 403:
      return 'errorForbidden';
    case 404:
      return 'errorNotFound';
    default:
      return status >= 500 ? 'errorServer' : 'errorGeneric';
  }
}
