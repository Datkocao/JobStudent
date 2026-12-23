import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/auth/auth.service';
import { BadgeService } from '../../core/notifications/badge.service';
import { STATUS_LABELS } from '../../models/application.model';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { formatDate } from '../jobs/job-format';

/** Thông báo trong app: kết quả đơn (sinh viên), đơn đang chờ duyệt (nhà tuyển dụng). */
@Component({
  selector: 'app-notification-list',
  imports: [RouterLink, Skeleton, TranslatePipe],
  template: `
    <section aria-labelledby="notice-title">
      <h2 id="notice-title">{{ 'notifications' | translate }}</h2>
      @if (items(); as list) {
        <ul>
          @for (item of list.slice(0, 20); track item.application.id) {
            <li>
              @if (isEmployer()) {
                <a [routerLink]="['/jobs', item.application.jobId, 'applicants']">
                  {{
                    'applicantNotice'
                      | translate
                        : { name: item.application.cv.fullName, job: item.application.jobTitle }
                  }}
                </a>
              } @else {
                <a routerLink="/applications">
                  {{ item.application.jobTitle }}: {{ labels[item.application.status] | translate }}
                </a>
              }
              @if (item.isNew) {
                <strong>({{ 'newMark' | translate }})</strong>
              }
              <small>{{ 'appliedOn' | translate: { date: formatDate(item.application.createdAt) } }}</small>
            </li>
          } @empty {
            <li>{{ 'noNotifications' | translate }}</li>
          }
        </ul>
      } @else {
        <app-skeleton [count]="3" />
      }
    </section>
  `,
  styles: `
    section {
      margin-bottom: 32px;
    }
    ul {
      list-style: none;
      padding: 0;
    }
    li {
      padding: 8px 0;
      border-bottom: 1px solid var(--ion-color-light-shade);
    }
    small {
      display: block;
    }
  `,
})
export class NotificationList {
  private readonly auth = inject(AuthService);

  protected readonly items = inject(BadgeService).notices;
  protected readonly isEmployer = computed(() => this.auth.user()?.role === 'employer');
  protected readonly labels = STATUS_LABELS;
  protected readonly formatDate = formatDate;
}
