import { Component, computed, model, signal } from '@angular/core';
import { IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption } from '@ionic/angular';
import { EMPTY_JOB_FILTER, JOB_TYPES, JobFilter, PROVINCES, SHIFTS } from '../../../models/job.model';
import { parseSalary } from '../job-format';

/** Ô tìm từ khóa và bộ lọc. Dùng hai chiều: `<app-job-search [(filter)]="filter" />`. */
@Component({
  selector: 'app-job-search',
  imports: [IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption],
  template: `
    <ion-searchbar
      aria-label="Tìm việc theo từ khóa"
      placeholder="Tìm việc theo từ khóa"
      [debounce]="300"
      [value]="filter().keyword"
      (ionInput)="patch({ keyword: $event.detail.value ?? '' })"
    />
    <ion-button fill="outline" [attr.aria-expanded]="open()" (click)="open.set(!open())">
      Bộ lọc{{ activeCount() ? ' (' + activeCount() + ')' : '' }}
    </ion-button>
    @if (activeCount() || filter().keyword) {
      <ion-button fill="clear" (click)="clear()">Xóa lọc</ion-button>
    }

    @if (open()) {
      <div class="fields">
        <ion-select
          label="Loại việc"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          [value]="filter().type"
          (ionChange)="patch({ type: $event.detail.value })"
        >
          <ion-select-option value="">Tất cả</ion-select-option>
          @for (type of types; track type) {
            <ion-select-option [value]="type">{{ type }}</ion-select-option>
          }
        </ion-select>
        <ion-select
          label="Ca làm"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          [multiple]="true"
          [value]="filter().shifts"
          (ionChange)="patch({ shifts: $event.detail.value })"
        >
          @for (shift of shifts; track shift) {
            <ion-select-option [value]="shift">{{ shift }}</ion-select-option>
          }
        </ion-select>
        <ion-select
          label="Tỉnh/Thành phố"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          [value]="filter().province"
          (ionChange)="patch({ province: $event.detail.value })"
        >
          <ion-select-option value="">Tất cả</ion-select-option>
          @for (province of provinces; track province) {
            <ion-select-option [value]="province">{{ province }}</ion-select-option>
          }
        </ion-select>
        <ion-input
          label="Khu vực (phường, xã, đường)"
          labelPlacement="stacked"
          fill="outline"
          [debounce]="300"
          [value]="filter().area"
          (ionInput)="patch({ area: $event.detail.value ?? '' })"
        />
        <ion-input
          label="Lương tối thiểu mỗi giờ (VNĐ)"
          labelPlacement="stacked"
          fill="outline"
          inputmode="numeric"
          helperText="Nhập 25 sẽ tính là 25.000"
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
  protected readonly provinces = PROVINCES;
  protected readonly shifts = SHIFTS;
  protected readonly open = signal(false);
  protected readonly activeCount = computed(() => {
    const { type, province, area, shifts, minSalary } = this.filter();
    return [type, province, area.trim(), shifts.length, minSalary !== null].filter(Boolean).length;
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
