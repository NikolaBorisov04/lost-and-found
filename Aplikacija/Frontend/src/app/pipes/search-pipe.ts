import { Pipe, PipeTransform } from '@angular/core';
import { Post } from '../core/services/post.service';

@Pipe({
  name: 'search',
})
export class SearchPipe implements PipeTransform {
  transform(posts: Post[], searchTerm: string): Post[] {
    if (!searchTerm) {
      return posts;
    }
    const text = searchTerm.toLowerCase();
    return posts.filter(post => {
      return post.title.toLowerCase().includes(text);
    })
  }
}
