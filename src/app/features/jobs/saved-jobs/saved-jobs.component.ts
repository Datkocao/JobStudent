import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Job } from '../../../models/job.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ProfileService } from '../../profile/profile.service';
import { JobCard } from '../job-card/job-card.component';
import { JobService } from '../job.service';

@Component({
  selector: 'app-saved-jobs',
  imports: [TranslatePipe, IonButton, JobCard, EmptyState, Skeleton],
  template: `
    <h1>{{ 'savedJobsTitle' | translate }}</h1>

    @if (loading()) {
      <app-skeleton variant="card" [count]="3" />
    } @else if (jobs() === null) {
      <app-empty-state title="jobListError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      @for (job of jobs(); track job.id) {
        <app-job-card [job]="job" />
      } @empty {
        <app-empty-state title="noSavedJobs" message="noSavedJobsMessage" />
      }
    }
  `,
})
export class SavedJobs {
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);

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
    const ids = await this.profiles.getSavedJobIds(user.uid);
    if (ids === null) {
      this.jobs.set(null);
    } else {
      const jobs = await Promise.all(ids.map((id) => this.jobService.getById(id)));
      this.jobs.set(jobs.filter((job) => job !== null).reverse());
    }
    this.loading.set(false);
  }
}
