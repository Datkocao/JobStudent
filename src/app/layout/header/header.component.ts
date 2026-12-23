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
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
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
