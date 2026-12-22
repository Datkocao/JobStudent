import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Trang chủ',
        loadComponent: () => import('./features/home/home.component').then((m) => m.Home),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
