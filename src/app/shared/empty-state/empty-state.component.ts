import { TranslatePipe } from '@ngx-translate/core';
import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { fileTrayOutline } from 'ionicons/icons';

/** Màn hình trống: không có dữ liệu, không có kết quả tìm kiếm... Có thể chèn nút hành động bên trong. */
@Component({
  selector: 'app-empty-state',
  imports: [TranslatePipe, IonIcon],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input('');
  readonly icon = input(fileTrayOutline);
}
