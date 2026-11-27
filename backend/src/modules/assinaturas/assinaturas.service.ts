import type { Assinatura, PlanoAssinatura } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/app-error.js';

export const PLANOS: Record<PlanoAssinatura, { nome: string; valor: number; dias: number; descricao: string }> = {
  MENSAL: { nome: 'Mensal', valor: 9.9, dias: 30, descricao: 'Acesso aos benefícios exclusivos por 30 dias.' },
  SEMESTRAL: { nome: 'Semestral', valor: 49.9, dias: 180, descricao: 'Um semestre inteiro de vantagens, pagando menos.' },
};

export const serializarAssinatura = (a: Assinatura | null) =>
  a && { id: a.id, plano: a.plano, status: a.status, valor: Number(a.valor), inicio: a.inicio, fim: a.fim };

/** Inativa assinaturas vencidas (expiração preguiçosa, sem job agendado). */
async function expirarVencidas(usuarioId?: number) {
  await prisma.assinatura.updateMany({
    where: { status: 'ATIVA', fim: { lt: new Date() }, ...(usuarioId ? { usuarioId } : {}) },
    data: { status: 'INATIVA' },
  });
}

export async function obterAssinaturaAtual(usuarioId: number) {
  await expirarVencidas(usuarioId);
  return prisma.assinatura.findFirst({ where: { usuarioId, status: 'ATIVA' }, orderBy: { fim: 'desc' } });
}

export async function historico(usuarioId: number) {
  await expirarVencidas(usuarioId);
  const lista = await prisma.assinatura.findMany({ where: { usuarioId }, orderBy: { criadoEm: 'desc' } });
  return lista.map(serializarAssinatura);
}

/** Assinatura com pagamento simulado (RNF04: nenhuma cobrança real). */
export async function assinar(usuarioId: number, plano: PlanoAssinatura) {
  if (await obterAssinaturaAtual(usuarioId)) {
    throw new AppError('Você já possui uma assinatura ativa.', 409, 'ASSINATURA_ATIVA');
  }
  const config = PLANOS[plano];
  const inicio = new Date();
  return prisma.assinatura.create({
    data: {
      usuarioId,
      plano,
      valor: config.valor,
      inicio,
      fim: new Date(inicio.getTime() + config.dias * 86_400_000),
    },
  });
}

export async function encerrar(usuarioId: number, status: 'CANCELADA' | 'INATIVA') {
  const atual = await obterAssinaturaAtual(usuarioId);
  if (!atual) throw new AppError('Não há assinatura ativa.', 404, 'SEM_ASSINATURA');
  return prisma.assinatura.update({ where: { id: atual.id }, data: { status, fim: new Date() } });
}
