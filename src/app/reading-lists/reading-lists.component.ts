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
import { News, ReadingList, User } from '../core/models';
import { NewsService } from '../news.service';
import { ReadingListsService } from '../reading-lists.service';
import {
  FeedbackBannerComponent,
  FeedbackService,
  extractEntityId,
  extractEntityIds,
  trimmedRequiredValidator,
} from '../shared';
import { UsersService } from '../users.service';

@Component({
  selector: 'app-reading-lists',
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
  templateUrl: './reading-lists.component.html',
  styleUrl: './reading-lists.component.css',
})
export class ReadingListsComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly readingListsService = inject(ReadingListsService);
  private readonly usersService = inject(UsersService);
  private readonly newsService = inject(NewsService);
  private readonly feedback = inject(FeedbackService);

  readingLists: ReadingList[] = [];
  users: User[] = [];
  newsList: News[] = [];

  loading = false;
  submitting = false;
  savingEdit = false;
  deletingId: string | null = null;
  editingListId: string | null = null;
  loadError: string | null = null;

  readonly createForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
    user: ['', [Validators.required]],
    news: [[] as string[]],
  });

  readonly editForm = this.fb.group({
    name: ['', [trimmedRequiredValidator()]],
    user: ['', [Validators.required]],
    news: [[] as string[]],
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.loadError = null;

    forkJoin({
      readingLists: this.readingListsService.getReadingLists(),
      users: this.usersService.getUsers(),
      news: this.newsService.getNews(),
    }).subscribe({
      next: (res) => {
        this.readingLists = res.readingLists.data ?? [];
        this.users = res.users.data ?? [];
        this.newsList = res.news.data ?? [];
        this.loading = false;
      },
      error: (err: unknown) => {
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudieron cargar las listas de lectura.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  createReadingList(formDirective: FormGroupDirective): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const raw = this.createForm.getRawValue();
    this.submitting = true;

    this.readingListsService
      .createReadingList({
        name: raw.name.trim(),
        user: raw.user,
        news: raw.news,
      })
      .subscribe({
        next: () => {
          this.submitting = false;
          formDirective.resetForm({ name: '', user: '', news: [] });
          this.feedback.showSuccess('Lista de lectura creada correctamente.');
          this.loadData();
        },
        error: (err: unknown) => {
          this.submitting = false;
          this.feedback.showHttpError(err, 'No se pudo crear la lista de lectura.');
        },
      });
  }

  startEditing(list: ReadingList): void {
    this.editingListId = list.id;
    this.editForm.setValue({
      name: list.name,
      user: extractEntityId(list.user),
      news: extractEntityIds(list.news),
    });
    this.editForm.markAsPristine();
    this.editForm.markAsUntouched();
  }

  cancelEditing(): void {
    this.editingListId = null;
    this.editForm.reset({ name: '', user: '', news: [] });
  }

  updateReadingList(): void {
    if (!this.editingListId) {
      return;
    }

    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const raw = this.editForm.getRawValue();
    this.savingEdit = true;

    this.readingListsService
      .updateReadingList(this.editingListId, {
        name: raw.name.trim(),
        user: raw.user,
        news: raw.news,
      })
      .subscribe({
        next: () => {
          this.savingEdit = false;
          this.editingListId = null;
          this.feedback.showSuccess('Lista de lectura actualizada correctamente.');
          this.loadData();
        },
        error: (err: unknown) => {
          this.savingEdit = false;
          this.feedback.showHttpError(err, 'No se pudo actualizar la lista de lectura.');
        },
      });
  }

  deleteReadingList(list: ReadingList): void {
    if (!window.confirm(`¿Eliminar la lista de lectura "${list.name}"?`)) {
      return;
    }

    this.deletingId = list.id;

    this.readingListsService.deleteReadingList(list.id).subscribe({
      next: () => {
        this.deletingId = null;
        if (this.editingListId === list.id) {
          this.cancelEditing();
        }
        this.feedback.showSuccess('Lista de lectura eliminada correctamente.');
        this.loadData();
      },
      error: (err: unknown) => {
        this.deletingId = null;
        this.feedback.showHttpError(err, 'No se pudo eliminar la lista de lectura.');
      },
    });
  }

  getUserLabel(list: ReadingList): string {
    if (list.user && typeof list.user === 'object') {
      return `${list.user.Nombre} ${list.user.Apellido}`;
    }
    const id = extractEntityId(list.user);
    const found = this.users.find((u) => u.id === id);
    return found ? `${found.Nombre} ${found.Apellido}` : 'Usuario sin asignar';
  }

  getNewsTitles(list: ReadingList): string[] {
    return (list.news ?? [])
      .map((item) => {
        if (typeof item === 'object') {
          return item.titulo;
        }
        return this.newsList.find((n) => n.id === item)?.titulo ?? item;
      })
      .filter((title) => title.length > 0);
  }
}