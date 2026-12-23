import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewscategoriesService } from '../newscategories.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-newscategories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './newscategories.component.html',
  styleUrl: './newscategories.component.css'
})
export class NewscategoriesComponent implements OnInit {
  categories: any = [];
  editingCategory: any = null;
  catNew = { name: '' };

  constructor(private service: NewscategoriesService, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

  loadNewscategories() {
    this.service.getNewscategories().subscribe({
      next: (response) => {
        this.categories = response.data ?? [];
      },
      error: (err) => {
        console.error("Error al cargar categorías:", err);
      }
    });
  }

  deleteNewscategory(id: string) {
    if (!id) {
      console.error("Error: ID no válido");
      return;
    }
    this.service.deleteNewCategory(id).subscribe({
      next: () => {
        console.log(`Categoría con ID ${id} eliminada`);
        this.loadNewscategories();
      },
      error: (err) => {
        console.error("Error al eliminar la categoria:", err);
      }
    });
  }

  createNewsCategory() {
    const name = this.catNew.name?.trim();
    if (!name) {
      return;
    }
    this.service.createNewCategory({ name }).subscribe(response => {
      console.log('Categoria creada:', response);
      this.catNew = { name: '' };
      this.loadNewscategories();
    }, error => {
      console.error('Error al crear categoria:', error);
    });
  }

  startEditingCategory(categoryItem: any) {
    this.editingCategory = { ...categoryItem };
  }

  updateNewsCategory() {
    if (!this.editingCategory?.id) {
      return;
    }
    const payload = { name: this.editingCategory.name?.trim() };
    this.service.updateNewCategory(this.editingCategory.id, payload).subscribe(response => {
      console.log('Categoria actualizada:', response);
      this.loadNewscategories();
      this.editingCategory = null;
    }, error => {
      console.error('Error al actualizar categoria:', error);
    });
  }

  cancelEditingCategory() {
    this.editingCategory = null;
  }
}
