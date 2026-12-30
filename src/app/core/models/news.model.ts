import type { Category } from './category.model';
import type { Editorial } from './editorial.model';
import type { Tag } from './tag.model';

export interface News {
  id: string;
  titulo: string;
  contenido: string;
  resumen?: string;
  imagenUrl?: string;
  fechaPublicacion: string;
  fechaCreacion: string;
  category?: Category | string;
  editorial?: Editorial | string;
  tags?: Array<Tag | string>;
}

export interface CreateNewsDto {
  titulo: string;
  contenido: string;
  resumen?: string;
  imagenUrl?: string;
  fechaPublicacion: string | Date;
  fechaCreacion?: string | Date;
  category?: string;
  editorial?: string;
  tags?: string[];
  newTags?: string[];
}

export type UpdateNewsDto = Partial<CreateNewsDto>;

export interface NewsFilter {
  category?: string;
  editorial?: string;
  tag?: string;
  categoryId?: string;
  editorialId?: string;
  tagId?: string;
  categories?: string[];
  search?: string;
}
