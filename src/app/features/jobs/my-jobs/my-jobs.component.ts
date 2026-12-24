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
  templateUrl: './my-jobs.component.html',
  styleUrl: './my-jobs.component.css',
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
