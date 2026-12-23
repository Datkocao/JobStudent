import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonCheckbox, IonInput, IonSpinner, IonTextarea } from '@ionic/angular';
import { AuthService } from '../../../core/auth/auth.service';
import { SHIFTS } from '../../../models/job.model';
import { WEEK_DAYS } from '../../../models/user.model';
import { EmptyState } from '../../../shared/empty-state/empty-state.component';
import { Skeleton } from '../../../shared/skeleton/skeleton.component';
import { ToastService } from '../../../shared/toast/toast.service';
import { ProfileService } from '../profile.service';

@Component({
  selector: 'app-cv-form',
  imports: [LabelPipe, TranslatePipe, 
    ReactiveFormsModule,
    IonInput,
    IonTextarea,
    IonCheckbox,
    IonButton,
    IonSpinner,
    EmptyState,
    Skeleton,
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

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/)]],
    phone: ['', [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    skills: [''],
    experience: [''],
    cvUrl: ['', Validators.pattern(/^\s*https:\/\/drive\.google\.com\/\S+\s*$/)],
  });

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
      this.form.setValue({
        fullName: profile.fullName,
        phone: profile.phone,
        skills: profile.skills.join(', '),
        experience: profile.experience,
        cvUrl: profile.cvUrl,
      });
      this.availability.set(profile.availability);
    }
    this.loading.set(false);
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
      skills: value.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
      experience: value.experience.trim(),
      availability: this.availability(),
      cvUrl: value.cvUrl.trim(),
    };

    this.saving.set(true);
    if (await this.profiles.save(user.uid, profile)) {
      this.auth.patchUser({ fullName: profile.fullName, phone: profile.phone });
      void this.toast.success('profileSaved');
    }
    this.saving.set(false);
  }
}
