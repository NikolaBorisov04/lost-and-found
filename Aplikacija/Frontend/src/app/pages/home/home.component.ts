import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";
import { Post, PostService } from '../../core/services/post.service';
import { FormsModule } from '@angular/forms';
import { SearchPipe } from '../../pipes/search-pipe';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, FooterComponent, FormsModule, SearchPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  currentUser: any;

  private postService = inject(PostService);

  posts = signal<Post[]>([]);
  errorMessage = signal('');

  searchTerm = signal('');
  showFilterOptions = signal(false);
  chosenFilter = signal('Filter');

  constructor() {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.postService.getAllPosts().subscribe({
      next: (response) => {
        this.posts.set(response.posts || []);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Greška pri učitavanju fakulteta.';
        console.log(this.errorMessage);
        throw this.errorMessage;
      }
    });
  }

  toggleFilterOptions(): void {
    this.showFilterOptions.set(!this.showFilterOptions());
  }

  setAtoZ() {
    this.posts.set(this.posts().sort((a, b) => a.title.localeCompare(b.title.toString())));
  }
  setZtoA() {
    this.posts.set(this.posts().sort((a, b) => b.title.localeCompare(a.title.toString())));
  }
  setOldestFirst() {
    this.posts.set(this.posts().sort((a, b) => a.createdAt!!.localeCompare(b.createdAt!!.toString())));
  }
  setNewestFirst() {
    this.posts.set(this.posts().sort((a, b) => b.createdAt!!.localeCompare(a.createdAt!!.toString())));
  }
}
