import { z } from 'zod';
import { AppError } from '../lib/app-error.js';

export function parseId(valor: unknown): number {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('Identificador inválido.', 400);
  return id;
}

/** Aceita "AAAA-MM-DD" (fim do dia, horário de Brasília), ISO completo, null ou vazio. */
export const dataOpcional = z
  .union([z.string(), z.null()])
  .optional()
  .transform((valor, ctx) => {
    if (valor === undefined) return undefined;
    if (valor === null || valor.trim() === '') return null;
    const texto = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? `${valor}T23:59:59-03:00` : valor;
    const data = new Date(texto);
    if (Number.isNaN(data.getTime())) {
      ctx.addIssue({ code: 'custom', message: 'Data inválida.' });
      return z.NEVER;
    }
    return data;
  });

export const booleanoQuery = z
  .enum(['true', 'false'])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === 'true'));
