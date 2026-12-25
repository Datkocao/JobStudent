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
import { VerificationService } from '../../verification/verification.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Employment, JOB_TYPES, JobInput, PROVINCES, SHIFTS } from '../../../models/job.model';
import { minWage, WardRegions } from '../../../models/min-wage';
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
  templateUrl: './job-post.component.html',
  styleUrl: './job-post.component.css',
})
export class JobPost {
  private readonly verification = inject(VerificationService);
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
    ward: ['', Validators.required],
    employment: this.fb.control<Employment>('part'),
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

  private readonly regions = signal<WardRegions>({});
  private readonly province = toSignal(this.form.controls.province.valueChanges, { initialValue: '' });
  private readonly ward = toSignal(this.form.controls.ward.valueChanges, { initialValue: '' });
  private readonly salary = toSignal(this.form.controls.salary.valueChanges, { initialValue: '' });
  protected readonly employment = toSignal(this.form.controls.employment.valueChanges, {
    initialValue: 'part' as Employment,
  });
  protected readonly wards = computed(() => Object.keys(this.regions()[this.province()] ?? {}));
  protected readonly floor = computed(() =>
    minWage(this.regions(), this.province(), this.ward(), this.employment()),
  );
  protected readonly belowFloor = computed(() => {
    const amount = parseSalary(this.salary(), this.employment());
    const floor = this.floor();
    return amount !== null && floor !== null && amount < floor;
  });

  constructor() {
    void this.loadRegions();
    // Đổi hình thức thì đơn vị lương đổi theo, nên nhập lại.
    this.form.controls.employment.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.salary.setValue(''));
    // Đổi tỉnh thì chọn lại xã, phường.
    this.form.controls.province.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.form.controls.ward.setValue(''));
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
    const amount = parseSalary(control.value, this.form.controls.employment.value);
    if (amount !== null) {
      control.setValue(amount.toLocaleString('vi-VN'));
    }
  }

  protected async submit(): Promise<void> {
    const user = this.auth.user();
    if (this.form.invalid || this.belowFloor() || !user) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const input: Omit<JobInput, 'verified' | 'employerType'> = {
      title: value.title.trim(),
      type: value.type === OTHER_TYPE ? value.customType.trim() : value.type,
      province: value.province,
      ward: value.ward,
      employment: value.employment,
      area: value.area.trim(),
      salary: parseSalary(value.salary, value.employment)!,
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
    // Đọc lại mỗi lần lưu, vì có thể vừa được duyệt trong lúc đang đăng nhập.
    const employer = await this.verification.getEmployer(user.uid).catch((error) => {
      console.error(error);
      void this.toast.error('verificationLoadError');
      return null;
    });
    if (!employer) {
      this.saving.set(false);
      return;
    }
    // Nhãn xác thực chỉ đi với đúng tên công ty đã được duyệt.
    const verified =
      employer.verified && employer.type === 'business' && employer.companyName === input.companyName;
    const job: JobInput = { ...input, verified, employerType: employer.type };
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
      void this.toast.success(this.id ? 'jobSaved' : 'jobPosted');
      await this.router.navigate(['/jobs', savedId], { replaceUrl: true });
    }
    this.saving.set(false);
  }

  private async loadRegions(): Promise<void> {
    try {
      const response = await fetch('data/wards.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      this.regions.set((await response.json()) as WardRegions);
    } catch (error) {
      console.error(error);
      void this.toast.error('wardLoadError');
    }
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
        ward: job.ward,
        employment: job.employment,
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
