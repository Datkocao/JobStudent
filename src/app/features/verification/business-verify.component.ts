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
    <section class="app-card verify-card">
      <div class="verify-head">
        <h2>{{ 'businessVerification' | translate }}</h2>
        @if (verified()) {
          <span class="app-badge app-badge--success">✓ {{ 'verifiedEmployer' | translate }}</span>
        } @else if (type() === 'individual') {
          <span class="app-badge app-badge--muted">{{ 'individualBadge' | translate }}</span>
        } @else {
          <span class="app-badge app-badge--warning">{{ 'businessUnverified' | translate }}</span>
        }
      </div>

      @if (!verified()) {
        <label class="field-group">
          <span>{{ 'employerType' | translate }}</span>
          <select class="app-select" (change)="changeType($event)">
            <option value="business" [selected]="type() === 'business'">{{ 'typeBusiness' | translate }}</option>
            <option value="individual" [selected]="type() === 'individual'">{{ 'typeIndividual' | translate }}</option>
          </select>
        </label>

        @if (type() === 'business') {
          @if (request()?.status === 'pending') {
            <p class="app-status-banner app-status-banner--info" style="margin:0">{{ 'requestPending' | translate }}</p>
          } @else {
            @if (request()?.status === 'rejected') {
              <p class="app-status-banner app-status-banner--danger">{{ 'requestRejected' | translate }}</p>
            }
            <p class="section-help">{{ 'businessHelp' | translate }}</p>
            <div class="verify-form">
              <input #tax class="app-input" inputmode="numeric" [value]="taxCode()" [attr.aria-label]="'taxCode' | translate" [placeholder]="'taxCode' | translate" />
              <label class="app-file-btn">
                <input #file type="file" accept="image/*" [attr.aria-label]="'license' | translate" />
              </label>
              <div>
                <ion-button [disabled]="busy()" (click)="submit(tax.value, file)">{{ 'submitRequest' | translate }}</ion-button>
              </div>
            </div>
          }
        }
      }
    </section>
  `,
  styles: `
    .verify-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 14px;
    }
    h2 {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 600;
    }
    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--app-text-secondary);
    }
    .section-help {
      margin: 0 0 12px;
      font-size: 0.8125rem;
      line-height: 1.5;
      color: var(--app-text-muted);
    }
    .verify-form {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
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
