import { Injectable, inject, signal, computed } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable, tap } from "rxjs";

export interface Post {
    _id: string;
    title: string;
    description: string;
    imageUrl?: string;
    itemFound: boolean;
    userID: any; // Promenjeno u any jer backend sada vraća ceo populisan objekat korisnika
    createdAt?: string;
    updatedAt?: string;
}

@Injectable({
    providedIn: 'root'
})
export class PostService {
    private apiUrl = `${environment.apiUrl}/api/v1/post`;
    private http = inject(HttpClient);

    private _posts = signal<Post[]>([]);
    readonly posts = this._posts.asReadonly();

    private _selectedPost = signal<Post | null>(null);
    readonly selectedPost = computed(() => {
        const post = this._selectedPost();
        if (!post) return null;
        return {
            ...post,
            userID: post.userID && typeof post.userID === 'object' ? post.userID._id : post.userID
        };
    });

    setSelectedPost(post: Post | null): void {
        this._selectedPost.set(post);
    }

    getSelectedPost(): Post | null {
        return this.selectedPost();
    }

    createPost(title: string, description: string, userID: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/create`, { title, description, userID }, { withCredentials: true });
    }

    getAllPosts(page: number = 1, limit: number = 10, search: string = '', sort: string = 'newest', hideFound: boolean = false): Observable<{ message: string, posts: Post[], hasMore: boolean }> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString())
            .set('search', search)
            .set('sort', sort)
            .set('hideFound', hideFound.toString());

        return this.http.get<{ message: string, posts: Post[], hasMore: boolean }>(`${this.apiUrl}/getall`, { params, withCredentials: true }).pipe(
            tap(res => {
                if (page === 1) {
                    this._posts.set(res.posts);
                } else {
                    this._posts.update(current => [...current, ...res.posts]);
                }
            })
        );
    }

    getUserPosts(userID: string): Observable<{ message: string, posts: Post[] }> {
        return this.http.get<{ message: string, posts: Post[] }>(`${this.apiUrl}/getuserposts/${userID}`, { withCredentials: true });
    }

    editPost(formData: FormData): Observable<{ message: string, post: Post}> {
        return this.http.post<{ message: string, post: Post }>(
            `${this.apiUrl}/editpost`,
            formData,
            { withCredentials: true }
        ).pipe(
            tap(res => this._selectedPost.set(res.post))
        );
    }

    deletePost(postID: string, targetUserID: string): Observable<{message: string}> {
        return this.http.delete<{message: string}>(
            `${this.apiUrl}/delete`,
            {
                body: { postID, targetUserID },
                withCredentials: true
            }
        ).pipe(
            tap(() => this._posts.update(posts => posts.filter(p => p._id !== postID)))
        );
    }

    toggleItemFound(postID: string, targetUserID: string): Observable<{ message: string, post: Post}> {
        return this.http.post<{ message: string, post: Post }>(
            `${this.apiUrl}/found`,
            { postID, targetUserID },
            { withCredentials: true }
        ).pipe(
            tap(res => this.updatePostInList(res.post))
        );
    }

    private updatePostInList(updatedPost: Post): void {
        this._posts.update(posts => posts.map(p => p._id === updatedPost._id ? updatedPost : p));
        if (this._selectedPost()?._id === updatedPost._id) {
            this._selectedPost.set(updatedPost);
        }
    }
}
