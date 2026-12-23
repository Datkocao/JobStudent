import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { Job } from '../../models/job.model';
import { EmptyState } from '../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { JobCard } from '../jobs/job-card/job-card.component';
import { JobService } from '../jobs/job.service';
import { injectAvailability } from '../profile/availability';

@Component({
  selector: 'app-home',
  imports: [RouterLink, JobCard, EmptyState, Skeleton],
  template: `
    <h1>Xin chào {{ user()?.fullName }}</h1>
    <h2>Việc làm mới nhất</h2>

    @if (loading()) {
      <app-skeleton variant="card" [count]="3" />
    } @else {
      @for (job of jobs(); track job.id) {
        <app-job-card [job]="job" [availability]="availability()" />
      } @empty {
        <app-empty-state
          title="Chưa có việc làm"
          message="Khi có tin tuyển dụng mới, chúng sẽ hiện ở đây."
        />
      }
    }
    <p><a routerLink="/jobs">Xem tất cả việc làm</a></p>
  `,
})
export class Home {
  private readonly jobService = inject(JobService);

  protected readonly user = inject(AuthService).user;
  protected readonly availability = injectAvailability();
  protected readonly loading = signal(true);
  protected readonly jobs = signal<Job[]>([]);

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    this.jobs.set((await this.jobService.getLatest(5)) ?? []);
    this.loading.set(false);
  }
}
