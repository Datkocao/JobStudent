import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonCard } from '@ionic/angular';
import { isListed, Job, matchingShifts, remainingSlots } from '../../../models/job.model';
import { formatArea } from '../job-format';

@Component({
  selector: 'app-job-card',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonCard],
  templateUrl: './job-card.component.html',
  styleUrl: './job-card.component.css',
})
export class JobCard {
  protected readonly formatArea = formatArea;
  readonly job = input.required<Job>();
  /** Lịch rảnh của sinh viên đang xem, để đánh dấu ca khớp. */
  readonly availability = input<readonly string[]>([]);
  protected readonly matches = computed(() =>
    matchingShifts(this.job().shifts, this.availability()),
  );
  protected readonly slotsLeft = computed(() => remainingSlots(this.job()));
  protected readonly initials = computed(() => {
    const source = (this.job().companyName || this.job().title || 'JS').trim();
    const parts = source.split(/\s+/).filter(Boolean);
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2)).toUpperCase();
  });
  /** Khóa dịch của tình trạng tin, rỗng nếu tin vẫn đang tuyển. */
  protected readonly note = computed(() => {
    const job = this.job();
    if (job.closed) {
      return 'jobClosed';
    }
    if (!isListed(job)) {
      return 'jobExpired';
    }
    return this.slotsLeft() === 0 ? 'jobFull' : '';
  });
}
