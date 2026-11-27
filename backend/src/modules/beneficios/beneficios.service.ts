import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma.js';
import { naoEncontrado } from '../../lib/app-error.js';
import { includeBeneficio, serializarBeneficio } from './beneficios.mapper.js';
import { obterAssinaturaAtual } from '../assinaturas/assinaturas.service.js';
import { verificarElegibilidade } from '../resgates/resgates.regras.js';
import { contarUsos } from '../resgates/resgates.service.js';

export interface FiltrosBeneficio {
  busca?: string;
  categoria?: string;
  destaque?: boolean;
  exclusivo?: boolean;
  estabelecimentoId?: number;
  ordenar?: 'recentes' | 'populares' | 'az' | 'validade';
  limite?: number;
}

/** Condição de "benefício disponível ao público". */
export const disponivel = (): Prisma.BeneficioWhereInput => ({
  ativo: true,
  estabelecimento: { ativo: true },
  OR: [{ validoAte: null }, { validoAte: { gte: new Date() } }],
});

export function montarFiltro(f: FiltrosBeneficio): Prisma.BeneficioWhereInput {
  const and: Prisma.BeneficioWhereInput[] = [];
  if (f.busca) {
    const contains = { contains: f.busca, mode: 'insensitive' as const };
    and.push({
      OR: [
        { titulo: contains },
        { descricao: contains },
        { estabelecimento: { nome: contains } },
        { categoria: { nome: contains } },
      ],
    });
  }
  if (f.categoria) and.push({ categoria: { slug: f.categoria } });
  if (f.destaque !== undefined) and.push({ destaque: f.destaque });
  if (f.exclusivo !== undefined) and.push({ exclusivoAssinante: f.exclusivo });
  if (f.estabelecimentoId) and.push({ estabelecimentoId: f.estabelecimentoId });
  return { AND: and };
}

const ORDENACAO: Record<NonNullable<FiltrosBeneficio['ordenar']>, Prisma.BeneficioOrderByWithRelationInput[]> = {
  recentes: [{ criadoEm: 'desc' }],
  populares: [{ resgates: { _count: 'desc' } }, { criadoEm: 'desc' }],
  az: [{ titulo: 'asc' }],
  validade: [{ validoAte: { sort: 'asc', nulls: 'last' } }],
};

async function idsFavoritos(usuarioId?: number) {
  if (!usuarioId) return undefined;
  const favs = await prisma.favorito.findMany({ where: { usuarioId }, select: { beneficioId: true } });
  return new Set(favs.map((f) => f.beneficioId));
}

export async function listarPublico(filtros: FiltrosBeneficio, usuarioId?: number) {
  const [lista, favoritos] = await Promise.all([
    prisma.beneficio.findMany({
      where: { AND: [disponivel(), montarFiltro(filtros)] },
      include: includeBeneficio,
      orderBy: ORDENACAO[filtros.ordenar ?? 'recentes'],
      take: filtros.limite,
    }),
    idsFavoritos(usuarioId),
  ]);
  return lista.map((b) => serializarBeneficio(b, favoritos));
}

export async function detalhar(id: number, usuarioId?: number) {
  const beneficio = await prisma.beneficio.findFirst({ where: { id, ...disponivel() }, include: includeBeneficio });
  if (!beneficio) throw naoEncontrado('Benefício');

  const favoritos = await idsFavoritos(usuarioId);
  const base = serializarBeneficio(beneficio, favoritos);
  const { estabelecimento } = beneficio;

  let elegibilidade = null;
  if (usuarioId) {
    const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId }, include: { registroAcademico: true } });
    elegibilidade = verificarElegibilidade({
      agora: new Date(),
      situacaoAcademica: usuario?.registroAcademico?.situacao ?? null,
      possuiAssinaturaAtiva: Boolean(await obterAssinaturaAtual(usuarioId)),
      beneficio: { ...beneficio, estabelecimentoAtivo: estabelecimento.ativo },
      usosDoUsuario: await contarUsos(usuarioId, id),
    });
  }

  return {
    ...base,
    estabelecimento: {
      id: estabelecimento.id,
      nome: estabelecimento.nome,
      descricao: estabelecimento.descricao,
      endereco: estabelecimento.endereco,
      bairro: estabelecimento.bairro,
      cidade: estabelecimento.cidade,
      telefone: estabelecimento.telefone,
      whatsapp: estabelecimento.whatsapp,
      instagram: estabelecimento.instagram,
      site: estabelecimento.site,
      ativo: estabelecimento.ativo,
    },
    elegibilidade,
  };
}
