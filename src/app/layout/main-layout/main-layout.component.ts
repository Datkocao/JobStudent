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
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css',
})
export class MainLayout {}
