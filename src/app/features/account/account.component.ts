import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormGroupDirective,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonInput, IonInputPasswordToggle } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';
import { ToastService } from '../../shared/toast/toast.service';
import { ProfileService } from '../profile/profile.service';
import { MyCv } from './my-cv.component';
import { NotificationList } from './notification-list.component';

function matchNext(control: AbstractControl): ValidationErrors | null {
  return control.value === control.parent?.get('next')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'app-account',
  imports: [
    ReactiveFormsModule,
    IonButton,
    IonInput,
    IonInputPasswordToggle,
    NotificationList,
    MyCv,
  ],
  template: `
    <h1>Tài khoản</h1>
    <p>{{ user?.email }} · {{ isEmployer ? 'Nhà tuyển dụng' : 'Sinh viên' }}</p>

    <app-notification-list />
    @if (!isEmployer) {
      <app-my-cv />
    }

    <form [formGroup]="infoForm" (ngSubmit)="saveInfo()" novalidate>
      <h2>Thông tin cá nhân</h2>
      <ion-input
        formControlName="fullName"
        autocomplete="name"
        label="Họ tên"
        labelPlacement="stacked"
        fill="outline"
        errorText="Nhập họ tên"
      />
      <ion-input
        formControlName="phone"
        type="tel"
        autocomplete="tel"
        label="Số điện thoại"
        labelPlacement="stacked"
        fill="outline"
        errorText="Số điện thoại gồm 10 chữ số, bắt đầu bằng 0"
      />
      <ion-button type="submit" expand="block" [disabled]="busy()">Lưu thông tin</ion-button>
    </form>

    @if (isEmployer) {
      <form [formGroup]="companyForm" (ngSubmit)="saveCompany()" novalidate>
        <h2>Công ty</h2>
        <p>Thay đổi ở đây áp dụng cho tin đăng sau. Tin cũ cần mở "Sửa tin" và lưu lại.</p>
        <ion-input
          formControlName="companyName"
          label="Tên công ty hoặc cửa hàng"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập tên công ty"
        />
        <ion-input
          formControlName="companyAddress"
          label="Địa chỉ"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập địa chỉ"
        />
        <ion-input
          formControlName="contactPhone"
          type="tel"
          label="Số điện thoại công ty"
          labelPlacement="stacked"
          fill="outline"
          errorText="Số điện thoại gồm 10 hoặc 11 chữ số, bắt đầu bằng 0"
        />
        <ion-input
          formControlName="contactEmail"
          type="email"
          label="Email liên hệ"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập đúng địa chỉ email"
        />
        <ion-button type="submit" expand="block" [disabled]="busy()">Lưu công ty</ion-button>
      </form>
    }

    <form
      #passwordDirective="ngForm"
      [formGroup]="passwordForm"
      (ngSubmit)="changePassword(passwordDirective)"
      novalidate
    >
      <h2>Đổi mật khẩu</h2>
      <ion-input
        formControlName="current"
        type="password"
        autocomplete="current-password"
        label="Mật khẩu hiện tại"
        labelPlacement="stacked"
        fill="outline"
        errorText="Nhập mật khẩu hiện tại"
      >
        <ion-input-password-toggle slot="end" />
      </ion-input>
      <ion-input
        formControlName="next"
        type="password"
        autocomplete="new-password"
        label="Mật khẩu mới"
        labelPlacement="stacked"
        fill="outline"
        errorText="Mật khẩu cần ít nhất 6 ký tự"
      >
        <ion-input-password-toggle slot="end" />
      </ion-input>
      <ion-input
        formControlName="confirm"
        type="password"
        autocomplete="new-password"
        label="Nhập lại mật khẩu mới"
        labelPlacement="stacked"
        fill="outline"
        errorText="Mật khẩu nhập lại chưa khớp"
      />
      <ion-button type="submit" expand="block" [disabled]="busy()">Đổi mật khẩu</ion-button>
    </form>

    <ion-button expand="block" fill="outline" color="danger" (click)="logout()">
      Đăng xuất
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
      void this.toast.success('Đã lưu thông tin');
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
      void this.toast.success('Đã lưu thông tin công ty');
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
      void this.toast.success('Đã đổi mật khẩu');
    }
    this.busy.set(false);
  }

  protected async logout(): Promise<void> {
    if (await this.auth.logout()) {
      await this.router.navigateByUrl('/login');
    }
  }
}
