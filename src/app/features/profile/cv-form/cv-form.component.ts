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
  template: `
    <h1>{{ 'cvProfile' | translate }}</h1>

    @if (loading()) {
      <app-skeleton [count]="5" />
    } @else if (failed()) {
      <app-empty-state title="profileLoadError" message="pleaseRetry" />
      <ion-button expand="block" (click)="load()">{{ 'retry' | translate }}</ion-button>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <ion-input
          formControlName="fullName"
          [label]="'fullName' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'fullNameRequired' | translate"
        />
        <ion-input
          formControlName="phone"
          type="tel"
          [label]="'phone' | translate"
          labelPlacement="stacked"
          fill="outline"
          [errorText]="'invalidPhone' | translate"
        />
        <ion-input
          formControlName="skills"
          [label]="'skills' | translate"
          labelPlacement="stacked"
          fill="outline"
          [helperText]="'skillsHelp' | translate"
        />
        <ion-textarea
          formControlName="experience"
          [label]="'experience' | translate"
          labelPlacement="stacked"
          fill="outline"
          [autoGrow]="true"
          [rows]="4"
        />

        <ion-input
          formControlName="cvUrl"
          type="url"
          [label]="'cvLink' | translate"
          labelPlacement="stacked"
          fill="outline"
          [helperText]="'cvLinkHelp' | translate"
          [errorText]="'invalidCvLink' | translate"
        />
        @if (form.controls.cvUrl.value && form.controls.cvUrl.valid) {
          <p>
            <a [href]="form.controls.cvUrl.value.trim()" target="_blank" rel="noopener">{{ 'openCv' | translate }}</a>
          </p>
        }

        <h2>{{ 'availability' | translate }}</h2>
        @for (day of days; track day) {
          <fieldset>
            <legend>{{ day | label }}</legend>
            @for (shift of shifts; track shift) {
              <ion-checkbox
                labelPlacement="end"
                [checked]="availability().includes(day + '-' + shift)"
                (ionChange)="toggle(day + '-' + shift, $event.detail.checked)"
              >
                {{ shift | label }}
              </ion-checkbox>
            }
          </fieldset>
        }

        <ion-button type="submit" expand="block" [disabled]="saving()">
          @if (saving()) {
            <ion-spinner name="crescent" [attr.aria-label]="'saving' | translate" />
          } @else {
            {{ 'saveProfile' | translate }}
          }
        </ion-button>
      </form>
    }
  `,
  styles: `
    ion-input,
    ion-textarea {
      margin-bottom: 16px;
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
