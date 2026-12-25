import { Component, inject } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-lang-toggle',
  imports: [TranslatePipe],
  template: `
    <button
      type="button"
      class="lang-pill"
      [attr.aria-label]="'language' | translate"
      (click)="toggle()"
    >
      <span [class.active]="current() === 'vi'">VI</span>
      <span [class.active]="current() === 'en'">EN</span>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .lang-pill {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 3px;
      border: 1px solid var(--app-line);
      border-radius: var(--app-radius-pill);
      background: var(--app-surface-muted);
      cursor: pointer;
      font: inherit;
    }
    .lang-pill:focus-visible {
      outline: 2px solid var(--ion-color-primary);
      outline-offset: 2px;
    }
    span {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      height: 22px;
      padding: 0 8px;
      border-radius: var(--app-radius-pill);
      font-size: 0.6875rem;
      font-weight: 700;
      line-height: 1;
      letter-spacing: 0.02em;
      color: var(--app-text-muted);
      transition: background 0.15s ease, color 0.15s ease;
    }
    span.active {
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
    }
  `,
})
export class LangToggle {
  protected readonly translate = inject(TranslateService);

  protected current(): 'vi' | 'en' {
    return this.translate.getCurrentLang() === 'en' ? 'en' : 'vi';
  }

  protected toggle(): void {
    const lang = this.current() === 'en' ? 'vi' : 'en';
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    this.translate.use(lang);
  }
}
