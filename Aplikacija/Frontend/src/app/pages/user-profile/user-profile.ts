import { Component, OnInit, inject, signal } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { UserService } from '../../core/services/user.service';
import { Post, PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-user-profile',
  imports: [HeaderComponent, FooterComponent, SidebarComponent],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile implements OnInit {
  private userService = inject(UserService);
  private postService = inject(PostService);
  private authService = inject(AuthService);

  user = this.userService.selectedUser();
  posts = signal<Post[]>([]);

  me = this.authService.user;

  showEditProfile = signal<boolean>(false);
  showChangePassword = signal<boolean>(false);
  showDeleteProfile = signal<boolean>(false);

  isHovered = signal<boolean>(false);
  imagePreview = signal<string | ArrayBuffer | null>(null);
  file = signal<File | null>(null);

  newUsername = signal(this.user?.username);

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

  toggleEditProfile(): void {
    this.showEditProfile.set(!this.showEditProfile());
  }

  toggleChangePassword(): void {
    this.showChangePassword.set(!this.showChangePassword());
  }

  toggleDeleteProfile(): void {
    this.showDeleteProfile.set(!this.showDeleteProfile());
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

    this.file.set(file);

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(reader.result);
    };
    reader.readAsDataURL(file);
  }

  updateUserProfile() {
    console.log("salje1");
    this.userService.updateProfilePicture(this.file()!!);
    //this.userService.updateUsername(this.newUsername()!!);
  }
}
