import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';
import { roleGuard } from './core/auth/role.guard';
import { MainLayout } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Đăng nhập',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Đăng ký',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.Register),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Trang chủ',
        loadComponent: () => import('./features/home/home.component').then((m) => m.Home),
      },
      {
        path: 'profile',
        title: 'Hồ sơ CV',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/profile/cv-form/cv-form.component').then((m) => m.CvForm),
      },
      {
        path: 'jobs',
        loadChildren: () => import('./features/jobs/jobs.routes').then((m) => m.JOB_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
