export interface Tag {
  id: string;
  name: string;
}

export type CreateTagDto = Omit<Tag, 'id'>;
export type UpdateTagDto = Partial<CreateTagDto>;
