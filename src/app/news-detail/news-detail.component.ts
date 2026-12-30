import { BreakpointObserver } from '@angular/cdk/layout';
import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { Subscription } from 'rxjs';
import { Editorial, News } from '../core/models';
import { NewsService } from '../news.service';
import { FeedbackBannerComponent, FeedbackService } from '../shared';

const MAX_COMPARE_EXCERPT = 180;

@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatDividerModule,
    MatIconModule,
    MatProgressBarModule,
    MatTabsModule,
    FeedbackBannerComponent,
  ],
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.css',
})
export class NewsDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);
  private readonly feedback = inject(FeedbackService);
  private readonly breakpointObserver = inject(BreakpointObserver);

  private routeSub?: Subscription;
  private detailSub?: Subscription;
  private relatedSub?: Subscription;
  private breakpointSub?: Subscription;

  currentId: string | null = null;
  news: News | null = null;
  loading = false;
  loadError: string | null = null;
  imageFailed = false;

  relatedNews: News[] = [];
  relatedLoading = false;
  relatedError: string | null = null;
  isDesktopView = true;

  get editorialInfo(): Editorial | null {
    const editorial = this.news?.editorial;
    if (!editorial || typeof editorial === 'string') {
      return null;
    }
    return editorial;
  }

  get editorialLabel(): string {
    return this.news ? this.resolveEditorialLabel(this.news) : 'Sin editorial asignada';
  }

  get categoryLabel(): string {
    return this.news ? this.resolveCategoryLabel(this.news) : 'Sin categoría';
  }

  get tagLabels(): string[] {
    return this.news ? this.resolveTagLabels(this.news) : [];
  }

  ngOnInit(): void {
    this.breakpointSub = this.breakpointObserver
      .observe('(min-width: 768px)')
      .subscribe((state) => {
        this.isDesktopView = state.matches;
      });

    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.currentId = id;

      if (!id) {
        this.news = null;
        this.relatedNews = [];
        this.loadError = 'No se indicó un identificador válido de noticia.';
        return;
      }

      this.loadNewsDetail(id);
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.detailSub?.unsubscribe();
    this.relatedSub?.unsubscribe();
    this.breakpointSub?.unsubscribe();
  }

  loadNewsDetail(id: string | null = this.currentId): void {
    if (!id) {
      return;
    }

    this.detailSub?.unsubscribe();
    this.loading = true;
    this.loadError = null;
    this.imageFailed = false;

    this.detailSub = this.newsService.getNewById(id).subscribe({
      next: (res) => {
        this.news = res.data ?? null;
        this.loading = false;
        if (!this.news) {
          this.loadError = 'No se encontró la noticia solicitada.';
          this.relatedNews = [];
          return;
        }
        this.loadRelatedNews(id);
      },
      error: (err: unknown) => {
        this.news = null;
        this.relatedNews = [];
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudo cargar el detalle de la noticia.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  loadRelatedNews(id: string | null = this.currentId): void {
    if (!id) {
      return;
    }

    this.relatedSub?.unsubscribe();
    this.relatedLoading = true;
    this.relatedError = null;

    this.relatedSub = this.newsService.getRelatedNews(id, 6).subscribe({
      next: (res) => {
        this.relatedNews = res.data ?? [];
        this.relatedLoading = false;
      },
      error: (err: unknown) => {
        this.relatedNews = [];
        this.relatedLoading = false;
        this.relatedError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las noticias relacionadas.'
        );
      },
    });
  }

  resolveEditorialLabel(item: News): string {
    const editorial = item.editorial;
    if (!editorial) {
      return 'Sin editorial asignada';
    }
    return typeof editorial === 'string' ? editorial : editorial.nombreFantasia;
  }

  resolveEditorialId(item: News): string | null {
    const editorial = item.editorial;
    if (!editorial) {
      return null;
    }
    if (typeof editorial === 'string') {
      return editorial.trim() || null;
    }
    return editorial.id;
  }

  resolveCategoryLabel(item: News): string {
    const category = item.category;
    if (!category) {
      return 'Sin categoría';
    }
    return typeof category === 'string' ? category : category.name;
  }

  resolveTagLabels(item: News): string[] {
    const tags = item.tags ?? [];
    return tags.map((tag) => (typeof tag === 'string' ? tag : tag.name));
  }

  getExcerpt(item: News): string {
    const resumen = item.resumen?.trim();
    if (resumen) {
      return resumen;
    }
    const content = item.contenido?.trim() ?? '';
    if (content.length <= MAX_COMPARE_EXCERPT) {
      return content;
    }
    return `${content.slice(0, MAX_COMPARE_EXCERPT).trimEnd()}...`;
  }

  onImageError(): void {
    this.imageFailed = true;
  }
}