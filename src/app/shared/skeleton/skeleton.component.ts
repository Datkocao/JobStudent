import { TranslateService } from '@ngx-translate/core';
import { Component, computed, inject, input } from '@angular/core';
import { IonSkeletonText } from '@ionic/angular';

export type SkeletonVariant = 'text' | 'list' | 'card';

/** Khung chờ khi đang tải dữ liệu. */
@Component({
  selector: 'app-skeleton',
  imports: [IonSkeletonText],
  host: { role: 'status', '[attr.aria-label]': "translate.instant('loading')" },
  template: `
    @for (row of rows(); track row) {
      @switch (variant()) {
        @case ('card') {
          <div class="card">
            <ion-skeleton-text [animated]="true" class="cover" />
            <ion-skeleton-text [animated]="true" class="line wide" />
            <ion-skeleton-text [animated]="true" class="line" />
          </div>
        }
        @case ('list') {
          <div class="list">
            <ion-skeleton-text [animated]="true" class="avatar" />
            <div class="lines">
              <ion-skeleton-text [animated]="true" class="line wide" />
              <ion-skeleton-text [animated]="true" class="line" />
            </div>
          </div>
        }
        @default {
          <ion-skeleton-text [animated]="true" class="line" />
        }
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .card {
      margin-bottom: 16px;
    }
    .cover {
      height: 120px;
      margin: 0 0 12px;
      border-radius: 8px;
    }
    .list {
      display: flex;
      gap: 12px;
      align-items: center;
      margin-bottom: 16px;
    }
    .avatar {
      flex: none;
      width: 48px;
      height: 48px;
      margin: 0;
      border-radius: 50%;
    }
    .lines {
      flex: 1;
    }
    .line {
      height: 14px;
      margin: 0 0 8px;
      width: 60%;
    }
    .line.wide {
      width: 90%;
    }
  `,
})
export class Skeleton {
  protected readonly translate = inject(TranslateService);
  readonly variant = input<SkeletonVariant>('text');
  readonly count = input(3);

  protected readonly rows = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
