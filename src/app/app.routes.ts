import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guard';
import { adminGuard } from './core/auth/admin.guard';
import { roleGuard } from './core/auth/role.guard';
import { MainLayout } from './layout/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    title: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login.component').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.Register),
  },
  {
    path: 'email-action',
    title: 'appName',
    loadComponent: () =>
      import('./features/auth/email-action/email-action.component').then((m) => m.EmailAction),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'home',
        loadComponent: () => import('./features/home/home.component').then((m) => m.Home),
      },
      {
        path: 'profile',
        title: 'cvProfile',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/profile/cv-form/cv-form.component').then((m) => m.CvForm),
      },
      {
        path: 'applications',
        title: 'myApplications',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/applications/my-applications/my-applications.component').then(
            (m) => m.MyApplications,
          ),
      },
      {
        path: 'saved',
        title: 'savedJobsTitle',
        canActivate: [roleGuard('student')],
        loadComponent: () =>
          import('./features/jobs/saved-jobs/saved-jobs.component').then((m) => m.SavedJobs),
      },
      {
        path: 'my-jobs',
        title: 'myJobs',
        canActivate: [roleGuard('employer')],
        loadComponent: () =>
          import('./features/jobs/my-jobs/my-jobs.component').then((m) => m.MyJobs),
      },
      {
        path: 'admin',
        title: 'adminTitle',
        canActivate: [adminGuard],
        loadComponent: () => import('./features/admin/admin.component').then((m) => m.Admin),
      },
      {
        path: 'account',
        title: 'account',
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
