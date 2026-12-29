import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { NewsComponent } from './news/news.component';
import { NewsListComponent } from './news-list/news-list.component';
import { NewsDetailComponent } from './news-detail/news-detail.component';
import { EditorialsComponent } from './editorials/editorials.component';
import { NewscategoriesComponent } from './newscategories/newscategories.component';
import { UsersComponent } from './users/users.component';
import { TagsComponent } from './tags/tags.component';
import { ReadingListsComponent } from './reading-lists/reading-lists.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, pathMatch: 'full' },
  { path: 'editorial', component: EditorialsComponent },
  { path: 'newscategories', component: NewscategoriesComponent },
  { path: 'users', component: UsersComponent },
  { path: 'news', component: NewsListComponent },
  { path: 'news/manage', component: NewsComponent },
  { path: 'news/:id', component: NewsDetailComponent },
  { path: 'tags', component: TagsComponent },
  { path: 'reading-lists', component: ReadingListsComponent },
  { path: '**', redirectTo: '' }
];