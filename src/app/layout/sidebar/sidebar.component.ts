import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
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
import { NAV_ITEMS } from '../nav-items';

/** Nội dung menu bên trái. Được đặt trong <ion-menu> của MainLayout (ion-split-pane cần ion-menu là con trực tiếp). */
@Component({
  selector: 'app-sidebar',
  imports: [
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
          @for (item of items; track item.path) {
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
              </ion-item>
            </ion-menu-toggle>
          }
        </ion-list>
      </nav>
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
  protected readonly items = NAV_ITEMS;
}
