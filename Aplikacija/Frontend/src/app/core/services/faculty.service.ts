import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Faculty {
  _id?: string;
  name: string;
  city: string;
  address: string;
  allowedDomains: string[];
}

@Injectable({
  providedIn: 'root'
})
export class FacultyService {
  private apiUrl = `${environment.apiUrl}/api/v1/faculty`;
  private http = inject(HttpClient);

  getAllFaculties(): Observable<{ faculties: Faculty[] }> {
    return this.http.get<{ faculties: Faculty[] }>(`${this.apiUrl}/getall`, { withCredentials: true });
  }

  registerFaculty(faculty: Faculty): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, faculty, { withCredentials: true });
  }

  deleteFaculty(email: string, password: string, name: string, city: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deletefaculty`, {
      body: { email, password, name, city },
      withCredentials: true
    });
  }

  addDomain(name: string, city: string, newDomains: string[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/adddomain`, { name, city, newDomains }, { withCredentials: true });
  }
}
