import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, model, signal } from '@angular/core';
import { IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption } from '@ionic/angular';
import { EMPTY_JOB_FILTER, JOB_TYPES, JobFilter, PROVINCES, SHIFTS } from '../../../models/job.model';
import { parseSalary } from '../job-format';

/** Ô tìm từ khóa và bộ lọc. Dùng hai chiều: `<app-job-search [(filter)]="filter" />`. */
@Component({
  selector: 'app-job-search',
  imports: [LabelPipe, TranslatePipe, IonButton, IonInput, IonSearchbar, IonSelect, IonSelectOption],
  templateUrl: './job-search.component.html',
  styleUrl: './job-search.component.css',
})
export class JobSearch {
  readonly filter = model.required<JobFilter>();

  protected readonly types = JOB_TYPES;
  protected readonly quickTypes = JOB_TYPES.filter((type) => type !== 'Khác');
  protected readonly provinces = PROVINCES;
  protected readonly shifts = SHIFTS;
  protected readonly open = signal(false);
  protected readonly activeCount = computed(() => {
    const { type, province, area, shifts, employment } = this.filter();
    return [type, province, area.trim(), shifts.length, employment].filter(Boolean).length;
  });

  protected patch(change: Partial<JobFilter>): void {
    this.filter.update((current) => ({ ...current, ...change }));
  }

  protected toggleType(type: string): void {
    this.patch({ type: this.filter().type === type ? '' : type });
  }

  protected clear(): void {
    this.filter.set(EMPTY_JOB_FILTER);
  }

  protected setSalary(key: 'salaryFrom' | 'salaryTo', event: CustomEvent): void {
    const input = event.target as HTMLIonInputElement;
    const amount = parseSalary(String(input.value ?? ''), this.filter().employment || 'part');
    // Ghi thẳng vào ô, vì giá trị lọc có thể không đổi (đang 30.000 mà gõ lại "30").
    input.value = amount?.toLocaleString('vi-VN') ?? '';
    this.patch({ [key]: amount });
  }
}
