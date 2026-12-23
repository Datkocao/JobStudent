import { LabelPipe, translateLabel } from '../../shared/i18n/label.pipe';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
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
  imports: [LabelPipe, TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <a [routerLink]="['/jobs', jobId]">← {{ 'backToJob' | translate }}</a>
    <h1>{{ 'applicantsTitle' | translate }}</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (job() === null || items() === null) {
      <app-empty-state title="applicantListError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      <p role="status">
        {{ 'applicantJobStatus' | translate: { title: job()!.title, left: slots(job()!), total: job()!.quantity } }}
      </p>
      @for (item of items(); track item.id) {
        <article>
          <h2>
            {{ item.cv.fullName }} · {{ labels[item.status] | translate }}
          </h2>
          <p>
            <a [href]="'tel:' + item.cv.phone">{{ item.cv.phone }}</a> ·
            <a [href]="'mailto:' + item.cv.email">{{ item.cv.email }}</a>
          </p>
          <p>
            {{ 'skillsLabel' | translate }}
            {{ item.cv.skills.join(', ') || ('noValue' | translate) }}
          </p>
          <p class="pre">
            {{ 'experienceLabel' | translate }}
            {{ item.cv.experience || ('noValue' | translate) }}
          </p>
          <p>
            {{ 'availabilityLabel' | translate }}
            {{ item.cv.availability.length ? (item.cv.availability | label) : ('noValue' | translate) }}
          </p>
          @if (matches(item); as matched) {
            <p>
              <strong>{{ 'matchesAvailability' | translate: { shifts: matched } }}</strong>
            </p>
          }
          @if (isDriveLink(item.cv.cvUrl)) {
            <p>
              <a [href]="item.cv.cvUrl" target="_blank" rel="noopener">{{ 'openCv' | translate }}</a>
            </p>
          }
          @if (item.status === 'pending') {
            <ion-button [disabled]="busy() || slots(job()!) === 0" (click)="accept(item)">
              {{ 'accept' | translate }}
            </ion-button>
            <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="reject(item)">
              {{ 'reject' | translate }}
            </ion-button>
          } @else if (item.status === 'accepted') {
            @if (item.message) {
              <p>{{ 'messageSentLabel' | translate }} {{ item.message }}</p>
            }
            <ion-button fill="outline" [disabled]="busy()" (click)="cancel(item)">
              {{ 'cancelAccept' | translate }}
            </ion-button>
          }
        </article>
      } @empty {
        <app-empty-state title="noApplicants" message="noApplicantsMessage" />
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
