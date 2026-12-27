import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { Category, Editorial, News, Tag } from '../../../core/models';

const MAX_EXCERPT_LENGTH = 160;

@Component({
  selector: 'app-news-card',
  standalone: true,
  imports: [
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
  ],
  templateUrl: './news-card.component.html',
  styleUrl: './news-card.component.css',
})
export class NewsCardComponent {
  @Input({ required: true }) news!: News;
  @Input() showActions = false;

  @Output() readonly selectNews = new EventEmitter<News>();
  @Output() readonly editNews = new EventEmitter<News>();
  @Output() readonly deleteNews = new EventEmitter<News>();

  private failedImageUrl: string | null = null;

  get hasValidImage(): boolean {
    const url = this.news.imagenUrl?.trim();
    return Boolean(url) && url !== this.failedImageUrl;
  }

  get editorialLabel(): string | null {
    return this.resolveEditorialLabel(this.news.editorial);
  }

  get categoryLabel(): string | null {
    return this.resolveCategoryLabel(this.news.category);
  }

  get tagLabels(): string[] {
    if (!this.news.tags || this.news.tags.length === 0) {
      return [];
    }

    const labels: string[] = [];
    for (const tag of this.news.tags) {
      const label = this.resolveTagLabel(tag);
      if (label) {
        labels.push(label);
      }
    }
    return labels;
  }

  get validFechaCreacion(): string | null {
    return this.isValidIsoDate(this.news.fechaCreacion)
      ? this.news.fechaCreacion
      : null;
  }

  get excerpt(): string {
    const resumen = this.news.resumen?.trim();
    if (resumen) {
      return resumen;
    }

    const contenido = this.news.contenido?.trim() ?? '';
    if (contenido.length <= MAX_EXCERPT_LENGTH) {
      return contenido;
    }

    return `${contenido.slice(0, MAX_EXCERPT_LENGTH).trimEnd()}...`;
  }

  onImageError(): void {
    this.failedImageUrl = this.news.imagenUrl?.trim() ?? null;
  }

  onSelect(): void {
    this.selectNews.emit(this.news);
  }

  onEdit(event: MouseEvent): void {
    event.stopPropagation();
    this.editNews.emit(this.news);
  }

  onDelete(event: MouseEvent): void {
    event.stopPropagation();
    this.deleteNews.emit(this.news);
  }

  private resolveEditorialLabel(
    editorial: Editorial | string | undefined
  ): string | null {
    if (!editorial) {
      return null;
    }
    if (typeof editorial === 'string') {
      const trimmed = editorial.trim();
      return trimmed.length > 0 ? trimmed : null;
    }
    const name = editorial.nombreFantasia?.trim();
    return name && name.length > 0 ? name : null;
  }

  private resolveCategoryLabel(
    category: Category | string | undefined
  ): string | null {
    if (!category) {
      return null;
    }
    if (typeof category === 'string') {
      const trimmed = category.trim();
      return trimmed.length > 0 ? trimmed : null;
    }
    const name = category.name?.trim();
    return name && name.length > 0 ? name : null;
  }

  private resolveTagLabel(tag: Tag | string): string | null {
    if (typeof tag === 'string') {
      const trimmed = tag.trim();
      return trimmed.length > 0 ? trimmed : null;
    }
    const name = tag.name?.trim();
    return name && name.length > 0 ? name : null;
  }

  private isValidIsoDate(value: string | undefined): value is string {
    if (!value) {
      return false;
    }
    return !Number.isNaN(Date.parse(value));
  }
}
