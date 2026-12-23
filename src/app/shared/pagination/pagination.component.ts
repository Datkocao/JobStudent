import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, input, model } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';

/** Phân trang. Dùng hai chiều: `<app-pagination [(page)]="page" [total]="n" />`. */
@Component({
  selector: 'app-pagination',
  imports: [TranslatePipe, IonButton, IonIcon],
  template: `
    @if (totalPages() > 1) {
      <nav [attr.aria-label]="'pagination' | translate">
        <ion-button
          fill="clear"
          [attr.aria-label]="'previousPage' | translate"
          [disabled]="page() <= 1"
          (click)="go(page() - 1)"
        >
          <ion-icon slot="icon-only" [icon]="icons.back" />
        </ion-button>
        <span aria-live="polite">{{ 'pageOf' | translate: { page: page(), total: totalPages() } }}</span>
        <ion-button
          fill="clear"
          [attr.aria-label]="'nextPage' | translate"
          [disabled]="page() >= totalPages()"
          (click)="go(page() + 1)"
        >
          <ion-icon slot="icon-only" [icon]="icons.forward" />
        </ion-button>
      </nav>
    }
  `,
  styles: `
    nav {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
  `,
})
export class Pagination {
  /** Trang hiện tại, bắt đầu từ 1. */
  readonly page = model(1);
  readonly pageSize = input(10);
  readonly total = input(0);

  protected readonly icons = { back: chevronBackOutline, forward: chevronForwardOutline };

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );

  protected go(target: number): void {
    this.page.set(Math.min(Math.max(target, 1), this.totalPages()));
  }
}
