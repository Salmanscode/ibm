import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'inventory',
    loadComponent: () =>
      import('./pages/inventory/inventory').then((m) => m.Inventory),
  },
  {
    path: 'reorders',
    loadComponent: () =>
      import('./pages/reorders/reorders').then((m) => m.Reorders),
  },
  {
    path: 'management',
    loadComponent: () =>
      import('./pages/management/management').then((m) => m.Management),
  },
  {
    path: 'purchase',
    loadComponent: () =>
      import('./pages/purchase/purchase').then((m) => m.Purchase),
  },
];
