import { Component, OnInit, inject, signal, computed, effect, untracked, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AuthService, User } from '../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-timeout-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    HeaderComponent,
    SidebarComponent,
    FooterComponent,
    TranslatePipe
  ],
  templateUrl: './timeout-management.component.html',
  styleUrl: './timeout-management.component.scss'
})
export class TimeoutManagementComponent implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  users = signal<User[]>([]);
  searchTerm = signal('');
  selectedUser = signal<User | null>(null);

  sentinel = viewChild<ElementRef>('sentinel');

  page = signal<number>(1);
  hasMore = signal<boolean>(true);
  usersLoading = signal<boolean>(false);
  private searchTimeout: any;
  private isInitialRun = true;

  timeoutForm: FormGroup;
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  filteredUsers = computed(() => {
    const currentId = this.authService.user()?._id;
    return this.users().filter(u => u._id !== currentId);
  });

  constructor() {
    this.timeoutForm = this.fb.group({
      durationInHours: [1, [Validators.required, Validators.min(1)]],
      reason: ['', [Validators.required, Validators.minLength(5)]]
    });

    effect(() => {
      const term = this.searchTerm();
      untracked(() => {
        if (this.isInitialRun) {
          this.isInitialRun = false;
          return;
        }
        if (this.searchTimeout) {
          clearTimeout(this.searchTimeout);
        }
        this.searchTimeout = setTimeout(() => {
          this.resetAndLoad();
        }, 300);
      });
    }, { allowSignalWrites: true });

    effect((onCleanup) => {
      const element = this.sentinel()?.nativeElement;
      if (!element) return;

      const observer = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          untracked(() => {
            this.loadUsers();
          });
        }
      }, {
        root: element.closest('.user-list')
      });

      observer.observe(element);

      onCleanup(() => {
        observer.disconnect();
      });
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    if (this.usersLoading() || !this.hasMore()) return;

    this.usersLoading.set(true);
    this.authService.getAllUsers(this.page(), 10, this.searchTerm()).subscribe({
      next: (res) => {
        this.usersLoading.set(false);
        this.users.update(current => [...current, ...res.users]);
        this.hasMore.set(res.hasMore);
        this.page.update(p => p + 1);
      },
      error: (err) => {
        this.usersLoading.set(false);
        this.errorMessage.set('user-loading-err');
      }
    });
  }

  resetAndLoad(): void {
    this.page.set(1);
    this.users.set([]);
    this.hasMore.set(true);
    this.loadUsers();
  }

  selectUser(user: User): void {
    this.selectedUser.set(user);
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  isUserTimedOut(user: User): boolean {
    if (!user.timeoutExpires) return false;
    return new Date(user.timeoutExpires).getTime() > Date.now();
  }

  onTimeoutSubmit(): void {
    const user = this.selectedUser();
    if (!user || this.timeoutForm.invalid) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { durationInHours, reason } = this.timeoutForm.value;

    this.authService.timeoutUser(user._id, durationInHours, reason).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message);
        this.timeoutForm.reset({ durationInHours: 1, reason: '' });
        this.updateUserInList(res.user);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set('set-timeout-err');
      }
    });
  }

  liftTimeout(): void {
    const user = this.selectedUser();
    if (!user) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.authService.untimeoutUser(user._id).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message);
        this.updateUserInList(res.user);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Greška pri uklanjanju vremenskog ograničenja.');
      }
    });
  }

  toggleBan(): void {
    const user = this.selectedUser();
    if (!user) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const action$ = user.isBanned
      ? this.authService.unbanUser(user._id)
      : this.authService.banUser(user._id);

    action$.subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.successMessage.set(res.message);
        this.updateUserInList(res.user);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set('set-ban-err');
      }
    });
  }

  private updateUserInList(updatedUser: User): void {
    this.users.update(all => all.map(u => u._id === updatedUser._id ? updatedUser : u));
    this.selectedUser.set(updatedUser);
  }
}
