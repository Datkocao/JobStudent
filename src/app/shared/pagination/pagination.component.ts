import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, input, model } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { chevronBackOutline, chevronForwardOutline } from 'ionicons/icons';

/** Phân trang. Dùng hai chiều: `<app-pagination [(page)]="page" [total]="n" />`. */
@Component({
  selector: 'app-pagination',
  imports: [TranslatePipe, IonButton, IonIcon],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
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
