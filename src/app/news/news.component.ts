import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import {
  FormGroupDirective,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { Category, CreateNewsDto, Editorial, News, Tag } from '../core/models';
import { EditorialsService } from '../editorials.service';
import { NewsService } from '../news.service';
import { NewscategoriesService } from '../newscategories.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  extractEntityId,
  extractEntityIds,
  optionalHttpUrlValidator,
  toDateInputValue,
  todayDateInputValue,
  trimmedRequiredValidator,
} from '../shared';
import { TagsService } from '../tags.service';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    FeedbackBannerComponent,
  ],
  templateUrl: './news.component.html',
  styleUrl: './news.component.css',
})
export class NewsComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly newsService = inject(NewsService);
  private readonly editorialsService = inject(EditorialsService);
  private readonly categoriesService = inject(NewscategoriesService);
  private readonly tagsService = inject(TagsService);
  private readonly feedback = inject(FeedbackService);

  newsList: News[] = [];
  editorials: Editorial[] = [];
  categories: Category[] = [];
  tags: Tag[] = [];

  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingNewsId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.buildForm();
  readonly editForm = this.buildForm();

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.loadError = null;

    forkJoin({
      news: this.newsService.getNews(),
      editorials: this.editorialsService.getEditorials(),
      categories: this.categoriesService.getNewscategories(),
      tags: this.tagsService.getTags(),
    }).subscribe({
      next: (res) => {
        this.newsList = res.news.data ?? [];
        this.editorials = res.editorials.data ?? [];
        this.categories = res.categories.data ?? [];
        this.tags = res.tags.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las noticias y sus catálogos.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createNews(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload(this.createForm.getRawValue());
    this.submitting = true;

    this.newsService.createNew(payload).subscribe({
      next: () => {
        this.submitting = false;
        const today = todayDateInputValue();
        formDirective.resetForm({
          titulo: '',
          contenido: '',
          resumen: '',
          imagenUrl: '',
          fechaPublicacion: today,
          fechaCreacion: today,
          editorial: '',
          category: '',
          tags: [],
        });
        this.feedback.showSuccess('Noticia creada correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.submitting = false;
        this.feedback.showHttpError(err, 'No se pudo crear la noticia.');
      },
    });
  }

  startEditing(item: News): void {
    this.editingNewsId = item.id;
    this.editForm.setValue({
      titulo: item.titulo,
      contenido: item.contenido,
      resumen: item.resumen ?? '',
      imagenUrl: item.imagenUrl ?? '',
      fechaPublicacion: toDateInputValue(item.fechaPublicacion) || todayDateInputValue(),
      fechaCreacion: toDateInputValue(item.fechaCreacion) || todayDateInputValue(),
      editorial: extractEntityId(item.editorial),
      category: extractEntityId(item.category),
      tags: extractEntityIds(item.tags),
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingNewsId = null;
    const today = todayDateInputValue();
    this.editForm.reset({
      titulo: '',
      contenido: '',
      resumen: '',
      imagenUrl: '',
      fechaPublicacion: today,
      fechaCreacion: today,
      editorial: '',
      category: '',
      tags: [],
    });
  }

  updateNews(): void {
    if (!this.editingNewsId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload(this.editForm.getRawValue());
    this.savingEdit = true;

    this.newsService.updateNew(this.editingNewsId, payload).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingNewsId = null;
        this.feedback.showSuccess('Noticia actualizada correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.savingEdit = false;
        this.feedback.showHttpError(err, 'No se pudo actualizar la noticia.');
      },
    });
  }

  deleteNews(item: News): void {
    if (!window.confirm(`¿Eliminar la noticia "${item.titulo}"?`)) {
      return;
    }

    this.deletingId = item.id;

    this.newsService.deleteNew(item.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingNewsId === item.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Noticia eliminada correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar la noticia.');
      },
    });
  }

  getEditorialName(item: News): string {
    if (item.editorial && typeof item.editorial === 'object') {
      return item.editorial.nombreFantasia;
    }
    const id = extractEntityId(item.editorial);
    return this.editorials.find((ed) => ed.id === id)?.nombreFantasia ?? 'Sin editorial';
  }

  getCategoryName(item: News): string {
    if (item.category && typeof item.category === 'object') {
      return item.category.name;
    }
    const id = extractEntityId(item.category);
    return this.categories.find((cat) => cat.id === id)?.name ?? 'Sin categoría';
  }

  getTagNames(item: News): string[] {
    return (item.tags ?? [])
      .map((tag) => {
        if (typeof tag === 'object') {
          return tag.name;
        }
        return this.tags.find((t) => t.id === tag)?.name ?? tag;
      })
      .filter((name) => name.length > 0);
  }

  private buildForm() {
    const today = todayDateInputValue();
    return this.fb.group({
      titulo: ['', [trimmedRequiredValidator()]],
      contenido: ['', [trimmedRequiredValidator()]],
      resumen: [''],
      imagenUrl: ['', [optionalHttpUrlValidator()]],
      fechaPublicacion: [today, [Validators.required]],
      fechaCreacion: [today, [Validators.required]],
      editorial: [''],
      category: [''],
      tags: [[] as string[]],
    });
  }

  private buildPayload(raw: ReturnType<NewsComponent['buildForm']>['value'] & {
    titulo: string;
    contenido: string;
    resumen: string;
    imagenUrl: string;
    fechaPublicacion: string;
    fechaCreacion: string;
    editorial: string;
    category: string;
    tags: string[];
  }): CreateNewsDto {
    const payload: CreateNewsDto = {
      titulo: raw.titulo.trim(),
      contenido: raw.contenido.trim(),
      fechaPublicacion: raw.fechaPublicacion,
      fechaCreacion: raw.fechaCreacion,
      tags: raw.tags,
    };

    const resumen = raw.resumen.trim();
    if (resumen) {
      payload.resumen = resumen;
    }

    const imagenUrl = raw.imagenUrl.trim();
    if (imagenUrl) {
      payload.imagenUrl = imagenUrl;
    }

    if (raw.editorial) {
      payload.editorial = raw.editorial;
    }

    if (raw.category) {
      payload.category = raw.category;
    }

    return payload;
  }
}