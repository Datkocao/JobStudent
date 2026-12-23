import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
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

const NOT_BLANK = [Validators.required, Validators.pattern(/\S/)];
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
    LabelPipe,
    TranslatePipe,
  ],
  templateUrl: './cv-form.component.html',
  styleUrl: './cv-form.component.css',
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
    skills: ['', NOT_BLANK],
    experience: [''],
    cvUrl: ['', Validators.pattern(/^\s*https:\/\/drive\.google\.com\/\S+\s*$/)],
    headline: [''],
    summary: [''],
    birthday: ['', Validators.required],
    address: ['', NOT_BLANK],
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
      // Luôn có sẵn một ô trường học vì đây là mục bắt buộc.
      if (!this.education.length) {
        this.addEducation();
      }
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
      school: [value?.school ?? '', NOT_BLANK],
      period: [value?.period ?? '', NOT_BLANK],
      major: [value?.major ?? '', NOT_BLANK],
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
      void this.toast.error('invalidPhoto');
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
      void this.toast.error('checkForm');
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
      void this.toast.success('profileSaved');
      this.saved.set({ ...profile, email: user.email });
      this.editing.set(false);
      this.heading().nativeElement.focus();
    }
    this.saving.set(false);
  }
}
