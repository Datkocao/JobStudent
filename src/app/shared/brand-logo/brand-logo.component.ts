import { Component, input } from '@angular/core';

/** Logo biểu tượng JobStudent (mũ cử nhân kết hợp cặp công sở). */
@Component({
  selector: 'app-brand-logo',
  template: `
    <span
      class="logo-mark"
      [class.is-inverted]="inverted()"
      [style.width.px]="size()"
      [style.height.px]="size()"
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect class="bg" x="2" y="2" width="60" height="60" rx="16" />
        <rect class="rim" x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke-width="1.5" />
        <rect class="case" x="14" y="29" width="36" height="22" rx="5.5" />
        <path class="seam" d="M14 37.5H50" stroke-width="2" />
        <rect class="clasp" x="27" y="34.5" width="10" height="6" rx="2.2" />
        <path
          class="handle"
          d="M25.5 29V26.2C25.5 24.4327 26.9327 23 28.7 23H35.3C37.0673 23 38.5 24.4327 38.5 26.2V29"
          stroke-width="3"
          stroke-linecap="round"
        />
        <path class="cap" d="M32 10.5L49 18L32 25.5L15 18L32 10.5Z" />
        <path d="M46.5 19.2V26.5" stroke="#ffd166" stroke-width="2.6" stroke-linecap="round" />
        <circle cx="46.5" cy="27.5" r="2.4" fill="#ffd166" />
      </svg>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
    .logo-mark {
      display: inline-flex;
      border-radius: 26%;
      box-shadow: 0 4px 12px rgba(15, 107, 92, 0.24);
      transition: transform 0.28s var(--app-ease-spring), box-shadow 0.25s var(--app-ease);
    }
    .logo-mark:hover {
      transform: translateY(-1px) rotate(-3deg) scale(1.05);
      box-shadow: 0 8px 18px rgba(15, 107, 92, 0.32);
    }
    svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .bg {
      fill: var(--ion-color-primary);
    }
    .rim {
      stroke: rgba(255, 255, 255, 0.2);
    }
    .case,
    .cap {
      fill: #ffffff;
    }
    .seam {
      stroke: rgba(15, 107, 92, 0.18);
    }
    .clasp {
      fill: var(--ion-color-primary);
    }
    .handle {
      stroke: #ffffff;
      opacity: 0.92;
    }
    .logo-mark.is-inverted {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);
    }
    .logo-mark.is-inverted .bg {
      fill: #ffffff;
    }
    .logo-mark.is-inverted .rim {
      stroke: rgba(15, 107, 92, 0.12);
    }
    .logo-mark.is-inverted .case,
    .logo-mark.is-inverted .cap {
      fill: #0f6b5c;
    }
    .logo-mark.is-inverted .seam {
      stroke: rgba(255, 255, 255, 0.35);
    }
    .logo-mark.is-inverted .clasp {
      fill: #ffffff;
    }
    .logo-mark.is-inverted .handle {
      stroke: #0f6b5c;
    }
    @media (prefers-reduced-motion: reduce) {
      .logo-mark {
        transition: none;
      }
      .logo-mark:hover {
        transform: none;
      }
    }
  `,
})
export class BrandLogo {
  readonly size = input(32);
  readonly inverted = input(false);
}
