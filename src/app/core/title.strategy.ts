import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

/** `title` của route là key dịch. */
@Service()
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly translate = inject(TranslateService);
  private subscription?: Subscription;

  override updateTitle(state: RouterStateSnapshot): void {
    this.subscription?.unsubscribe();
    const key = this.buildTitle(state) ?? 'appName';
    this.subscription = this.translate.stream(key).subscribe((text) => this.title.setTitle(text));
  }
}
