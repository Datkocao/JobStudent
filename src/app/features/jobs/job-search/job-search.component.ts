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
