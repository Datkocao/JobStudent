import { Component, inject } from '@angular/core';
import { IonButton } from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-lang-toggle',
  imports: [IonButton, TranslatePipe],
  template: `
    <ion-button fill="clear" [attr.aria-label]="'language' | translate" (click)="toggle()">
      {{ translate.getCurrentLang() === 'en' ? 'EN' : 'VI' }}
    </ion-button>
  `,
})
export class LangToggle {
  protected readonly translate = inject(TranslateService);

  protected toggle(): void {
    const lang = this.translate.getCurrentLang() === 'en' ? 'vi' : 'en';
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    this.translate.use(lang);
  }
}
