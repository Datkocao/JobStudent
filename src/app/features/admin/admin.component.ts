import { Component, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { VerificationRequest } from '../../models/verification.model';
import { ToastService } from '../../shared/toast/toast.service';
import { VerificationService } from '../verification/verification.service';

@Component({
  selector: 'app-admin',
  imports: [TranslatePipe, IonButton],
  template: `
    <h1>{{ 'adminTitle' | translate }}</h1>
    @for (item of items(); track item.uid) {
      <article class="app-card">
        <h2>{{ item.companyName }}</h2>
        <p>{{ 'taxCode' | translate }}: <strong>{{ item.taxCode }}</strong></p>
        <p><a href="https://tracuunnt.gdt.gov.vn/tcnnt/mstdn.jsp" target="_blank" rel="noopener">{{ 'lookupTax' | translate }}</a></p>
        <img [src]="item.image" [alt]="'license' | translate" style="max-width: 100%" />
        <ion-button [disabled]="busy()" (click)="decide(item, true)">{{ 'approve' | translate }}</ion-button>
        <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="decide(item, false)">{{ 'reject' | translate }}</ion-button>
      </article>
    } @empty {
      <p>{{ 'noRequests' | translate }}</p>
    }
  `,
})
export class Admin {
  private readonly service = inject(VerificationService);
  private readonly toast = inject(ToastService);
  protected readonly items = signal<VerificationRequest[]>([]);
  protected readonly busy = signal(false);

  constructor() {
    void this.load();
  }

  protected async decide(item: VerificationRequest, approve: boolean): Promise<void> {
    this.busy.set(true);
    if (await this.service.decide(item, approve)) await this.load();
    this.busy.set(false);
  }

  private async load(): Promise<void> {
    try {
      this.items.set(await this.service.pending());
    } catch (error) {
      console.error(error);
      void this.toast.error('verificationLoadError');
    }
  }
}
