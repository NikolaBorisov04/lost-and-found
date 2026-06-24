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

  mapPostUser = signal<Map<string,User>>(new Map());

  defaultPfp = 'https://res.cloudinary.com/dduuftifj/image/upload/v1781659053/default-profile_xb2wwu.png';
  defaultPostImg = '../../media/post-img-alt.png';

  posts = signal<Post[]>([]);
  errorMessage = signal('');

  searchTerm = signal('');
  sortOption = signal<'A-Z' | 'Z-A' | 'oldest' | 'newest'>('newest');
  showFilterOptions = signal(false);
  hideFound = signal(false);

  chosenFilter = computed(() => {
    switch(this.sortOption()) {
      case 'A-Z': return 'A-Z';
      case 'Z-A': return 'Z-A';
      case 'oldest': return 'datum rastuce';
      case 'newest': return 'datum opadajuce';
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

    if (this.hideFound()) {
      result = result.filter(p => !p.itemFound);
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
        result.sort((a, b) => {
          if (a.itemFound !== b.itemFound) {
            return a.itemFound ? 1 : -1;
          }
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
        break;
    }

    return result;
  });

  constructor() {}

  ngOnInit(): void {
    this.loadMap();
  }

  loadMap(): void {
    if (this.currentUser()?._id === undefined) {
      console.error('currentUser is undefined');
      return;
    }

    const pairs = this.postService.getAllPosts().pipe(
      switchMap(response => {

        if (!response.posts || response.posts.length === 0) return of ([]);

        const requests = response.posts.map(post =>
          this.userService.getUserById(post.userID).pipe(
            map(response => ({post: post, user: response.user})),
            catchError(err => {
              console.error('Error fetching users ' + err)
              return of ({post: post, user: {username: 'unknown', profilePicture: undefined, facultyID: undefined}});
            })
          )
        )

        return forkJoin(requests);
      })
    )

    const user = this.userService.getUserById(this.currentUser()?._id!);

    forkJoin({
      pairs: pairs,
      user: user
    }).subscribe({
      next: (result) => {
        const newMap = new Map();
        const newList: Post[] = [];
        if (result.user.user.rank !== 'admin') {
          result.pairs.forEach(pair => {
            if (pair.user.facultyID === result.user.user.facultyID) {
              newMap.set(pair.post._id, pair.user);
              newList.push(pair.post);
            }
          })
        }
        else {
          result.pairs.forEach(pair => {
              newMap.set(pair.post._id, pair.user);
              newList.push(pair.post);
          })
        }
        this.mapPostUser.set(newMap);
        this.posts.set(newList);
        console.log(this.mapPostUser());
        console.log(this.posts());
      }
    });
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
