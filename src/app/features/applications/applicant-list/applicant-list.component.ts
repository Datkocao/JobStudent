import { LabelPipe, translateLabel } from '../../../shared/i18n/label.pipe';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Application, STATUS_LABELS } from '../../../models/application.model';
import { Job, matchingShifts, remainingSlots } from '../../../models/job.model';
import { ConfirmDialogService } from '../../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { JobService } from '../../jobs/job.service';
import { ApplicationService } from '../application.service';
import { DOC_KINDS, DocKind } from '../../../models/verification.model';
import { VerificationService } from '../../verification/verification.service';
import { CvView } from '../../profile/cv-view/cv-view.component';

@Component({
  selector: 'app-applicant-list',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton, CvView],
  templateUrl: './applicant-list.component.html',
  styleUrl: './applicant-list.component.css',
})
export class ApplicantList {
  private readonly applications = inject(ApplicationService);
  private readonly jobService = inject(JobService);
  private readonly auth = inject(AuthService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly translate = inject(TranslateService);

  protected readonly jobId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly labels = STATUS_LABELS;
  protected readonly slots = remainingSlots;
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  /** Đơn đang mở CV. */
  protected readonly openId = signal('');
  protected readonly job = signal<Job | null>(null);
  protected readonly items = signal<Application[] | null>(null);

  private readonly verification = inject(VerificationService);
  protected readonly attachments = signal<Record<string, { kind: DocKind; image: string }[]>>({});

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

  protected async toggleCv(item: Application): Promise<void> {
    const open = this.openId() !== item.id;
    this.openId.set(open ? item.id : '');
    if (!open) return;
    const job = this.job();
    const kinds = DOC_KINDS.filter(
      (kind) => kind !== 'citizenId' || (job?.verified && job.employerType !== 'individual' && item.status !== 'rejected'),
    );
    const found = await Promise.all(
      kinds.map(async (kind) => ({ kind, image: await this.verification.getImage(`applications/${item.id}/attachments/${kind}`) })),
    );
    this.attachments.update((all) => ({ ...all, [item.id]: found.filter((entry) => entry.image) }));
  }

  protected matches(item: Application): string {
    return translateLabel(
      this.translate,
      matchingShifts(this.job()?.shifts ?? [], item.cv.availability),
    );
  }

  protected async accept(item: Application): Promise<void> {
    const message = await this.confirmDialog.prompt(
      'acceptPrompt',
      'acceptPlaceholder',
      'accept',
    );
    if (message !== null) {
      await this.act(() => this.applications.accept(item, message));
    }
  }

  protected async reject(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'rejectConfirm',
      message: item.cv.fullName,
      confirmText: 'reject',
      destructive: true,
    });
    if (confirmed) {
      await this.act(() => this.applications.reject(item.id));
    }
  }

  protected async cancel(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'cancelAcceptConfirm',
      message: 'cancelAcceptMessage',
      confirmText: 'cancelAccept',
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
