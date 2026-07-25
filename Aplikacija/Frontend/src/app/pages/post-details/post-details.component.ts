import { Component, OnInit, inject, signal, PLATFORM_ID, effect } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { PostService } from '../../core/services/post.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { User, UserService } from '../../core/services/user.service';
import { Comment as PostComment, CommentService, Comment } from '../../core/services/comment.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { Router, RouterLink } from "@angular/router";

import { CommonModule, isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, SidebarComponent, FormsModule, RouterLink, CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.scss',
})
export class PostDetailsComponent implements OnInit {
  public authService = inject(AuthService);
  private authServicePrivate = inject(AuthService);
  private postService = inject(PostService);
  private userService = inject(UserService);
  private commentService = inject(CommentService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  currentUser = this.authServicePrivate.user;
  post = this.postService.selectedPost;
  author = signal<User | null>(null);
  comments = signal<PostComment[]>([]);

  showEditInput = signal(false);
  newContent = signal('');
  newCommentContent = signal('');
  editingComment = signal('');

  mapCommentUser = signal<Map<string,User>>(new Map<string,User>());

  showEditForm = signal<boolean>(false);
  file = signal<File | null>(null);
  isHovered = signal<boolean>(false);
  imagePreview = signal<string | ArrayBuffer | null>(null);
  editForm!: FormGroup;
  errorMessage = signal('');

  showDeleteDialog = signal(false);

  defaultPfp = 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png';
  defaultPostImg = '../../media/post-img-alt.png';

  constructor() {
    effect(() => {
      const currentPost = this.post();
      if (isPlatformBrowser(this.platformId)) {
        if (currentPost) {
          sessionStorage.setItem('selectedPost', JSON.stringify(currentPost));
        }
      }
    });
  }

  isAdmin(): boolean {
    return this.currentUser()?.rank === 'admin';
  }

  isEditedComment(comment: Comment): boolean {
    return comment.createdAt !== comment.updatedAt;
  }

  canDeleteComment(comment: Comment): boolean {
    if (this.isAdmin()) return true;
    return this.currentUser()?._id === this.mapCommentUser().get(comment._id)?._id;
  }

  isValid(): boolean {
    return this.editForm.get('title')?.valid! || this.editForm.get('description')?.valid! || this.editForm.get('image')?.valid!;
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      let currentPost = this.post();
      if (currentPost) {
        sessionStorage.setItem('selectedPost', JSON.stringify(currentPost));
      } else {
        const savedPost = sessionStorage.getItem('selectedPost');
        if (savedPost) {
          currentPost = JSON.parse(savedPost);
          this.postService.setSelectedPost(currentPost);
        }
      }
    }

    this.getAuthor();
    this.loadMap();
    this.editForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required]],
      image: [null, [Validators.required]]
    });
  }

  getAuthor(): void {
    const currentPost = this.post();
    if (currentPost && currentPost.userID) {
      const userId = typeof currentPost.userID === 'object'
        ? (currentPost.userID as any)._id
        : currentPost.userID;

      this.userService.getUserById(userId).subscribe({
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

        const requests = response.comments.map(comment => {
          const userId = typeof comment.userID === 'object' && comment.userID
            ? (comment.userID as any)._id
            : comment.userID;

          return this.userService.getUserById(userId).pipe(
            map(response => ({commentId: comment._id, user: response.user})),
            catchError(err => {
              console.error('Error fetching users ' + err)
              return of ({commentId: comment._id, user: {username: 'unknown', profilePicture: undefined} as any});
            })
          );
        });

        return forkJoin(requests);
      })
    ).subscribe({
      next: (results) => {
        const newMap = new Map();
        results.forEach(result => {
          newMap.set(result.commentId, result.user);
        })
        this.mapCommentUser.set(newMap);
      }
    });
  }

  editComment(commentID: string, newContent: string): void {
    if (this.post()?.itemFound) {
      console.error('Izmena komentara je onemogućena jer je predmet pronađen.');
      return;
    }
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
    const currentPost = this.post();
    if (currentPost?.itemFound) {
      console.error('Komentarisanje je onemogućeno jer je predmet pronađen.');
      return;
    }
    var content = this.newCommentContent();
    var uid = this.currentUser()?._id;
    var pid = currentPost?._id;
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

  selectAuthor() {
    this.userService.setSelectedUser(this.author());
  }

  selectUser(user: User | undefined) {
    if (user !== undefined) {
      this.userService.setSelectedUser(user);
    }
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    element.src = this.defaultPostImg;
  }

  toggleEditForm(): void {
    this.showEditForm.set(!this.showEditForm());
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isHovered.set(true);
  }

  onDragLeave() {
    this.isHovered.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isHovered.set(false);

    const files = event.dataTransfer?.files;
    if (files && files.length > 0)
        this.handleFile(files[0]);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  handleFile(file: File) {
    if (!file.type.startsWith('image/')) {
      alert('Dozvoljene su samo slike!');
      return;
    }

    this.editForm.patchValue({ image: file });
    this.editForm.get('image')?.updateValueAndValidity();

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(reader.result);
    };
    reader.readAsDataURL(file);
  }

  submitChanges(): void {
    const currentPost = this.post();
    if (this.authService.isTimedOut()) {
      console.error('Korisnik je utišan.');
      return;
    }
    if (this.isValid() && currentPost) {
      this.errorMessage.set('');

      const formData = new FormData();
      if (this.editForm.get('title')?.valid) {
        formData.append('title', this.editForm.get('title')?.value);
      }
      else {
        formData.append('title', currentPost.title);
      }

      if (this.editForm.get('description')?.valid) {
        formData.append('description', this.editForm.get('description')?.value);
      }
      else {
        formData.append('description', currentPost.description);
      }

      formData.append('image', this.editForm.get('image')?.value);
      formData.append('postID', currentPost._id);

      this.postService.editPost(formData).subscribe({
        next: (response) => {
          this.toggleEditForm();
        },
        error: (err) => {
          console.error('Error editing post: ' + err);
          this.errorMessage.set('Nastala je greska.');
        }
      })
    }
  }

  toggleItemFound() {
    if (this.authService.isTimedOut()) {
      console.error('Korisnik je utišan.');
      return;
    }
    const currentPost = this.post();
    const postAuthor = this.author();
    if (currentPost && postAuthor) {
      this.postService.toggleItemFound(currentPost._id, postAuthor._id).subscribe({
        next: (response) => {
        },
        error: (err) => {
          console.error('Error marking post as found: ' + err);
        }
      });
    }
  }

  toggleDeleteDialog(): void {
    this.showDeleteDialog.set(!this.showDeleteDialog());
  }

  deletePost() {
    let currentPost = this.post();
    let currentAuthor = this.author();

    if (currentPost && currentAuthor) {
      if (this.currentUser()?._id === currentAuthor._id && this.authService.isTimedOut()) {
        console.error('Korisnik je utišan.');
        return;
      }
      this.postService.deletePost(currentPost._id, currentAuthor._id).subscribe({
        next: (response) => {
          this.router.navigate(['/home']);
        },
        error: (err) => {
          this.errorMessage.set(err);
          console.error(err);
        }
      });
    }
  }
}
