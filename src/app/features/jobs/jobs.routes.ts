import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/role.guard';

const loadJobPost = () => import('./job-post/job-post.component').then((m) => m.JobPost);

export const JOB_ROUTES: Routes = [
  {
    path: '',
    title: 'jobs',
    loadComponent: () => import('./job-list/job-list.component').then((m) => m.JobList),
  },
  {
    path: 'post',
    title: 'postJob',
    canActivate: [roleGuard('employer')],
    loadComponent: loadJobPost,
  },
  {
    path: ':id/edit',
    title: 'editJob',
    canActivate: [roleGuard('employer')],
    loadComponent: loadJobPost,
  },
  {
    path: ':id/applicants',
    title: 'applicants',
    canActivate: [roleGuard('employer')],
    loadComponent: () =>
      import('../applications/applicant-list/applicant-list.component').then(
        (m) => m.ApplicantList,
      ),
  },
  {
    path: ':id',
    title: 'jobDetail',
    loadComponent: () => import('./job-detail/job-detail.component').then((m) => m.JobDetail),
  },
];
