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
import { navItemsFor } from '../nav-items';

/** Nội dung menu bên trái. Được đặt trong <ion-menu> của MainLayout (ion-split-pane cần ion-menu là con trực tiếp). */
@Component({
  selector: 'app-sidebar',
  imports: [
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
  template: `
    <ion-header>
      <ion-toolbar>
        <ion-title>JobStudent</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <nav aria-label="Menu chính">
        <ion-list lines="none">
          @for (item of items(); track item.path) {
            <ion-menu-toggle [autoHide]="false">
              <ion-item
                button
                detail="false"
                [routerLink]="item.path"
                routerLinkActive="selected"
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              >
                <ion-icon slot="start" aria-hidden="true" [icon]="item.icon" />
                <ion-label>{{ item.label }}</ion-label>
                @if (badges.countFor(item.path); as count) {
                  <ion-badge slot="end" color="danger" [attr.aria-label]="count + ' mục mới'">
                    {{ count }}
                  </ion-badge>
                }
              </ion-item>
            </ion-menu-toggle>
          }
        </ion-list>
      </nav>

      @if (user(); as user) {
        <ion-list lines="none">
          <ion-item>
            <ion-label>
              <h2>{{ user.fullName }}</h2>
              <p>{{ user.role === 'employer' ? 'Nhà tuyển dụng' : 'Sinh viên' }}</p>
            </ion-label>
          </ion-item>
          <ion-menu-toggle [autoHide]="false">
            <ion-item button detail="false" routerLink="/account" routerLinkActive="selected">
              <ion-icon slot="start" aria-hidden="true" [icon]="accountIcon" />
              <ion-label>Tài khoản</ion-label>
            </ion-item>
          </ion-menu-toggle>
          <ion-menu-toggle [autoHide]="false">
            <ion-item button detail="false" (click)="logout()">
              <ion-icon slot="start" aria-hidden="true" [icon]="logoutIcon" />
              <ion-label>Đăng xuất</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
      }
    </ion-content>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    ion-item.selected {
      --color: var(--ion-color-primary);
      --background: rgba(var(--ion-color-primary-rgb), 0.1);
      font-weight: 600;
    }
    ion-item.selected ion-icon {
      color: var(--ion-color-primary);
    }
  `,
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
