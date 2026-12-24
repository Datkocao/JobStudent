import { ThemeToggle } from '../../shared/theme-toggle/theme-toggle.component';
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
import { TranslatePipe } from '@ngx-translate/core';
import { personCircleOutline } from 'ionicons/icons';
import { filter, map, startWith } from 'rxjs';
import { LangToggle } from '../../shared/lang-toggle/lang-toggle.component';

@Component({
  selector: 'app-header',
  imports: [
    ThemeToggle,
    LangToggle,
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
  protected readonly accountIcon = personCircleOutline;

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
