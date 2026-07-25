import { Injectable, PLATFORM_ID, inject, signal, computed, OnDestroy, effect } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, firstValueFrom } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

export interface User {
  _id: string;
  username: string;
  email: string;
  rank: 'user' | 'admin' | string;
  profilePicture: string;
  isBanned?: boolean;
  timeoutExpires?: string | null;
  timeoutReason?: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService implements OnDestroy {
  private apiUrl = environment.apiUrl;
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private http = inject(HttpClient);

  private _user = signal<User | null>(this.getUserFromStorage());
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.rank === 'admin');
  readonly isTimedOut = computed(() => {
    const currUser = this._user();
    if (!currUser || !currUser.timeoutExpires) return false;
    const expires = new Date(currUser.timeoutExpires).getTime();
    return expires > Date.now();
  });

  private refreshTimer?: any;
  private timeoutCheckTimer?: any;
  private timeoutPollingTimer?: any;
  private authPromise: Promise<void> | null = null;

  constructor() {
    effect(() => {
      const currUser = this.user();
      this.manageTimeoutTimers(currUser);
    });
  }

  ngOnDestroy(): void {
    this.stopRefreshTimer();
    this.clearTimeoutTimers();
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/api/v1/user/login`, credentials, { withCredentials: true })
      .pipe(
        tap(response => this.handleAuthResponse(response))
      );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/api/v1/user/register`, data, { withCredentials: true })
      .pipe(
        tap(response => this.handleAuthResponse(response))
      );
  }

  logout(): void {
    this.clearLocalAuth();
    this.http.post(`${this.apiUrl}/api/v1/user/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {},
      error: (err) => console.log('Backend logout error (safe to ignore):', err)
    });
  }

  private clearLocalAuth(): void {
    this.stopRefreshTimer();
    if (this.isBrowser) {
      localStorage.removeItem('user');
    }
    this._user.set(null);
  }

  refreshAccessToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/api/v1/user/refresh-token`, {}, { withCredentials: true })
      .pipe(
        tap(response => this.handleAuthResponse(response)),
        catchError(err => {
          this.clearLocalAuth();
          throw err;
        })
      );
  }

  initializeAuth(): Promise<void> {
    if (!this.authPromise) {
      this.authPromise = (async () => {
        try {
          await firstValueFrom(this.refreshAccessToken());
        } catch {
          // Ako refresh propadne znaci vec smo se izlogovali pa ce catcherror to da uvati ne mora ovde nista
        }
      })();
    }
    return this.authPromise;
  }

  waitForAuthReady(): Promise<void> {
    return this.initializeAuth();
  }

  private handleAuthResponse(response: AuthResponse): void {
    if (response.user) {
      if (this.isBrowser) {
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      this._user.set(response.user);
      this.startRefreshTimer();
    }
  }

  private startRefreshTimer(): void {
    this.stopRefreshTimer();
    if (!this.isBrowser) return;

    // Refresh na svakih 14 minuta da se izbegne isteko token
    const FOURTEEN_MINUTES = 14 * 60 * 1000;
    this.refreshTimer = setInterval(() => {
      this.refreshAccessToken().subscribe({
        error: () => this.clearLocalAuth()
      });
    }, FOURTEEN_MINUTES);
  }

  private stopRefreshTimer(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = undefined;
    }
  }

  private manageTimeoutTimers(user: User | null): void {
    this.clearTimeoutTimers();

    if (!user || !user.timeoutExpires) return;

    const expiresTime = new Date(user.timeoutExpires).getTime();
    const delay = expiresTime - Date.now();

    if (delay <= 0) return;

    if (this.isBrowser) {
      this.timeoutCheckTimer = setTimeout(() => {
        this.refreshAccessToken().subscribe();
      }, delay);

      this.timeoutPollingTimer = setInterval(() => {
        this.refreshAccessToken().subscribe({
          error: () => this.clearTimeoutTimers()
        });
      }, 15000);
    }
  }

  private clearTimeoutTimers(): void {
    if (this.timeoutCheckTimer) {
      clearTimeout(this.timeoutCheckTimer);
      this.timeoutCheckTimer = undefined;
    }
    if (this.timeoutPollingTimer) {
      clearInterval(this.timeoutPollingTimer);
      this.timeoutPollingTimer = undefined;
    }
  }

  private getUserFromStorage(): User | null {
    if (!this.isBrowser) return null;
    const user = localStorage.getItem('user');
    try {
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  }

  hasRole(role: string): boolean {
    const user = this._user();
    if (!user) return false;
    if (user.rank === 'admin') return true;
    return user.rank === role;
  }

  timeoutUser(userId: string, durationInHours: number, reason: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/api/v1/user/admin/users/${userId}/timeout`, { durationInHours, reason }, { withCredentials: true });
  }

  untimeoutUser(userId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/api/v1/user/admin/users/${userId}/untimeout`, {}, { withCredentials: true });
  }

  banUser(userId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/api/v1/user/admin/users/${userId}/ban`, {}, { withCredentials: true });
  }

  unbanUser(userId: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/api/v1/user/admin/users/${userId}/unban`, {}, { withCredentials: true });
  }

  getAllUsers(page: number = 1, limit: number = 10, search: string = ''): Observable<{ users: User[], hasMore: boolean }> {
    return this.http.get<{ users: User[], hasMore: boolean }>(
      `${this.apiUrl}/api/v1/user/getall?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`,
      { withCredentials: true }
    );
  }
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
}

