import { Routes } from '@angular/router';
import { WelcomeComponent } from './pages/welcome/welcome.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { FacultyManagementComponent } from './pages/faculty-management/faculty-management.component';
import { TimeoutManagementComponent } from './pages/timeout-management/timeout-management.component';
import { authGuard, adminGuard, moderatorGuard, noAuthGuard } from './core/guards/auth.guard';
import { PostDetailsComponent } from './pages/post-details/post-details.component';
import { UserProfile } from './pages/user-profile/user-profile';
import { CreatePostComponent } from './pages/create-post/create-post.component';

export const routes: Routes = [
  { path: '', redirectTo: '/welcome', pathMatch: 'full' },
  { path: 'welcome', component: WelcomeComponent, canActivate: [noAuthGuard] },
  { path: 'login', component: LoginComponent, canActivate: [noAuthGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [noAuthGuard] },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'faculty-management', component: FacultyManagementComponent, canActivate: [adminGuard] },
  { path: 'timeout-management', component: TimeoutManagementComponent, canActivate: [moderatorGuard] },
  { path: 'post-details', component: PostDetailsComponent, canActivate: [authGuard]},
  { path: 'user-profile', children: [{path: 'myself', component: UserProfile}, {path: 'other', component: UserProfile}], canActivate: [authGuard]},
  { path: 'create-post', component: CreatePostComponent, canActivate: [authGuard]},
  { path: '**', redirectTo: '/welcome' }
];
