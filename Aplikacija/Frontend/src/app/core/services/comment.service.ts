import { Injectable, inject, signal, computed } from "@angular/core";
import { environment } from "../../../environments/environment";
import { HttpClient } from "@angular/common/http";
import { Observable, tap } from "rxjs";
import { HtmlParser } from "@angular/compiler";
import { HttpTestingController } from "@angular/common/http/testing";

export interface Comment {
    _id: string,
    content: string,
    userID: string,
    postID: string,
    creadtedAt: string,
    updatedAt: string
}

@Injectable({
    providedIn: 'root'
})
export class CommentService {
    private apiUrl = `${environment.apiUrl}/api/v1/comment`;
    private http = inject(HttpClient);

    private _comments = signal<Comment[]>([]);
    readonly comments = this._comments.asReadonly();

    private refreshComments() {
        this.getAllComments().subscribe();
    }

    private updateCommentInList(updatedComment: Comment): void {
        this._comments.update(comments => comments.map(c => c._id === updatedComment._id ? updatedComment : c));
    }

    getAllComments(): Observable<{message: string, comments: Comment[]}> {
        return this.http.get<{message: string, comments: Comment[]}>(`${this.apiUrl}/getall`, { withCredentials:true }).pipe(
            tap(res => this._comments.set(res.comments))
        );
    }

    createComment(content: string, userID: string, postID: string): Observable<{message: string, comment: Comment}> {
        return this.http.post<{message: string, comment: Comment}> (
            `${this.apiUrl}/create`, 
            { content: content, userID: userID, postID: postID },
            { withCredentials: true }
        ).pipe(
            tap(() => this.refreshComments())
        );
    }

    deleteComment(commentID: string): Observable<any> {
        return this.http.delete(
            `${this.apiUrl}/delete`,
            {
                body: {commentID: commentID},
                withCredentials: true
            }
        ).pipe(
            tap(() => this._comments.update(comments => comments.filter(comment => comment._id !== commentID)))
        );
    }

    getPostComments(postID: string): Observable<{message: string, comments: Comment[]}> {
        return this.http.get<{message: string, comments: Comment[]}>(
            `${this.apiUrl}/getpostcomms/${postID}`,
            { withCredentials: true }
        );
    }

    getUserComments(userID: string): Observable<{message: string, comments: Comment[]}> {
        return this.http.get<{message: string, comments: Comment[]}> (
            `${this.apiUrl}/getusercomms/${userID}`,
            { withCredentials: true }
        );
    }

    deletePostComments(postID: string): Observable<any> {
        return this.http.delete(
            `${this.apiUrl}/deletepostcomms`,
            {
                body: {postID: postID},
                withCredentials: true
            }
        ).pipe(
            tap(() => this._comments.update(comments => comments.filter(c => c.postID !== postID)))
        );
    }

    deleteUserComments(userID: string): Observable<any> {
        return this.http.delete(
            `${this.apiUrl}/deleteusercomms`,
            {
                body: {userID: userID},
                withCredentials: true
            }
        ).pipe(
            tap(() => this._comments.update(comments => comments.filter(c => c.userID !== userID)))
        );
    }

    editComment(commentID: string, newContent: string): Observable<{message: string, comment: Comment}> {
        return this.http.post<{message: string, comment: Comment}>(
            `${this.apiUrl}/edit`,
            { commentID: commentID, newContent: newContent },
            { withCredentials: true }
        ).pipe(
            tap((res) => this.updateCommentInList(res.comment))
        );
    }
}