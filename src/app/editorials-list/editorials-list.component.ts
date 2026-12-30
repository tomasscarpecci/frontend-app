import { Component, DestroyRef, OnDestroy, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { Editorial } from '../core/models';
import { EditorialsService } from '../editorials.service';
import { FeedbackBannerComponent, FeedbackService } from '../shared';

@Component({
  selector: 'app-editorials-list',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    FeedbackBannerComponent,
  ],
  templateUrl: './editorials-list.component.html',
  styleUrl: './editorials-list.component.css',
})
export class EditorialsListComponent implements OnInit, OnDestroy {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly editorialsService = inject(EditorialsService);
  private readonly feedback = inject(FeedbackService);

  private activeSub?: Subscription;

  readonly searchControl = this.fb.control('');

  editorials: Editorial[] = [];
  activeSearch = '';
  loading = false;
  loadError: string | null = null;

  ngOnInit(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.activeSearch = value.trim();
        this.loadEditorials(this.activeSearch);
      });

    this.loadEditorials();
  }

  ngOnDestroy(): void {
    this.activeSub?.unsubscribe();
  }

  loadEditorials(search: string = this.activeSearch): void {
    this.activeSub?.unsubscribe();
    this.loading = true;
    this.loadError = null;

    this.activeSub = this.editorialsService.getEditorials(search).subscribe({
      next: (res) => {
        this.editorials = res.data ?? [];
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

  clearSearch(): void {
    if (!this.searchControl.value && !this.activeSearch) {
      return;
    }
    this.activeSearch = '';
    this.searchControl.setValue('', { emitEvent: false });
    this.loadEditorials('');
  }

  getNewsCount(editorial: Editorial): number {
    return (editorial.news ?? []).length;
  }

  openEditorial(editorial: Editorial): void {
    void this.router.navigate(['/editorials', editorial.id]);
  }
}