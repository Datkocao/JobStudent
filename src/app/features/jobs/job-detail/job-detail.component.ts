import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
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
        <ion-button [routerLink]="['/jobs', job.id, 'applicants']">
          {{ 'applicants' | translate: { count: applicantCount() } }}
        </ion-button>
        @if (!job.closed) {
          <ion-button color="danger" [disabled]="busy()" (click)="close(job)">
            {{ 'closeJob' | translate }}
          </ion-button>
        }
      }
      @if (job.closed) {
        <p role="status"><strong>{{ 'jobClosedNotice' | translate }}</strong></p>
      } @else if (!isOpenDate()) {
        <p role="status"><strong>{{ 'jobExpiredNotice' | translate }}</strong></p>
      } @else if (slots() === 0) {
        <p role="status"><strong>{{ 'jobFullNotice' | translate }}</strong></p>
      }
      @if (matches().length) {
        <p>
          <strong>{{ 'matchesAvailability' | translate: { shifts: (matches() | label) } }}</strong>
        </p>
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
        <dt>{{ 'remainingSlots' | translate }}</dt>
        <dd>
          {{ 'slotsLeft' | translate: { left: slots(), total: job.quantity } }}
        </dd>
        <dt>{{ 'deadline' | translate }}</dt>
        <dd>{{ formatDate(job.deadline) }}</dd>
      </dl>
      <h2>{{ 'description' | translate }}</h2>
      <p>{{ job.description }}</p>
      <h2>{{ 'requirements' | translate }}</h2>
      <p>{{ job.requirements }}</p>
      @if (job.companyName) {
        <h2>{{ 'contact' | translate }}</h2>
        <p>{{ job.companyName }}</p>
        <p>{{ job.companyAddress }}</p>
        <p><a [href]="'tel:' + job.contactPhone">{{ job.contactPhone }}</a></p>
        <p><a [href]="'mailto:' + job.contactEmail">{{ job.contactEmail }}</a></p>
      }

      @if (isStudent()) {
        <ion-button fill="outline" [disabled]="busy()" (click)="toggleSaved(job)">
          {{ (saved() ? 'unsaveJob' : 'saveJob') | translate }}
        </ion-button>
        @if (application() === undefined) {
          <p role="status">{{ 'checkingApplication' | translate }}</p>
        } @else if (application()?.status === 'accepted') {
          <p><strong>{{ 'acceptedNotice' | translate }}</strong> {{ application()?.message }}</p>
          <ion-button routerLink="/applications" expand="block">
            {{ 'viewMyApplications' | translate }}
          </ion-button>
        } @else if (application()?.status === 'pending') {
          <p>{{ 'pendingNotice' | translate }}</p>
          <ion-button routerLink="/applications" expand="block">
            {{ 'viewMyApplications' | translate }}
          </ion-button>
        } @else if (isOpen()) {
          <ion-button expand="block" [disabled]="busy()" (click)="apply(job)">
            {{ (application() ? 'reapply' : 'apply') | translate }}
          </ion-button>
        }
      }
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
  private readonly applications = inject(ApplicationService);
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);
  private readonly translate = inject(TranslateService);

  protected readonly formatDate = formatDate;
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
        await this.router.navigateByUrl('/profile');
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
    if (send && (await this.applications.submit(job, user.uid, { ...profile, email: user.email }))) {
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
      this.application.set(await this.applications.find(job.id, user.uid));
      this.saved.set((await this.profiles.getSavedJobIds(user.uid))?.includes(job.id) ?? false);
    } else if (job.employerId === user.uid) {
      this.applicantCount.set((await this.applications.listForJob(user.uid, job.id))?.length ?? 0);
    }
  }
}
