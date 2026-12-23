import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { CvSnapshot } from '../../models/application.model';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { CvView } from '../profile/cv-view/cv-view.component';
import { ProfileService } from '../profile/profile.service';

/** CV của sinh viên đang đăng nhập, hiện ở trang Tài khoản. */
@Component({
  selector: 'app-my-cv',
  imports: [RouterLink, IonButton, Skeleton, CvView],
  template: `
    <section aria-labelledby="my-cv-title">
      <h2 id="my-cv-title">CV của tôi</h2>
      @if (loading()) {
        <app-skeleton [count]="5" />
      } @else if (cv(); as cv) {
        <app-cv-view [cv]="cv" />
      } @else {
        <p role="status">Không tải được CV. Hãy tải lại trang.</p>
      }
      <ion-button routerLink="/profile" [queryParams]="{ sua: 1 }" expand="block">Sửa CV</ion-button>
    </section>
  `,
  styles: `
    section {
      margin-bottom: 32px;
    }
  `,
})
export class MyCv {
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);

  protected readonly loading = signal(true);
  protected readonly cv = signal<CvSnapshot | null>(null);

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    const user = this.auth.user();
    if (user) {
      const profile = await this.profiles.get(user.uid);
      this.cv.set(profile && { ...profile, email: user.email });
    }
    this.loading.set(false);
  }
}
