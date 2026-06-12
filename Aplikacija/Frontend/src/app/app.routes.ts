import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./components/welcome/welcome').then((m) => m.Welcome);
        }
    },
    {
        path: 'login',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./components/welcome/welcome').then((m) => m.Welcome);
        } // promeni u login
    },
    {
        path: 'register',
        pathMatch: 'full',
        loadComponent: () => {
            return import('./components/register/register').then((m) => m.Register);
        } // promeni u register
    }
];
