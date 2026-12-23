export interface User {
  id: string;
  Nombre: string;
  Apellido?: string;
  Mail: string;
  Rol?: string;
}

export interface CreateUserDto {
  Nombre: string;
  Apellido?: string;
  Mail: string;
  Clave: string;
  Rol?: string;
}

export type UpdateUserDto = Partial<Omit<CreateUserDto, 'Clave'>> & {
  Clave?: string;
};
