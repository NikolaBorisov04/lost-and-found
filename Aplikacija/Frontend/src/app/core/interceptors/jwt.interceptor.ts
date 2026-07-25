import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { BehaviorSubject, throwError, Observable } from 'rxjs';
import { catchError, filter, take, switchMap } from 'rxjs/operators';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<boolean | null> = new BehaviorSubject<boolean | null>(null);

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Dodajemo credentials za svaki zahtev
  const clonedRequest = req.clone({
    withCredentials: true
  });

  return next(clonedRequest).pipe(
    catchError((error) => {
      if (error instanceof HttpErrorResponse) {
        if (
          error.status === 403 &&
          (error.error?.message?.toLowerCase().includes('suspendovan') ||
           error.error?.message?.toLowerCase().includes('banovan') ||
           error.error?.message?.toLowerCase().includes('banned'))
        ) {
          authService.logout();
          router.navigate(['/login']);
          return throwError(() => error);
        }
        if (
          error.status === 403 &&
          (error.error?.timeoutExpires ||
           error.error?.message?.toLowerCase().includes('timeout') ||
           error.error?.message?.toLowerCase().includes('vremenskom'))
        ) {
          authService.refreshAccessToken().subscribe({
            error: () => {
              authService.logout();
              router.navigate(['/login']);
            }
          });
          return throwError(() => error);
        }
        if (
          error.status === 401 &&
          !isAuthEndpoint(req.url)
        ) {
          return handle401Error(clonedRequest, next, authService);
        }
      }
      return throwError(() => error);
    })
  );
};

function isAuthEndpoint(url: string): boolean {
  return url.includes('/login') || url.includes('/register') || url.includes('/refresh-token') || url.includes('/logout');
}

function handle401Error(
  request: HttpRequest<any>,
  next: HttpHandlerFn,
  authService: AuthService
): Observable<any> {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refreshAccessToken().pipe(
      switchMap(() => {
        isRefreshing = false;
        refreshTokenSubject.next(true);
        return next(request);
      }),
      catchError((error) => {
        isRefreshing = false;
        authService.logout();
        return throwError(() => error);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter((success) => success !== null),
      take(1),
      switchMap(() => next(request))
    );
  }
}
