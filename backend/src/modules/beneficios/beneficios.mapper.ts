import type { Beneficio, Categoria, Estabelecimento } from '@prisma/client';

type BeneficioCompleto = Beneficio & {
  categoria: Categoria;
  estabelecimento: Estabelecimento;
  _count?: { resgates: number; favoritos?: number };
};

export const includeBeneficio = {
  categoria: true,
  estabelecimento: true,
  _count: { select: { resgates: true } },
} as const;

export function serializarBeneficio(b: BeneficioCompleto, favoritos?: Set<number>) {
  const { _count, estabelecimento, categoria, ...resto } = b;
  return {
    ...resto,
    valorDesconto: b.valorDesconto === null ? null : Number(b.valorDesconto),
    categoria: { id: categoria.id, nome: categoria.nome, slug: categoria.slug },
    estabelecimento: {
      id: estabelecimento.id,
      nome: estabelecimento.nome,
      bairro: estabelecimento.bairro,
      cidade: estabelecimento.cidade,
      ativo: estabelecimento.ativo,
    },
    totalResgates: _count?.resgates ?? 0,
    favorito: favoritos ? favoritos.has(b.id) : false,
  };
}
