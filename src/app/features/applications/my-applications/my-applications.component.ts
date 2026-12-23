import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { Application, isProfileReady, STATUS_LABELS } from '../../../models/application.model';
import { ConfirmDialogService } from '../../../shared/confirm-dialog/confirm-dialog.service';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { ProfileService } from '../../profile/profile.service';
import { ApplicationService } from '../application.service';

@Component({
  selector: 'app-my-applications',
  imports: [TranslatePipe, RouterLink, IonButton, EmptyState, Skeleton],
  templateUrl: './my-applications.component.html',
  styleUrl: './my-applications.component.css',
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
