import type { Category } from './category.model';

export interface User {
  id: string;
  Nombre: string;
  Apellido: string;
  Mail: string;
  newscategories?: Array<Category | string>;
}

export interface CreateUserDto {
  Nombre: string;
  Apellido: string;
  Mail: string;
  Clave: string;
  newscategories?: string[];
}

export type UpdateUserDto = Partial<CreateUserDto>;
