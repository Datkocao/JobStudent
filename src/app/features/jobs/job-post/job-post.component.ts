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
import { JOB_TYPES, JobInput, PROVINCES, SHIFTS } from '../../../models/job.model';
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
  imports: [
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
    <a [routerLink]="id ? ['/jobs', id] : ['/jobs']">← Quay lại</a>
    <h1>{{ id ? 'Sửa tin tuyển dụng' : 'Đăng tin tuyển dụng' }}</h1>

    @if (loading()) {
      <app-skeleton [count]="6" />
    } @else if (notFound()) {
      <app-empty-state title="Không sửa được tin này" message="Tin không còn hoặc không phải của bạn." />
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <ion-input
          formControlName="title"
          label="Tiêu đề"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập tiêu đề"
        />
        <ion-select
          formControlName="type"
          label="Loại việc"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          errorText="Chọn loại việc"
        >
          @for (type of types; track type) {
            <ion-select-option [value]="type">{{ type }}</ion-select-option>
          }
        </ion-select>
        @if (isOther()) {
          <ion-input
            formControlName="customType"
            label="Loại việc cụ thể"
            labelPlacement="stacked"
            fill="outline"
            errorText="Nhập loại việc cụ thể"
          />
        }
        <ion-select
          formControlName="province"
          label="Tỉnh/Thành phố"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          errorText="Chọn tỉnh hoặc thành phố"
        >
          @for (province of provinces; track province) {
            <ion-select-option [value]="province">{{ province }}</ion-select-option>
          }
        </ion-select>
        <ion-input
          formControlName="area"
          label="Khu vực (phường, xã, đường)"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập khu vực làm việc"
        />
        <ion-input
          formControlName="salary"
          type="text"
          inputmode="numeric"
          label="Lương mỗi giờ"
          labelPlacement="stacked"
          fill="outline"
          helperText="Nhập 100 sẽ thành 100.000"
          errorText="Chỉ nhập số, ví dụ 25 hoặc 25.000"
          (ionBlur)="formatSalaryInput()"
        >
          <span slot="end">VNĐ</span>
        </ion-input>
        <ion-select
          formControlName="shifts"
          [multiple]="true"
          label="Ca làm"
          labelPlacement="stacked"
          fill="outline"
          cancelText="Hủy"
          okText="Chọn"
          errorText="Chọn ít nhất một ca"
        >
          @for (shift of shiftOptions; track shift) {
            <ion-select-option [value]="shift">{{ shift }}</ion-select-option>
          }
        </ion-select>
        <ion-input
          formControlName="quantity"
          type="number"
          inputmode="numeric"
          label="Số lượng tuyển"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập số nguyên lớn hơn 0"
        />
        <ion-input
          formControlName="deadline"
          type="date"
          [min]="today"
          label="Hạn nộp"
          labelPlacement="stacked"
          fill="outline"
          errorText="Chọn ngày từ hôm nay trở đi"
        />
        <ion-textarea
          formControlName="description"
          [autoGrow]="true"
          [rows]="4"
          label="Mô tả công việc"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập mô tả"
        />
        <ion-textarea
          formControlName="requirements"
          [autoGrow]="true"
          [rows]="3"
          label="Yêu cầu"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập yêu cầu"
        />
        <h2>Liên hệ công ty (hiện ở cuối tin)</h2>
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
        <ion-button type="submit" expand="block" [disabled]="saving()">
          @if (saving()) {
            <ion-spinner name="crescent" aria-label="Đang lưu" />
          } @else {
            {{ id ? 'Lưu thay đổi' : 'Đăng tin' }}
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
  protected readonly provinces = PROVINCES;
  protected readonly shiftOptions = SHIFTS;
  protected readonly today = toDateValue(new Date());
  protected readonly loading = signal(this.id !== null);
  protected readonly notFound = signal(false);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.group({
    title: ['', NOT_BLANK],
    type: ['', Validators.required],
    customType: this.fb.control({ value: '', disabled: true }, NOT_BLANK),
    province: ['', Validators.required],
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
    const input: Omit<JobInput, 'verified'> = {
      title: value.title.trim(),
      type: value.type === OTHER_TYPE ? value.customType.trim() : value.type,
      province: value.province,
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
      void this.toast.error(`Bạn đã nhận ${this.acceptedCount} người, số lượng không thể ít hơn.`);
      return;
    }

    this.saving.set(true);
    // Đọc lại mỗi lần lưu, vì có thể vừa được duyệt trong lúc đang đăng nhập.
    const verified = await this.profiles.isVerified(user.uid);
    if (verified === null) {
      this.saving.set(false);
      return;
    }
    const job: JobInput = { ...input, verified };
    const savedId = this.id
      ? (await this.jobService.update(this.id, job)) && this.id
      : await this.jobService.create(user.uid, job);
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
      void this.toast.success(this.id ? 'Đã lưu tin' : 'Đã đăng tin');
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
        province: job.province,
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
