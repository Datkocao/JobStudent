import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, model, signal } from '@angular/core';
import { IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption } from '@ionic/angular';
import { EMPTY_JOB_FILTER, JOB_TYPES, JobFilter, SHIFTS } from '../../../models/job.model';
import { parseSalary } from '../job-format';

/** Ô tìm từ khóa và bộ lọc. Dùng hai chiều: `<app-job-search [(filter)]="filter" />`. */
@Component({
  selector: 'app-job-search',
  imports: [LabelPipe, TranslatePipe, IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption],
  template: `
    <ion-searchbar
      [attr.aria-label]="'searchPlaceholder' | translate"
      [placeholder]="'searchPlaceholder' | translate"
      [debounce]="300"
      [value]="filter().keyword"
      (ionInput)="patch({ keyword: $event.detail.value ?? '' })"
    />
    <ion-button fill="outline" [attr.aria-expanded]="open()" (click)="open.set(!open())">
      {{ 'filter' | translate }}{{ activeCount() ? ' (' + activeCount() + ')' : '' }}
    </ion-button>
    @if (activeCount() || filter().keyword) {
      <ion-button fill="clear" (click)="clear()">{{ 'clearFilter' | translate }}</ion-button>
    }

    @if (open()) {
      <div class="fields">
        <ion-select
          [label]="'jobType' | translate"
          labelPlacement="stacked"
          fill="outline"
          [cancelText]="'cancel' | translate"
          [okText]="'select' | translate"
          [value]="filter().type"
          (ionChange)="patch({ type: $event.detail.value })"
        >
          <ion-select-option value="">{{ 'all' | translate }}</ion-select-option>
          @for (type of types; track type) {
            <ion-select-option [value]="type">{{ type | label }}</ion-select-option>
          }
        </ion-select>
        <ion-select
          [label]="'shift' | translate"
          labelPlacement="stacked"
          fill="outline"
          [cancelText]="'cancel' | translate"
          [okText]="'select' | translate"
          [multiple]="true"
          [value]="filter().shifts"
          (ionChange)="patch({ shifts: $event.detail.value })"
        >
          @for (shift of shifts; track shift) {
            <ion-select-option [value]="shift">{{ shift | label }}</ion-select-option>
          }
        </ion-select>
        <ion-input
          [label]="'area' | translate"
          labelPlacement="stacked"
          fill="outline"
          [debounce]="300"
          [value]="filter().area"
          (ionInput)="patch({ area: $event.detail.value ?? '' })"
        />
        <ion-input
          [label]="'minSalary' | translate"
          labelPlacement="stacked"
          fill="outline"
          inputmode="numeric"
          [helperText]="'minSalaryHelp' | translate"
          [value]="filter().minSalary?.toLocaleString('vi-VN') ?? ''"
          (ionChange)="patch({ minSalary: toSalary($event.detail.value) })"
        />
      </div>
    }
  `,
  styles: `
    ion-searchbar {
      padding-inline: 0;
    }
    .fields {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin: 12px 0;
    }
  `,
})
export class JobSearch {
  readonly filter = model.required<JobFilter>();

  protected readonly types = JOB_TYPES;
  protected readonly shifts = SHIFTS;
  protected readonly open = signal(false);
  protected readonly activeCount = computed(() => {
    const { type, area, shifts, minSalary } = this.filter();
    return [type, area.trim(), shifts.length, minSalary !== null].filter(Boolean).length;
  });

  protected patch(change: Partial<JobFilter>): void {
    this.filter.update((current) => ({ ...current, ...change }));
  }

  protected clear(): void {
    this.filter.set(EMPTY_JOB_FILTER);
  }

  protected toSalary(value: string | number | null | undefined): number | null {
    return parseSalary(String(value ?? ''));
  }
}
