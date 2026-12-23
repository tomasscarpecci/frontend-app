import { News } from './news.model';
import { User } from './user.model';

export interface ReadingList {
  id: string;
  name: string;
  description?: string;
  user: User | string;
  news: Array<News | string>;
}

export interface CreateReadingListDto {
  name: string;
  description?: string;
  user: string;
  news?: string[];
}

export type UpdateReadingListDto = Partial<CreateReadingListDto>;

export interface ReadingListFilter {
  user?: string;
}
