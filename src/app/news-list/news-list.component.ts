import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription, forkJoin } from 'rxjs';
import { Category, Editorial, News, NewsFilter, Tag } from '../core/models';
import { EditorialsService } from '../editorials.service';
import { NewsService } from '../news.service';
import { NewscategoriesService } from '../newscategories.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  FilterBarComponent,
  NewsCardComponent,
} from '../shared';
import { TagsService } from '../tags.service';

@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    FilterBarComponent,
    NewsCardComponent,
    FeedbackBannerComponent,
  ],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css',
})
export class NewsListComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private readonly newsService = inject(NewsService);
  private readonly categoriesService = inject(NewscategoriesService);
  private readonly editorialsService = inject(EditorialsService);
  private readonly tagsService = inject(TagsService);
  private readonly feedback = inject(FeedbackService);

  private activeNewsSub?: Subscription;

  newsList: News[] = [];
  categories: Category[] = [];
  editorials: Editorial[] = [];
  tags: Tag[] = [];

  activeFilter: NewsFilter = {};
  loading = false;
  loadError: string | null = null;

  get hasActiveFilters(): boolean {
    return Boolean(
      this.activeFilter.search ||
        this.activeFilter.category ||
        this.activeFilter.editorial ||
        this.activeFilter.tag
    );
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.activeNewsSub?.unsubscribe();
  }

  loadInitialData(): void {
    this.activeNewsSub?.unsubscribe();
    this.loading = true;
    this.loadError = null;

    forkJoin({
      news: this.newsService.getNews(this.activeFilter),
      categories: this.categoriesService.getNewscategories(),
      editorials: this.editorialsService.getEditorials(),
      tags: this.tagsService.getTags(),
    }).subscribe({
      next: (res) => {
        this.newsList = res.news.data ?? [];
        this.categories = res.categories.data ?? [];
        this.editorials = res.editorials.data ?? [];
        this.tags = res.tags.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las noticias y filtros.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  loadNews(filter: NewsFilter = this.activeFilter): void {
    this.activeNewsSub?.unsubscribe();
    this.loading = true;
    this.loadError = null;

    this.activeNewsSub = this.newsService.getNews(filter).subscribe({
      next: (res) => {
        this.newsList = res.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron filtrar las noticias.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  onFilterChange(filter: NewsFilter): void {
    this.activeFilter = filter;
    this.loadNews(filter);
  }

  onClearFilters(): void {
    this.activeFilter = {};
    this.loadNews({});
  }

  onSelectNews(item: News): void {
    void this.router.navigate(['/news', item.id]);
  }
}
