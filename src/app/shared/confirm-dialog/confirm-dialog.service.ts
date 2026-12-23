import { TranslateService } from '@ngx-translate/core';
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

  private readonly translate = inject(TranslateService);

  async confirm(options: ConfirmOptions): Promise<boolean> {
    const alert = await this.alerts.create({
      header: this.translate.instant(options.header),
      message: this.translate.instant(options.message),
      buttons: [
        { text: this.translate.instant(options.cancelText ?? 'cancel'), role: 'cancel' },
        {
          text: this.translate.instant(options.confirmText ?? 'agree'),
          role: 'confirm',
          cssClass: options.destructive ? 'alert-button-danger' : undefined,
        },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    return role === 'confirm';
  }

  /** Hộp nhập một đoạn chữ. Các tham số là khóa dịch. Trả về null nếu người dùng hủy. */
  async prompt(header: string, placeholder: string, confirmText: string): Promise<string | null> {
    const alert = await this.alerts.create({
      header: this.translate.instant(header),
      inputs: [
        {
          name: 'text',
          type: 'textarea',
          placeholder: this.translate.instant(placeholder),
          attributes: { maxlength: 300 },
        },
      ],
      buttons: [
        { text: this.translate.instant('cancel'), role: 'cancel' },
        { text: this.translate.instant(confirmText), role: 'confirm' },
      ],
    });
    await alert.present();
    const { role, data } = await alert.onDidDismiss<{ values: { text?: string } }>();
    return role === 'confirm' ? (data?.values.text ?? '').trim() : null;
  }
}
