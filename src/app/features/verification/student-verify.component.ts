import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../../core/auth/auth.service';
import { DOC_KINDS, DocKind, isSchoolEmail } from '../../models/verification.model';
import { ToastService } from '../../shared/toast/toast.service';
import { compressDocument } from './document-image';
import { VerificationService } from './verification.service';

@Component({
  selector: 'app-student-verify',
  imports: [TranslatePipe, IonButton],
  template: `
    <section class="app-card verify-card">
      <div class="verify-head">
        <h2>{{ 'studentVerification' | translate }}</h2>
        @if (verified()) {
          <span class="app-badge app-badge--success">✓ {{ 'studentVerified' | translate }}</span>
        } @else {
          <span class="app-badge app-badge--muted">{{ 'studentUnverified' | translate }}</span>
        }
      </div>

      @if (!verified()) {
        <p class="section-help">{{ 'schoolEmailHelp' | translate }}</p>
        <div class="verify-fields">
          <input #email type="email" class="app-input" [value]="current" [attr.aria-label]="'schoolEmail' | translate" [placeholder]="'schoolEmail' | translate" />
          <input #password type="password" class="app-input" autocomplete="current-password" [attr.aria-label]="'currentPassword' | translate" [placeholder]="'currentPassword' | translate" />
        </div>
        <div class="verify-actions">
          <ion-button [disabled]="busy()" (click)="send(email.value, password.value)">{{ 'sendVerifyLink' | translate }}</ion-button>
          <ion-button fill="outline" [disabled]="busy()" (click)="check()">{{ 'iHaveVerified' | translate }}</ion-button>
        </div>
      }

      <div class="docs-section">
        <p class="section-help">{{ 'documentsHelp' | translate }}</p>
        <div class="docs-grid">
          @for (kind of kinds; track kind) {
            <div class="doc-item">
              <strong class="doc-label">{{ kind | translate }}</strong>
              @if (images()[kind]; as image) {
                <img class="doc-preview" [src]="image" [alt]="kind | translate" />
                <ion-button fill="outline" color="danger" size="small" [disabled]="busy()" (click)="remove(kind)">
                  {{ 'removeDocument' | translate }}
                </ion-button>
              }
              <label class="app-file-btn">
                <input type="file" accept="image/*" [attr.aria-label]="kind | translate" [disabled]="busy()" (change)="upload(kind, $event)" />
              </label>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .verify-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
    }
    h2 {
      margin: 0;
      font-size: 1.0625rem;
      font-weight: 600;
    }
    .section-help {
      margin: 0 0 12px;
      font-size: 0.8125rem;
      line-height: 1.5;
      color: var(--app-text-muted);
    }
    .verify-fields {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    .verify-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }
    .docs-section {
      padding-top: 14px;
      border-top: 1px solid var(--app-line);
    }
    .docs-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .doc-item {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      padding: 12px;
      border: 1px solid var(--app-line);
      border-radius: var(--app-radius);
      background: var(--ion-background-color);
    }
    .doc-label {
      font-size: 0.875rem;
      color: var(--ion-text-color);
    }
    .doc-preview {
      max-width: 100%;
      max-height: 200px;
      border-radius: var(--app-radius-sm);
      border: 1px solid var(--app-line);
      object-fit: contain;
    }
    @media (min-width: 640px) {
      .verify-fields {
        grid-template-columns: 1fr 1fr;
      }
    }
  `,
})
export class StudentVerify {
  private readonly service = inject(VerificationService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly uid = this.auth.user()!.uid;

  protected readonly kinds = DOC_KINDS;
  protected readonly current = this.auth.user()!.email;
  protected readonly busy = signal(false);
  protected readonly verified = signal(this.service.studentVerified());
  protected readonly images = signal<Partial<Record<DocKind, string>>>({});

  constructor() {
    for (const kind of DOC_KINDS) {
      void this.service.getImage(`users/${this.uid}/documents/${kind}`).then((image) => this.set(kind, image));
    }
  }

  protected async send(email: string, password: string): Promise<void> {
    const target = email.trim();
    if (!isSchoolEmail(target)) {
      void this.toast.error('notSchoolEmail');
      return;
    }
    this.busy.set(true);
    if (await this.service.sendLink(target, password)) void this.toast.success('verifyLinkSent');
    this.busy.set(false);
  }

  protected async check(): Promise<void> {
    if (!(await this.service.refresh())) {
      await this.auth.logout();
      await this.router.navigateByUrl('/login');
      return;
    }
    this.verified.set(this.service.studentVerified());
    if (!this.verified()) void this.toast.error('notVerifiedYet');
  }

  protected async upload(kind: DocKind, event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.busy.set(true);
    try {
      const image = await compressDocument(file);
      if (await this.service.saveDocument(this.uid, kind, image)) this.set(kind, image);
    } catch (error) {
      console.error(error);
      void this.toast.error('imageInvalid');
    }
    input.value = '';
    this.busy.set(false);
  }

  protected async remove(kind: DocKind): Promise<void> {
    this.busy.set(true);
    if (await this.service.removeDocument(this.uid, kind)) this.set(kind, '');
    this.busy.set(false);
  }

  private set(kind: DocKind, image: string): void {
    this.images.update((all) => ({ ...all, [kind]: image }));
  }
}
