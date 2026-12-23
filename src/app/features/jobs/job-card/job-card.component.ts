import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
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

@Component({
  selector: 'app-job-card',
  imports: [
    LabelPipe,
    TranslatePipe,
    RouterLink,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
  ],
  template: `
    <a [routerLink]="['/jobs', job().id]">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ job().title }}</ion-card-title>
          <ion-card-subtitle>{{ job().type | label }} · {{ job().area }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <strong>
            {{ 'salaryPerHour' | translate: { amount: job().salary.toLocaleString('vi-VN') } }}
          </strong>
          · {{ 'shiftList' | translate: { shifts: (job().shifts | label) } }}
          @if (matches().length) {
            <p class="match">
              {{ 'matchesAvailability' | translate: { shifts: (matches() | label) } }}
            </p>
          }
          @if (note()) {
            <p>{{ note() | translate }}</p>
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
  readonly job = input.required<Job>();
  /** Lịch rảnh của sinh viên đang xem, để đánh dấu ca khớp. */
  readonly availability = input<readonly string[]>([]);
  protected readonly matches = computed(() =>
    matchingShifts(this.job().shifts, this.availability()),
  );
  /** Khóa dịch của tình trạng tin, rỗng nếu tin vẫn đang tuyển. */
  protected readonly note = computed(() => {
    const job = this.job();
    if (job.closed) {
      return 'jobClosed';
    }
    if (!isListed(job)) {
      return 'jobExpired';
    }
    return remainingSlots(job) === 0 ? 'jobFull' : '';
  });
}
