import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonBadge,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuToggle,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { logOutOutline, personCircleOutline } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';
import { BadgeService } from '../../core/notifications/badge.service';
import { BrandLogo } from '../../shared/brand-logo/brand-logo.component';
import { navItemsFor } from '../nav-items';

/** Nội dung menu bên trái. Được đặt trong <ion-menu> của MainLayout (ion-split-pane cần ion-menu là con trực tiếp). */
@Component({
  selector: 'app-sidebar',
  imports: [
    TranslatePipe,
    BrandLogo,
    IonBadge,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonMenuToggle,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css',
})
export class Sidebar {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly user = this.auth.user;
  protected readonly items = computed(() => navItemsFor(this.user()?.role));
  protected readonly logoutIcon = logOutOutline;
  protected readonly accountIcon = personCircleOutline;
  protected readonly badges = inject(BadgeService);

  protected async logout(): Promise<void> {
    if (await this.auth.logout()) {
      await this.router.navigateByUrl('/login');
    }
  }
}