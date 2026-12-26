import type { News } from './news.model';

export interface Editorial {
  id: string;
  nombreFantasia: string;
  cuil: string;
  razonSocial: string;
  news?: Array<News | string>;
}

export interface CreateEditorialDto {
  nombreFantasia: string;
  cuil: string;
  razonSocial: string;
  news?: string[];
}

export type UpdateEditorialDto = Partial<CreateEditorialDto>;
