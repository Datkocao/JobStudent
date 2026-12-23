import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IonContent, IonMenu, IonSplitPane } from '@ionic/angular';
import { Footer } from '../footer/footer.component';
import { Header } from '../header/header.component';
import { Sidebar } from '../sidebar/sidebar.component';

/** Khung chung của app: sidebar + header + nội dung + footer. */
@Component({
  selector: 'app-main-layout',
  imports: [IonSplitPane, IonMenu, IonContent, RouterOutlet, Sidebar, Header, Footer],
  template: `
    <ion-split-pane contentId="main-content" when="md">
      <ion-menu contentId="main-content">
        <app-sidebar />
      </ion-menu>
      <div class="ion-page" id="main-content">
        <app-header />
        <ion-content #content>
          <main>
            <router-outlet (activate)="content.scrollToTop()" />
          </main>
        </ion-content>
        <app-footer />
      </div>
    </ion-split-pane>
  `,
  styles: `
    ion-split-pane {
      --side-width: 256px;
      --side-min-width: 256px;
      --border: 0;
    }
    main {
      max-width: 960px;
      margin: 0 auto;
      padding: 24px 16px 48px;
    }
    @media (min-width: 768px) {
      main {
        padding-inline: 32px;
      }
    }
  `,
})
export class MainLayout {}
