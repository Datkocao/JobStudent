import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroupDirective, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonInput, IonInputPasswordToggle } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/toast/toast.service';
import { ProfileService } from '../profile/profile.service';
import { RouterLink } from '@angular/router';
import { BusinessVerify } from '../verification/business-verify.component';
import { StudentVerify } from '../verification/student-verify.component';
import { VerificationService } from '../verification/verification.service';
import { MyCv } from './my-cv.component';
import { NotificationList } from './notification-list.component';

function matchNext(control: AbstractControl): ValidationErrors | null {
  return control.value === control.parent?.get('next')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-account',
  imports: [TranslatePipe, ReactiveFormsModule, IonButton, IonInput, IonInputPasswordToggle, NotificationList, MyCv, RouterLink, BusinessVerify, StudentVerify],
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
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

  protected readonly isAdmin = signal(false);

  constructor() {
    void inject(VerificationService).isAdmin().then((admin) => this.isAdmin.set(admin));
    // Sửa mật khẩu mới thì kiểm tra lại ô nhập lại.
    this.passwordForm.controls.next.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.passwordForm.controls.confirm.updateValueAndValidity());
  }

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
