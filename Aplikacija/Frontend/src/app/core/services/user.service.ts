import { Injectable, inject, signal } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";

export interface User {
    _id: string;
    username: string;
    email: string;
    rank: string;
    profilePicture?: string;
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

    private _selectedUser = signal<User | null>(null);
    readonly selectedUser = this._selectedUser.asReadonly();

    setSelectedUser(user: User | null) {
        this._selectedUser.set(user);
    }

    getSelecedUser(): User | null {
        return this._selectedUser();
    }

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

    updateProfilePicture(file: File): Observable<{message: string, user: User}> {
        const formData = new FormData();
        formData.append('profilePicture', file);
        return this.http.post<{message: string, user: User}> (
            `${this.apiUrl}/updateprofilepicture`,
            formData,
            { withCredentials: true }
        ).pipe(
            tap(res => {console.log(res.message); this.updateUserInList(res.user)})
        );
    }

    changeUsername(newUsername: string): Observable<{message: string, user: User}> {
        return this.http.post<{message: string, user: User}> (
            `${this.apiUrl}/changeusername`,
            { newUsername },
            { withCredentials: true }
        ).pipe(
            tap(res => this.updateUserInList(res.user))
        );
    }

    changePassword(oldPassword: string, newPassword: string): Observable<{message: string, user: User}> {
        return this.http.post<{message: string, user: User}> (
            `${this.apiUrl}/changepassword`,
            { oldPassword, newPassword },
            { withCredentials: true }
        ).pipe(
            tap(res => this.updateUserInList(res.user))
        );
    }

    deleteUser(email: string, password: string): Observable<{message: string}> {
        return this.http.delete<{message: string}>(
            `${this.apiUrl}/deleteuser`,
            {
                body: {password},
                withCredentials: true
            }
        ).pipe(
            tap(() => this._users.update(users => users.filter(user => user.email !== email)))
        );
    }

    setUserRank(userID: string, newRank: string): Observable<{message: string, user: User}> {
        return this.http.post<{message: string, user: User}>(
            `${this.apiUrl}/setrank`,
            { userID, newRank },
            { withCredentials: true }
        ).pipe(
            tap(res => this.updateUserInList(res.user))
        );
    }

    private updateUserInList(updatedUser: User): void {
        this._users.update(users => users.map(u => u._id === updatedUser._id ? updatedUser : u));
        if (this._selectedUser()?._id === updatedUser._id) {
            this._selectedUser.set(updatedUser);
        }
    }
}