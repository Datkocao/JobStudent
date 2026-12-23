import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { Application, STATUS_LABELS } from '../../models/application.model';
import { Job, matchingShifts, remainingSlots } from '../../models/job.model';
import { ConfirmDialogService } from '../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { JobService } from '../jobs/job.service';
import { ApplicationService } from './application.service';

@Component({
  selector: 'app-applicant-list',
  imports: [RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <a [routerLink]="['/jobs', jobId]">← Quay lại tin</a>
    <h1>Ứng viên</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (job() === null || items() === null) {
      <app-empty-state title="Không tải được danh sách" message="Vui lòng thử lại." />
      <ion-button expand="block" (click)="load()">Thử lại</ion-button>
    } @else {
      <p role="status">
        {{ job()!.title }}: còn tuyển {{ slots(job()!) }} / {{ job()!.quantity }}
      </p>
      @for (item of items(); track item.id) {
        <article>
          <h2>{{ item.cv.fullName }} · {{ labels[item.status] }}</h2>
          <p>
            <a [href]="'tel:' + item.cv.phone">{{ item.cv.phone }}</a> ·
            <a [href]="'mailto:' + item.cv.email">{{ item.cv.email }}</a>
          </p>
          <p>Kỹ năng: {{ item.cv.skills.join(', ') || 'chưa có' }}</p>
          <p class="pre">Kinh nghiệm: {{ item.cv.experience || 'chưa có' }}</p>
          <p>Lịch rảnh: {{ item.cv.availability.join(', ') || 'chưa có' }}</p>
          @if (matches(item); as matched) {
            <p><strong>Khớp lịch rảnh: {{ matched }}</strong></p>
          }
          @if (isDriveLink(item.cv.cvUrl)) {
            <p><a [href]="item.cv.cvUrl" target="_blank" rel="noopener">Mở CV PDF</a></p>
          }
          @if (item.status === 'pending') {
            <ion-button [disabled]="busy() || slots(job()!) === 0" (click)="accept(item)">
              Nhận
            </ion-button>
            <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="reject(item)">
              Từ chối
            </ion-button>
          } @else if (item.status === 'accepted') {
            @if (item.message) {
              <p>Lời nhắn đã gửi: {{ item.message }}</p>
            }
            <ion-button fill="outline" [disabled]="busy()" (click)="cancel(item)">
              Hủy nhận
            </ion-button>
          }
        </article>
      } @empty {
        <app-empty-state title="Chưa có ứng viên" message="Đơn nộp vào tin sẽ hiện ở đây." />
      }
    }
  `,
  styles: `
    article {
      padding: 12px 0;
      border-bottom: 1px solid var(--ion-color-light-shade);
    }
    h2 {
      font-size: 1.125rem;
    }
    .pre {
      white-space: pre-line;
    }
  `,
})
export class ApplicantList {
  private readonly applications = inject(ApplicationService);
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly jobId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly labels = STATUS_LABELS;
  protected readonly slots = remainingSlots;
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly job = signal<Job | null>(null);
  protected readonly items = signal<Application[] | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    this.loading.set(true);
    await this.refresh(user.uid);
    this.loading.set(false);
  }

  protected matches(item: Application): string {
    return matchingShifts(this.job()?.shifts ?? [], item.cv.availability).join(', ');
  }

  /** Link do sinh viên gửi, chỉ mở nếu đúng là Google Drive. */
  protected isDriveLink(url: string): boolean {
    return url.startsWith('https://drive.google.com/');
  }

  protected async accept(item: Application): Promise<void> {
    const message = await this.confirmDialog.prompt(
      `Nhận ${item.cv.fullName}?`,
      'Lời nhắn, ví dụ: Thứ 7, 9h đến phỏng vấn',
      'Nhận',
    );
    if (message !== null) {
      await this.act(() => this.applications.accept(item, message));
    }
  }

  protected async reject(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'Từ chối đơn?',
      message: item.cv.fullName,
      confirmText: 'Từ chối',
      destructive: true,
    });
    if (confirmed) {
      await this.act(() => this.applications.reject(item.id));
    }
  }

  protected async cancel(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'Hủy nhận?',
      message: 'Đơn về trạng thái đang chờ và tin được cộng lại 1 chỗ.',
      confirmText: 'Hủy nhận',
      cancelText: 'Không',
    });
    if (confirmed) {
      await this.act(() => this.applications.cancelAccept(item));
    }
  }

  private async act(action: () => Promise<boolean>): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    this.busy.set(true);
    await action();
    await this.refresh(user.uid);
    this.busy.set(false);
  }

  private async refresh(uid: string): Promise<void> {
    const job = await this.jobService.getById(this.jobId);
    this.job.set(job?.employerId === uid ? job : null);
    this.items.set(await this.applications.listForJob(uid, this.jobId));
  }
}
