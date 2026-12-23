import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { BadgeService } from '../../../core/notifications/badge.service';
import { Job } from '../../../models/job.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { JobCard } from '../job-card/job-card.component';
import { JobService } from '../job.service';

@Component({
  selector: 'app-my-jobs',
  imports: [TranslatePipe, IonButton, RouterLink, JobCard, EmptyState, Skeleton],
  template: `
    <h1>{{ 'myJobsTitle' | translate }}</h1>

    @if (loading()) {
      <app-skeleton variant="card" [count]="3" />
    } @else if (jobs() === null) {
      <app-empty-state title="jobListError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      @for (job of jobs(); track job.id) {
        <app-job-card [job]="job" />
        @if (badges.countForJob(job.id); as count) {
          <ion-button fill="clear" color="danger" [routerLink]="['/jobs', job.id, 'applicants']">
            {{ 'newApplicationCount' | translate: { count } }}
          </ion-button>
        }
      } @empty {
        <app-empty-state title="noPostedJobs" message="noPostedJobsMessage" />
      }
    }
  `,
})
export class MyJobs {
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);
  protected readonly badges = inject(BadgeService);

  protected readonly loading = signal(true);
  protected readonly jobs = signal<Job[] | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    this.loading.set(true);
    this.jobs.set(await this.jobService.getByEmployer(user.uid));
    this.loading.set(false);
  }
}
