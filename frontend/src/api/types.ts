export type Papel = 'ALUNO' | 'ADMIN';
export type SituacaoAcademica = 'ATIVO' | 'TRANCADO' | 'FORMADO';
export type PlanoAssinatura = 'MENSAL' | 'SEMESTRAL';
export type StatusAssinatura = 'ATIVA' | 'INATIVA' | 'CANCELADA';
export type TipoDesconto = 'PERCENTUAL' | 'VALOR' | 'BRINDE';
export type StatusResgate = 'GERADO' | 'UTILIZADO' | 'EXPIRADO';

export interface Assinatura {
  id: number;
  plano: PlanoAssinatura;
  status: StatusAssinatura;
  valor: number;
  inicio: string;
  fim: string;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  papel: Papel;
  criadoEm: string;
  registroAcademico: {
    ra: string;
    curso: string;
    fase: number;
    situacao: SituacaoAcademica;
    emailInstitucional: string;
  } | null;
  assinatura: Assinatura | null;
  elegivel: boolean;
}

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  descricao: string | null;
  totalBeneficios?: number;
  totalEstabelecimentos?: number;
}

export interface Beneficio {
  id: number;
  titulo: string;
  descricao: string;
  tipoDesconto: TipoDesconto;
  valorDesconto: number | null;
  condicoes: string;
  validoAte: string | null;
  destaque: boolean;
  exclusivoAssinante: boolean;
  limitePorUsuario: number | null;
  ativo: boolean;
  criadoEm: string;
  estabelecimentoId: number;
  categoriaId: number;
  categoria: Pick<Categoria, 'id' | 'nome' | 'slug'>;
  estabelecimento: { id: number; nome: string; bairro: string; cidade: string; ativo: boolean };
  totalResgates: number;
  favorito: boolean;
}

export interface Estabelecimento {
  id: number;
  nome: string;
  descricao: string;
  endereco: string;
  bairro: string;
  cidade: string;
  telefone: string | null;
  whatsapp: string | null;
  instagram: string | null;
  site: string | null;
  ativo: boolean;
  categoriaId: number;
  categoria?: Categoria;
  totalBeneficios?: number;
}

export type Elegibilidade = { permitido: true } | { permitido: false; codigo: string; motivo: string };

export interface BeneficioDetalhe extends Omit<Beneficio, 'estabelecimento'> {
  estabelecimento: Estabelecimento;
  elegibilidade: Elegibilidade | null;
}

export interface Resgate {
  id: number;
  codigo: string;
  status: StatusResgate;
  geradoEm: string;
  expiraEm: string;
  utilizadoEm: string | null;
  reaproveitado?: boolean;
  beneficio: {
    id: number;
    titulo: string;
    tipoDesconto: TipoDesconto;
    valorDesconto: number | null;
    condicoes: string;
    categoria: { nome: string; slug: string };
    estabelecimento: { id: number; nome: string };
  };
  aluno?: { nome: string; ra: string | null };
}

export interface Plano {
  id: PlanoAssinatura;
  nome: string;
  valor: number;
  dias: number;
  descricao: string;
}
