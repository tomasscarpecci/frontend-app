import type { News } from './news.model';
import type { User } from './user.model';

export interface Category {
  id: string;
  name: string;
  news?: Array<News | string>;
  users?: Array<User | string>;
}

export interface CreateCategoryDto {
  name: string;
  news?: string[];
  users?: string[];
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;
