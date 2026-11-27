import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../lib/app-error.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ erro: err.message, codigo: err.codigo });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      erro: err.issues[0]?.message ?? 'Dados inválidos.',
      codigo: 'VALIDACAO',
      detalhes: err.issues.map((i) => ({ campo: i.path.join('.'), mensagem: i.message })),
    });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return res.status(409).json({ erro: 'Registro já existente.', codigo: 'DUPLICADO' });
    if (err.code === 'P2025') return res.status(404).json({ erro: 'Registro não encontrado.', codigo: 'NAO_ENCONTRADO' });
    if (err.code === 'P2003') return res.status(409).json({ erro: 'Registro está em uso por outros dados.', codigo: 'EM_USO' });
  }
  // Erros do próprio Express (ex.: JSON malformado no corpo da requisição)
  if (err instanceof Error && 'status' in err && typeof err.status === 'number' && err.status < 500) {
    return res.status(err.status).json({ erro: 'Requisição inválida.' });
  }
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}
