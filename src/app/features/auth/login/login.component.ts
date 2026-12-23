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

@Component({
  selector: 'app-login',
  imports: [TranslatePipe, 
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonInputPasswordToggle,
    IonButton,
    IonSpinner,
  ],
  host: { class: 'ion-page' },
  template: `
    <ion-content>
      <main>
        <h1>{{ 'login' | translate }}</h1>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <ion-input
            formControlName="email"
            type="email"
            autocomplete="email"
            [label]="'email' | translate"
            labelPlacement="stacked"
            fill="outline"
            [errorText]="'invalidEmailInput' | translate"
          />
          <ion-input
            formControlName="password"
            type="password"
            autocomplete="current-password"
            [label]="'password' | translate"
            labelPlacement="stacked"
            fill="outline"
            [errorText]="'passwordRequired' | translate"
          >
            <ion-input-password-toggle slot="end" />
          </ion-input>
          <ion-button type="submit" expand="block" [disabled]="loading()">
            @if (loading()) {
              <ion-spinner name="crescent" [attr.aria-label]="'signingIn' | translate" />
            } @else {
              {{ 'login' | translate }}
            }
          </ion-button>
        </form>
        <p>{{ 'noAccount' | translate }}<a routerLink="/register">{{ 'register' | translate }}</a></p>
      </main>
    </ion-content>
  `,
  styles: `
    main {
      max-width: 420px;
      margin: 0 auto;
      padding: 32px 16px;
    }
    ion-input {
      margin-bottom: 16px;
    }
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly loading = signal(false);
  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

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
