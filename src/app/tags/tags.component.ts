import { Component, OnInit, inject } from '@angular/core';
import {
  FormGroupDirective,
  NonNullableFormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Tag } from '../core/models';
import { TagsService } from '../tags.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  trimmedRequiredValidator,
} from '../shared';

@Component({
  selector: 'app-tags',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    FeedbackBannerComponent,
  ],
  templateUrl: './tags.component.html',
  styleUrl: './tags.component.css',
})
export class TagsComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(TagsService);
  private readonly feedback = inject(FeedbackService);

  tags: Tag[] = [];
  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingTagId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
  });

  readonly editForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
  });

  ngOnInit(): void {
    this.loadTags();
  }

  loadTags(): void {
    this.loading = true;
    this.loadError = null;

    this.service.getTags().subscribe({
      next: (response) => {
        this.tags = response.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las etiquetas.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createTag(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const name = this.createForm.getRawValue().name.trim();
    this.submitting = true;

    this.service.createTag({ name }).subscribe({
      next: () => {
        this.submitting = false;
        formDirective.resetForm({ name: '' });
        this.feedback.showSuccess('Etiqueta creada correctamente.');
        this.loadTags();
      },
      error: (err: unknown) => {
        this.submitting = false;
        this.feedback.showHttpError(err, 'No se pudo crear la etiqueta.');
      },
    });
  }

  startEditing(tag: Tag): void {
    this.editingTagId = tag.id;
    this.editForm.setValue({ name: tag.name });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingTagId = null;
    this.editForm.reset({ name: '' });
  }

  updateTag(): void {
    if (!this.editingTagId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const name = this.editForm.getRawValue().name.trim();
    this.savingEdit = true;

    this.service.updateTag(this.editingTagId, { name }).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingTagId = null;
        this.feedback.showSuccess('Etiqueta actualizada correctamente.');
        this.loadTags();
      },
      error: (err: unknown) => {
        this.savingEdit = false;
        this.feedback.showHttpError(err, 'No se pudo actualizar la etiqueta.');
      },
    });
  }

  deleteTag(tag: Tag): void {
    if (!window.confirm(`¿Eliminar la etiqueta "${tag.name}"?`)) {
      return;
    }

    this.deletingId = tag.id;

    this.service.deleteTag(tag.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingTagId === tag.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Etiqueta eliminada correctamente.');
        this.loadTags();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar la etiqueta.');
      },
    });
  }
}