import { Component, inject, OnInit, signal, computed, effect, untracked, HostListener } from '@angular/core';
import { HeaderComponent } from '../../shared/components/header.component';
import { SidebarComponent } from '../../shared/components/sidebar.component';
import { AuthService } from '../../core/services/auth.service';
import { FooterComponent } from "../../shared/components/footer.component";
import { Post, PostService } from '../../core/services/post.service';
import { FormsModule } from '@angular/forms';
import { User, UserService } from '../../core/services/user.service';
import { RouterLink } from "@angular/router";
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [HeaderComponent, SidebarComponent, FooterComponent, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private authService = inject(AuthService);
  private postService = inject(PostService);
  private userService = inject(UserService);

  currentUser = this.authService.user;

  defaultPfp = 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png';
  defaultPostImg = '../../media/post-img-alt.png';

  // State Signali za lazy load i filtriranje
  posts = signal<Post[]>([]);
  page = signal<number>(1);
  isLoading = signal<boolean>(false);
  hasMore = signal<boolean>(true);
  errorMessage = signal('');

  searchTerm = signal('');
  sortOption = signal<'A-Z' | 'Z-A' | 'oldest' | 'newest'>('newest');
  showFilterOptions = signal(false);
  hideFound = signal(false);

  chosenFilter = computed(() => this.sortOption());

  // Zadržano radi 100% kompatibilnosti sa tvojim HTML-om bez menjanja templejtskih promenljivih
  filteredAndSortedPosts = computed(() => this.posts());

  // Automatski mapira populisanog userID-ja iz posta u Mapu, tako da tvoj HTML i dalje može da koristi mapPostUser().get(post._id)
  mapPostUser = computed(() => {
    const map = new Map<string, User>();
    this.posts().forEach(post => {
      if (post.userID && typeof post.userID === 'object') {
        map.set(post._id, post.userID as User);
      }
    });
    return map;
  });

  constructor() {
    // Reaktivni efekat: Kada korisnik promeni search, sort ili hideFound filtere, automatski resetujemo paginaciju i povlačimo prvu stranicu
    effect(() => {
      this.searchTerm();
      this.sortOption();
      this.hideFound();

      untracked(() => {
        this.resetAndLoad();
      });
    });
  }

  ngOnInit(): void {}

  // Resetuje stanje na nulu prilikom svake promene filtera parametara
  resetAndLoad(): void {
    this.page.set(1);
    this.hasMore.set(true);
    this.posts.set([]);
    this.loadPosts();
  }

  // Glavna funkcija za asinkrono povlačenje postova sa backend-a
  loadPosts(): void {
    if (this.isLoading() || !this.hasMore()) return;

    this.isLoading.set(true);

    this.postService.getAllPosts(
      this.page(),
      10,
      this.searchTerm(),
      this.sortOption(),
      this.hideFound()
    ).subscribe({
      next: (response) => {
        if (response.posts && response.posts.length > 0) {
          this.posts.update(current => [...current, ...response.posts]);
          this.page.update(p => p + 1);
        }
        this.hasMore.set(response.hasMore);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Greška tokom lazy loading-a:', err);
        this.errorMessage.set('Greška prilikom učitavanja objava.');
        this.isLoading.set(false);
      }
    });
  }

  // HostListener osluškuje skrolovanje prozora i okida učitavanje sledeći page kada stigneš blizu dna
  @HostListener('window:scroll', [])
  onWindowScroll(): void {
    const threshold = 150; // Pikseli od dna stranice kada želimo da okinemo load
    const currentPosition = window.innerHeight + window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight;

    if (currentPosition >= scrollHeight - threshold) {
      this.loadPosts();
    }
  }

  selectPost(post: Post): void {
    this.postService.setSelectedPost(post);
  }

  toggleFilterOptions(): void {
    this.showFilterOptions.update(v => !v);
  }

  setSort(option: 'A-Z' | 'Z-A' | 'oldest' | 'newest'): void {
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
