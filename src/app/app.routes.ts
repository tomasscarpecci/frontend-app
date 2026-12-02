import { Routes } from '@angular/router';
import { NewsComponent } from './news/news.component';
import { EditorialsComponent } from './editorials/editorials.component';
import { NewscategoriesComponent } from './newscategories/newscategories.component';
import { UsersComponent } from './users/users.component';

export const routes: Routes = [
  { path: 'editorial', component: EditorialsComponent },
  { path: 'newscategories', component: NewscategoriesComponent },
  { path: 'users', component: UsersComponent },
  { path: 'news', component: NewsComponent },
];
