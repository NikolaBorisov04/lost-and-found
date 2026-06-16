import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Post, PostService } from '../../core/services/post.service';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { User, UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-post-details',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, SidebarComponent],
  templateUrl: './post-details.component.html',
  styleUrl: './post-details.component.scss',
})
export class PostDetailsComponent implements OnInit {
  private authService = inject(AuthService);
  private postService = inject(PostService);
  private userService = inject(UserService);

  currentUser = this.authService.user;
  post = this.postService.selectedPost;
  author = signal<User | null>(null);
  //Prebacio sam ga da bude signal pa sam malo izmenjao ovo

  constructor() {}

  ngOnInit(): void {
    this.getAuthor();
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
}
