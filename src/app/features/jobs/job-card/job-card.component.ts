import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
} from '@ionic/angular';
import { isListed, Job, matchingShifts, remainingSlots } from '../../../models/job.model';
import { formatArea, formatSalary } from '../job-format';

@Component({
  selector: 'app-job-card',
  imports: [RouterLink, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent],
  template: `
    <a [routerLink]="['/jobs', job().id]">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ job().title }}</ion-card-title>
          <ion-card-subtitle>{{ job().type }} · {{ formatArea(job().area, job().province) }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          @if (job().verified) {
            <p><strong>✓ Nhà tuyển dụng đã xác thực</strong></p>
          }
          <strong>{{ salary() }}</strong> · Ca {{ job().shifts.join(', ') }}
          @if (matches().length) {
            <p class="match">Khớp lịch rảnh: {{ matches().join(', ') }}</p>
          }
          @if (note(); as note) {
            <p>{{ note }}</p>
          }
        </ion-card-content>
      </ion-card>
    </a>
  `,
  styles: `
    a {
      display: block;
      text-decoration: none;
    }
    ion-card {
      margin: 0 0 12px;
    }
    .match {
      color: var(--ion-color-primary);
      font-weight: 600;
    }
  `,
})
export class JobCard {
  protected readonly formatArea = formatArea;
  readonly job = input.required<Job>();
  /** Lịch rảnh của sinh viên đang xem, để đánh dấu ca khớp. */
  readonly availability = input<readonly string[]>([]);
  protected readonly matches = computed(() =>
    matchingShifts(this.job().shifts, this.availability()),
  );
  protected readonly note = computed(() => {
    const job = this.job();
    if (job.closed) {
      return 'Đã đóng';
    }
    if (!isListed(job)) {
      return 'Đã hết hạn';
    }
    return remainingSlots(job) === 0 ? 'Đã đủ người' : '';
  });
  protected readonly salary = computed(() => formatSalary(this.job().salary));
}
