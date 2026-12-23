import { Component, computed, inject, input, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { IonButton, IonIcon } from '@ionic/angular';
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
  imports: [IonButton, IonIcon],
  template: `
    <div class="sheet">
      <div class="side">
        @if (cv().photo.startsWith('data:image/')) {
          <img [src]="cv().photo" alt="Ảnh đại diện" width="160" height="160" />
        }
        <h4>Thông tin liên hệ</h4>
        <p class="contact">
          <ion-icon [icon]="icons.phone" aria-label="Số điện thoại" role="img" />
          <a [href]="'tel:' + cv().phone">{{ cv().phone }}</a>
        </p>
        <p class="contact">
          <ion-icon [icon]="icons.mail" aria-label="Email" role="img" />
          <a [href]="'mailto:' + cv().email">{{ cv().email }}</a>
        </p>
        @if (birthday()) {
          <p class="contact">
          <ion-icon [icon]="icons.birthday" aria-label="Ngày sinh" role="img" />
          <span>{{ birthday() }}</span>
        </p>
        }
        @if (cv().address) {
          <p class="contact">
          <ion-icon [icon]="icons.address" aria-label="Địa chỉ" role="img" />
          <span>{{ cv().address }}</span>
        </p>
        }
        @if (isWebLink(cv().website)) {
          <p class="contact">
          <ion-icon [icon]="icons.link" aria-label="Trang cá nhân" role="img" />
          <a [href]="cv().website" target="_blank" rel="noopener">{{ cv().website }}</a>
        </p>
        }
        @if (cv().skills.length) {
          <h4>Kỹ năng</h4>
          <ul>
            @for (skill of cv().skills; track $index) {
              <li>{{ skill }}</li>
            }
          </ul>
        }
        @if (cv().hobbies.length) {
          <h4>Sở thích</h4>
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
          <h4>Học vấn</h4>
          @for (item of cv().education; track $index) {
            <p>
              <strong>{{ item.school }}</strong>
              @if (item.period) {
                | {{ item.period }}
              }
            </p>
            @if (item.major) {
              <p>Ngành học: {{ item.major }}</p>
            }
            @if (item.specialization) {
              <p>Chuyên ngành: {{ item.specialization }}</p>
            }
            @if (item.gpa) {
              <p>GPA: {{ item.gpa }}</p>
            }
          }
        }
        @if (cv().experience) {
          <h4>Kinh nghiệm</h4>
          <p class="pre">{{ cv().experience }}</p>
        }
        @if (cv().projects.length) {
          <h4>Hoạt động tiêu biểu</h4>
          @for (item of cv().projects; track $index) {
            <p>
              <strong>{{ item.name }}</strong>
              @if (item.date) {
                | {{ item.date }}
              }
            </p>
            @if (item.role) {
              <p><strong>Vai trò:</strong> {{ item.role }}</p>
            }
            @if (item.description) {
              <p class="pre"><strong>Mô tả:</strong> {{ item.description }}</p>
            }
            @if (item.tech) {
              <p><strong>Kỹ năng:</strong> {{ item.tech }}</p>
            }
            @if (item.status) {
              <p><strong>Kết quả đạt được:</strong> {{ item.status }}</p>
            }
            @if (isWebLink(item.link)) {
              <p><strong>Link dự án:</strong> <a [href]="item.link" target="_blank" rel="noopener">{{ item.link }}</a></p>
            }
          }
        }
      </div>
    </div>

    @if (isDriveLink()) {
      <p><a [href]="cv().cvUrl" target="_blank" rel="noopener">Mở CV PDF trên Google Drive</a></p>
      @if (previewUrl(); as url) {
        <ion-button
          fill="outline"
          [attr.aria-expanded]="showPdf()"
          (click)="showPdf.set(!showPdf())"
        >
          {{ showPdf() ? 'Ẩn file PDF' : 'Xem file PDF' }}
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
      background: #fff;
      color: #222;
      border: 1px solid #d8d3ce;
      overflow-wrap: anywhere;
    }
    .side {
      background: #e7e2dd;
      padding: 16px;
    }
    .main {
      padding: 16px;
    }
    @container (min-width: 480px) {
      .sheet {
        grid-template-columns: 1fr 2fr;
      }
    }
    img {
      display: block;
      margin: 0 auto 16px;
      border-radius: 50%;
      border: 4px solid #fff;
    }
    h3 {
      margin-top: 0;
      color: #2c3e50;
      font-size: 1.5rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    h4 {
      color: #2c3e50;
      font-size: 1rem;
      font-weight: 700;
      text-transform: uppercase;
      border-bottom: 2px solid #5b5048;
      padding-bottom: 4px;
    }
    .contact {
      display: flex;
      gap: 8px;
      align-items: flex-start;
    }
    ion-icon {
      flex: none;
      margin-top: 2px;
    }
    .headline {
      font-weight: 600;
    }
    .pre {
      white-space: pre-line;
    }
    ul {
      padding-left: 18px;
    }
    a {
      color: #0b4fb3;
    }
    iframe {
      width: 100%;
      height: 70vh;
      border: 0;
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
