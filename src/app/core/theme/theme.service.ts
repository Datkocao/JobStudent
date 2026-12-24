import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

const KEY = 'theme';

/** Chế độ sáng/tối. Lớp trên <html> được đặt sẵn bởi script trong index.html. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly root = inject(DOCUMENT).documentElement;
  readonly dark = signal(this.root.classList.contains('ion-palette-dark'));

  toggle(): void {
    const dark = !this.dark();
    this.dark.set(dark);
    this.root.classList.toggle('ion-palette-dark', dark);
    try {
      localStorage.setItem(KEY, dark ? 'dark' : 'light');
    } catch {
      // Trình duyệt chặn lưu trữ: chỉ đổi cho phiên hiện tại.
    }
  }
}
