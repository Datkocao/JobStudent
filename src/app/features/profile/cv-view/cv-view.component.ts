import { Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { IonButton, IonIcon } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  calendarOutline,
  callOutline,
  linkOutline,
  locationOutline,
  mailOutline,
} from 'ionicons/icons';
import { CvSnapshot } from '../../../models/application.model';

/** CV trình bày theo mẫu hai cột. Mục nào trống thì ẩn. */
@Component({
  selector: 'app-cv-view',
  imports: [IonButton, IonIcon, TranslatePipe],
  template: `
    <div class="sheet">
      <div class="side">
        @if (cv().photo.startsWith('data:image/')) {
          <img [src]="cv().photo" [alt]="'profilePhoto' | translate" width="160" height="160" />
        }
        <h4>{{ 'contactInfo' | translate }}</h4>
        <p class="contact">
          <ion-icon [icon]="icons.phone" [attr.aria-label]="'phone' | translate" role="img" />
          <a [href]="'tel:' + cv().phone">{{ cv().phone }}</a>
        </p>
        <p class="contact">
          <ion-icon [icon]="icons.mail" aria-label="Email" role="img" />
          <a [href]="'mailto:' + cv().email">{{ cv().email }}</a>
        </p>
        @if (birthday()) {
          <p class="contact">
          <ion-icon [icon]="icons.birthday" [attr.aria-label]="'birthday' | translate" role="img" />
          <span>{{ birthday() }}</span>
        </p>
        }
        @if (cv().address) {
          <p class="contact">
          <ion-icon [icon]="icons.address" [attr.aria-label]="'cvAddress' | translate" role="img" />
          <span>{{ cv().address }}</span>
        </p>
        }
        @if (isWebLink(cv().website)) {
          <p class="contact">
          <ion-icon [icon]="icons.link" [attr.aria-label]="'personalPage' | translate" role="img" />
          <a [href]="cv().website" target="_blank" rel="noopener">{{ cv().website }}</a>
        </p>
        }
        @if (cv().skills.length) {
          <h4>{{ 'skills' | translate }}</h4>
          <ul>
            @for (skill of cv().skills; track $index) {
              <li>{{ skill }}</li>
            }
          </ul>
        }
        @if (cv().hobbies.length) {
          <h4>{{ 'hobbies' | translate }}</h4>
          <ul>
            @for (hobby of cv().hobbies; track $index) {
              <li>{{ hobby }}</li>
            }
          </ul>
        }
      </div>

      <div class="main">
        <h3>{{ cv().fullName }}</h3>
        @if (cv().headline) {
          <p class="headline">{{ cv().headline }}</p>
        }
        @if (cv().summary) {
          <p class="pre">{{ cv().summary }}</p>
        }
        @if (cv().education.length) {
          <h4>{{ 'education' | translate }}</h4>
          @for (item of cv().education; track $index) {
            <p>
              <strong>{{ item.school }}</strong>
              @if (item.period) {
                | {{ item.period }}
              }
            </p>
            @if (item.major) {
              <p>{{ 'major' | translate }}: {{ item.major }}</p>
            }
            @if (item.specialization) {
              <p>{{ 'specialization' | translate }}: {{ item.specialization }}</p>
            }
            @if (item.gpa) {
              <p>GPA: {{ item.gpa }}</p>
            }
          }
        }
        @if (cv().experience) {
          <h4>{{ 'experience' | translate }}</h4>
          <p class="pre">{{ cv().experience }}</p>
        }
        @if (cv().projects.length) {
          <h4>{{ 'activities' | translate }}</h4>
          @for (item of cv().projects; track $index) {
            <p>
              <strong>{{ item.name }}</strong>
              @if (item.date) {
                | {{ item.date }}
              }
            </p>
            @if (item.role) {
              <p><strong>{{ 'role' | translate }}:</strong> {{ item.role }}</p>
            }
            @if (item.description) {
              <p class="pre"><strong>{{ 'description' | translate }}:</strong> {{ item.description }}</p>
            }
            @if (item.tech) {
              <p><strong>{{ 'skills' | translate }}:</strong> {{ item.tech }}</p>
            }
            @if (item.status) {
              <p><strong>{{ 'results' | translate }}:</strong> {{ item.status }}</p>
            }
            @if (isWebLink(item.link)) {
              <p><strong>{{ 'projectLink' | translate }}:</strong> <a [href]="item.link" target="_blank" rel="noopener">{{ item.link }}</a></p>
            }
          }
        }
      </div>
    </div>

    @if (isDriveLink()) {
      <p><a [href]="cv().cvUrl" target="_blank" rel="noopener">{{ 'openCvDrive' | translate }}</a></p>
      @if (previewUrl(); as url) {
        <ion-button
          fill="outline"
          [attr.aria-expanded]="showPdf()"
          (click)="showPdf.set(!showPdf())"
        >
          {{ (showPdf() ? 'hidePdf' : 'viewPdf') | translate }}
        </ion-button>
        @if (showPdf()) {
          <iframe [src]="url" title="CV PDF"></iframe>
        }
      }
    }
  `,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .sheet {
      display: grid;
      background: var(--app-surface);
      color: var(--ion-text-color);
      border: 1px solid var(--app-line-strong);
      border-radius: var(--app-radius-lg);
      box-shadow: var(--app-shadow-card);
      overflow: hidden;
      overflow-wrap: anywhere;
    }
    .side {
      background: var(--app-cv-side);
      padding: 24px 20px;
    }
    .main {
      padding: 24px;
    }
    @container (min-width: 480px) {
      .sheet {
        grid-template-columns: 1fr 2fr;
      }
    }
    img {
      display: block;
      object-fit: cover;
      margin: 0 auto 18px;
      border-radius: 50%;
      border: 4px solid var(--app-surface);
      box-shadow: var(--app-shadow-card);
    }
    h3 {
      margin: 0 0 6px;
      color: var(--ion-text-color);
      font-size: 1.5rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: -0.02em;
    }
    h4 {
      margin: 18px 0 10px;
      color: var(--ion-text-color);
      font-size: 0.875rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 2px solid var(--app-cv-accent);
      padding-bottom: 5px;
    }
    .side h4:first-child {
      margin-top: 0;
    }
    .contact {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      margin: 0 0 8px;
      font-size: 0.875rem;
    }
    ion-icon {
      flex: none;
      margin-top: 3px;
      color: var(--app-cv-accent);
    }
    .headline {
      margin: 0 0 10px;
      font-weight: 600;
      color: var(--ion-color-primary);
    }
    .pre {
      white-space: pre-line;
      line-height: 1.6;
    }
    ul {
      margin: 0;
      padding-left: 18px;
      font-size: 0.875rem;
      line-height: 1.6;
    }
    a {
      color: var(--app-info);
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
    iframe {
      width: 100%;
      height: 70vh;
      border: 1px solid var(--app-line);
      border-radius: var(--app-radius);
      margin-top: 12px;
    }
  `,
})
export class CvView {
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly icons = {
    phone: callOutline,
    mail: mailOutline,
    birthday: calendarOutline,
    address: locationOutline,
    link: linkOutline,
  };

  readonly cv = input.required<CvSnapshot>();
  protected readonly showPdf = signal(false);

  protected readonly birthday = computed(() =>
    this.cv().birthday.split('-').reverse().join('/'),
  );
  /** Link do sinh viên gửi, chỉ mở nếu đúng là Google Drive. */
  protected readonly isDriveLink = computed(() =>
    this.cv().cvUrl.startsWith('https://drive.google.com/'),
  );
  /** Địa chỉ xem trước chỉ ghép từ mã file đã kiểm tra, nên bỏ qua bộ lọc URL được. */
  protected readonly previewUrl = computed(() => {
    const id = /^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/.exec(this.cv().cvUrl)?.[1];
    return id
      ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://drive.google.com/file/d/${id}/preview`)
      : null;
  });

  protected isWebLink(url: string): boolean {
    return /^https?:\/\//.test(url);
  }
}
