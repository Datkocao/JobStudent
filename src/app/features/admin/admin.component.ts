import { Component, inject, signal } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { environment } from '../../../environments/environment';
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
        @if (canLookup) {
          <ion-button fill="outline" [disabled]="busy()" (click)="lookup(item)">{{ 'lookupAuto' | translate }}</ion-button>
          @if (results()[item.uid]; as found) {
            <p><strong>{{ found.name }}</strong><br />{{ found.address }}<br />{{ found.status }}</p>
          }
        }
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

  protected readonly canLookup = Boolean(environment.taxLookupUrl);
  protected readonly results = signal<Record<string, { name: string; address: string; status: string }>>({});

  constructor() {
    void this.load();
  }

  protected async lookup(item: VerificationRequest): Promise<void> {
    this.busy.set(true);
    const found = await this.service.lookupTax(item.taxCode);
    if (found) this.results.update((all) => ({ ...all, [item.uid]: found }));
    else void this.toast.error('lookupFailed');
    this.busy.set(false);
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
