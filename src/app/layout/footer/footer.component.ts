import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IonFooter, IonIcon, IonToolbar } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { navItemsFor } from '../nav-items';

/** Thanh điều hướng dưới cùng, chỉ hiện trên màn hình nhỏ (màn hình rộng đã có sidebar). */
@Component({
  selector: 'app-footer',
  imports: [TranslatePipe, IonFooter, IonToolbar, IonIcon, RouterLink, RouterLinkActive],
  template: `
    <ion-footer class="ion-no-border">
      <ion-toolbar>
        <nav [attr.aria-label]="'quickNav' | translate">
          @for (item of items(); track item.path) {
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              ariaCurrentWhenActive="page"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
            >
              <ion-icon aria-hidden="true" [icon]="item.icon" />
              <span>{{ item.label | translate }}</span>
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
    ion-toolbar {
      --border-width: 1px 0 0;
      --border-color: var(--app-line);
    }
    nav {
      display: flex;
    }
    a {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 8px 4px;
      min-height: 56px;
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
  `,
})
export class Footer {
  private readonly user = inject(AuthService).user;
  protected readonly items = computed(() => navItemsFor(this.user()?.role));
}
