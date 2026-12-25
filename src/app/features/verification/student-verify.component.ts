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
    <section class="app-card">
      <h2>{{ 'studentVerification' | translate }}</h2>
      @if (verified()) {
        <span class="app-badge app-badge--success">✓ {{ 'studentVerified' | translate }}</span>
      } @else {
        <span class="app-badge app-badge--muted">{{ 'studentUnverified' | translate }}</span>
        <p class="section-help">{{ 'schoolEmailHelp' | translate }}</p>
        <p><input #email type="email" [value]="current" [attr.aria-label]="'schoolEmail' | translate" [placeholder]="'schoolEmail' | translate" /></p>
        <p><input #password type="password" autocomplete="current-password" [attr.aria-label]="'currentPassword' | translate" [placeholder]="'currentPassword' | translate" /></p>
        <ion-button [disabled]="busy()" (click)="send(email.value, password.value)">{{ 'sendVerifyLink' | translate }}</ion-button>
        <ion-button fill="outline" [disabled]="busy()" (click)="check()">{{ 'iHaveVerified' | translate }}</ion-button>
      }

      <p class="section-help">{{ 'documentsHelp' | translate }}</p>
      @for (kind of kinds; track kind) {
        <div>
          <p><strong>{{ kind | translate }}</strong></p>
          @if (images()[kind]; as image) {
            <img [src]="image" [alt]="kind | translate" style="max-width: 100%; max-height: 220px" />
            <ion-button fill="outline" color="danger" [disabled]="busy()" (click)="remove(kind)">{{ 'removeDocument' | translate }}</ion-button>
          }
          <p><input type="file" accept="image/*" [attr.aria-label]="kind | translate" [disabled]="busy()" (change)="upload(kind, $event)" /></p>
        </div>
      }
    </section>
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
