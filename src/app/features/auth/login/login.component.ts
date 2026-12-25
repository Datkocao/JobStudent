import { ThemeToggle } from '../../../shared/theme-toggle/theme-toggle.component';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonSpinner,
} from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { ToastService } from '../../../shared/toast/toast.service';
import { LangToggle } from '../../../shared/lang-toggle/lang-toggle.component';
import { BrandLogo } from '../../../shared/brand-logo/brand-logo.component';

@Component({
  selector: 'app-login',
  imports: [
    ThemeToggle,
    LangToggle,
    BrandLogo,
    TranslatePipe,
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonSpinner,
  ],
  host: { class: 'ion-page' },
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly loading = signal(false);
  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  /** Dùng email đang nhập để gửi thư đặt lại mật khẩu. */
  protected async forgotPassword(): Promise<void> {
    const email = this.form.controls.email;
    if (email.invalid) {
      email.markAsTouched();
      void this.toast.error('enterEmailForReset');
      return;
    }
    this.loading.set(true);
    if (await this.auth.resetPassword(email.value)) {
      void this.toast.success('resetEmailSent');
    }
    this.loading.set(false);
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    if (await this.auth.login(this.form.getRawValue())) {
      await this.router.navigateByUrl('/');
    }
    this.loading.set(false);
  }
}
