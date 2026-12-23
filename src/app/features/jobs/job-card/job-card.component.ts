import { LabelPipe } from '../../../shared/i18n/label.pipe';
import { TranslatePipe } from '@ngx-translate/core';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
} from '@ionic/angular';
import { Job } from '../../../models/job.model';

@Component({
  selector: 'app-job-card',
  imports: [LabelPipe, TranslatePipe, RouterLink, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent],
  template: `
    <a [routerLink]="['/jobs', job().id]">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ job().title }}</ion-card-title>
          <ion-card-subtitle>{{ job().type | label }} · {{ job().area }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <strong>{{ 'salaryPerHour' | translate: { amount: job().salary.toLocaleString('vi-VN') } }}</strong> ·
          {{ 'shiftList' | translate: { shifts: (job().shifts | label) } }}
        </ion-card-content>
      </ion-card>
    </a>
  `,
  styles: `
    a {
      display: block;
      text-decoration: none;
    }
    ion-card {
      margin: 0 0 12px;
    }
  `,
})
export class JobCard {
  readonly job = input.required<Job>();
}
