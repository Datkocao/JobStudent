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

@Component({
  selector: 'app-applicant-list',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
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
    return translateLabel(
      this.translate,
      matchingShifts(this.job()?.shifts ?? [], item.cv.availability),
    );
  }

  /** Link do sinh viên gửi, chỉ mở nếu đúng là Google Drive. */
  protected isDriveLink(url: string): boolean {
    return url.startsWith('https://drive.google.com/');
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
