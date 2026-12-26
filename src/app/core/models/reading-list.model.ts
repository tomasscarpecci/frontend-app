import type { News } from './news.model';
import type { User } from './user.model';

export interface ReadingList {
  id: string;
  name: string;
  user: User | string;
  news: Array<News | string>;
}

export interface CreateReadingListDto {
  name: string;
  user: string;
  news?: string[];
}

export type UpdateReadingListDto = Partial<CreateReadingListDto>;

export interface ReadingListFilter {
  user?: string;
}
