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
      transition: border-color 0.2s var(--app-ease), transform 0.14s var(--app-ease);
    }
    .lang-pill:hover {
      border-color: var(--app-line-strong);
    }
    .lang-pill:active {
      transform: scale(0.95);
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
      transition:
        background-color 0.24s var(--app-ease),
        color 0.24s var(--app-ease),
        transform 0.28s var(--app-ease-spring);
    }
    span.active {
      background: var(--ion-color-primary);
      color: var(--ion-color-primary-contrast);
      transform: scale(1.04);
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
