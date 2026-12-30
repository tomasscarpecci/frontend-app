import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subscription } from 'rxjs';
import { Editorial, News } from '../core/models';
import { EditorialsService } from '../editorials.service';
import { FeedbackBannerComponent, FeedbackService, NewsCardComponent } from '../shared';

@Component({
  selector: 'app-editorial-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    NewsCardComponent,
    FeedbackBannerComponent,
  ],
  templateUrl: './editorial-detail.component.html',
  styleUrl: './editorial-detail.component.css',
})
export class EditorialDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly editorialsService = inject(EditorialsService);
  private readonly feedback = inject(FeedbackService);

  private routeSub?: Subscription;
  private detailSub?: Subscription;

  currentId: string | null = null;
  editorial: Editorial | null = null;
  editorialNews: News[] = [];
  loading = false;
  loadError: string | null = null;

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.currentId = id;

      if (!id) {
        this.editorial = null;
        this.editorialNews = [];
        this.loadError = 'No se indicó un identificador válido de editorial.';
        return;
      }

      this.loadEditorialDetail(id);
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.detailSub?.unsubscribe();
  }

  loadEditorialDetail(id: string | null = this.currentId): void {
    if (!id) {
      return;
    }

    this.detailSub?.unsubscribe();
    this.loading = true;
    this.loadError = null;

    this.detailSub = this.editorialsService.getEditorialById(id).subscribe({
      next: (res) => {
        this.editorial = res.data ?? null;
        this.editorialNews = this.editorial ? this.normalizeEditorialNews(this.editorial) : [];
        this.loading = false;
        if (!this.editorial) {
          this.loadError = 'No se encontró la editorial solicitada.';
        }
      },
      error: (err: unknown) => {
        this.editorial = null;
        this.editorialNews = [];
        this.loading = false;
        this.loadError = this.feedback.mapHttpErrorMessage(
          err,
          'No se pudo cargar el detalle de la editorial.'
        );
        this.feedback.showError(this.loadError);
      },
    });
  }

  onSelectNews(item: News): void {
    void this.router.navigate(['/news', item.id]);
  }

  private normalizeEditorialNews(editorial: Editorial): News[] {
    const editorialSummary: Editorial = {
      id: editorial.id,
      nombreFantasia: editorial.nombreFantasia,
      cuil: editorial.cuil,
      razonSocial: editorial.razonSocial,
    };

    const items: News[] = [];
    for (const entry of editorial.news ?? []) {
      if (typeof entry === 'string') {
        continue;
      }
      items.push({
        ...entry,
        editorial: editorialSummary,
        category: typeof entry.category === 'string' ? undefined : entry.category,
        tags: (entry.tags ?? []).filter((tag) => typeof tag !== 'string'),
      });
    }
    return items;
  }
}