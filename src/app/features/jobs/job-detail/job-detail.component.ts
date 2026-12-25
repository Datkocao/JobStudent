import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { DOC_KINDS, DocKind } from '../../../models/verification.model';
import { VerificationService } from '../../verification/verification.service';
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
import { formatArea, formatDate } from '../job-format';
import { JobService } from '../job.service';

@Component({
  selector: 'app-job-detail',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
  templateUrl: './job-detail.component.html',
  styleUrl: './job-detail.component.css',
})
export class JobDetail {
  private readonly verification = inject(VerificationService);
  /** Giấy tờ sinh viên đã tải lên, và những cái được chọn để gửi kèm. */
  protected readonly owned = signal<DocKind[]>([]);
  protected readonly chosen = signal<DocKind[]>([]);
  private readonly jobService = inject(JobService);
  private readonly applications = inject(ApplicationService);
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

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

  protected canSendId(job: Job): boolean {
    return job.verified && job.employerType !== 'individual';
  }

  protected attachable(job: Job): DocKind[] {
    return this.owned().filter((kind) => kind !== 'citizenId' || this.canSendId(job));
  }

  protected toggleAttachment(kind: DocKind): void {
    this.chosen.update((all) => (all.includes(kind) ? all.filter((k) => k !== kind) : [...all, kind]));
  }

  private async loadDocuments(uid: string): Promise<void> {
    const found = await Promise.all(
      DOC_KINDS.map(async (kind) => ((await this.verification.getImage(`users/${uid}/documents/${kind}`)) ? kind : null)),
    );
    this.owned.set(found.filter((kind) => kind !== null));
  }

  protected async apply(job: Job): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    if (this.application()?.status === 'rejected') {
      const again = await this.confirmDialog.confirm({
        header: 'reapplyConfirm',
        message: 'reapplyMessage',
        confirmText: 'yes',
        cancelText: 'no',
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
        header: 'profileIncomplete',
        message: 'profileIncompleteMessage',
        confirmText: 'completeProfile',
      });
      if (edit) {
        await this.router.navigateByUrl('/profile?sua=1');
      }
      return;
    }
    const send = await this.confirmDialog.confirm({
      header: 'sendCvConfirm',
      message: [
        `${profile.fullName} - ${profile.phone}.`,
        this.translate.instant('cvSummarySkills', {
          value: profile.skills.join(', ') || this.translate.instant('noValue'),
        }),
        this.translate.instant('cvSummaryExperience', {
          value: profile.experience || this.translate.instant('noValue'),
        }),
        this.translate.instant('cvSummaryCvLink', {
          value: this.translate.instant(profile.cvUrl ? 'hasValue' : 'noValue'),
        }),
      ].join(' '),
      confirmText: 'send',
    });
    if (send && (await this.applications.submit(job, user.uid, { ...profile, email: user.email }, this.attachable(job).filter((kind) => this.chosen().includes(kind))))) {
      void this.toast.success('applicationSubmitted');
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
      header: 'closeJobConfirm',
      message: 'closeJobMessage',
      confirmText: 'closeJob',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    if (await this.jobService.close(job.id)) {
      void this.toast.success('jobClosedToast');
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
      void this.loadDocuments(user.uid);
      this.application.set(await this.applications.find(job.id, user.uid));
      this.saved.set((await this.profiles.getSavedJobIds(user.uid))?.includes(job.id) ?? false);
    } else if (job.employerId === user.uid) {
      this.applicantCount.set((await this.applications.listForJob(user.uid, job.id))?.length ?? 0);
    }
  }
}
