import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ThemeService } from '../../core/theme/theme.service';

/** Nút gạt sáng/tối, cùng kiểu với nút VI/EN. */
@Component({
  selector: 'app-theme-toggle',
  imports: [TranslatePipe],
  template: `
    <button
      type="button"
      class="theme-pill"
      [attr.aria-label]="'darkMode' | translate"
      [attr.aria-pressed]="theme.dark()"
      [title]="'darkMode' | translate"
      (click)="theme.toggle()"
    >
      <span aria-hidden="true" [class.active]="!theme.dark()">&#9728;&#65038;</span>
      <span aria-hidden="true" [class.active]="theme.dark()">&#9790;&#65038;</span>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .theme-pill {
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
    .theme-pill:hover {
      border-color: var(--app-line-strong);
    }
    .theme-pill:active {
      transform: scale(0.95);
    }
    .theme-pill:focus-visible {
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
      font-size: 0.8125rem;
      line-height: 1;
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
export class ThemeToggle {
  protected readonly theme = inject(ThemeService);
}
