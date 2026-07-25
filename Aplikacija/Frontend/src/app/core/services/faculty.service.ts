import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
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

  private _faculties = signal<Faculty[]>([]);
  readonly faculties = this._faculties.asReadonly();

  getAllFaculties(): Observable<{ faculties: Faculty[] }> {
    return this.http.get<{ faculties: Faculty[] }>(`${this.apiUrl}/getall`, { withCredentials: true }).pipe(
      tap(res => this._faculties.set(res.faculties || []))
    );
  }

  registerFaculty(faculty: Faculty): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, faculty, { withCredentials: true }).pipe(
      tap(() => this.getAllFaculties().subscribe())
    );
  }

  deleteFaculty(email: string, password: string, facultyId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/deletefaculty`, {
      body: { email, password, facultyId },
      withCredentials: true
    }).pipe(
      tap(() => this._faculties.update(facs => facs.filter(f => f._id !== facultyId)))
    );
  }

  addDomain(facultyId: string, newDomains: string[]): Observable<{ message: string, faculty: Faculty }> {
    return this.http.post<{ message: string, faculty: Faculty }>(`${this.apiUrl}/adddomain`, { facultyId, newDomains }, { withCredentials: true }).pipe(
      tap(res => {
        if (res.faculty) {
          this.updateFacultyInList(res.faculty);
        }
      })
    );
  }

  getFacultyById(id: string): Observable<{message: string, faculty: Faculty}> {
    return this.http.get<{message: string, faculty: Faculty}> (
      `${this.apiUrl}/getfacultybyid/${id}`,
      { withCredentials:true }
    );
  }

  private updateFacultyInList(updatedFaculty: Faculty): void {
    this._faculties.update(facs => facs.map(f => 
      (f._id === updatedFaculty._id) ? updatedFaculty : f
    ));
  }
}
