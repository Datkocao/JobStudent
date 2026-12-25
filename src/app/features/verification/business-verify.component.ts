import { Component, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/auth/auth.service';
import { EmployerType, VerificationRequest } from '../../models/verification.model';
import { ToastService } from '../../shared/toast/toast.service';
import { compressDocument } from './document-image';
import { VerificationService } from './verification.service';

@Component({
  selector: 'app-business-verify',
  imports: [TranslatePipe, IonButton],
  template: `
    <section class="app-card">
      <h2>{{ 'businessVerification' | translate }}</h2>
      @if (verified()) {
        <span class="app-badge app-badge--success">✓ {{ 'verifiedEmployer' | translate }}</span>
      } @else {
        <p>
          <label>{{ 'employerType' | translate }}
            <select (change)="changeType($event)">
              <option value="business" [selected]="type() === 'business'">{{ 'typeBusiness' | translate }}</option>
              <option value="individual" [selected]="type() === 'individual'">{{ 'typeIndividual' | translate }}</option>
            </select>
          </label>
        </p>
        @if (type() === 'individual') {
          <span class="app-badge app-badge--muted">{{ 'individualBadge' | translate }}</span>
        } @else {
          <span class="app-badge app-badge--muted">{{ 'businessUnverified' | translate }}</span>
          @if (request()?.status === 'pending') {
            <p>{{ 'requestPending' | translate }}</p>
          } @else {
            @if (request()?.status === 'rejected') {
              <p>{{ 'requestRejected' | translate }}</p>
            }
            <p class="section-help">{{ 'businessHelp' | translate }}</p>
            <p><input #tax inputmode="numeric" [value]="taxCode()" [attr.aria-label]="'taxCode' | translate" [placeholder]="'taxCode' | translate" /></p>
            <p><input #file type="file" accept="image/*" [attr.aria-label]="'license' | translate" /></p>
            <ion-button [disabled]="busy()" (click)="submit(tax.value, file)">{{ 'submitRequest' | translate }}</ion-button>
          }
        }
      }
    </section>
  `,
})
export class BusinessVerify {
  private readonly service = inject(VerificationService);
  private readonly toast = inject(ToastService);
  private readonly uid = inject(AuthService).user()!.uid;

  protected readonly busy = signal(false);
  protected readonly verified = signal(false);
  protected readonly type = signal<EmployerType>('business');
  protected readonly taxCode = signal('');
  protected readonly request = signal<VerificationRequest | null>(null);

  constructor() {
    void this.load();
  }

  protected async changeType(event: Event): Promise<void> {
    const type = (event.target as HTMLSelectElement).value as EmployerType;
    if (await this.service.saveType(this.uid, type)) this.type.set(type);
  }

  protected async submit(tax: string, input: HTMLInputElement): Promise<void> {
    const taxCode = tax.trim();
    const file = input.files?.[0];
    if (!/^(\d{10}(-\d{3})?|\d{12})$/.test(taxCode) || !file) {
      void this.toast.error('requestInvalid');
      return;
    }
    this.busy.set(true);
    try {
      const { companyName } = await this.service.getEmployer(this.uid);
      const image = await compressDocument(file);
      if (await this.service.submitRequest(this.uid, companyName, taxCode, image)) await this.load();
    } catch (error) {
      console.error(error);
      void this.toast.error('imageInvalid');
    }
    this.busy.set(false);
  }

  private async load(): Promise<void> {
    try {
      const info = await this.service.getEmployer(this.uid);
      this.verified.set(info.verified);
      this.type.set(info.type);
      this.taxCode.set(info.taxCode);
      this.request.set(await this.service.getRequest(this.uid));
    } catch (error) {
      console.error(error);
      void this.toast.error('verificationLoadError');
    }
  }
}
