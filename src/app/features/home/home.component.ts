import { Component, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { ConfirmDialogService } from '../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../shared/empty-state/empty-state.component';
import { Pagination } from '../../shared/pagination/pagination.component';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { ToastService } from '../../shared/toast/toast.service';

/**
 * Trang chủ tạm thời: dùng để chạy thử khung giao diện và các thành phần dùng chung.
 * Sẽ được thay bằng trang chủ thật ở chức năng 3.
 */
@Component({
  selector: 'app-home',
  imports: [IonButton, Skeleton, EmptyState, Pagination],
  template: `
    <h1>Chào mừng đến JobStudent</h1>
    <p>Khung ứng dụng đã sẵn sàng. Các nút dưới đây dùng để chạy thử thành phần dùng chung.</p>

    <section>
      <h2>Thông báo và hộp xác nhận</h2>
      <ion-button (click)="toast.success('Lưu thành công')">Toast thành công</ion-button>
      <ion-button color="danger" (click)="toast.error('Có lỗi xảy ra')">Toast lỗi</ion-button>
      <ion-button color="medium" (click)="askConfirm()">Hộp xác nhận</ion-button>
      @if (answer() !== null) {
        <p>Bạn đã chọn: {{ answer() ? 'Đồng ý' : 'Hủy' }}</p>
      }
    </section>

    <section>
      <h2>Skeleton</h2>
      <app-skeleton variant="list" [count]="2" />
    </section>

    <section>
      <h2>Màn hình trống</h2>
      <app-empty-state
        title="Chưa có việc làm"
        message="Khi có tin tuyển dụng mới, chúng sẽ hiện ở đây."
      />
    </section>

    <section>
      <h2>Phân trang</h2>
      <app-pagination [(page)]="page" [total]="47" [pageSize]="10" />
    </section>
  `,
  styles: `
    section {
      margin-top: 24px;
    }
  `,
})
export class Home {
  protected readonly toast = inject(ToastService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly page = signal(1);
  protected readonly answer = signal<boolean | null>(null);

  protected async askConfirm(): Promise<void> {
    this.answer.set(
      await this.confirmDialog.confirm({
        header: 'Xóa tin tuyển dụng?',
        message: 'Thao tác này không thể hoàn tác.',
        confirmText: 'Xóa',
        destructive: true,
      }),
    );
  }
}
