import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';

interface NavLink {
  label: string;
  route: string;
  icon: string;
  exact: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'frontend-app';

  readonly navLinks: NavLink[] = [
    { label: 'Inicio', route: '/', icon: 'home', exact: true },
    { label: 'Noticias', route: '/news', icon: 'newspaper', exact: false },
    { label: 'Editoriales', route: '/editorials', icon: 'apartment', exact: false },
    { label: 'Etiquetas', route: '/tags', icon: 'label', exact: false },
    { label: 'Listas', route: '/reading-lists', icon: 'bookmarks', exact: false },
    { label: 'Categorías', route: '/newscategories', icon: 'category', exact: false },
    { label: 'Usuarios', route: '/users', icon: 'group', exact: false }
  ];
}