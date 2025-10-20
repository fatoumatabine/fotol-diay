import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadComponent: () => import('./features/home/pages/home-page/home-page.component').then(m => m.HomePageComponent)
  },
  {
    path: 'auth/login',
    loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/register',
    loadComponent: () => import('./features/auth/pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'seller/dashboard',
    loadComponent: () => import('./features/seller-dashboard/seller-dashboard.component').then(m => m.SellerDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'annonces',
    loadComponent: () => import('./features/annonces/pages/annonces-list/annonces-list.component').then(m => m.AnnoncesListComponent)
  },
  {
    path: 'annonces/new',
    loadComponent: () => import('./features/annonces/pages/create-annonce/create-annonce.component').then(m => m.CreateAnnonceComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./features/admin/pages/dashboard/dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/annonces',
    loadComponent: () => import('./features/admin/pages/annonces-management/annonces-management.component').then(m => m.AnnoncesManagementComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./features/admin/pages/users-management/users-management.component').then(m => m.UsersManagementComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/categories',
    loadComponent: () => import('./features/admin/pages/categories-management/categories-management.component').then(m => m.CategoriesManagementComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'admin/reports',
    loadComponent: () => import('./features/admin/pages/reports/reports.component').then(m => m.ReportsComponent),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: '/home'
  }
];
