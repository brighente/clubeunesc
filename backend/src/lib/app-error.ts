/** Erro de negócio com status HTTP e mensagem amigável (pt-BR). */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly status = 400,
    public readonly codigo?: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const naoEncontrado = (recurso: string) => new AppError(`${recurso} não encontrado(a).`, 404, 'NAO_ENCONTRADO');
