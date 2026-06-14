import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login)
  },
  {
    path: 'dashboard',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/dashboard/home/home').then(m => m.Home)
      },
      {
        path: 'pos',
        loadComponent: () => import('./features/pos/pos').then(m => m.Pos)
      },
      {
        path: 'inventory',
        loadComponent: () => import('./features/inventory/inventory').then(m => m.Inventory)
      },
      {
        path: 'alerts',
        loadComponent: () => import('./features/alerts/alerts').then(m => m.Alerts)
      },
      {
        path: 'orders',
        canActivate: [AuthGuard],
        data: { role: 'admin' },
        loadComponent: () => import('./features/orders/orders').then(m => m.Orders)
      },
      {
        path: 'reports',
        canActivate: [AuthGuard],
        data: { role: 'admin' },
        loadComponent: () => import('./features/reports/reports').then(m => m.Reports)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
