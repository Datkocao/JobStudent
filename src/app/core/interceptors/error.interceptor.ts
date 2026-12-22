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
      return 'Không có kết nối mạng. Vui lòng kiểm tra lại.';
    case 401:
      return 'Phiên đăng nhập đã hết hạn.';
    case 403:
      return 'Bạn không có quyền thực hiện thao tác này.';
    case 404:
      return 'Không tìm thấy dữ liệu.';
    default:
      return status >= 500 ? 'Máy chủ đang gặp sự cố, vui lòng thử lại sau.' : 'Đã có lỗi xảy ra.';
  }
}
