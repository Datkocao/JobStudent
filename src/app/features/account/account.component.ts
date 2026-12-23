import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormGroupDirective, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonInput, IonInputPasswordToggle } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/toast/toast.service';
import { ProfileService } from '../profile/profile.service';

function matchNext(control: AbstractControl): ValidationErrors | null {
  return control.value === control.parent?.get('next')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-account',
  imports: [TranslatePipe, ReactiveFormsModule, IonButton, IonInput, IonInputPasswordToggle],
  template: `
    <h1>{{ 'account' | translate }}</h1>
    <p>
      {{ user?.email }} ·
      {{ (isEmployer ? 'employer' : 'student') | translate }}
    </p>

    <form [formGroup]="infoForm" (ngSubmit)="saveInfo()" novalidate>
      <h2>{{ 'personalInfo' | translate }}</h2>
      <ion-input
        formControlName="fullName"
        autocomplete="name"
        [label]="'fullName' | translate"
        labelPlacement="stacked"
        fill="outline"
        [errorText]="'fullNameRequired' | translate"
      />
      <ion-input
        formControlName="phone"
        type="tel"
        autocomplete="tel"
        [label]="'phone' | translate"
        labelPlacement="stacked"
        fill="outline"
        [errorText]="'invalidPhone' | translate"
      />
      <ion-button type="submit" expand="block" [disabled]="busy()">
        {{ 'saveInfo' | translate }}
      </ion-button>
    </form>

    @if (isEmployer) {
      <form [formGroup]="companyForm" (ngSubmit)="saveCompany()" novalidate>
        <h2>{{ 'company' | translate }}</h2>
        <p>{{ 'companyHelp' | translate }}</p>
        <ion-input
          formControlName="companyName"
          [label]="'companyName' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'companyNameRequired' | translate"
        />
        <ion-input
          formControlName="companyAddress"
          [label]="'companyAddress' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'companyAddressRequired' | translate"
        />
        <ion-input
          formControlName="contactPhone"
          type="tel"
          [label]="'companyPhone' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'invalidCompanyPhone' | translate"
        />
        <ion-input
          formControlName="contactEmail"
          type="email"
          [label]="'companyEmail' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'invalidEmailInput' | translate"
        />
        <ion-button type="submit" expand="block" [disabled]="busy()">
          {{ 'saveCompany' | translate }}
        </ion-button>
      </form>
    }

    <form
      #passwordDirective="ngForm"
      [formGroup]="passwordForm"
      (ngSubmit)="changePassword(passwordDirective)"
      novalidate
    >
      <h2>{{ 'changePassword' | translate }}</h2>
      <ion-input
        formControlName="current"
        type="password"
        autocomplete="current-password"
        [label]="'currentPassword' | translate"
        labelPlacement="stacked"
        fill="outline"
        [errorText]="'currentPasswordRequired' | translate"
      >
        <ion-input-password-toggle slot="end" />
      </ion-input>
      <ion-input
        formControlName="next"
        type="password"
        autocomplete="new-password"
        [label]="'newPassword' | translate"
        labelPlacement="stacked"
        fill="outline"
        [errorText]="'passwordTooShort' | translate"
      >
        <ion-input-password-toggle slot="end" />
      </ion-input>
      <ion-input
        formControlName="confirm"
        type="password"
        autocomplete="new-password"
        [label]="'confirmNewPassword' | translate"
        labelPlacement="stacked"
        fill="outline"
        [errorText]="'passwordMismatch' | translate"
      />
      <ion-button type="submit" expand="block" [disabled]="busy()">
        {{ 'changePassword' | translate }}
      </ion-button>
    </form>

    <ion-button expand="block" fill="outline" color="danger" (click)="logout()">
      {{ 'logout' | translate }}
    </ion-button>
  `,
  styles: `
    form {
      margin-bottom: 32px;
    }
    ion-input {
      margin-bottom: 16px;
    }
  `,
})
export class Account {
  private readonly auth = inject(AuthService);
  private readonly profiles = inject(ProfileService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly user = this.auth.user();
  protected readonly isEmployer = this.user?.role === 'employer';
  protected readonly busy = signal(false);

  protected readonly infoForm = this.fb.group({
    fullName: [this.user?.fullName ?? '', [Validators.required, Validators.pattern(/\S/)]],
    phone: [this.user?.phone ?? '', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
  });

  protected readonly companyForm = this.fb.group({
    companyName: [
      this.user?.company?.companyName ?? '',
      [Validators.required, Validators.pattern(/\S/)],
    ],
    companyAddress: [
      this.user?.company?.companyAddress ?? '',
      [Validators.required, Validators.pattern(/\S/)],
    ],
    contactPhone: [
      this.user?.company?.contactPhone ?? '',
      [Validators.required, Validators.pattern(/^0\d{9,10}$/)],
    ],
    contactEmail: [
      this.user?.company?.contactEmail ?? '',
      [Validators.required, Validators.email],
    ],
  });

  protected readonly passwordForm = this.fb.group({
    current: ['', Validators.required],
    next: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', [Validators.required, matchNext]],
  });

  protected async saveInfo(): Promise<void> {
    if (!this.user || this.infoForm.invalid) {
      this.infoForm.markAllAsTouched();
      return;
    }
    const { fullName, phone } = this.infoForm.getRawValue();
    this.busy.set(true);
    if (await this.profiles.saveContact(this.user.uid, fullName.trim(), phone)) {
      this.auth.patchUser({ fullName: fullName.trim(), phone });
      void this.toast.success('infoSaved');
    }
    this.busy.set(false);
  }

  protected async saveCompany(): Promise<void> {
    if (!this.user || this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }
    const value = this.companyForm.getRawValue();
    const company = {
      companyName: value.companyName.trim(),
      companyAddress: value.companyAddress.trim(),
      contactPhone: value.contactPhone,
      contactEmail: value.contactEmail.trim(),
    };
    this.busy.set(true);
    if (await this.profiles.saveCompany(this.user.uid, company)) {
      this.auth.patchUser({ company });
      void this.toast.success('companySaved');
    }
    this.busy.set(false);
  }

  protected async changePassword(directive: FormGroupDirective): Promise<void> {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const { current, next } = this.passwordForm.getRawValue();
    this.busy.set(true);
    if (await this.auth.changePassword(current, next)) {
      // Xóa cả trạng thái "đã gửi" để các ô trống không báo lỗi.
      directive.resetForm();
      void this.toast.success('passwordChanged');
    }
    this.busy.set(false);
  }

  protected async logout(): Promise<void> {
    if (await this.auth.logout()) {
      await this.router.navigateByUrl('/login');
    }
  }
}
