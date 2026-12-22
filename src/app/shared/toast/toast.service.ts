import { inject, Service } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { closeOutline } from 'ionicons/icons';

type ToastKind = 'success' | 'error' | 'info';

const COLORS: Record<ToastKind, string> = {
  success: 'success',
  error: 'danger',
  info: 'dark',
};

/** Thông báo ngắn trên đầu màn hình. Mọi lỗi từ service đều báo qua đây. */
@Service()
export class ToastService {
  private readonly controller = inject(ToastController);

  success(message: string): Promise<void> {
    return this.show(message, 'success');
  }

  error(message: string): Promise<void> {
    return this.show(message, 'error');
  }

  info(message: string): Promise<void> {
    return this.show(message, 'info');
  }

  private async show(message: string, kind: ToastKind): Promise<void> {
    const toast = await this.controller.create({
      message,
      color: COLORS[kind],
      position: 'top',
      duration: kind === 'error' ? 4500 : 2500,
      buttons: [{ icon: closeOutline, role: 'cancel', htmlAttributes: { 'aria-label': 'Đóng' } }],
    });
    await toast.present();
  }
}
