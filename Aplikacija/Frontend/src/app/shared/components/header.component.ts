import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">Lost & Found</div>
      <div class="navbar-menu">
        <span *ngIf="currentUser" class="user-name">Dobrodošli, {{ currentUser.username }}!</span>
        <button (click)="onLogout()" class="btn-logout">Odjavi se</button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #333;
      color: white;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 60px;
    }
    .navbar-brand {
      font-size: 1.5rem;
      font-weight: bold;
    }
    .navbar-menu {
      display: flex;
      gap: 1rem;
      align-items: center;
    }
    .user-name {
      margin-right: 1rem;
    }
    .btn-logout {
      padding: 0.5rem 1rem;
      background-color: #dc3545;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    .btn-logout:hover {
      background-color: #c82333;
    }
  `]
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  currentUser = this.authService.getCurrentUser();

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/welcome']);
  }
}
