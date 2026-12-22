import { inject, Service } from '@angular/core';
import { AlertController } from '@ionic/angular';

export interface ConfirmOptions {
  header: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  /** Tô đỏ nút xác nhận, dùng cho thao tác xóa. */
  destructive?: boolean;
}

/** Hộp thoại xác nhận. `confirm()` trả về true nếu người dùng đồng ý. */
@Service()
export class ConfirmDialogService {
  private readonly alerts = inject(AlertController);

  async confirm(options: ConfirmOptions): Promise<boolean> {
    const alert = await this.alerts.create({
      header: options.header,
      message: options.message,
      buttons: [
        { text: options.cancelText ?? 'Hủy', role: 'cancel' },
        {
          text: options.confirmText ?? 'Đồng ý',
          role: 'confirm',
          cssClass: options.destructive ? 'alert-button-danger' : undefined,
        },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }
}
