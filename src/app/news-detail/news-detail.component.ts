import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription } from 'rxjs';
import { Editorial, News } from '../core/models';
import { NewsService } from '../news.service';
import { FeedbackBannerComponent, FeedbackService } from '../shared';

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
    FeedbackBannerComponent,
  ],
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.css',
})
export class NewsDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);
  private readonly feedback = inject(FeedbackService);

  private routeSub?: Subscription;
  private detailSub?: Subscription;

  currentId: string | null = null;
  news: News | null = null;
  loading = false;
  loadError: string | null = null;
  imageFailed = false;

  get editorialInfo(): Editorial | null {
    const editorial = this.news?.editorial;
    if (!editorial || typeof editorial === 'string') {
      return null;
    }
    return editorial;
  }

  get editorialLabel(): string {
    const editorial = this.news?.editorial;
    if (!editorial) {
      return 'Sin editorial asignada';
    }
    if (typeof editorial === 'string') {
      return editorial;
    }
    return editorial.nombreFantasia;
  }

  get categoryLabel(): string {
    const category = this.news?.category;
    if (!category) {
      return 'Sin categoría';
    }
    return typeof category === 'string' ? category : category.name;
  }

  get tagLabels(): string[] {
    const tags = this.news?.tags ?? [];
    return tags.map((tag) => (typeof tag === 'string' ? tag : tag.name));
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.currentId = id;

      if (!id) {
        this.news = null;
        this.loadError = 'No se indicó un identificador válido de noticia.';
        return;
      }

      this.loadNewsDetail(id);
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.detailSub?.unsubscribe();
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
        }
      },
      error: (err: unknown) => {
        this.news = null;
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudo cargar el detalle de la noticia.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  onImageError(): void {
    this.imageFailed = true;
  }
}