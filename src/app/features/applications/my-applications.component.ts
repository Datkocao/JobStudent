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
  imports: [RouterLink, IonButton, EmptyState, Skeleton],
  template: `
    <h1>Đơn của tôi</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (items() === null) {
      <app-empty-state title="Không tải được đơn" message="Vui lòng thử lại." />
      <ion-button expand="block" (click)="load()">Thử lại</ion-button>
    } @else {
      @for (item of items(); track item.id) {
        <article>
          <h2><a [routerLink]="['/jobs', item.jobId]">{{ item.jobTitle }}</a></h2>
          <p>{{ item.companyName }} · <strong>{{ labels[item.status] }}</strong></p>
          @if (item.status === 'accepted') {
            @if (item.message) {
              <p>Lời nhắn: {{ item.message }}</p>
            }
            <p>Liên hệ: <a [href]="'tel:' + item.contactPhone">{{ item.contactPhone }}</a></p>
          }
          @if (item.status === 'pending') {
            <ion-button [disabled]="busy()" (click)="updateCv(item)">Cập nhật đơn</ion-button>
            <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="withdraw(item)">
              Rút đơn
            </ion-button>
          }
        </article>
      } @empty {
        <app-empty-state title="Bạn chưa nộp đơn nào" message="Tìm việc và bấm Ứng tuyển.">
          <ion-button routerLink="/jobs">Xem việc làm</ion-button>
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
      header: 'Cập nhật đơn?',
      message: 'CV trong đơn sẽ được thay bằng hồ sơ hiện tại. Muốn sửa thì lưu Hồ sơ CV trước.',
      confirmText: 'Cập nhật',
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    const profile = await this.profiles.get(user.uid);
    if (profile && !isProfileReady(profile)) {
      void this.toast.error('Hồ sơ chưa đủ. Hãy hoàn thiện Hồ sơ CV trước.');
    } else if (
      profile &&
      (await this.applications.updateCv(item.id, { ...profile, email: user.email }))
    ) {
      void this.toast.success('Đã cập nhật đơn');
    }
    this.busy.set(false);
  }

  protected async withdraw(item: Application): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      header: 'Rút đơn?',
      message: item.jobTitle,
      confirmText: 'Rút đơn',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    if (await this.applications.withdraw(item.id)) {
      void this.toast.success('Đã rút đơn');
    }
    // Tải lại cả khi lỗi: đơn có thể vừa được duyệt.
    await this.load();
    this.busy.set(false);
  }
}
