import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonBadge, IonFooter, IonIcon, IonToolbar } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { BadgeService } from '../../core/notifications/badge.service';
import { navItemsFor } from '../nav-items';

/** Thanh điều hướng dưới cùng, chỉ hiện trên màn hình nhỏ (màn hình rộng đã có sidebar). */
@Component({
  selector: 'app-footer',
  imports: [IonBadge, IonFooter, IonToolbar, IonIcon, RouterLink, RouterLinkActive],
  template: `
    <ion-footer>
      <ion-toolbar>
        <nav aria-label="Điều hướng nhanh">
          @for (item of items(); track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              ariaCurrentWhenActive="page"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
            >
              <ion-icon aria-hidden="true" [icon]="item.icon" />
              <span>{{ item.label }}</span>
              @if (badges.countFor(item.path); as count) {
                <ion-badge color="danger" [attr.aria-label]="count + ' mục mới'">
                  {{ count }}
                </ion-badge>
              }
            </a>
          }
        </nav>
      </ion-toolbar>
    </ion-footer>
  `,
  styles: `
    @media (min-width: 768px) {
      :host {
        display: none;
      }
    }
    nav {
      display: flex;
    }
    a {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 8px 4px;
      font-size: 0.75rem;
      color: var(--ion-color-medium-shade);
      text-decoration: none;
    }
    a.active {
      color: var(--ion-color-primary);
      font-weight: 600;
    }
    ion-icon {
      font-size: 24px;
    }
    ion-badge {
      position: absolute;
      top: 2px;
      left: calc(50% + 6px);
    }
  `,
})
export class Footer {
  private readonly user = inject(AuthService).user;
  protected readonly badges = inject(BadgeService);
  protected readonly items = computed(() => navItemsFor(this.user()?.role));
}
