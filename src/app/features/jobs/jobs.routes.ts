import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/role.guard';

const loadJobPost = () => import('./job-post/job-post.component').then((m) => m.JobPost);

export const JOB_ROUTES: Routes = [
  {
    path: '',
    title: 'Việc làm',
    loadComponent: () => import('./job-list/job-list.component').then((m) => m.JobList),
  },
  {
    path: 'post',
    title: 'Đăng tin',
    canActivate: [roleGuard('employer')],
    loadComponent: loadJobPost,
  },
  {
    path: ':id/edit',
    title: 'Sửa tin',
    canActivate: [roleGuard('employer')],
    loadComponent: loadJobPost,
  },
  {
    path: ':id/applicants',
    title: 'Ứng viên',
    canActivate: [roleGuard('employer')],
    loadComponent: () =>
      import('../applications/applicant-list.component').then((m) => m.ApplicantList),
  },
  {
    path: ':id',
    title: 'Chi tiết việc làm',
    loadComponent: () => import('./job-detail/job-detail.component').then((m) => m.JobDetail),
  },
];
