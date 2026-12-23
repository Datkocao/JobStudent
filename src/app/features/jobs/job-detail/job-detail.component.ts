import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Application, isProfileReady } from '../../../models/application.model';
import { Job, matchingShifts, remainingSlots } from '../../../models/job.model';
import { ConfirmDialogService } from '../../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { ApplicationService } from '../../applications/application.service';
import { injectAvailability } from '../../profile/availability';
import { ProfileService } from '../../profile/profile.service';
import { formatArea, formatDate, formatSalary } from '../job-format';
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
      @if (job.verified) {
        <p><strong>✓ Nhà tuyển dụng đã xác thực</strong></p>
      }
      @if (isOwner()) {
        <ion-button [routerLink]="['/jobs', job.id, 'edit']">Sửa tin</ion-button>
        <ion-button [routerLink]="['/jobs', job.id, 'applicants']">
          Ứng viên ({{ applicantCount() }})
        </ion-button>
        @if (!job.closed) {
          <ion-button color="danger" [disabled]="busy()" (click)="close(job)">Đóng tin</ion-button>
        }
      }
      @if (job.closed) {
        <p role="status"><strong>Tin đã đóng</strong></p>
      } @else if (!isOpenDate()) {
        <p role="status"><strong>Tin đã hết hạn</strong></p>
      } @else if (slots() === 0) {
        <p role="status"><strong>Đã đủ người</strong></p>
      }
      @if (matches().length) {
        <p><strong>Khớp lịch rảnh: {{ matches().join(', ') }}</strong></p>
      }
      <dl>
        <dt>Lương</dt>
        <dd>{{ formatSalary(job.salary) }}</dd>
        <dt>Khu vực</dt>
        <dd>{{ formatArea(job.area, job.province) }}</dd>
        <dt>Loại việc</dt>
        <dd>{{ job.type }}</dd>
        <dt>Ca làm</dt>
        <dd>{{ job.shifts.join(', ') }}</dd>
        <dt>Còn tuyển</dt>
        <dd>{{ slots() }} / {{ job.quantity }}</dd>
        <dt>Hạn nộp</dt>
        <dd>{{ formatDate(job.deadline) }}</dd>
      </dl>
      <h2>Mô tả</h2>
      <p>{{ job.description }}</p>
      <h2>Yêu cầu</h2>
      <p>{{ job.requirements }}</p>
      @if (job.companyName) {
        <h2>Liên hệ</h2>
        <p>{{ job.companyName }}</p>
        <p>{{ job.companyAddress }}</p>
        <p><a [href]="'tel:' + job.contactPhone">{{ job.contactPhone }}</a></p>
        <p><a [href]="'mailto:' + job.contactEmail">{{ job.contactEmail }}</a></p>
      }

      @if (isStudent()) {
        <ion-button fill="outline" [disabled]="busy()" (click)="toggleSaved(job)">
          {{ saved() ? 'Bỏ lưu' : 'Lưu tin' }}
        </ion-button>
        @if (application() === undefined) {
          <p role="status">Đang kiểm tra đơn của bạn…</p>
        } @else if (application()?.status === 'accepted') {
          <p><strong>Bạn đã được nhận.</strong> {{ application()?.message }}</p>
          <ion-button routerLink="/applications" expand="block">Xem đơn của tôi</ion-button>
        } @else if (application()?.status === 'pending') {
          <p>Đơn của bạn đang chờ duyệt.</p>
          <ion-button routerLink="/applications" expand="block">Xem đơn của tôi</ion-button>
        } @else if (isOpen()) {
          <ion-button expand="block" [disabled]="busy()" (click)="apply(job)">
            {{ application() ? 'Nộp lại' : 'Ứng tuyển' }}
          </ion-button>
        }
      }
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
  private readonly applications = inject(ApplicationService);
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);

  protected readonly formatSalary = formatSalary;
  protected readonly formatDate = formatDate;
  protected readonly formatArea = formatArea;
  protected readonly availability = injectAvailability();
  protected readonly loading = signal(true);
  protected readonly job = signal<Job | null>(null);
  protected readonly busy = signal(false);
  protected readonly saved = signal(false);
  protected readonly applicantCount = signal(0);
  /** undefined: chưa biết. null: chưa nộp. */
  protected readonly application = signal<Application | null | undefined>(undefined);

  protected readonly isStudent = computed(() => this.auth.user()?.role === 'student');
  protected readonly isOwner = computed(() => this.job()?.employerId === this.auth.user()?.uid);
  protected readonly slots = computed(() => {
    const job = this.job();
    return job ? remainingSlots(job) : 0;
  });
  protected readonly isOpenDate = computed(() => {
    const job = this.job();
    return job !== null && job.deadline >= new Date();
  });
  protected readonly isOpen = computed(
    () => !this.job()?.closed && this.isOpenDate() && this.slots() > 0,
  );
  protected readonly matches = computed(() =>
    matchingShifts(this.job()?.shifts ?? [], this.availability()),
  );

  constructor() {
    const id = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
    void this.load(id);
  }

  protected async apply(job: Job): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    if (this.application()?.status === 'rejected') {
      const again = await this.confirmDialog.confirm({
        header: 'Nộp lại?',
        message: 'Bạn đã bị từ chối tin này, vẫn nộp lại?',
        confirmText: 'Có',
        cancelText: 'Không',
      });
      if (!again) {
        return;
      }
    }
    this.busy.set(true);
    const profile = await this.profiles.get(user.uid);
    if (!profile || !isProfileReady(profile)) {
      this.busy.set(false);
      if (!profile) {
        return;
      }
      const edit = await this.confirmDialog.confirm({
        header: 'Hồ sơ chưa đủ',
        message:
          'Cần họ tên, số điện thoại và ít nhất một trong: kỹ năng, kinh nghiệm, học vấn, hoạt động tiêu biểu, link CV.',
        confirmText: 'Hoàn thiện hồ sơ',
      });
      if (edit) {
        await this.router.navigateByUrl('/profile?sua=1');
      }
      return;
    }
    const send = await this.confirmDialog.confirm({
      header: 'Gửi CV này?',
      message: [
        `${profile.fullName} - ${profile.phone}.`,
        `Kỹ năng: ${profile.skills.join(', ') || 'chưa có'}.`,
        `Kinh nghiệm: ${profile.experience || 'chưa có'}.`,
        `Link CV: ${profile.cvUrl ? 'có' : 'chưa có'}.`,
      ].join(' '),
      confirmText: 'Gửi',
    });
    if (send && (await this.applications.submit(job, user.uid, { ...profile, email: user.email }))) {
      void this.toast.success('Đã nộp đơn');
      this.application.set(await this.applications.find(job.id, user.uid));
    }
    this.busy.set(false);
  }

  protected async toggleSaved(job: Job): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    const next = !this.saved();
    this.busy.set(true);
    if (await this.profiles.setSaved(user.uid, job.id, next)) {
      this.saved.set(next);
    }
    this.busy.set(false);
  }

  protected async close(job: Job): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'Đóng tin tuyển dụng?',
      message: 'Tin sẽ ẩn khỏi danh sách và không nhận đơn mới.',
      confirmText: 'Đóng tin',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    if (await this.jobService.close(job.id)) {
      void this.toast.success('Đã đóng tin');
      this.job.set({ ...job, closed: true });
    }
    this.busy.set(false);
  }

  private async load(id: string): Promise<void> {
    const job = await this.jobService.getById(id);
    this.job.set(job);
    this.loading.set(false);
    const user = this.auth.user();
    if (!job || !user) {
      return;
    }
    if (user.role === 'student') {
      this.application.set(await this.applications.find(job.id, user.uid));
      this.saved.set((await this.profiles.getSavedJobIds(user.uid))?.includes(job.id) ?? false);
    } else if (job.employerId === user.uid) {
      this.applicantCount.set((await this.applications.listForJob(user.uid, job.id))?.length ?? 0);
    }
  }
}
