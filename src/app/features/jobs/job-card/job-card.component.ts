import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
} from '@ionic/angular';
import { Job } from '../../../models/job.model';
import { formatSalary } from '../job-format';

@Component({
  selector: 'app-job-card',
  imports: [RouterLink, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent],
  template: `
    <a [routerLink]="['/jobs', job().id]">
      <ion-card>
        <ion-card-header>
          <ion-card-title>{{ job().title }}</ion-card-title>
          <ion-card-subtitle>{{ job().type }} · {{ job().area }}</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          <strong>{{ salary() }}</strong> · Ca {{ job().shifts.join(', ') }}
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
  protected readonly salary = computed(() => formatSalary(this.job().salary));
}
