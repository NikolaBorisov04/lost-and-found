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
        <li><a href="#" class="menu-item">Pretraži predmete</a></li>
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
      width: 250px;
      height: 100%;
      background-color: #f8f9fa;
      padding: 2rem 1rem;
      border-right: 1px solid #ddd;
      min-height: 100%;
      box-sizing: border-box;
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
