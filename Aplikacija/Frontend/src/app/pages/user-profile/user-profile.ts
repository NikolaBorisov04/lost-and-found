import { Component, OnInit, inject, signal } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { UserService } from '../../core/services/user.service';
import { Post, PostService } from '../../core/services/post.service';

@Component({
  selector: 'app-user-profile',
  imports: [HeaderComponent, FooterComponent, SidebarComponent],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile implements OnInit {
  private userService = inject(UserService);
  private postService = inject(PostService);

  user = this.userService.selectedUser();
  posts = signal<Post[]>([]);

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    const currentUser = this.user;

    if (!currentUser) return;
    
    this.postService.getUserPosts(currentUser._id).subscribe({
      next: (response) => {
        this.posts.set(response.posts);
        console.log(response.posts);
      },
      error: (err) => {
        console.error('Error fetching posts ' + err);
      }
    });
  }

  selectPost(post: Post) {
    this.postService.setSelectedPost(post);
  }
}
