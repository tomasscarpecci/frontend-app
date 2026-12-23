export interface Category {
  id: string;
  name: string;
  description?: string;
}

export type CreateCategoryDto = Omit<Category, 'id'>;
export type UpdateCategoryDto = Partial<CreateCategoryDto>;
