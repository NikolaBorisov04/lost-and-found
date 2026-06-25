import { Component, OnInit, computed, inject, signal, PLATFORM_ID, effect } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header.component';
import { FooterComponent } from '../../shared/components/footer.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { UserService } from '../../core/services/user.service';
import { Post, PostService } from '../../core/services/post.service';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { forkJoin, of } from 'rxjs';
import { Faculty, FacultyService } from '../../core/services/faculty.service';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-user-profile',
  imports: [HeaderComponent, FooterComponent, SidebarComponent, FormsModule, ReactiveFormsModule, CommonModule, RouterLink, TranslatePipe],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.scss',
})
export class UserProfile implements OnInit {
  private userService = inject(UserService);
  private postService = inject(PostService);
  private authService = inject(AuthService);
  private facultyService = inject(FacultyService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  user = this.userService.selectedUser;
  faculty = signal<Faculty | null>(null);
  posts = signal<Post[]>([]);

  me = this.authService.user;

  showEditProfile = signal<boolean>(false);
  showChangePassword = signal<boolean>(false);
  showDeleteProfile = signal<boolean>(false);

  isHovered = signal<boolean>(false);
  imagePreview = signal<string | ArrayBuffer | null>(null);
  file = signal<File | null>(null);

  newUsername = signal('');
  deletePassword = signal('');
  oldPassword = signal('');
  newPassword1 = signal('');
  newPassword2 = signal('');

  errorMessage = signal('');

  passwordsMatch  = computed(() => {
    return this.newPassword1() === this.newPassword2();
  });

  passwordFormValid = computed(() => {
    return (
      this.oldPassword().length > 0 &&
      this.newPassword1().length > 0 &&
      this.newPassword2().length > 0 &&
      this.passwordsMatch()
    );
  });

  editFormValid = computed(() => {
    return this.file() !== null || this.newUsername()?.length > 0
  });

  isLoading = signal(false);

  constructor() {
    effect(() => {
      const currentUser = this.user();
      if (isPlatformBrowser(this.platformId)) {
        if (currentUser) {
          sessionStorage.setItem('selectedUser', JSON.stringify(currentUser));
        }
      }
    });
  }

  showSetRank = signal(false);
  rankOption = signal('');

  isEditedPost(post: Post): boolean {
    return post.createdAt !== post.updatedAt;
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      let currentUser = this.user();
      if (currentUser) {
        sessionStorage.setItem('selectedUser', JSON.stringify(currentUser));
      } else {
        const savedUser = sessionStorage.getItem('selectedUser');
        if (savedUser) {
          currentUser = JSON.parse(savedUser);
          this.userService.setSelectedUser(currentUser);
        }
      }
    }

    this.loadPosts();
    this.getFaculty();
    this.rankOption.set(this.user()?.rank!);
  }

  getFaculty(): void {
    const currentUser = this.user();
    if (currentUser) {
      this.facultyService.getFacultyById(currentUser.facultyID!).subscribe({
        next: (response) => {
          this.faculty.set(response.faculty);
          console.log(this.faculty());
        },
        error: (err) => {
          console.log('Error fetching faculty ' + err);
        }
      })
    }
  }

  loadPosts(): void {
    const currentUser = this.user();

    if (!currentUser) return;

    this.postService.getUserPosts(currentUser._id).subscribe({
      next: (response) => {
        this.posts.set(response.posts);
        console.log(this.posts());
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
    if (this.showEditProfile()) {
      this.newUsername.set(this.user()?.username!);
    }
    else {
      this.newUsername.set('');
    }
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
    console.log('setovan file');

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreview.set(reader.result);
    };
    reader.readAsDataURL(file);
  }

  updateUserProfile() {
    this.isLoading.set(true);

    if (!this.editFormValid()) {
      this.isLoading.set(false);
      console.error('form not valid');
      this.errorMessage.set("empty-edit-error");
      return;
    }

    const pictureUpdate = this.file()
    ? this.userService.updateProfilePicture(this.file()!)
    : of(null);

    const usernameUpdate = this.newUsername()
    ? this.userService.changeUsername(this.newUsername())
    : of(null);

    forkJoin({
      picture: pictureUpdate,
      username: usernameUpdate
    }).subscribe({
      next: (res) => {
        console.log('Profil je uspešno izmenjen!');
        if (res.picture) console.log('Slika:', res.picture.message);
        if (res.username) console.log('Ime:', res.username.message);

        const currentUser = this.user();
        if (currentUser) {
          this.userService.getUserById(currentUser._id).subscribe({
            next: (response) => {
              this.userService.setSelectedUser(response.user);
              if (isPlatformBrowser(this.platformId)) {
                sessionStorage.setItem('selectedUser', JSON.stringify(response.user));
                localStorage.setItem('user', JSON.stringify(response.user));
                localStorage.setItem('currentUser', JSON.stringify(response.user));
                sessionStorage.setItem('user', JSON.stringify(response.user));
                sessionStorage.setItem('currentUser', JSON.stringify(response.user));
              }
              this.toggleEditProfile();
              this.errorMessage.set('');
              this.isLoading.set(false);
            },
            error: (err) => {
              console.error('Greška pri dobavljanju osveženog profila:', err);
              this.errorMessage.set('refresh-profile-error');
              this.isLoading.set(false);
            }
          });
        } else {
          this.toggleEditProfile();
          this.errorMessage.set('');
          this.isLoading.set(false);
        }
      },
      error: (err) => {
        console.error('Greška pri izmeni profila:', err);
        this.errorMessage.set('error');
        this.isLoading.set(false);
      }
    });
  }

  updatePassword() {
    this.isLoading.set(true);

    if (this.passwordFormValid()) {
      this.userService.changePassword(this.oldPassword(), this.newPassword1()).subscribe({
        next: (res) => {
          console.log(res.message);
          this.toggleChangePassword();
          this.errorMessage.set('');
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Error changing password ' + err);
          this.errorMessage.set('incorrect-password');
          this.isLoading.set(false);
        }
      });
    }
    else {
      console.error("passwordForm not valid");
      this.isLoading.set(false);
    }
  }

  deleteProfile() {
    this.isLoading.set(true);

    if (!this.user()?.email) {
      console.error("email not found");
      this.isLoading.set(false);
      return;
    }

    this.userService.deleteUser(this.user()!.email, this.deletePassword()).subscribe({
      next: (res) => {
        console.log(res.message);
        this.authService.logout();
        this.router.navigate(['/welcome']);
      },
      error: (err) => {
        console.error('Error deleting profile' + err);
        this.isLoading.set(false);
        this.errorMessage.set("incorrect-password");
      }
    });
  }

  toggleSetRank(): void {
    this.showSetRank.set(!this.showSetRank());
  }

  setRankOption(rank: string) {
    this.rankOption.set(rank);
  }

  setRank() {
    this.isLoading.set(true);
    const currentUser = this.me();
    const targetUser = this.user();
    const newRank = this.rankOption();
    if (currentUser && targetUser) {
      this.userService.setUserRank(targetUser._id, newRank).subscribe({
        next: (response) => {
          console.log(response.message);
          this.toggleSetRank();
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Error setting user rank: ' + err);
          this.errorMessage.set('error');
        }
      });
    }
  }

}
