import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";
import { Post, PostService } from '../../core/services/post.service';
import { FormsModule } from '@angular/forms';
import { SearchPipe } from '../../pipes/search-pipe';
import { User, UserService } from '../../core/services/user.service';
import { RouterLink } from "@angular/router";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, FooterComponent, FormsModule, SearchPipe, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  currentUser: any;

  private postService = inject(PostService);
  private userService = inject(UserService);

  posts = signal<Post[]>([]);
  users = signal<User[]>([]);
  errorMessage = signal('');

  searchTerm = signal('');
  showFilterOptions = signal(false);
  chosenFilter = 'Sortiraj';

  constructor() {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    this.loadPosts();
    this.loadUsers();
  }

  loadPosts(): void {
    this.postService.getAllPosts().subscribe({
      next: (response) => {
        this.posts.set(response.posts || []);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Greška pri učitavanju postova.';
        console.log(this.errorMessage);
        throw this.errorMessage;
      }
    });
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (response) => {
        this.users.set(response.users);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Greska pri ucitavanju korisnika.';
        console.log(this.errorMessage);
        throw this.errorMessage;
      }
    })
  }

  getPostAuthor(post: Post): string {
    const user = this.users().find(user => user._id === post.userID);
    return user?.username.toString() || 'unknown';
  }

  selectPost(post: Post): void {
    this.postService.setSelectedPost(post);
  }

  toggleFilterOptions(): void {
    this.showFilterOptions.set(!this.showFilterOptions());
  }

  setAtoZ() {
    this.posts.set(this.posts().sort((a, b) => a.title.localeCompare(b.title.toString())));
    this.chosenFilter = 'A-Z';
    this.toggleFilterOptions();
  }
  setZtoA() {
    this.posts.set(this.posts().sort((a, b) => b.title.localeCompare(a.title.toString())));
    this.chosenFilter = 'Z-A';
    this.toggleFilterOptions();
  }
  setOldestFirst() {
    this.posts.set(this.posts().sort((a, b) => a.createdAt!!.localeCompare(b.createdAt!!.toString())));
    this.chosenFilter = 'datum rastuce';
    this.toggleFilterOptions();
  }
  setNewestFirst() {
    this.posts.set(this.posts().sort((a, b) => b.createdAt!!.localeCompare(a.createdAt!!.toString())));
    this.chosenFilter = 'datum opadajuce';
    this.toggleFilterOptions();
  }
}
