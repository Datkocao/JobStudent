import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IonApp } from '@ionic/angular';

@Component({
  imports: [IonApp, RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class App {}
