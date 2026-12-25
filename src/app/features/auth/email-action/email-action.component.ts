import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { applyActionCode, Auth, checkActionCode, confirmPasswordReset, signOut, verifyPasswordResetCode } from '@angular/fire/auth';
import { IonButton, IonContent, IonInput, IonInputPasswordToggle, IonSpinner } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { firebaseErrorMessage } from '../../../core/firebase-error';
import { BrandLogo } from '../../../shared/brand-logo/brand-logo.component';
import { LangToggle } from '../../../shared/lang-toggle/lang-toggle.component';
import { ThemeToggle } from '../../../shared/theme-toggle/theme-toggle.component';
import { ToastService } from '../../../shared/toast/toast.service';

type State = 'loading' | 'emailChanged' | 'emailVerified' | 'resetForm' | 'resetDone' | 'recovered' | 'invalid';

/** Trang mở từ link trong email Firebase (xác nhận, đổi email, đặt lại mật khẩu). */
@Component({
  selector: 'app-email-action',
  imports: [TranslatePipe, ThemeToggle, LangToggle, BrandLogo, IonContent, IonButton, IonInput, IonInputPasswordToggle, IonSpinner],
  host: { class: 'ion-page' },
  template: `
    <ion-content>
      <div class="auth-shell">
        <aside class="auth-brand" aria-hidden="true">
          <div class="brand-row">
            <app-brand-logo [size]="44" [inverted]="true" />
            <span class="brand-name">{{ 'appName' | translate }}</span>
          </div>
          <div class="brand-hero">
            <p class="brand-title">{{ 'brandTagline' | translate }}</p>
            <p class="brand-desc">{{ 'brandDescription' | translate }}</p>
          </div>
          <p class="brand-foot">{{ 'appName' | translate }} · VI / EN</p>
        </aside>
        <main class="auth-main">
          <div class="auth-card">
            <div class="auth-head">
              <div class="mobile-brand">
                <app-brand-logo [size]="36" />
                <span class="mobile-brand-name">{{ 'appName' | translate }}</span>
              </div>
              <div class="toggles"><app-theme-toggle /><app-lang-toggle /></div>
            </div>
            @if (state() === 'loading') {
              <div style="display:flex;justify-content:center;padding:32px 0">
                <ion-spinner name="crescent" />
              </div>
            } @else {
              <h1 role="status">{{ state() + 'Title' | translate }}</h1>
              <p style="margin:0 0 18px;font-size:0.9375rem;line-height:1.55;color:var(--app-text-secondary)">
                {{ state() + 'Text' | translate }} <strong>{{ email() }}</strong>
              </p>
              @if (state() === 'resetForm') {
                <ion-input #password type="password" autocomplete="new-password" fill="outline" labelPlacement="stacked" [label]="'newPassword' | translate">
                  <ion-input-password-toggle slot="end" />
                </ion-input>
                <ion-button expand="block" [disabled]="busy()" (click)="reset('' + (password.value ?? ''))">{{ 'changePassword' | translate }}</ion-button>
              } @else {
                <ion-button expand="block" (click)="done()">{{ 'continueToApp' | translate }}</ion-button>
              }
            }
          </div>
        </main>
      </div>
    </ion-content>
  `,
  styleUrl: '../login/login.component.css',
})
export class EmailAction {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly params = inject(ActivatedRoute).snapshot.queryParamMap;
  private readonly code = this.params.get('oobCode') ?? '';

  protected readonly state = signal<State>('loading');
  protected readonly email = signal('');
  protected readonly busy = signal(false);

  constructor() {
    void this.handle();
  }

  protected async reset(password: string): Promise<void> {
    if (password.length < 6) {
      void this.toast.error('passwordTooShort');
      return;
    }
    this.busy.set(true);
    try {
      await confirmPasswordReset(this.auth, this.code, password);
      this.state.set('resetDone');
    } catch (error) {
      console.error(error);
      void this.toast.error(firebaseErrorMessage(error));
    }
    this.busy.set(false);
  }

  protected done(): void {
    void this.router.navigateByUrl('/login');
  }

  private async handle(): Promise<void> {
    const mode = this.params.get('mode');
    try {
      if (mode === 'resetPassword') {
        this.email.set(await verifyPasswordResetCode(this.auth, this.code));
        this.state.set('resetForm');
        return;
      }
      if (mode !== 'verifyEmail' && mode !== 'verifyAndChangeEmail' && mode !== 'recoverEmail') {
        this.state.set('invalid');
        return;
      }
      const info = await checkActionCode(this.auth, this.code);
      await applyActionCode(this.auth, this.code);
      this.email.set(info.data.email ?? '');
      if (mode === 'verifyEmail') {
        this.state.set('emailVerified');
        return;
      }
      // Phiên cũ hết hiệu lực sau khi đổi email.
      await signOut(this.auth);
      this.state.set(mode === 'recoverEmail' ? 'recovered' : 'emailChanged');
    } catch (error) {
      console.error(error);
      this.state.set('invalid');
    }
  }
}
