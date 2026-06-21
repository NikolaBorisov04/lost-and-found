import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { PostService } from '../../core/services/post.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { User, UserService } from '../../core/services/user.service';
import { Comment as PostComment, CommentService } from '../../core/services/comment.service';
import { FormsModule } from '@angular/forms';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { RouterLink } from "@angular/router";

import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, SidebarComponent, FormsModule, RouterLink, CommonModule],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.scss',
})
export class PostDetailsComponent implements OnInit {
  public authService = inject(AuthService);
  private authServicePrivate = inject(AuthService);
  private postService = inject(PostService);
  private userService = inject(UserService);
  private commentService = inject(CommentService);

  currentUser = this.authServicePrivate.user;
  post = this.postService.selectedPost;
  author = signal<User | null>(null);
  comments = signal<PostComment[]>([]);
  //Prebacio sam ga da bude signal pa sam malo izmenjao ovo

  showEditInput = signal(false);
  newContent = signal('');
  newCommentContent = signal('');
  editingComment = signal('');

  mapCommentUser = signal<Map<string,User>>(new Map<string,User>());

  defaultPfp = 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png';
  defaultPostImg = '../../media/post-img-alt.png';

  constructor() {}

  ngOnInit(): void {
    this.getAuthor();
    this.loadMap();
  }
  // Ovo ti je cistije umesto da imas detectChanges()
  getAuthor(): void {
    const currentPost = this.post();
    if (currentPost) {
      this.userService.getUserById(currentPost.userID).subscribe({
        next: (response) => {
          this.author.set(response.user);
        },
        error: (err) => {
          console.error('Error fetching author:', err);
        }
      });
    }
  }

  loadMap(): void {
    const currentPost = this.post();
    if (!currentPost) return;

    this.commentService.getPostComments(currentPost._id).pipe(
      switchMap(response => {
        this.comments.set(response.comments as PostComment[]);

        if (!response.comments || response.comments.length === 0) return of ([]);

        const requests = response.comments.map(comment =>
          this.userService.getUserById(comment.userID).pipe(
            map(response => ({commentId: comment._id, user: response.user})),
            catchError(err => {
              console.error('Error fetching users ' + err)
              return of ({commentId: comment._id, user: {username: 'unknown', profilePicture: undefined}});
            })
          )
        )

        return forkJoin(requests);
      })
    ).subscribe({
      next: (results) => {
        const newMap = new Map();
        results.forEach(result => {
          newMap.set(result.commentId, result.user);
        })
        this.mapCommentUser.set(newMap);
        console.log(this.mapCommentUser());
      }
    });
  }

  editComment(commentID: string, newContent: string): void {
    this.commentService.editComment(commentID, newContent).subscribe({
      next: () => {
        this.loadMap();
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  deleteComment(commentID: string): void {
    this.commentService.deleteComment(commentID).subscribe({
      next: () => {
        this.loadMap();
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  postNewComment(): void {
    if (this.authService.isTimedOut()) {
      console.error('Korisnik je utišan.');
      return;
    }
    var content = this.newCommentContent();
    var uid = this.currentUser()?._id;
    var pid = this.post()?._id;
    console.log(content);
    console.log(uid);
    console.log(pid);
    if (content !== '' && uid !== undefined && pid !== undefined) {
      this.commentService.createComment(content, uid, pid).subscribe({
        next: () => {
          this.loadMap();
        },
        error: (err) => {
          console.error(err);
        }
      });
    }
  }

  resetNewCommentContent(): void {
    this.newCommentContent.set('');
  }

  toggleEditInput(): void {
    this.showEditInput.set(!this.showEditInput());
  }

  setEditingComment(commentID: string): void {
    this.editingComment.set(commentID);
  }

  resetNewContent(): void {
    this.newContent.set('');
  }

  selectUser() {
    this.userService.setSelectedUser(this.author());
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    element.src = this.defaultPostImg;
  }
}
