import { TranslatePipe } from '@ngx-translate/core';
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
  imports: [TranslatePipe, RouterLink, JobCard, EmptyState, Skeleton],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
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
