import { TranslatePipe } from '@ngx-translate/core';
import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { fileTrayOutline } from 'ionicons/icons';

/** Màn hình trống: không có dữ liệu, không có kết quả tìm kiếm... Có thể chèn nút hành động bên trong. */
@Component({
  selector: 'app-empty-state',
  imports: [TranslatePipe, IonIcon],
  template: `
    <ion-icon [icon]="icon()" aria-hidden="true" />
    <h2>{{ title() | translate }}</h2>
    @if (message()) {
      <p>{{ message() | translate }}</p>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 48px 24px;
      text-align: center;
      color: var(--ion-color-medium);
    }
    ion-icon {
      font-size: 56px;
      margin-bottom: 12px;
    }
    h2 {
      margin: 0 0 4px;
      font-size: 1.125rem;
      color: var(--ion-text-color);
    }
    p {
      margin: 0 0 16px;
      max-width: 32ch;
    }
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly icon = input(fileTrayOutline);
}
