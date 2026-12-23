import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EditorialsService } from '../editorials.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-editorials',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editorials.component.html',
  styleUrl: './editorials.component.css'
})
export class EditorialsComponent implements OnInit {
  editoriales: any = [];
  editingEditorial: any = null;
  Edit = { nombreFantasia: '', cuil: '', razonSocial: '' };

  constructor(private service: EditorialsService, private route: ActivatedRoute) { }

  ngOnInit(): void {
  }

  loadEditorials() {
    this.service.getEditorials().subscribe({
      next: (response) => {
        this.editoriales = response.data ?? [];
      },
      error: (err) => {
        console.error("Error al cargar editoriales:", err);
      }
    });
  }

  deleteEditorial(id: string) {
    if (!id) {
      console.error("Error: ID no válido");
      return;
    }
    this.service.deleteEditorial(id).subscribe({
      next: () => {
        console.log(`Editorial con ID ${id} eliminada`);
        this.loadEditorials();
      },
      error: (err) => {
        console.error("Error al eliminar la editorial:", err);
      }
    });
  }

  createEditorial() {
    this.service.createEditorial(this.Edit).subscribe(response => {
      console.log('Editorial creada:', response);
      this.loadEditorials();
    }, error => {
      console.error('Error al crear editorial:', error);
    });
  }

  startEditingEditorial(editorialItem: any) {
    this.editingEditorial = { ...editorialItem };
  }

  updateEditorial() {
    if (!this.editingEditorial?.id) {
      return;
    }
    const payload = {
      nombreFantasia: this.editingEditorial.nombreFantasia,
      cuil: this.editingEditorial.cuil,
      razonSocial: this.editingEditorial.razonSocial
    };
    this.service.updateEditorial(this.editingEditorial.id, payload).subscribe(response => {
      console.log('Editorial actualizada:', response);
      this.loadEditorials();
      this.editingEditorial = null;
    }, error => {
      console.error('Error al actualizar editorial:', error);
    });
  }

  cancelEditingEditorial() {
    this.editingEditorial = null;
  }
}
