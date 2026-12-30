import { Component, OnInit, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin } from 'rxjs';
import { Category, CreateNewsDto, Editorial, Tag } from '../core/models';
import { EditorialsService } from '../editorials.service';
import { NewsService } from '../news.service';
import { NewscategoriesService } from '../newscategories.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  optionalHttpUrlValidator,
  todayDateInputValue,
  trimmedRequiredValidator,
} from '../shared';
import { TagsService } from '../tags.service';

@Component({
  selector: 'app-news-publish',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    FeedbackBannerComponent,
  ],
  templateUrl: './news-publish.component.html',
  styleUrl: './news-publish.component.css',
})
export class NewsPublishComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly newsService = inject(NewsService);
  private readonly editorialsService = inject(EditorialsService);
  private readonly categoriesService = inject(NewscategoriesService);
  private readonly tagsService = inject(TagsService);
  private readonly feedback = inject(FeedbackService);

  editorials: Editorial[] = [];
  categories: Category[] = [];
  tags: Tag[] = [];

  loadingCatalogs = false;
  catalogError: string | null = null;
  creatingTag = false;
  publishing = false;
  previewImageFailed = false;

  readonly quickTagControl = this.fb.control('', [Validators.maxLength(50)]);

  readonly publishForm = this.fb.group({
    editorial: ['', [Validators.required]],
    category: ['', [Validators.required]],
    tags: [[] as string[]],
    titulo: ['', [trimmedRequiredValidator(), Validators.maxLength(200)]],
    resumen: ['', [Validators.maxLength(400)]],
    contenido: ['', [trimmedRequiredValidator()]],
    imagenUrl: ['', [optionalHttpUrlValidator()]],
    fechaPublicacion: [todayDateInputValue(), [Validators.required]],
  });

  get selectedTags(): Tag[] {
    const selectedIds = new Set(this.publishForm.controls.tags.value);
    return this.tags.filter((tag) => selectedIds.has(tag.id));
  }

  get canPreviewImage(): boolean {
    const url = this.publishForm.controls.imagenUrl.value.trim();
    return Boolean(url) && this.publishForm.controls.imagenUrl.valid && !this.previewImageFailed;
  }

  ngOnInit(): void {
    this.loadCatalogs();
  }

  loadCatalogs(): void {
    this.loadingCatalogs = true;
    this.catalogError = null;

    forkJoin({
      editorials: this.editorialsService.getEditorials(),
      categories: this.categoriesService.getNewscategories(),
      tags: this.tagsService.getTags(),
    }).subscribe({
      next: (res) => {
        this.editorials = res.editorials.data ?? [];
        this.categories = res.categories.data ?? [];
        this.tags = res.tags.data ?? [];
        this.loadingCatalogs = false;
      },
      error: (err: unknown) => {
        this.loadingCatalogs = false;
        this.catalogError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar editoriales, categorías y etiquetas.'
        );
        this.feedback.showError(this.catalogError);
      },
    });
  }

  addQuickTag(): void {
    if (this.creatingTag) {
      return;
    }

    const name = this.quickTagControl.value.trim();
    if (!name) {
      return;
    }

    if (this.quickTagControl.invalid) {
      this.quickTagControl.markAsTouched();
      return;
    }

    const existing = this.tags.find((t) => t.name.trim().toLowerCase() === name.toLowerCase());
    if (existing) {
      this.selectTagId(existing.id);
      this.quickTagControl.reset('');
      this.feedback.showInfo(`Se seleccionó la etiqueta existente "${existing.name}".`);
      return;
    }

    this.creatingTag = true;
    this.tagsService.createTag({ name }).subscribe({
      next: (res) => {
        this.creatingTag = false;
        const created = res.data;
        if (created) {
          this.tags = [...this.tags, created];
          this.selectTagId(created.id);
        }
        this.quickTagControl.reset('');
        this.feedback.showSuccess(`Etiqueta "${name}" agregada.`);
      },
      error: (err: unknown) => {
        this.creatingTag = false;
        this.feedback.showHttpError(err, 'No se pudo crear la etiqueta.');
      },
    });
  }

  onQuickTagEnter(event: Event): void {
    event.preventDefault();
    this.addQuickTag();
  }

  removeSelectedTag(tagId: string): void {
    const next = this.publishForm.controls.tags.value.filter((id) => id !== tagId);
    this.publishForm.controls.tags.setValue(next);
  }

  onImagenUrlChange(): void {
    this.previewImageFailed = false;
  }

  onPreviewImageError(): void {
    this.previewImageFailed = true;
  }

  publishNews(): void {
    if (this.publishForm.invalid) {
      this.publishForm.markAllAsTouched();
      this.feedback.showWarning('Completá los campos obligatorios antes de publicar.');
      return;
    }

    const raw = this.publishForm.getRawValue();
    const pendingQuickTag = this.quickTagControl.value.trim();

    const payload: CreateNewsDto = {
      editorial: raw.editorial,
      category: raw.category,
      tags: raw.tags,
      titulo: raw.titulo.trim(),
      contenido: raw.contenido.trim(),
      fechaPublicacion: raw.fechaPublicacion,
      fechaCreacion: todayDateInputValue(),
    };

    const resumen = raw.resumen.trim();
    if (resumen) {
      payload.resumen = resumen;
    }

    const imagenUrl = raw.imagenUrl.trim();
    if (imagenUrl) {
      payload.imagenUrl = imagenUrl;
    }

    if (pendingQuickTag && this.quickTagControl.valid) {
      payload.newTags = [pendingQuickTag];
    }

    this.publishing = true;
    this.newsService.createNew(payload).subscribe({
      next: (res) => {
        this.publishing = false;
        this.feedback.showSuccess('Noticia publicada correctamente en el portal.');
        const createdId = res.data?.id;
        if (createdId) {
          void this.router.navigate(['/news', createdId]);
        } else {
          void this.router.navigate(['/news']);
        }
      },
      error: (err: unknown) => {
        this.publishing = false;
        this.feedback.showHttpError(err, 'No se pudo publicar la noticia.');
      },
    });
  }

  private selectTagId(tagId: string): void {
    const current = this.publishForm.controls.tags.value;
    if (!current.includes(tagId)) {
      this.publishForm.controls.tags.setValue([...current, tagId]);
    }
  }
}