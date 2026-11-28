import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth-guard';
import { guestGuard } from './core/auth/guest-guard';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    title: 'Crear cuenta',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register-page/register-page').then((m) => m.RegisterPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Panel',
        loadComponent: () => import('./features/dashboard/dashboard-page/dashboard-page').then((m) => m.DashboardPage),
      },
      {
        path: 'emails',
        title: 'Correos',
        loadComponent: () => import('./features/emails/emails-page/emails-page').then((m) => m.EmailsPage),
      },
      {
        path: 'classifier',
        title: 'Probar clasificador',
        loadComponent: () => import('./features/classifier/classifier-page/classifier-page').then((m) => m.ClassifierPage),
      },
      {
        path: 'gmail',
        title: 'Conectar Gmail',
        loadComponent: () => import('./features/gmail/gmail-connect-page/gmail-connect-page').then((m) => m.GmailConnectPage),
      },
      {
        path: 'gmail/callback',
        title: 'Conectando Gmail',
        loadComponent: () => import('./features/gmail/gmail-callback-page/gmail-callback-page').then((m) => m.GmailCallbackPage),
      },
    ],
  },
  {
    path: '**',
    title: 'Página no encontrada',
    loadComponent: () => import('./features/not-found/not-found-page/not-found-page').then((m) => m.NotFoundPage),
  },
];