import { Routes } from '@angular/router';

export const JOB_ROUTES: Routes = [
  {
    path: '',
    title: 'Việc làm',
    loadComponent: () => import('./job-list/job-list.component').then((m) => m.JobList),
  },
  {
    path: ':id',
    title: 'Chi tiết việc làm',
    loadComponent: () => import('./job-detail/job-detail.component').then((m) => m.JobDetail),
  },
];
