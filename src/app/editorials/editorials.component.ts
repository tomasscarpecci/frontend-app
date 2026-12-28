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
import { Editorial } from '../core/models';
import { EditorialsService } from '../editorials.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  trimmedRequiredValidator,
} from '../shared';

@Component({
  selector: 'app-editorials',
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
  templateUrl: './editorials.component.html',
  styleUrl: './editorials.component.css',
})
export class EditorialsComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(EditorialsService);
  private readonly feedback = inject(FeedbackService);

  editorials: Editorial[] = [];
  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingEditorialId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.fb.group({
    nombreFantasia: ['', [trimmedRequiredValidator()]],
    cuil: ['', [trimmedRequiredValidator()]],
    razonSocial: ['', [trimmedRequiredValidator()]],
  });

  readonly editForm = this.fb.group({
    nombreFantasia: ['', [trimmedRequiredValidator()]],
    cuil: ['', [trimmedRequiredValidator()]],
    razonSocial: ['', [trimmedRequiredValidator()]],
  });

  ngOnInit(): void {
    this.loadEditorials();
  }

  loadEditorials(): void {
    this.loading = true;
    this.loadError = null;

    this.service.getEditorials().subscribe({
      next: (response) => {
        this.editorials = response.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las editoriales.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createEditorial(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const raw = this.createForm.getRawValue();
    const payload = {
      nombreFantasia: raw.nombreFantasia.trim(),
      cuil: raw.cuil.trim(),
      razonSocial: raw.razonSocial.trim(),
    };

    this.submitting = true;

    this.service.createEditorial(payload).subscribe({
      next: () => {
        this.submitting = false;
        formDirective.resetForm({
          nombreFantasia: '',
          cuil: '',
          razonSocial: '',
        });
        this.feedback.showSuccess('Editorial creada correctamente.');
        this.loadEditorials();
      },
      error: (err: unknown) => {
        this.submitting = false;
        this.feedback.showHttpError(err, 'No se pudo crear la editorial.');
      },
    });
  }

  startEditing(editorial: Editorial): void {
    this.editingEditorialId = editorial.id;
    this.editForm.setValue({
      nombreFantasia: editorial.nombreFantasia,
      cuil: editorial.cuil,
      razonSocial: editorial.razonSocial,
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingEditorialId = null;
    this.editForm.reset({
      nombreFantasia: '',
      cuil: '',
      razonSocial: '',
    });
  }

  updateEditorial(): void {
    if (!this.editingEditorialId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const raw = this.editForm.getRawValue();
    const payload = {
      nombreFantasia: raw.nombreFantasia.trim(),
      cuil: raw.cuil.trim(),
      razonSocial: raw.razonSocial.trim(),
    };

    this.savingEdit = true;

    this.service.updateEditorial(this.editingEditorialId, payload).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingEditorialId = null;
        this.feedback.showSuccess('Editorial actualizada correctamente.');
        this.loadEditorials();
      },
      error: (err: unknown) => {
        this.savingEdit = false;
        this.feedback.showHttpError(err, 'No se pudo actualizar la editorial.');
      },
    });
  }

  deleteEditorial(editorial: Editorial): void {
    if (!window.confirm(`¿Eliminar la editorial "${editorial.nombreFantasia}"?`)) {
      return;
    }

    this.deletingId = editorial.id;

    this.service.deleteEditorial(editorial.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingEditorialId === editorial.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Editorial eliminada correctamente.');
        this.loadEditorials();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar la editorial.');
      },
    });
  }
}