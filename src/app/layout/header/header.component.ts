import { IonButton } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { IonButtons, IonHeader, IonMenuButton, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-header',
  imports: [IonButton, TranslatePipe, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button [attr.aria-label]="'openMenu' | translate" />
        </ion-buttons>
        <ion-title>{{ title() | translate }}</ion-title>
        <ion-buttons slot="end">
          <ion-button aria-label="Tiếng Việt / English" (click)="toggleLang()">
            {{ translate.getCurrentLang() === 'en' ? 'EN' : 'VI' }}
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
  `,
  styles: `
    ion-toolbar {
      --border-width: 0 0 1px;
      --border-color: var(--app-line);
    }
    ion-title {
      font-size: 1rem;
      font-weight: 600;
    }
    @media (min-width: 768px) {
      ion-buttons[slot='start'] {
        display: none;
      }
    }
  `,
})
export class Header {
  private readonly router = inject(Router);
  protected readonly translate = inject(TranslateService);

  protected toggleLang(): void {
    const lang = this.translate.getCurrentLang() === 'en' ? 'vi' : 'en';
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    this.translate.use(lang);
  }

  /** Tiêu đề lấy từ `title` của route đang mở. */
  protected readonly title = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => pageTitle(this.router.routerState.snapshot.root)),
    ),
    { initialValue: 'JobStudent' },
  );
}

function pageTitle(route: ActivatedRouteSnapshot): string {
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route.title ?? 'JobStudent';
}