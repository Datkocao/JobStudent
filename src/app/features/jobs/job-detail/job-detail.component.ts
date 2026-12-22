import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Job } from '../../../models/job.model';
import { ConfirmDialogService } from '../../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { formatDate, formatSalary } from '../job-format';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-detail',
  imports: [RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <a routerLink="/jobs">← Danh sách việc làm</a>

    @if (loading()) {
      <app-skeleton [count]="6" />
    } @else if (job(); as job) {
      <h1>{{ job.title }}</h1>
      @if (isOwner()) {
        <ion-button [routerLink]="['/jobs', job.id, 'edit']">Sửa tin</ion-button>
        <ion-button color="danger" [disabled]="deleting()" (click)="remove(job)">Xóa tin</ion-button>
      }
      <dl>
        <dt>Lương</dt>
        <dd>{{ formatSalary(job.salary) }}</dd>
        <dt>Khu vực</dt>
        <dd>{{ job.area }}</dd>
        <dt>Loại việc</dt>
        <dd>{{ job.type }}</dd>
        <dt>Ca làm</dt>
        <dd>{{ job.shifts.join(', ') }}</dd>
        <dt>Số lượng</dt>
        <dd>{{ job.quantity }}</dd>
        <dt>Hạn nộp</dt>
        <dd>{{ formatDate(job.deadline) }}</dd>
      </dl>
      <h2>Mô tả</h2>
      <p>{{ job.description }}</p>
      <h2>Yêu cầu</h2>
      <p>{{ job.requirements }}</p>
    } @else {
      <app-empty-state title="Không tìm thấy tin" message="Tin này không còn hoặc chưa tải được." />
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

  protected readonly formatSalary = formatSalary;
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
      header: 'Xóa tin tuyển dụng?',
      message: 'Thao tác này không thể hoàn tác.',
      confirmText: 'Xóa',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.deleting.set(true);
    if (await this.jobService.remove(job.id)) {
      void this.toast.success('Đã xóa tin');
      await this.router.navigate(['/jobs'], { replaceUrl: true });
    }
    this.deleting.set(false);
  }

  private async load(id: string): Promise<void> {
    this.job.set(await this.jobService.getById(id));
    this.loading.set(false);
  }
}
