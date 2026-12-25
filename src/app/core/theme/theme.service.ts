import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

const KEY = 'theme';
const LIGHT_COLOR = '#0f6b5c';
const DARK_COLOR = '#111715';

/** Chế độ sáng/tối. Lớp trên <html> được đặt sẵn bởi script trong index.html. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly root = this.doc.documentElement;
  readonly dark = signal(this.root.classList.contains('ion-palette-dark'));

  toggle(): void {
    const dark = !this.dark();
    this.dark.set(dark);
    this.root.classList.toggle('ion-palette-dark', dark);
    this.doc.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? DARK_COLOR : LIGHT_COLOR);
    try {
      localStorage.setItem(KEY, dark ? 'dark' : 'light');
    } catch {
      // Trình duyệt chặn lưu trữ: chỉ đổi cho phiên hiện tại.
    }
  }
}
