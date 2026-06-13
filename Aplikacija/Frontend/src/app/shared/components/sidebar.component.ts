import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <ul class="menu">
        <li>
          <a routerLink="/home" class="menu-item" routerLinkActive="active">Početna</a>
        </li>
        <li><a href="#" class="menu-item">Moji oglasi</a></li>
        <li><a href="#" class="menu-item">Kreiraj oglas</a></li>
        <li><a href="#" class="menu-item">Pretraži predmete</a></li>
        <li *ngIf="isAdmin">
          <a routerLink="/faculty-management" class="menu-item" routerLinkActive="active">Upravljanje fakultetima</a>
        </li>
        <li *ngIf="isModerator">
          <a routerLink="/timeout-management" class="menu-item" routerLinkActive="active">Upravljanje zabranama</a>
        </li>
      </ul>
    </div>
  `,
  styles: [`
    .sidebar {
      width: 250px;
      background-color: #f8f9fa;
      padding: 2rem 1rem;
      border-right: 1px solid #ddd;
      min-height: calc(100vh - 60px);
    }
    .menu {
      list-style: none;
      padding: 0;
      margin: 0;
    }
    .menu-item {
      display: block;
      padding: 0.75rem 1rem;
      color: #333;
      text-decoration: none;
      border-radius: 4px;
      margin-bottom: 0.5rem;
      transition: all 0.2s;
    }
    .menu-item:hover {
      background-color: #e9ecef;
    }
    .menu-item.active {
      background-color: #e9ecef;
      font-weight: bold;
      color: #007bff;
      border-left: 4px solid #007bff;
    }
  `]
})
export class SidebarComponent {
  private authService = inject(AuthService);
  isAdmin = this.authService.hasRole('admin');
  isModerator = this.authService.hasRole('moderator');
}
