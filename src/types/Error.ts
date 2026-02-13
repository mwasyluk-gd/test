export class ApiBusinessError extends Error {
  public responseData: unknown;

  constructor(message: string, responseData: unknown) {
    super(message);
    this.name = 'ApiBussinesError';
    this.responseData = responseData;
  }
}

export interface ErrorDefinition {
  code: string;
  title: string;
  message: string;
  description: string;
  category: 'Validación' | 'Sistema' | 'Autorización' | 'Negocio';
  solution?: string;
}

export interface ErrorCardListProps {
  errors: ErrorDefinition[];
  targetError: string | null;
}
