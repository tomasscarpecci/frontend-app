import { Category } from './category.model';
import { Editorial } from './editorial.model';
import { Tag } from './tag.model';

export interface News {
  id: string;
  titulo: string;
  contenido: string;
  resumen?: string;
  imagenUrl?: string;
  fechaPublicacion: string | Date;
  fechaCreacion?: string | Date;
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
}

export type UpdateNewsDto = Partial<CreateNewsDto>;

export interface NewsFilter {
  category?: string;
  editorial?: string;
  tag?: string;
  search?: string;
}
