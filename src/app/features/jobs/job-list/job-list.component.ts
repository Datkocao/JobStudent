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
  selector: 'app-job-list',
  imports: [TranslatePipe, IonButton, RouterLink, JobCard, JobSearch, EmptyState, Pagination, Skeleton],
  templateUrl: './job-list.component.html',
  styleUrl: './job-list.component.css',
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
  protected readonly garlandBulbs = GARLAND_BULBS;
  protected readonly snowflakes = SNOWFLAKES;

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
    const jobs = await this.jobService.getLatest(Infinity, this.filter());
    if (request === this.request) {
      this.jobs.set(jobs);
      this.loading.set(false);
    }
  }
}
