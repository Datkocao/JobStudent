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
import { navItemsFor } from '../nav-items';

/** Nội dung menu bên trái. Được đặt trong <ion-menu> của MainLayout (ion-split-pane cần ion-menu là con trực tiếp). */
@Component({
  selector: 'app-sidebar',
  imports: [
    TranslatePipe,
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
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title class="brand">{{ 'appName' | translate }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <nav [attr.aria-label]="'mainMenu' | translate">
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
                <ion-label>{{ item.label | translate }}</ion-label>
                @if (badges.countFor(item.path); as count) {
                  <ion-badge
                    slot="end"
                    color="danger"
                    [attr.aria-label]="'newItemsCount' | translate: { count }"
                  >
                    {{ count }}
                  </ion-badge>
                }
              </ion-item>
            </ion-menu-toggle>
          }
        </ion-list>
      </nav>

    </ion-content>
    <div class="account">
      @if (user(); as user) {
        <ion-list lines="none">
          <ion-item>
            <ion-label>
              <h2>{{ user.fullName }}</h2>
              <p>{{ (user.role === 'employer' ? 'employer' : 'student') | translate }}</p>
            </ion-label>
          </ion-item>
          <ion-menu-toggle [autoHide]="false">
            <ion-item button detail="false" routerLink="/account" routerLinkActive="selected">
              <ion-icon slot="start" aria-hidden="true" [icon]="accountIcon" />
              <ion-label>{{ 'account' | translate }}</ion-label>
            </ion-item>
          </ion-menu-toggle>
          <ion-menu-toggle [autoHide]="false">
            <ion-item button detail="false" (click)="logout()">
              <ion-icon slot="start" aria-hidden="true" [icon]="logoutIcon" />
              <ion-label>{{ 'logout' | translate }}</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      height: 100%;
      border-inline-end: 1px solid var(--app-line);
    }
    .brand {
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ion-color-primary);
    }
    ion-list {
      background: transparent;
      padding: 8px;
    }
    ion-item {
      --background: transparent;
      --border-radius: var(--app-radius);
      margin-bottom: 4px;
    }
    ion-item.selected {
      --color: var(--ion-color-primary);
      --background: rgba(var(--ion-color-primary-rgb), 0.1);
      font-weight: 600;
    }
    ion-item.selected ion-icon {
      color: var(--ion-color-primary);
    }
    .account {
      border-top: 1px solid var(--app-line);
      padding-bottom: env(safe-area-inset-bottom, 0px);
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