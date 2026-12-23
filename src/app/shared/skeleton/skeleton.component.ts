import { TranslateService } from '@ngx-translate/core';
import { Component, computed, inject, input } from '@angular/core';
import { IonSkeletonText } from '@ionic/angular';

export type SkeletonVariant = 'text' | 'list' | 'card';

/** Khung chờ khi đang tải dữ liệu. */
@Component({
  selector: 'app-skeleton',
  imports: [IonSkeletonText],
  host: { role: 'status', '[attr.aria-label]': "translate.instant('loading')" },
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.css',
})
export class Skeleton {
  protected readonly translate = inject(TranslateService);
  readonly variant = input<SkeletonVariant>('text');
  readonly count = input(3);

  protected readonly rows = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
