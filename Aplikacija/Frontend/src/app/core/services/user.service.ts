import { Injectable, inject, signal } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";

export interface User {
    _id: string;
    username: string;
    email: string;
    rank: string;
    profilePicture?: boolean;
    facultyID?: string;
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/api/v1/user`;
    private http = inject(HttpClient);

    private _users = signal<User[]>([]);
    readonly users = this._users.asReadonly();

    getUserByEmail(email: string): Observable<{user: User}> {
        return this.http.get<{user: User}>(`${this.apiUrl}/getuserbyemail/${email}`, { withCredentials: true });
    }

    getUserById(userID: string): Observable<{user: User}> {
        return this.http.get<{user: User}>(`${this.apiUrl}/getuserbyid/${userID}`, { withCredentials: true });
    }

    getAllUsers(): Observable<{users: User[]}> {
        return this.http.get<{users: User[]}>(`${this.apiUrl}/getall`, { withCredentials: true }).pipe(
            tap(res => this._users.set(res.users || []))
        );
    }
}