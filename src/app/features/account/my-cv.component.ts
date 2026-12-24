import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/auth/auth.service';
import { CvSnapshot } from '../../models/application.model';
import { Skeleton } from '../../shared/skeleton/skeleton.component';
import { CvView } from '../profile/cv-view/cv-view.component';
import { ProfileService } from '../profile/profile.service';

/** CV của sinh viên đang đăng nhập, hiện ở trang Tài khoản. */
@Component({
  selector: 'app-my-cv',
  imports: [RouterLink, IonButton, Skeleton, CvView, TranslatePipe],
  template: `
    <section class="app-card" aria-labelledby="my-cv-title">
      <div class="head">
        <h2 id="my-cv-title">{{ 'myCv' | translate }}</h2>
        <ion-button routerLink="/profile" [queryParams]="{ sua: 1 }" fill="outline" size="small">
          {{ 'editCv' | translate }}
        </ion-button>
      </div>
      @if (loading()) {
        <app-skeleton [count]="5" />
      } @else if (cv(); as cv) {
        <app-cv-view [cv]="cv" />
      } @else {
        <p role="status" class="error-text">{{ 'cvLoadError' | translate }}</p>
      }
    </section>
  `,
  styles: `
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 14px;
    }
    h2 {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 600;
    }
    .error-text {
      margin: 0;
      font-size: 0.875rem;
      color: var(--app-text-muted);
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
