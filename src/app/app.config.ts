import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { provideIonicAngular } from '@ionic/angular';
import { provideRouter, TitleStrategy } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslatedTitleStrategy } from './core/title.strategy';
import { environment } from '../environments/environment';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    provideTranslateService({
      lang: localStorage.getItem('lang') ?? 'vi',
      fallbackLang: 'vi',
      // useHttpBackend: tải file dịch không đi qua interceptor, tránh vòng lặp DI.
      loader: provideTranslateHttpLoader({
        prefix: 'locales/',
        suffix: '/translation.json',
        useHttpBackend: true,
      }),
    }),
    provideIonicAngular(),
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
  ],
};
