import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Job } from '../../../models/job.model';
import { paginate } from '../../../models/paged-result.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Pagination } from '../../../shared/pagination/pagination.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { JobCard } from '../job-card/job-card.component';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-list',
  imports: [IonButton, RouterLink, JobCard, EmptyState, Pagination, Skeleton],
  template: `
    <h1>Việc làm</h1>
    @if (isEmployer()) {
      <ion-button routerLink="/jobs/post" expand="block">Đăng tin mới</ion-button>
    }

    @if (loading()) {
      <app-skeleton variant="card" [count]="3" />
    } @else if (jobs() === null) {
      <app-empty-state title="Không tải được danh sách" message="Vui lòng thử lại." />
      <ion-button expand="block" (click)="load()">Thử lại</ion-button>
    } @else {
      @for (job of result().items; track job.id) {
        <app-job-card [job]="job" />
      } @empty {
        <app-empty-state
          title="Chưa có việc làm"
          message="Khi có tin tuyển dụng mới, chúng sẽ hiện ở đây."
        />
      }
      @if (result().total > pageSize) {
        <app-pagination [(page)]="page" [total]="result().total" [pageSize]="pageSize" />
      }
    }
  `,
})
export class JobList {
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);

  protected readonly pageSize = 10;
  protected readonly page = signal(1);
  protected readonly loading = signal(true);
  protected readonly jobs = signal<Job[] | null>(null);
  protected readonly result = computed(() =>
    paginate(this.jobs() ?? [], this.page(), this.pageSize),
  );
  protected readonly isEmployer = computed(() => this.auth.user()?.role === 'employer');

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.jobs.set(await this.jobService.getLatest());
    this.loading.set(false);
  }
}
