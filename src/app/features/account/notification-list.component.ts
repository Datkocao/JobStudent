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
    <section class="app-card" aria-labelledby="notice-title">
      <h2 id="notice-title">{{ 'notifications' | translate }}</h2>
      @if (items(); as list) {
        <ul>
          @for (item of list.slice(0, 20); track item.application.id) {
            <li>
              <div class="notice-row">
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
                  <span class="app-badge app-badge--danger">{{ 'newMark' | translate }}</span>
                }
              </div>
              <small>{{ 'appliedOn' | translate: { date: formatDate(item.application.createdAt) } }}</small>
            </li>
          } @empty {
            <li class="empty">{{ 'noNotifications' | translate }}</li>
          }
        </ul>
      } @else {
        <app-skeleton [count]="3" />
      }
    </section>
  `,
  styles: `
    h2 {
      margin: 0 0 12px;
      font-size: 1.0625rem;
      font-weight: 600;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    li {
      padding: 10px 0;
      border-bottom: 1px solid var(--app-line);
    }
    li:last-child {
      border-bottom: 0;
      padding-bottom: 0;
    }
    .notice-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    a {
      color: var(--ion-text-color);
      font-size: 0.875rem;
      font-weight: 500;
      text-decoration: none;
      line-height: 1.45;
    }
    a:hover {
      color: var(--ion-color-primary);
      text-decoration: underline;
    }
    small {
      display: block;
      margin-top: 4px;
      font-size: 0.75rem;
      color: var(--app-text-muted);
    }
    .empty {
      font-size: 0.875rem;
      color: var(--app-text-muted);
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
