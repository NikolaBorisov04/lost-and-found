import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User, UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar">
      <ul class="menu">
        <li>
          <a routerLink="/home" class="menu-item" routerLinkActive="active">Početna</a>
        </li>
        <li><a routerLink="/user-profile/myself" (click)="onMojiOglasi()" class="menu-item" routerLinkActive="active">Moji oglasi</a></li>
        <li>
          <a routerLink="/create-post" class="menu-item" routerLinkActive="active">Kreiraj oglas</a>
        </li>
        @if (isAdmin()) {
          <li>
            <a routerLink="/faculty-management" class="menu-item" routerLinkActive="active">Upravljanje fakultetima</a>
          </li>
        }
        @if (isModerator()) {
          <li>
            <a routerLink="/timeout-management" class="menu-item" routerLinkActive="active">Upravljanje zabranama</a>
          </li>
        }
      </ul>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .sidebar {
      width: 260px;
      height: 100%;
      background: rgba(10, 10, 10, 0.45);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      padding: 2.5rem 1.25rem;
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      min-height: calc(100vh - 70px);
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .menu {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .menu-item {
      display: block;
      padding: 0.65rem 1.25rem;
      padding-top: 0.95rem;
      color: rgba(255, 255, 255, 0.75);
      text-decoration: none;
      border-radius: 12px;
      font-family: 'Garamond', Times, serif;
      font-size: 1.15rem;
      font-weight: 500;
      transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
      border-left: 3px solid transparent;
      background: rgba(255, 255, 255, 0.03);
    }
    .menu-item:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: #ffffff;
      transform: translateX(4px);
      border-left-color: rgba(255, 255, 255, 0.4);
    }
    .menu-item.active {
      background-color: rgba(255, 255, 255, 0.15);
      font-weight: bold;
      color: #ffffff;
      border-left-color: #ffffff;
      box-shadow: 0 4px 15px rgba(255, 255, 255, 0.05);
    }
  `]
})
export class SidebarComponent implements OnInit {
  private authService = inject(AuthService);
  private userService = inject(UserService);

  me = this.authService.user;
  me2 = signal<User | null>(null);

  isAdmin = computed(() => this.authService.hasRole('admin'));
  isModerator = computed(() => this.authService.hasRole('moderator'));

  ngOnInit() {
    this.getUser();
  }

  getUser() {
    const authUser = this.me();
    if (authUser) {
      this.userService.getUserById(authUser._id).subscribe({
        next: (response) => {
          this.me2.set(response.user);
        },
        error: (err) => {
          console.error('Error fetching user ' + err);
        }
      })
    }
  }

  onMojiOglasi() {
    this.userService.setSelectedUser(this.me2());
  }
}
