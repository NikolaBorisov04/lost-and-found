import { ChangeDetectorRef, Component, OnInit, inject, signal } from '@angular/core';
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
  currentUser: any

  private postService = inject(PostService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  post: Post;
  author?: User = undefined;
  
  constructor() {
    this.post = this.postService.getSelectedPost();
  }

  ngOnInit(): void {
    this.getAuthor();
  }

  getAuthor(): void {
    this.userService.getUserById(this.post.userID.toString()).subscribe({
      next: (response) => {
        this.author = response.user;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.log(err);
        this.cdr.detectChanges();
        throw err;
      }
    })
  }
  
}
