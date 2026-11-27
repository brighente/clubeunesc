import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { Papel } from '@prisma/client';
import { env } from '../config/env.js';
import { AppError } from '../lib/app-error.js';

export interface UsuarioToken {
  id: number;
  papel: Papel;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      usuario?: UsuarioToken;
    }
  }
}

export function assinarToken(usuario: UsuarioToken): string {
  return jwt.sign({ papel: usuario.papel }, env.JWT_SECRET, {
    subject: String(usuario.id),
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

function lerToken(req: Request): UsuarioToken | null {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as jwt.JwtPayload;
    return { id: Number(payload.sub), papel: payload.papel as Papel };
  } catch {
    throw new AppError('Sessão expirada ou inválida. Faça login novamente.', 401, 'TOKEN_INVALIDO');
  }
}

/** Exige usuário autenticado. */
export function autenticar(req: Request, _res: Response, next: NextFunction) {
  const usuario = lerToken(req);
  if (!usuario) throw new AppError('Faça login para continuar.', 401, 'NAO_AUTENTICADO');
  req.usuario = usuario;
  next();
}

/** Lê o token se existir, mas não exige (rotas públicas que personalizam a resposta). */
export function autenticacaoOpcional(req: Request, _res: Response, next: NextFunction) {
  try {
    req.usuario = lerToken(req) ?? undefined;
  } catch {
    req.usuario = undefined;
  }
  next();
}

export function exigirPapel(...papeis: Papel[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.usuario || !papeis.includes(req.usuario.papel)) {
      throw new AppError('Você não tem permissão para acessar este recurso.', 403, 'SEM_PERMISSAO');
    }
    next();
  };
}
