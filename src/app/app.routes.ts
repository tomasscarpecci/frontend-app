import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'editorials',
    loadComponent: () =>
      import('./editorials-list/editorials-list.component').then((m) => m.EditorialsListComponent),
  },
  {
    path: 'editorials/manage',
    loadComponent: () =>
      import('./editorials/editorials.component').then((m) => m.EditorialsComponent),
  },
  {
    path: 'editorials/:id',
    loadComponent: () =>
      import('./editorial-detail/editorial-detail.component').then((m) => m.EditorialDetailComponent),
  },
  { path: 'editorial', pathMatch: 'full', redirectTo: 'editorials/manage' },
  {
    path: 'newscategories',
    loadComponent: () =>
      import('./newscategories/newscategories.component').then((m) => m.NewscategoriesComponent),
  },
  {
    path: 'users',
    loadComponent: () => import('./users/users.component').then((m) => m.UsersComponent),
  },
  {
    path: 'news',
    loadComponent: () => import('./news-list/news-list.component').then((m) => m.NewsListComponent),
  },
  {
    path: 'news/publish',
    loadComponent: () =>
      import('./news-publish/news-publish.component').then((m) => m.NewsPublishComponent),
  },
  {
    path: 'news/manage',
    loadComponent: () => import('./news/news.component').then((m) => m.NewsComponent),
  },
  {
    path: 'news/:id',
    loadComponent: () =>
      import('./news-detail/news-detail.component').then((m) => m.NewsDetailComponent),
  },
  {
    path: 'tags',
    loadComponent: () => import('./tags/tags.component').then((m) => m.TagsComponent),
  },
  {
    path: 'reading-lists',
    loadComponent: () =>
      import('./reading-lists/reading-lists.component').then((m) => m.ReadingListsComponent),
  },
  { path: '**', redirectTo: '' },
];