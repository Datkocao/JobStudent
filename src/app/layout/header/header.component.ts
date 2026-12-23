import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { personCircleOutline } from 'ionicons/icons';
import { filter, map, startWith } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [
    IonButton,
    IonButtons,
    IonHeader,
    IonIcon,
    IonMenuButton,
    IonTitle,
    IonToolbar,
    RouterLink,
    TranslatePipe,
  ],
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
          <ion-button routerLink="/account" [attr.aria-label]="'account' | translate">
            <ion-icon slot="icon-only" [icon]="accountIcon" />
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
  protected readonly accountIcon = personCircleOutline;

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
    { initialValue: 'appName' },
  );
}

function pageTitle(route: ActivatedRouteSnapshot): string {
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route.title ?? 'appName';
}
