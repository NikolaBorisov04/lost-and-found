import { Injectable, inject } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

export interface Post {
    _id: String;
    title: String;
    description: String;
    imageUrl: String;
    itemFound: Boolean;
    userID: String;
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class PostService {
    private apiUrl = `${environment.apiUrl}/api/v1/post`;
    private http = inject(HttpClient);

    private static selectedPost?: Post = undefined;

    getSelectedPost(): Post {
        return PostService.selectedPost!!;
    }

    setSelectedPost(post: Post): void {
        PostService.selectedPost = post;
    }

    createPost(title: string, description: string, userID: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/create`, { title, description, userID }, { withCredentials: true });
    }

    getAllPosts(): Observable<{ message: string, posts: Post[] }> {
        return this.http.get<{ message: string, posts: Post[] }>(`${this.apiUrl}/getall`, { withCredentials: true });
    }

    changeDescription(postID: string, newDescription: string): Observable<{ message: string, post: Post}> {
        return this.http.post<{ message: string, post: Post }>(`${this.apiUrl}/changedescription`, { postID, newDescription }, { withCredentials: true });
    }

    deletePost(postID: string, targetUserID: string): Observable<any> {
        return this.http.delete(`${this.apiUrl}/delete`, {
            body: { postID, targetUserID },
            withCredentials: true
        });
    }

    setAsFound(postID: string, targetUserID: string): Observable<{ message: string, post: Post}> {
        return this.http.post<{ message: string, post: Post }>(
            `${this.apiUrl}/found`,
            { postID, targetUserID },
            { withCredentials: true }
        );
    }
}