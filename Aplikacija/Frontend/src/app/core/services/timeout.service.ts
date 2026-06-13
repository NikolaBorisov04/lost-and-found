import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Timeout {
  _id?: string;
  email: string;
  span: number;
  banned: boolean;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TimeoutService {
  private apiUrl = `${environment.apiUrl}/api/v1/timeout`;
  private http = inject(HttpClient);

  getAllTimeouts(): Observable<{ message: string, timeouts: Timeout[] }> {
    return this.http.get<{ message: string, timeouts: Timeout[] }>(`${this.apiUrl}/getall`, { withCredentials: true });
  }

  createTimeout(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, { email }, { withCredentials: true });
  }

  setTimeout(email: string, span: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/set`, { email, span }, { withCredentials: true });
  }

  resetTimeout(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset`, { email }, { withCredentials: true });
  }

  banUser(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/ban`, { email }, { withCredentials: true });
  }

  unbanUser(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/unban`, { email }, { withCredentials: true });
  }

  deleteTimeout(email: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete`, { body: { email }, withCredentials: true });
  }
}
