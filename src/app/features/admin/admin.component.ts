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
    <div class="admin-list">
      @for (item of items(); track item.uid) {
        <article class="app-card req-card">
          <div class="req-head">
            <div>
              <h2>{{ item.companyName }}</h2>
              <p class="tax-line">{{ 'taxCode' | translate }}: <strong>{{ item.taxCode }}</strong></p>
            </div>
            <span class="app-badge app-badge--warning">{{ 'statusPending' | translate }}</span>
          </div>

          <div class="lookup-row">
            @if (canLookup) {
              <ion-button fill="outline" size="small" [disabled]="busy()" (click)="lookup(item)">
                {{ 'lookupAuto' | translate }}
              </ion-button>
            }
            <a class="ext-link" href="https://tracuunnt.gdt.gov.vn/tcnnt/mstdn.jsp" target="_blank" rel="noopener">
              {{ 'lookupTax' | translate }} ↗
            </a>
          </div>

          @if (results()[item.uid]; as found) {
            <div class="app-status-banner app-status-banner--info lookup-result">
              <strong>{{ found.name }}</strong>
              <span>{{ found.address }}</span>
              <span>{{ found.status }}</span>
            </div>
          }

          <img class="license-img" [src]="item.image" [alt]="'license' | translate" />

          <div class="req-actions">
            <ion-button [disabled]="busy()" (click)="decide(item, true)">{{ 'approve' | translate }}</ion-button>
            <ion-button color="danger" fill="outline" [disabled]="busy()" (click)="decide(item, false)">{{ 'reject' | translate }}</ion-button>
          </div>
        </article>
      } @empty {
        <p class="app-card empty-msg">{{ 'noRequests' | translate }}</p>
      }
    </div>
  `,
  styles: `
    .admin-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 820px;
    }
    .req-card {
      display: flex;
      flex-direction: column;
      gap: 14px;
      animation: appPageEnter 0.36s var(--app-ease) both;
    }
    .req-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .req-head h2 {
      margin: 0 0 4px;
      font-size: 1.125rem;
    }
    .tax-line {
      margin: 0;
      font-size: 0.875rem;
      color: var(--app-text-secondary);
    }
    .lookup-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    .ext-link {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--ion-color-primary);
      text-decoration: none;
    }
    .ext-link:hover {
      text-decoration: underline;
    }
    .lookup-result {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin: 0;
    }
    .license-img {
      max-width: 100%;
      max-height: 420px;
      object-fit: contain;
      border-radius: var(--app-radius);
      border: 1px solid var(--app-line);
      background: var(--ion-background-color);
    }
    .req-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .empty-msg {
      margin: 0;
      text-align: center;
      color: var(--app-text-muted);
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
