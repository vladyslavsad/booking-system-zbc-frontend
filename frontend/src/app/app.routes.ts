import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'activities',
    loadComponent: () =>
      import('./pages/activity-schedule/activity-schedule-page.component').then(
        (m) => m.ActivitySchedulePageComponent,
      ),
  },
  {
    path: 'my-bookings',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/user-bookings/user-bookings-page.component').then((m) => m.UserBookingsPageComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: {
      roles: ['Admin'],
    },
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent),
  },
  {
    path: 'admin/bookings',
    canActivate: [authGuard, roleGuard],
    data: {
      roles: ['Admin'],
    },
    loadComponent: () =>
      import('./pages/admin-bookings/admin-bookings-page.component').then((m) => m.AdminBookingsPageComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'activities',
  },
  {
    path: '**',
    redirectTo: 'activities',
  },
];
