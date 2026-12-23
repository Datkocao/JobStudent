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
        path: 'applications',
        title: 'Đơn của tôi',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/applications/my-applications.component').then((m) => m.MyApplications),
      },
      {
        path: 'saved',
        title: 'Tin đã lưu',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/jobs/saved-jobs/saved-jobs.component').then((m) => m.SavedJobs),
      },
      {
        path: 'my-jobs',
        title: 'Tin của tôi',
        canActivate: [roleGuard('employer')],
        loadComponent: () =>
          import('./features/jobs/my-jobs/my-jobs.component').then((m) => m.MyJobs),
      },
      {
        path: 'account',
        title: 'Tài khoản',
        loadComponent: () =>
          import('./features/account/account.component').then((m) => m.Account),
      },
      {
        path: 'jobs',
        loadChildren: () => import('./features/jobs/jobs.routes').then((m) => m.JOB_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
