import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Job } from '../../../models/job.model';
import { ConfirmDialogService } from '../../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { formatDate } from '../job-format';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-detail',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <a routerLink="/jobs">← {{ 'backToJobs' | translate }}</a>

    @if (loading()) {
      <app-skeleton [count]="6" />
    } @else if (job(); as job) {
      <h1>{{ job.title }}</h1>
      @if (isOwner()) {
        <ion-button [routerLink]="['/jobs', job.id, 'edit']">{{ 'editJob' | translate }}</ion-button>
        <ion-button color="danger" [disabled]="deleting()" (click)="remove(job)">{{ 'deleteJob' | translate }}</ion-button>
      }
      <dl>
        <dt>{{ 'salary' | translate }}</dt>
        <dd>{{ 'salaryPerHour' | translate: { amount: job.salary.toLocaleString('vi-VN') } }}</dd>
        <dt>{{ 'area' | translate }}</dt>
        <dd>{{ job.area }}</dd>
        <dt>{{ 'jobType' | translate }}</dt>
        <dd>{{ job.type | label }}</dd>
        <dt>{{ 'shift' | translate }}</dt>
        <dd>{{ job.shifts | label }}</dd>
        <dt>{{ 'quantity' | translate }}</dt>
        <dd>{{ job.quantity }}</dd>
        <dt>{{ 'deadline' | translate }}</dt>
        <dd>{{ formatDate(job.deadline) }}</dd>
      </dl>
      <h2>{{ 'description' | translate }}</h2>
      <p>{{ job.description }}</p>
      <h2>{{ 'requirements' | translate }}</h2>
      <p>{{ job.requirements }}</p>
    } @else {
      <app-empty-state title="jobNotFound" message="jobNotFoundMessage" />
    }
  `,
  styles: `
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 8px 16px;
    }
    dt {
      font-weight: 600;
    }
    dd {
      margin: 0;
    }
    p {
      white-space: pre-line;
    }
  `,
})
export class JobDetail {
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);

  protected readonly formatDate = formatDate;
  protected readonly loading = signal(true);
  protected readonly job = signal<Job | null>(null);
  protected readonly deleting = signal(false);
  protected readonly isOwner = computed(() => this.job()?.employerId === this.auth.user()?.uid);

  constructor() {
    const id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
    void this.load(id);
  }

  protected async remove(job: Job): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'deleteJobConfirm',
      message: 'cannotUndo',
      confirmText: 'delete',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.deleting.set(true);
    if (await this.jobService.remove(job.id)) {
      void this.toast.success('jobDeleted');
      await this.router.navigate(['/jobs'], { replaceUrl: true });
    }
    this.deleting.set(false);
  }

  private async load(id: string): Promise<void> {
    this.job.set(await this.jobService.getById(id));
    this.loading.set(false);
  }
}
