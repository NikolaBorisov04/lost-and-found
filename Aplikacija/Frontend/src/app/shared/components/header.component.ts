import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <nav class="navbar animate-fade-in">
      <div class="navbar-brand">Lost & Found</div>
      <div class="navbar-menu">
        @if (currentUser()) {
          <span class="user-name">{{ "welcome" | translate }}, <span class="username-highlight">{{ currentUser()?.username }}</span>!</span>
        }
        <button (click)="onLogout()" class="btn-logout">
          <svg class="logout-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <p class="odjavi-se">{{ "logout" | translate }}</p>
        </button>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: rgba(15, 15, 15, 0.65);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
      color: white;
      padding: 0.75rem 2.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 70px;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
    }
    .navbar-brand {
      font-size: 1.8rem;
      font-weight: bold;
      font-family: 'Lucida Handwriting', cursive, sans-serif;
      color: #ffffff;
      text-shadow: 0 0 15px rgba(255, 255, 255, 0.3);
      letter-spacing: 1px;
    }
    .navbar-menu {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }
    .user-name {
      font-family: 'Garamond', Times, serif;
      font-size: 1.15rem;
      color: rgba(255, 255, 255, 0.85);
    }
    .username-highlight {
      font-weight: 600;
      color: #ffffff;
      border-bottom: 2px solid rgba(255, 255, 255, 0.4);
    }
    .btn-logout {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.55rem 1.25rem;
      background-color: rgba(220, 53, 69, 0.2);
      color: #ff6b6b;
      border: 1px solid rgba(220, 53, 69, 0.4);
      border-radius: 50px;
      font-weight: 600;
      cursor: pointer;
      font-family: 'Garamond', Times, serif;
      font-size: 1rem;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    }
    .odjavi-se {
      padding: 0;
      margin: 0;
      padding-top: 5px;
    }
    .btn-logout:hover {
      background-color: #dc3545;
      color: #ffffff;
      border-color: #dc3545;
      box-shadow: 0 4px 15px rgba(220, 53, 69, 0.4);
      transform: translateY(-1px);
    }
    .logout-icon {
      width: 16px;
      height: 16px;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-5px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.5s ease-out;
    }
  `]
})
export class HeaderComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  currentUser = this.authService.user;

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/welcome']);
  }
}
