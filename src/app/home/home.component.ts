import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

interface QuickSection {
  title: string;
  description: string;
  route: string;
  icon: string;
  cta: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  readonly sections: QuickSection[] = [
    {
      title: 'Noticias',
      description: 'Explorá, creá y administrá las noticias del portal.',
      route: '/news',
      icon: 'newspaper',
      cta: 'Ir a Noticias'
    },
    {
      title: 'Publicar noticia',
      description: 'Flujo ágil editorial con etiquetas rápidas para alimentar el portal.',
      route: '/news/publish',
      icon: 'post_add',
      cta: 'Publicar nota'
    },
    {
      title: 'Editoriales',
      description: 'Consultá y gestioná los medios y editoriales registrados.',
      route: '/editorials',
      icon: 'apartment',
      cta: 'Ir a Editoriales'
    },
    {
      title: 'Categorías',
      description: 'Organizá las temáticas de clasificación de las notas.',
      route: '/newscategories',
      icon: 'category',
      cta: 'Ir a Categorías'
    },
    {
      title: 'Etiquetas',
      description: 'Gestioná las etiquetas temáticas para asociar noticias.',
      route: '/tags',
      icon: 'label',
      cta: 'Ir a Etiquetas'
    },
    {
      title: 'Usuarios',
      description: 'Administrá los usuarios e intereses registrados en el portal.',
      route: '/users',
      icon: 'group',
      cta: 'Ir a Usuarios'
    },
    {
      title: 'Listas de lectura',
      description: 'Armá playlists de noticias asociadas a cada usuario.',
      route: '/reading-lists',
      icon: 'bookmarks',
      cta: 'Ir a Listas'
    }
  ];
}