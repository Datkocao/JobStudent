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

/** Một bóng đèn trên dây đèn trang trí. */
interface GarlandBulb {
  x: string;
  y: string;
  color: string;
}

/** Một bông tuyết rơi trong banner. */
interface HeroSnowflake {
  top: string;
  left: string;
  size: string;
  opacity: number;
  duration: string;
  delay: string;
}

const GARLAND_COLORS = ['#d6422f', '#ffd166', '#1fa56b'];

const GARLAND_BULBS: GarlandBulb[] = Array.from({ length: 13 }, (_, i) => ({
  x: `${15 + i * 90}px`,
  y: `${i % 2 === 0 ? 4 : 18}px`,
  color: GARLAND_COLORS[i % GARLAND_COLORS.length],
}));

const SNOWFLAKES: HeroSnowflake[] = Array.from({ length: 10 }, (_, i) => ({
  top: `${(i * 37) % 55}%`,
  left: `${(i * 131) % 100}%`,
  size: `${6 + (i % 3) * 3}px`,
  opacity: 0.5 + (i % 4) * 0.12,
  duration: `${6 + (i % 5)}s`,
  delay: `${-(i * 1.7).toFixed(1)}s`,
}));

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
  protected readonly garlandBulbs = GARLAND_BULBS;
  protected readonly snowflakes = SNOWFLAKES;

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    this.jobs.set((await this.jobService.getLatest(5)) ?? []);
    this.loading.set(false);
  }
}
