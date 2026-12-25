import { ThemeToggle } from '../../../shared/theme-toggle/theme-toggle.component';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { merge } from 'rxjs';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
} from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { UserRole } from '../../../models/user.model';
import { LangToggle } from '../../../shared/lang-toggle/lang-toggle.component';
import { BrandLogo } from '../../../shared/brand-logo/brand-logo.component';

function matchPassword(control: AbstractControl): ValidationErrors | null {
  const password = control.parent?.get('password')?.value;
  return control.value === password ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [
    ThemeToggle,
    LangToggle,
    BrandLogo,
    TranslatePipe,
    ReactiveFormsModule,
    RouterLink,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonInput,
    IonInputPasswordToggle,
    IonCheckbox,
    IonButton,
    IonSpinner,
  ],
  host: { class: 'ion-page' },
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly loading = signal(false);
  protected readonly form = this.fb.group({
    role: this.fb.control<UserRole>('student'),
    fullName: ['', [Validators.required, Validators.pattern(/\S/)]],
    phone: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required, matchPassword]],
    employerType: this.fb.control<'individual' | 'business'>('business'),
    sameContact: this.fb.control({ value: false, disabled: true }),
    companyName: this.fb.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.pattern(/\S/),
    ]),
    companyAddress: this.fb.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.pattern(/\S/),
    ]),
    contactPhone: this.fb.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.pattern(/^0\d{9,10}$/),
    ]),
    contactEmail: this.fb.control({ value: '', disabled: true }, [
      Validators.required,
      Validators.email,
    ]),
  });

  private readonly role = toSignal(this.form.controls.role.valueChanges, {
    initialValue: 'student' as UserRole,
  });
  protected readonly isEmployer = computed(() => this.role() === 'employer');
  protected readonly sameContact = toSignal(this.form.controls.sameContact.valueChanges, {
    initialValue: false,
  });

  constructor() {
    // Ô công ty chỉ bật (và bắt buộc) với nhà tuyển dụng; ô liên hệ tắt khi dùng lại của tài khoản.
    const { role, sameContact } = this.form.controls;
    merge(role.valueChanges, sameContact.valueChanges)
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.toggleCompanyControls());
    // Sửa mật khẩu thì kiểm tra lại ô nhập lại.
    this.form.controls.password.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.confirmPassword.updateValueAndValidity());
  }

  private toggleCompanyControls(): void {
    const { role, sameContact, companyName, companyAddress, contactPhone, contactEmail } =
      this.form.controls;
    const employer = role.value === 'employer';
    const ownContact = employer && !sameContact.value;
    const states = [
      [sameContact, employer],
      [companyName, employer],
      [companyAddress, employer],
      [contactPhone, ownContact],
      [contactEmail, ownContact],
    ] as const;
    // emitEvent: false để việc bật/tắt ô tích không gọi lại hàm này.
    for (const [control, enabled] of states) {
      if (enabled) {
        control.enable({ emitEvent: false });
      } else {
        control.disable({ emitEvent: false });
      }
    }
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const value = this.form.getRawValue();
    const { role, fullName, phone, email, password } = value;
    const company =
      role === 'employer'
        ? {
            companyName: value.companyName.trim(),
            companyAddress: value.companyAddress.trim(),
            contactPhone: value.sameContact ? phone : value.contactPhone,
            contactEmail: (value.sameContact ? email : value.contactEmail).trim(),
          }
        : undefined;
    if (await this.auth.register({ role, fullName, phone, email, password, company, employerType: company && value.employerType })) {
      await this.router.navigateByUrl('/');
    }
    this.loading.set(false);
  }
}
