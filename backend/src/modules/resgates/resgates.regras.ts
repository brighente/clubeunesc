import type { SituacaoAcademica } from '@prisma/client';

/** Tempo de validade do código de resgate, em minutos. */
export const VALIDADE_CODIGO_MINUTOS = 15;

export interface ContextoResgate {
  agora: Date;
  /** null quando o usuário não possui vínculo acadêmico (ex.: administrador). */
  situacaoAcademica: SituacaoAcademica | null;
  possuiAssinaturaAtiva: boolean;
  beneficio: {
    ativo: boolean;
    validoAte: Date | null;
    exclusivoAssinante: boolean;
    limitePorUsuario: number | null;
    estabelecimentoAtivo: boolean;
  };
  /** Resgates do usuário para o benefício que contam no limite (utilizados ou códigos ainda válidos). */
  usosDoUsuario: number;
}

export type ResultadoElegibilidade =
  | { permitido: true }
  | { permitido: false; codigo: MotivoBloqueio; motivo: string };

export type MotivoBloqueio =
  | 'SEM_VINCULO_ACADEMICO'
  | 'MATRICULA_INATIVA'
  | 'BENEFICIO_INATIVO'
  | 'BENEFICIO_EXPIRADO'
  | 'EXCLUSIVO_ASSINANTE'
  | 'LIMITE_ATINGIDO';

const bloqueio = (codigo: MotivoBloqueio, motivo: string): ResultadoElegibilidade => ({ permitido: false, codigo, motivo });

/**
 * Regras de negócio para autorizar o resgate de um benefício (escopo 5.10).
 * Função pura: não acessa banco, facilitando os testes dos critérios de aceitação.
 */
export function verificarElegibilidade(ctx: ContextoResgate): ResultadoElegibilidade {
  const { beneficio } = ctx;

  if (ctx.situacaoAcademica === null) {
    return bloqueio('SEM_VINCULO_ACADEMICO', 'Apenas estudantes com vínculo acadêmico podem resgatar benefícios.');
  }
  if (ctx.situacaoAcademica !== 'ATIVO') {
    return bloqueio('MATRICULA_INATIVA', 'Sua matrícula não está ativa. Regularize sua situação acadêmica para resgatar benefícios.');
  }
  if (!beneficio.ativo || !beneficio.estabelecimentoAtivo) {
    return bloqueio('BENEFICIO_INATIVO', 'Este benefício não está disponível no momento.');
  }
  if (beneficio.validoAte && beneficio.validoAte.getTime() < ctx.agora.getTime()) {
    return bloqueio('BENEFICIO_EXPIRADO', 'O prazo de validade deste benefício já terminou.');
  }
  if (beneficio.exclusivoAssinante && !ctx.possuiAssinaturaAtiva) {
    return bloqueio('EXCLUSIVO_ASSINANTE', 'Benefício exclusivo para assinantes do Clube UNESC.');
  }
  if (beneficio.limitePorUsuario !== null && ctx.usosDoUsuario >= beneficio.limitePorUsuario) {
    return bloqueio('LIMITE_ATINGIDO', `Você já atingiu o limite de ${beneficio.limitePorUsuario} uso(s) deste benefício.`);
  }
  return { permitido: true };
}

export function calcularExpiracao(agora: Date): Date {
  return new Date(agora.getTime() + VALIDADE_CODIGO_MINUTOS * 60_000);
}
