import type { News } from './news.model';

export interface Tag {
  id: string;
  name: string;
  news?: Array<News | string>;
}

export interface CreateTagDto {
  name: string;
}

export type UpdateTagDto = Partial<CreateTagDto>;
