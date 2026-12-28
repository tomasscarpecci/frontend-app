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
import { Category } from '../core/models';
import { NewscategoriesService } from '../newscategories.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  trimmedRequiredValidator,
} from '../shared';

@Component({
  selector: 'app-newscategories',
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
  templateUrl: './newscategories.component.html',
  styleUrl: './newscategories.component.css',
})
export class NewscategoriesComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(NewscategoriesService);
  private readonly feedback = inject(FeedbackService);

  categories: Category[] = [];
  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingCategoryId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
  });

  readonly editForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.loadError = null;

    this.service.getNewscategories().subscribe({
      next: (response) => {
        this.categories = response.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las categorías.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createCategory(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const name = this.createForm.getRawValue().name.trim();
    this.submitting = true;

    this.service.createNewCategory({ name }).subscribe({
      next: () => {
        this.submitting = false;
        formDirective.resetForm({ name: '' });
        this.feedback.showSuccess('Categoría creada correctamente.');
        this.loadCategories();
      },
      error: (err: unknown) => {
        this.submitting = false;
        this.feedback.showHttpError(err, 'No se pudo crear la categoría.');
      },
    });
  }

  startEditing(category: Category): void {
    this.editingCategoryId = category.id;
    this.editForm.setValue({ name: category.name });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingCategoryId = null;
    this.editForm.reset({ name: '' });
  }

  updateCategory(): void {
    if (!this.editingCategoryId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const name = this.editForm.getRawValue().name.trim();
    this.savingEdit = true;

    this.service.updateNewCategory(this.editingCategoryId, { name }).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingCategoryId = null;
        this.feedback.showSuccess('Categoría actualizada correctamente.');
        this.loadCategories();
      },
      error: (err: unknown) => {
        this.savingEdit = false;
        this.feedback.showHttpError(err, 'No se pudo actualizar la categoría.');
      },
    });
  }

  deleteCategory(category: Category): void {
    if (!window.confirm(`¿Eliminar la categoría "${category.name}"?`)) {
      return;
    }

    this.deletingId = category.id;

    this.service.deleteNewCategory(category.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingCategoryId === category.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Categoría eliminada correctamente.');
        this.loadCategories();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar la categoría.');
      },
    });
  }
}