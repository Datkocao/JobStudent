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
  private timer: ReturnType<typeof setTimeout> | null = null;

  toggle(): void {
    const dark = !this.dark();
    this.dark.set(dark);
    this.root.classList.add('theme-animating');
    this.root.classList.toggle('ion-palette-dark', dark);
    this.doc
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? DARK_COLOR : LIGHT_COLOR);
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.root.classList.remove('theme-animating');
      this.timer = null;
    }, 320);
    try {
      localStorage.setItem(KEY, dark ? 'dark' : 'light');
    } catch {
      // Trình duyệt chặn lưu trữ: chỉ đổi cho phiên hiện tại.
    }
  }
}
