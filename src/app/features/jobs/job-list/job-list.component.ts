import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Job, JobFilter } from '../../../models/job.model';
import { paginate } from '../../../models/paged-result.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Pagination } from '../../../shared/pagination/pagination.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { injectAvailability } from '../../profile/availability';
import { filterJobs } from '../job-filter';
import { JobSearch } from '../job-search/job-search.component';
import { JobCard } from '../job-card/job-card.component';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-list',
  imports: [TranslatePipe, IonButton, RouterLink, JobCard, JobSearch, EmptyState, Pagination, Skeleton],
  template: `
    <h1>{{ 'jobs' | translate }}</h1>
    @if (isEmployer()) {
      <ion-button routerLink="/jobs/post" expand="block">{{ 'postNewJob' | translate }}</ion-button>
    }
    <app-job-search [filter]="filter()" (filterChange)="applyFilter($event)" />

    @if (loading()) {
      <app-skeleton variant="card" [count]="3" />
    } @else if (jobs() === null) {
      <app-empty-state title="jobListError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      <p role="status">{{ 'jobCount' | translate: { count: result().total } }}</p>
      @for (job of result().items; track job.id) {
        <app-job-card [job]="job" [availability]="availability()" />
      } @empty {
        <app-empty-state
          title="noMatchingJobs"
          message="noMatchingJobsMessage"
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

  protected readonly availability = injectAvailability();
  protected readonly pageSize = 10;
  protected readonly page = signal(1);
  protected readonly loading = signal(true);
  protected readonly jobs = signal<Job[] | null>(null);
  protected readonly filter = this.jobService.filter.asReadonly();
  protected readonly result = computed(() =>
    paginate(filterJobs(this.jobs() ?? [], this.filter()), this.page(), this.pageSize),
  );
  /** Số thứ tự lần tải, để bỏ kết quả cũ về muộn. */
  private request = 0;
  protected readonly isEmployer = computed(() => this.auth.user()?.role === 'employer');

  constructor() {
    void this.load();
  }

  protected applyFilter(next: JobFilter): void {
    const previous = this.filter();
    this.jobService.filter.set(next);
    this.page.set(1);
    // Chỉ tải lại khi điều kiện lọc trên Firestore thay đổi.
    if (next.type !== previous.type || next.shifts.join() !== previous.shifts.join()) {
      void this.load();
    }
  }

  protected async load(): Promise<void> {
    const request = ++this.request;
    this.loading.set(true);
    const jobs = await this.jobService.getLatest(100, this.filter());
    if (request === this.request) {
      this.jobs.set(jobs);
      this.loading.set(false);
    }
  }
}
