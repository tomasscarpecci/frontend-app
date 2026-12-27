import {
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { debounceTime, distinctUntilChanged, merge } from 'rxjs';
import { Category, Editorial, NewsFilter, Tag } from '../../../core/models';

const SEARCH_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './filter-bar.component.html',
  styleUrl: './filter-bar.component.css',
})
export class FilterBarComponent implements OnInit, OnChanges {
  @Input() categories: Category[] = [];
  @Input() editorials: Editorial[] = [];
  @Input() tags: Tag[] = [];
  @Input() initialFilter?: NewsFilter;

  @Output() readonly filterChange = new EventEmitter<NewsFilter>();
  @Output() readonly clearFilters = new EventEmitter<void>();

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly form = this.fb.group({
    search: [''],
    category: [''],
    editorial: [''],
    tag: [''],
  });

  get hasActiveFilters(): boolean {
    const raw = this.form.getRawValue();
    return Boolean(
      raw.search.trim() || raw.category || raw.editorial || raw.tag
    );
  }

  ngOnInit(): void {
    this.applyInitialFilter();

    const searchChanges$ = this.form.controls.search.valueChanges.pipe(
      debounceTime(SEARCH_DEBOUNCE_MS),
      distinctUntilChanged()
    );

    const selectChanges$ = merge(
      this.form.controls.category.valueChanges,
      this.form.controls.editorial.valueChanges,
      this.form.controls.tag.valueChanges
    );

    merge(searchChanges$, selectChanges$)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.filterChange.emit(this.buildFilter());
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialFilter'] && !changes['initialFilter'].firstChange) {
      this.applyInitialFilter();
    }
  }

  onClear(): void {
    this.form.reset(
      {
        search: '',
        category: '',
        editorial: '',
        tag: '',
      },
      { emitEvent: false }
    );
    this.clearFilters.emit();
  }

  private applyInitialFilter(): void {
    this.form.patchValue(
      {
        search: this.initialFilter?.search ?? '',
        category: this.initialFilter?.category ?? '',
        editorial: this.initialFilter?.editorial ?? '',
        tag: this.initialFilter?.tag ?? '',
      },
      { emitEvent: false }
    );
  }

  private buildFilter(): NewsFilter {
    const raw = this.form.getRawValue();
    const filter: NewsFilter = {};

    const search = raw.search.trim();
    if (search) {
      filter.search = search;
    }
    if (raw.category) {
      filter.category = raw.category;
    }
    if (raw.editorial) {
      filter.editorial = raw.editorial;
    }
    if (raw.tag) {
      filter.tag = raw.tag;
    }

    return filter;
  }
}
