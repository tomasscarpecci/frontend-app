export interface Editorial {
  id: string;
  razonSocial: string;
  cuit?: string;
  email?: string;
  telefono?: string;
}

export type CreateEditorialDto = Omit<Editorial, 'id'>;
export type UpdateEditorialDto = Partial<CreateEditorialDto>;
