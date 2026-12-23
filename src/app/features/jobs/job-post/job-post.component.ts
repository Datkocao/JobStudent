import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  IonButton,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
} from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { JOB_TYPES, JobInput, SHIFTS } from '../../../models/job.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { ProfileService } from '../../profile/profile.service';
import { parseSalary } from '../job-format';
import { JobService } from '../job.service';

/** Đổi Date thành chuỗi yyyy-mm-dd theo giờ địa phương (giá trị của ô chọn ngày). */
function toDateValue(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Hạn nộp tính đến cuối ngày đã chọn. */
function toDeadline(value: string): Date {
  return new Date(`${value}T23:59:59`);
}

function notPast(control: AbstractControl<string>): ValidationErrors | null {
  return control.value && toDeadline(control.value) < new Date() ? { past: true } : null;
}

const NOT_BLANK = [Validators.required, Validators.pattern(/\S/)];
function salaryFormat(control: AbstractControl<string>): ValidationErrors | null {
  return parseSalary(control.value) === null ? { salary: true } : null;
}

const OTHER_TYPE = 'Khác';
const POSITIVE_INTEGER = [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)];

/** Đăng tin mới (`/jobs/post`) hoặc sửa tin (`/jobs/:id/edit`). */
@Component({
  selector: 'app-job-post',
  imports: [LabelPipe, TranslatePipe, 
    ReactiveFormsModule,
    RouterLink,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    EmptyState,
    Skeleton,
  ],
  template: `
    <a [routerLink]="id ? ['/jobs', id] : ['/jobs']">← {{ 'back' | translate }}</a>
    <h1>{{ (id ? 'editJobTitle' : 'postJobTitle') | translate }}</h1>

    @if (loading()) {
      <app-skeleton [count]="6" />
    } @else if (notFound()) {
      <app-empty-state title="cannotEditJob" message="cannotEditJobMessage" />
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <ion-input
          formControlName="title"
          [label]="'title' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'titleRequired' | translate"
        />
        <ion-select
          formControlName="type"
          [label]="'jobType' | translate"
          labelPlacement="stacked"
          fill="outline"
          [cancelText]="'cancel' | translate"
          [okText]="'select' | translate"
          [errorText]="'jobTypeRequired' | translate"
        >
          @for (type of types; track type) {
            <ion-select-option [value]="type">{{ type | label }}</ion-select-option>
          }
        </ion-select>
        @if (isOther()) {
          <ion-input
            formControlName="customType"
            [label]="'customJobType' | translate"
            labelPlacement="stacked"
            fill="outline"
            [errorText]="'customJobTypeRequired' | translate"
          />
        }
        <ion-input
          formControlName="area"
          [label]="'area' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'areaRequired' | translate"
        />
        <ion-input
          formControlName="salary"
          type="text"
          inputmode="numeric"
          [label]="'hourlySalary' | translate"
          labelPlacement="stacked"
          fill="outline"
          [helperText]="'hourlySalaryHelp' | translate"
          [errorText]="'invalidSalary' | translate"
          (ionBlur)="formatSalaryInput()"
        >
          <span slot="end">{{ 'currency' | translate }}</span>
        </ion-input>
        <ion-select
          formControlName="shifts"
          [multiple]="true"
          [label]="'shift' | translate"
          labelPlacement="stacked"
          fill="outline"
          [cancelText]="'cancel' | translate"
          [okText]="'select' | translate"
          [errorText]="'shiftRequired' | translate"
        >
          @for (shift of shiftOptions; track shift) {
            <ion-select-option [value]="shift">{{ shift | label }}</ion-select-option>
          }
        </ion-select>
        <ion-input
          formControlName="quantity"
          type="number"
          inputmode="numeric"
          [label]="'hiringQuantity' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'invalidQuantity' | translate"
        />
        <ion-input
          formControlName="deadline"
          type="date"
          [min]="today"
          [label]="'deadline' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'invalidDeadline' | translate"
        />
        <ion-textarea
          formControlName="description"
          [autoGrow]="true"
          [rows]="4"
          [label]="'jobDescription' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'descriptionRequired' | translate"
        />
        <ion-textarea
          formControlName="requirements"
          [autoGrow]="true"
          [rows]="3"
          [label]="'requirements' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'requirementsRequired' | translate"
        />
        <h2>{{ 'companyContactSection' | translate }}</h2>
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
        <ion-button type="submit" expand="block" [disabled]="saving()">
          @if (saving()) {
            <ion-spinner name="crescent" [attr.aria-label]="'saving' | translate" />
          } @else {
            {{ (id ? 'saveChanges' : 'postJob') | translate }}
          }
        </ion-button>
      </form>
    }
  `,
  styles: `
    ion-input,
    ion-select,
    ion-textarea {
      margin-bottom: 16px;
    }
  `,
})
export class JobPost {
  private readonly jobService = inject(JobService);
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  protected readonly types = JOB_TYPES;
  protected readonly shiftOptions = SHIFTS;
  protected readonly today = toDateValue(new Date());
  protected readonly loading = signal(this.id !== null);
  protected readonly notFound = signal(false);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.group({
    title: ['', NOT_BLANK],
    type: ['', Validators.required],
    customType: this.fb.control({ value: '', disabled: true }, NOT_BLANK),
    area: ['', NOT_BLANK],
    salary: ['', [Validators.required, salaryFormat]],
    shifts: this.fb.control<string[]>([], Validators.required),
    quantity: this.fb.control<number | null>(1, POSITIVE_INTEGER),
    deadline: ['', [Validators.required, notPast]],
    description: ['', NOT_BLANK],
    requirements: ['', NOT_BLANK],
    companyName: ['', NOT_BLANK],
    companyAddress: ['', NOT_BLANK],
    contactPhone: ['', [Validators.required, Validators.pattern(/^0\d{9,10}$/)]],
    contactEmail: ['', [Validators.required, Validators.email]],
  });

