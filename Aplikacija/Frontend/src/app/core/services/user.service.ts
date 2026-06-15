import { Injectable, inject } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

export interface User {
    _id: String;
    username: String;
    email: String;
    password: String;
    rank: String;
    profilePicture: Boolean;
    facultyID: String;
    refreshToken: String;
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/api/v1/user`;
    private http = inject(HttpClient);

    getUserByEmail(email: string): Observable<{user: User}> {
        return this.http.get<{user: User}>(`${this.apiUrl}/getuserbyemail/${email}`, { withCredentials: true });
    }

    getUserById(userID: string): Observable<{user: User}> {
        return this.http.get<{user: User}>(`${this.apiUrl}/getuserbyid/${userID}`, { withCredentials: true });
    }

    getAllUsers(): Observable<{users: User[]}> {
        return this.http.get<{users: User[]}>(`${this.apiUrl}/getall`, { withCredentials: true });
    }
}