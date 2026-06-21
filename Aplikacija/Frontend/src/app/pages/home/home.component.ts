import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";
import { Post, PostService } from '../../core/services/post.service';
import { FormsModule } from '@angular/forms';
import { User, UserService } from '../../core/services/user.service';
import { RouterLink } from "@angular/router";
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, FooterComponent, FormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private postService = inject(PostService);
  private userService = inject(UserService);

  currentUser = this.authService.user;

  mapPostUser = signal<Map<string,User>>(new Map());

  defaultPfp = 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png';
  defaultPostImg = '../../media/post-img-alt.png';

  posts = this.postService.posts;
  users = this.userService.users;
  errorMessage = signal('');

  searchTerm = signal('');
  sortOption = signal<'A-Z' | 'Z-A' | 'oldest' | 'newest' | 'none'>('none');
  showFilterOptions = signal(false);

  chosenFilter = computed(() => {
    switch(this.sortOption()) {
      case 'A-Z': return 'A-Z';
      case 'Z-A': return 'Z-A';
      case 'oldest': return 'datum rastuce';
      case 'newest': return 'datum opadajuce';
      default: return 'Sortiraj';
    }
  });
  // computed signal ti je mng bolji fazon nego pipe, brzi je mng jer je lazy na maks i ima opasno kesiranje,
  // a i u html ti je cistije posle jer sta god da je korisnik radio sa sortiranje to si sedi u filteredAndSortedPosts i nema sta da mu razmisljas
  filteredAndSortedPosts = computed(() => {
    let result = [...this.posts()];

    // Search filter
    const term = this.searchTerm().toLowerCase();
    if (term) {
      result = result.filter(p =>
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    }

    // Sort opcije
    switch(this.sortOption()) {
      case 'A-Z':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'Z-A':
        result.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'oldest':
        result.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
        break;
      case 'newest':
        result.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        break;
    }

    return result;
  });

  constructor() {}

  ngOnInit(): void {
    this.loadMap();
  }

  loadMap(): void {
    this.postService.getAllPosts().pipe(
      switchMap(response => {

        if (!response.posts || response.posts.length === 0) return of ([]);

        const requests = response.posts.map(post =>
          this.userService.getUserById(post.userID).pipe(
            map(response => ({postId: post._id, user: response.user})),
            catchError(err => {
              console.error('Error fetching users ' + err)
              return of ({postId: post._id, user: {username: 'unknown', profilePicture: undefined}});
            })
          )
        )
        
        return forkJoin(requests);
      })
    ).subscribe({
      next: (results) => {
        const newMap = new Map();
        results.forEach(result => {
          newMap.set(result.postId, result.user);
        })
        this.mapPostUser.set(newMap);
        console.log(this.mapPostUser());
      }
    });
  }

  loadPosts(): void {
    this.postService.getAllPosts().subscribe({
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Greška pri učitavanju postova.');
      }
    });
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Greska pri ucitavanju korisnika.');
      }
    })
  }

  getPostAuthor(post: Post): string {
    const user = this.users().find(user => user._id === post.userID);
    return user?.username || 'unknown';
  }

  selectPost(post: Post): void {
    this.postService.setSelectedPost(post);
  }

  toggleFilterOptions(): void {
    this.showFilterOptions.update(v => !v);
  }
  // Ovo ti je bolja akcija umesto da imas setAtoZ(), setZtoA()...
  setSort(option: 'A-Z' | 'Z-A' | 'oldest' | 'newest') {
    this.sortOption.set(option);
    this.showFilterOptions.set(false);
  }

  selectUser(user: User | undefined): void {
    if (!user) return;
    this.userService.setSelectedUser(user);
  }

  onImageError(event: Event): void {
    const element = event.target as HTMLImageElement;
    element.src = this.defaultPostImg;
  }
}
