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
import { Category, UpdateUserDto, User } from '../core/models';
import { NewscategoriesService } from '../newscategories.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  extractEntityIds,
  trimmedRequiredValidator,
} from '../shared';
import { UsersService } from '../users.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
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
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly usersService = inject(UsersService);
  private readonly categoriesService = inject(NewscategoriesService);
  private readonly feedback = inject(FeedbackService);

  users: User[] = [];
  categories: Category[] = [];

  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingUserId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.fb.group({
    Nombre: ['', [trimmedRequiredValidator()]],
    Apellido: ['', [trimmedRequiredValidator()]],
    Mail: ['', [trimmedRequiredValidator(), Validators.email]],
    Clave: ['', [Validators.required]],
    newscategories: [[] as string[]],
  });

  readonly editForm = this.fb.group({
    Nombre: ['', [trimmedRequiredValidator()]],
    Apellido: ['', [trimmedRequiredValidator()]],
    Mail: ['', [trimmedRequiredValidator(), Validators.email]],
    Clave: [''],
    newscategories: [[] as string[]],
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.loadError = null;

    forkJoin({
      users: this.usersService.getUsers(),
      categories: this.categoriesService.getNewscategories(),
    }).subscribe({
      next: (res) => {
        this.users = res.users.data ?? [];
        this.categories = res.categories.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar los usuarios y categorías.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createUser(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const raw = this.createForm.getRawValue();
    this.submitting = true;

    this.usersService
      .createUser({
        Nombre: raw.Nombre.trim(),
        Apellido: raw.Apellido.trim(),
        Mail: raw.Mail.trim(),
        Clave: raw.Clave,
        newscategories: raw.newscategories,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          formDirective.resetForm({
            Nombre: '',
            Apellido: '',
            Mail: '',
            Clave: '',
            newscategories: [],
          });
          this.feedback.showSuccess('Usuario creado correctamente.');
          this.loadData();
        },
        error: (err: unknown) => {
          this.submitting = false;
          this.feedback.showHttpError(err, 'No se pudo crear el usuario.');
        },
      });
  }

  startEditing(user: User): void {
    this.editingUserId = user.id;
    this.editForm.setValue({
      Nombre: user.Nombre,
      Apellido: user.Apellido,
      Mail: user.Mail,
      Clave: '',
      newscategories: extractEntityIds(user.newscategories),
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingUserId = null;
    this.editForm.reset({
      Nombre: '',
      Apellido: '',
      Mail: '',
      Clave: '',
      newscategories: [],
    });
  }

  updateUser(): void {
    if (!this.editingUserId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const raw = this.editForm.getRawValue();
    const payload: UpdateUserDto = {
      Nombre: raw.Nombre.trim(),
      Apellido: raw.Apellido.trim(),
      Mail: raw.Mail.trim(),
      newscategories: raw.newscategories,
    };

    if (raw.Clave.length > 0) {
      payload.Clave = raw.Clave;
    }

    this.savingEdit = true;

    this.usersService.updateUser(this.editingUserId, payload).subscribe({
      next: () => {
        this.savingEdit = false;
        this.editingUserId = null;
        this.feedback.showSuccess('Usuario actualizado correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.savingEdit = false;
        this.feedback.showHttpError(err, 'No se pudo actualizar el usuario.');
      },
    });
  }

  deleteUser(user: User): void {
    if (!window.confirm(`¿Eliminar al usuario "${user.Nombre} ${user.Apellido}"?`)) {
      return;
    }

    this.deletingId = user.id;

    this.usersService.deleteUser(user.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingUserId === user.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Usuario eliminado correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar el usuario.');
      },
    });
  }

  getCategoryNames(user: User): string[] {
    return (user.newscategories ?? [])
      .map((cat) => {
        if (typeof cat === 'object') {
          return cat.name;
        }
        return this.categories.find((c) => c.id === cat)?.name ?? cat;
      })
      .filter((name) => name.length > 0);
  }
}