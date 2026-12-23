import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { Application, isProfileReady, STATUS_LABELS } from '../../models/application.model';
import { ConfirmDialogService } from '../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { ToastService } from '../../shared/toast/toast.service';
import { ProfileService } from '../profile/profile.service';
import { ApplicationService } from './application.service';

@Component({
  selector: 'app-my-applications',
  imports: [TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <h1>{{ 'myApplicationsTitle' | translate }}</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (items() === null) {
      <app-empty-state title="applicationListError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      @for (item of items(); track item.id) {
        <article>
          <h2><a [routerLink]="['/jobs', item.jobId]">{{ item.jobTitle }}</a></h2>
          <p>
            {{ item.companyName }} ·
            <strong>{{ labels[item.status] | translate }}</strong>
          </p>
          @if (item.status === 'accepted') {
            @if (item.message) {
              <p>{{ 'messageLabel' | translate }} {{ item.message }}</p>
            }
            <p>
              {{ 'contactLabel' | translate }}
              <a [href]="'tel:' + item.contactPhone">{{ item.contactPhone }}</a>
            </p>
          }
          @if (item.status === 'pending') {
            <ion-button [disabled]="busy()" (click)="updateCv(item)">
              {{ 'updateApplication' | translate }}
            </ion-button>
            <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="withdraw(item)">
              {{ 'withdrawApplication' | translate }}
            </ion-button>
          }
        </article>
      } @empty {
        <app-empty-state title="noApplications" message="noApplicationsMessage">
          <ion-button routerLink="/jobs">{{ 'findJobs' | translate }}</ion-button>
        </app-empty-state>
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
  `,
})
export class MyApplications {
  private readonly applications = inject(ApplicationService);
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly toast = inject(ToastService);

  protected readonly labels = STATUS_LABELS;
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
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
    this.items.set(await this.applications.listForStudent(user.uid));
    this.loading.set(false);
  }

  protected async updateCv(item: Application): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    const confirmed = await this.confirmDialog.confirm({
      header: 'updateApplicationConfirm',
      message: 'updateApplicationMessage',
      confirmText: 'confirmUpdate',
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    const profile = await this.profiles.get(user.uid);
    if (profile && !isProfileReady(profile)) {
      void this.toast.error('profileIncompleteToast');
    } else if (
      profile &&
      (await this.applications.updateCv(item.id, { ...profile, email: user.email }))
    ) {
      void this.toast.success('applicationUpdated');
    }
    this.busy.set(false);
  }

  protected async withdraw(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'withdrawConfirm',
      message: item.jobTitle,
      confirmText: 'withdrawApplication',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    if (await this.applications.withdraw(item.id)) {
      void this.toast.success('applicationWithdrawn');
    }
    // Tải lại cả khi lỗi: đơn có thể vừa được duyệt.
    await this.load();
    this.busy.set(false);
  }
}
