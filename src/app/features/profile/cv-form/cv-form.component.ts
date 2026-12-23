import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonCheckbox, IonInput, IonSpinner, IonTextarea } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { CvSnapshot } from '../../../models/application.model';
import { SHIFTS } from '../../../models/job.model';
import { Education, Project, WEEK_DAYS } from '../../../models/user.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { CvView } from '../cv-view/cv-view.component';
import { resizePhoto } from '../photo';
import { ProfileService } from '../profile.service';

const WEB_LINK = /^\s*https?:\/\/\S+\s*$/;

/** Mỗi dòng một mục. */
function toLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Cắt khoảng trắng và bỏ mục để trống hết. */
function filled<T extends object>(entries: T[]): T[] {
  return entries
    .map(
      (entry) =>
        Object.fromEntries(
          Object.entries(entry).map(([key, value]) => [key, String(value).trim()]),
        ) as T,
    )
    .filter((entry) => Object.values(entry).some(Boolean));
}

@Component({
  selector: 'app-cv-form',
  imports: [
    ReactiveFormsModule,
    IonInput,
    IonTextarea,
    IonCheckbox,
    IonButton,
    IonSpinner,
    EmptyState,
    Skeleton,
    CvView,
  ],
  template: `
    <h1 #heading tabindex="-1">Hồ sơ CV</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (failed()) {
      <app-empty-state title="Không tải được hồ sơ" message="Vui lòng thử lại." />
      <ion-button expand="block" (click)="load()">Thử lại</ion-button>
    } @else if (!editing()) {
      @if (saved(); as cv) {
        <app-cv-view [cv]="cv" />
        <p>Lịch rảnh: {{ cv.availability.join(', ') || 'chưa có' }}</p>
      }
      <ion-button expand="block" (click)="edit()">Sửa</ion-button>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <h2>Ảnh đại diện</h2>
        @if (photo()) {
          <img [src]="photo()" alt="Ảnh đại diện hiện tại" width="120" height="120" />
          <ion-button fill="clear" color="danger" (click)="photo.set('')">Xóa ảnh</ion-button>
        }
        <label class="file">
          Chọn ảnh
          <input type="file" accept="image/*" (change)="pickPhoto($event)" />
        </label>

        <h2>Giới thiệu</h2>

        <ion-input
          formControlName="fullName"
          label="Họ tên"
          labelPlacement="stacked"
          fill="outline"
          errorText="Nhập họ tên"
        />

        <ion-input
          formControlName="headline"
          label="Vị trí mong muốn"
          labelPlacement="stacked"
          fill="outline"
        />

        <ion-textarea
          formControlName="summary"
          label="Giới thiệu ngắn"
          labelPlacement="stacked"
          fill="outline"
          [autoGrow]="true"
          [rows]="3"
        />

        <h2>Thông tin liên hệ</h2>

        <ion-input
          formControlName="phone"
          label="Số điện thoại"
          labelPlacement="stacked"
          fill="outline"
          type="tel"
          errorText="Số điện thoại gồm 10 chữ số, bắt đầu bằng 0"
        />

        <p>Email: {{ email }} (email đăng nhập)</p>

        <ion-input
          formControlName="birthday"
          label="Ngày sinh"
          labelPlacement="stacked"
          fill="outline"
          type="date"
        />

        <ion-input
          formControlName="address"
          label="Địa chỉ"
          labelPlacement="stacked"
          fill="outline"
        />

        <ion-input
          formControlName="website"
          label="Trang cá nhân (Facebook, portfolio...)"
          labelPlacement="stacked"
          fill="outline"
          type="url"
          errorText="Link bắt đầu bằng http:// hoặc https://"
        />

        <h2>Kỹ năng và sở thích</h2>

        <ion-textarea
          formControlName="skills"
          label="Kỹ năng"
          labelPlacement="stacked"
          fill="outline"
          [autoGrow]="true"
          [rows]="3"
          helperText="Mỗi dòng một kỹ năng"
        />

        <ion-textarea
          formControlName="hobbies"
          label="Sở thích"
          labelPlacement="stacked"
          fill="outline"
          [autoGrow]="true"
          [rows]="3"
          helperText="Mỗi dòng một sở thích"
        />

        <h2>Học vấn</h2>
        <div formArrayName="education">
          @for (group of education.controls; track group; let i = $index) {
            <fieldset class="entry" [formGroupName]="i">
              <legend>Trường {{ i + 1 }}</legend>
              <ion-input
                formControlName="school"
                label="Trường"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="period"
                label="Thời gian (ví dụ 2024 - 2027)"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="major"
                label="Ngành học"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="specialization"
                label="Chuyên ngành"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="gpa"
                label="GPA"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-button fill="clear" color="danger" (click)="education.removeAt(i)">Xóa mục này</ion-button>
            </fieldset>
          }
        </div>
        <ion-button fill="outline" (click)="addEducation()">Thêm trường</ion-button>

        <h2>Kinh nghiệm</h2>

        <ion-textarea
          formControlName="experience"
          label="Kinh nghiệm làm thêm"
          labelPlacement="stacked"
          fill="outline"
          [autoGrow]="true"
          [rows]="4"
        />

        <h2>Hoạt động tiêu biểu</h2>
        <p>Đồ án, nghiên cứu, thực tập, câu lạc bộ, tình nguyện, sự kiện đã tham gia.</p>
        <div formArrayName="projects">
          @for (group of projects.controls; track group; let i = $index) {
            <fieldset class="entry" [formGroupName]="i">
              <legend>Mục {{ i + 1 }}</legend>
              <ion-input
                formControlName="name"
                label="Hoạt động tiêu biểu"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="date"
                label="Thời gian"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="role"
                label="Vai trò"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-textarea
                formControlName="description"
                label="Mô tả"
                labelPlacement="stacked"
                fill="outline"
                [autoGrow]="true"
                [rows]="2"
              />
              <ion-input
                formControlName="tech"
                label="Kỹ năng"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="status"
                label="Kết quả đạt được"
                labelPlacement="stacked"
                fill="outline"
              />
              <ion-input
                formControlName="link"
                label="Link dự án"
                labelPlacement="stacked"
                fill="outline"
                type="url"
                errorText="Link bắt đầu bằng http:// hoặc https://"
              />
              <ion-button fill="clear" color="danger" (click)="projects.removeAt(i)">Xóa mục này</ion-button>
            </fieldset>
          }
        </div>
        <ion-button fill="outline" (click)="addProject()">Thêm hoạt động</ion-button>

        <h2>File CV (không bắt buộc)</h2>

        <ion-input
          formControlName="cvUrl"
          label="Link CV PDF trên Google Drive"
          labelPlacement="stacked"
          fill="outline"
          type="url"
          helperText="Đặt quyền chia sẻ: Bất kỳ ai có đường liên kết đều xem được"
          errorText="Dán link bắt đầu bằng https://drive.google.com/"
        />

        <h2>Lịch rảnh</h2>
        @for (day of days; track day) {
          <fieldset>
            <legend>{{ day }}</legend>
            @for (shift of shifts; track shift) {
              <ion-checkbox
                labelPlacement="end"
                [checked]="availability().includes(day + '-' + shift)"
                (ionChange)="toggle(day + '-' + shift, $event.detail.checked)"
              >
                {{ shift }}
              </ion-checkbox>
            }
          </fieldset>
        }

        <ion-button type="submit" expand="block" [disabled]="saving()">
          @if (saving()) {
            <ion-spinner name="crescent" aria-label="Đang lưu" />
          } @else {
            Lưu hồ sơ
          }
        </ion-button>
        <ion-button expand="block" fill="outline" [disabled]="saving()" (click)="cancel()">
          Hủy
        </ion-button>
      </form>
    }
  `,
  styles: `
    ion-input,
    ion-textarea {
      margin-bottom: 16px;
    }
    img {
      display: block;
      border-radius: 50%;
    }
    .file {
      display: block;
      margin-bottom: 16px;
    }
    .file input {
      display: block;
      margin-top: 8px;
    }
    fieldset.entry {
      display: block;
      border: 1px solid var(--ion-color-medium);
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 12px;
    }
    fieldset {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      border: 0;
      margin: 0 0 8px;
      padding: 8px 0;
    }
    legend {
      font-weight: 600;
    }
  `,
})
export class CvForm {
  private readonly profiles = inject(ProfileService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly days = WEEK_DAYS;
  protected readonly shifts = SHIFTS;
  protected readonly loading = signal(true);
  protected readonly failed = signal(false);
  protected readonly saving = signal(false);
  protected readonly availability = signal<string[]>([]);
  protected readonly photo = signal('');
  protected readonly email = this.auth.user()?.email;
  /** Hồ sơ đã lưu, dùng cho chế độ hiển thị. */
  protected readonly saved = signal<CvSnapshot | null>(null);
  /** Nút "Sửa CV" ở trang khác mở thẳng chế độ chỉnh sửa bằng ?sua=1. */
  protected readonly editing = signal(inject(ActivatedRoute).snapshot.queryParamMap.has('sua'));
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>('heading');

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/)]],
    phone: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    skills: [''],
    experience: [''],
    cvUrl: ['', Validators.pattern(/^\s*https:\/\/drive\.google\.com\/\S+\s*$/)],
    headline: [''],
    summary: [''],
    birthday: [''],
    address: [''],
    website: ['', Validators.pattern(WEB_LINK)],
    hobbies: [''],
    education: this.fb.array<ReturnType<CvForm['educationGroup']>>([]),
    projects: this.fb.array<ReturnType<CvForm['projectGroup']>>([]),
  });
  protected readonly education = this.form.controls.education;
  protected readonly projects = this.form.controls.projects;

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    const user = this.auth.user();
    if (!user) {
      return;
    }
    this.loading.set(true);
    const profile = await this.profiles.get(user.uid);
    this.failed.set(profile === null);
    if (profile) {
      this.education.clear();
      this.projects.clear();
      this.form.setValue({
        fullName: profile.fullName,
        phone: profile.phone,
        skills: profile.skills.join('\n'),
        experience: profile.experience,
        cvUrl: profile.cvUrl,
        headline: profile.headline,
        summary: profile.summary,
        birthday: profile.birthday,
        address: profile.address,
        website: profile.website,
        hobbies: profile.hobbies.join('\n'),
        education: [],
        projects: [],
      });
      profile.education.forEach((item) => this.addEducation(item));
      profile.projects.forEach((item) => this.addProject(item));
      this.photo.set(profile.photo);
      this.availability.set(profile.availability);
      this.saved.set({ ...profile, email: user.email });
    }
    this.loading.set(false);
  }

  protected edit(): void {
    this.editing.set(true);
    this.heading().nativeElement.focus();
  }

  /** Bỏ phần đang sửa và nạp lại hồ sơ đã lưu. */
  protected cancel(): void {
    this.editing.set(false);
    this.heading().nativeElement.focus();
    void this.load();
  }

  protected addEducation(value?: Education): void {
    this.education.push(this.educationGroup(value));
  }

  protected addProject(value?: Project): void {
    this.projects.push(this.projectGroup(value));
  }

  private educationGroup(value?: Education) {
    return this.fb.group({
      school: value?.school ?? '',
      period: value?.period ?? '',
      major: value?.major ?? '',
      specialization: value?.specialization ?? '',
      gpa: value?.gpa ?? '',
    });
  }

  private projectGroup(value?: Project) {
    return this.fb.group({
      name: value?.name ?? '',
      date: value?.date ?? '',
      role: value?.role ?? '',
      description: value?.description ?? '',
      tech: value?.tech ?? '',
      status: value?.status ?? '',
      link: [value?.link ?? '', Validators.pattern(WEB_LINK)],
    });
  }

  protected async pickPhoto(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Xóa giá trị để chọn lại cùng một file vẫn nhận được.
    input.value = '';
    if (!file) {
      return;
    }
    try {
      this.photo.set(await resizePhoto(file));
    } catch (error) {
      console.error(error);
      void this.toast.error('Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.');
    }
  }

  protected toggle(slot: string, checked: boolean): void {
    this.availability.update((slots) => {
      const others = slots.filter((item) => item !== slot);
      return checked ? [...others, slot] : others;
    });
  }

  protected async submit(): Promise<void> {
    const user = this.auth.user();
    if (this.form.invalid || !user) {
      this.form.markAllAsTouched();
      void this.toast.error('Kiểm tra lại các ô đang báo lỗi.');
      return;
    }
    const value = this.form.getRawValue();
    const profile = {
      fullName: value.fullName.trim(),
      phone: value.phone,
      skills: toLines(value.skills),
      experience: value.experience.trim(),
      availability: this.availability(),
      cvUrl: value.cvUrl.trim(),
      photo: this.photo(),
      headline: value.headline.trim(),
      summary: value.summary.trim(),
      birthday: value.birthday,
      address: value.address.trim(),
      website: value.website.trim(),
      hobbies: toLines(value.hobbies),
      education: filled(value.education),
      projects: filled(value.projects),
    };

    this.saving.set(true);
    if (await this.profiles.save(user.uid, profile)) {
      this.auth.patchUser({ fullName: profile.fullName, phone: profile.phone });
      void this.toast.success('Đã lưu hồ sơ');
      this.saved.set({ ...profile, email: user.email });
      this.editing.set(false);
      this.heading().nativeElement.focus();
    }
    this.saving.set(false);
  }
}