  /** Số người đã nhận của tin đang sửa. */
  private acceptedCount = 0;

  private readonly type = toSignal(this.form.controls.type.valueChanges, { initialValue: '' });
  protected readonly isOther = computed(() => this.type() === OTHER_TYPE);

  constructor() {
    // Chỉ bắt buộc nhập loại cụ thể khi chọn "Khác".
    this.form.controls.type.valueChanges.pipe(takeUntilDestroyed()).subscribe((type) => {
      const custom = this.form.controls.customType;
      if (type === OTHER_TYPE) {
        custom.enable();
      } else {
        custom.disable();
      }
    });
    // Điền sẵn thông tin công ty đã lưu.
    this.form.patchValue(this.auth.user()?.company ?? {});
    if (this.id) {
      void this.load(this.id);
    }
  }

  protected formatSalaryInput(): void {
    const control = this.form.controls.salary;
    const amount = parseSalary(control.value);
    if (amount !== null) {
      control.setValue(amount.toLocaleString('vi-VN'));
    }
  }

  protected async submit(): Promise<void> {
    const user = this.auth.user();
    if (this.form.invalid || !user) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: JobInput = {
      title: value.title.trim(),
      type: value.type === OTHER_TYPE ? value.customType.trim() : value.type,
      area: value.area.trim(),
      salary: parseSalary(value.salary)!,
      shifts: value.shifts,
      quantity: Number(value.quantity),
      deadline: toDeadline(value.deadline),
      description: value.description.trim(),
      requirements: value.requirements.trim(),
      companyName: value.companyName.trim(),
      companyAddress: value.companyAddress.trim(),
      contactPhone: value.contactPhone,
      contactEmail: value.contactEmail.trim(),
    };
    if (input.quantity < this.acceptedCount) {
      void this.toast.error('quantityTooSmall');
      return;
    }

    this.saving.set(true);
    const savedId = this.id
      ? (await this.jobService.update(this.id, input)) && this.id
      : await this.jobService.create(user.uid, input);
    if (savedId) {
      const company = {
        companyName: input.companyName,
        companyAddress: input.companyAddress,
        contactPhone: input.contactPhone,
        contactEmail: input.contactEmail,
      };
      if (await this.profiles.saveCompany(user.uid, company)) {
        this.auth.patchUser({ company });
      }
      void this.toast.success(this.id ? 'jobSaved' : 'jobPosted');
      await this.router.navigate(['/jobs', savedId], { replaceUrl: true });
    }
    this.saving.set(false);
  }

  private async load(id: string): Promise<void> {
    const job = await this.jobService.getById(id);
    if (job && job.employerId === this.auth.user()?.uid) {
      // Loại không có trong danh sách là loại tự nhập.
      const listed = (JOB_TYPES as readonly string[]).includes(job.type);
      this.acceptedCount = job.acceptedCount;
      const company = this.auth.user()?.company;
      this.form.setValue({
        companyName: job.companyName || (company?.companyName ?? ''),
        companyAddress: job.companyAddress || (company?.companyAddress ?? ''),
        contactPhone: job.contactPhone || (company?.contactPhone ?? ''),
        contactEmail: job.contactEmail || (company?.contactEmail ?? ''),
        title: job.title,
        type: listed ? job.type : OTHER_TYPE,
        customType: listed ? '' : job.type,
        area: job.area,
        salary: job.salary.toLocaleString('vi-VN'),
        shifts: job.shifts,
        quantity: job.quantity,
        deadline: toDateValue(job.deadline),
        description: job.description,
        requirements: job.requirements,
      });
    } else {
      this.notFound.set(true);
    }
    this.loading.set(false);
  }
}
