import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NewsService } from '../news.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './news.component.html',
  styleUrl: './news.component.css'
})
export class NewsComponent implements OnInit {

  news: any = [];
  editingNews: any = null;
  newNews = { titulo: '', contenido: '', fechaPublicacion: '', fechaCreacion: '' };

  constructor(private service: NewsService, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

  loadNews() {
    this.service.getNews().subscribe({
      next: (response) => {
        this.news = response.data ?? [];
      },
      error: (err) => {
        console.error("Error al cargar noticias:", err);
      }
    });
  }

  deleteNew(id: string) {
    if (!id) {
      console.error("Error: ID no válido");
      return;
    }
    this.service.deleteNew(id).subscribe({
      next: () => {
        console.log(`Noticia con ID ${id} eliminada`);
        this.loadNews();
      },
      error: (err) => {
        console.error("Error al eliminar la noticia:", err);
      }
    });
  }

  createNew() {
    this.service.createNew(this.newNews).subscribe(response => {
      console.log('Noticia creada:', response);
      this.loadNews();
    }, error => {
      console.error('Error al crear noticia:', error);
    });
  }

  startEditing(newItem: any) {
    this.editingNews = { ...newItem };
  }

  updateNew() {
    if (!this.editingNews?.id) return;

    const payload = {
      titulo: this.editingNews.titulo,
      contenido: this.editingNews.contenido,
      fechaPublicacion: this.editingNews.fechaPublicacion,
      fechaCreacion: this.editingNews.fechaCreacion
    };

    this.service.updateNew(this.editingNews.id, payload).subscribe(response => {
      console.log('Noticia actualizada:', response);
      this.loadNews();
      this.editingNews = null;
    }, error => {
      console.error('Error al actualizar noticia:', error);
    });
  }

  cancelEdit() {
    this.editingNews = null;
  }
}
