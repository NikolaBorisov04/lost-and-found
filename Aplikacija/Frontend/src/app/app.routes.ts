import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { FacultyManagementComponent } from './pages/faculty-management/faculty-management.component';
import { TimeoutManagementComponent } from './pages/timeout-management/timeout-management.component';
import { AuthGuard, AdminGuard, ModeratorGuard, NoAuthGuard } from './core/guards/auth.guard';
import { PostDetailsComponent } from './pages/post-details/post-details.component';

export const routes: Routes = [
  { path: '', redirectTo: '/welcome', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent, canActivate: [NoAuthGuard] },
  { path: 'login', component: LoginComponent, canActivate: [NoAuthGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [NoAuthGuard] },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },
  { path: 'faculty-management', component: FacultyManagementComponent, canActivate: [AdminGuard] },
  { path: 'timeout-management', component: TimeoutManagementComponent, canActivate: [ModeratorGuard] },
  { path: 'post-details', component: PostDetailsComponent, canActivate: [AuthGuard]},
  { path: '**', redirectTo: '/welcome' }
];
