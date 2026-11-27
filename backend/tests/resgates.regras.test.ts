import { describe, expect, it } from 'vitest';
import { calcularExpiracao, verificarElegibilidade, type ContextoResgate } from '../src/modules/resgates/resgates.regras.js';

const agora = new Date('2026-11-26T12:00:00Z');

const contexto = (sobrescrever: Partial<ContextoResgate> = {}, beneficio: Partial<ContextoResgate['beneficio']> = {}): ContextoResgate => ({
  agora,
  situacaoAcademica: 'ATIVO',
  possuiAssinaturaAtiva: false,
  usosDoUsuario: 0,
  ...sobrescrever,
  beneficio: {
    ativo: true,
    validoAte: null,
    exclusivoAssinante: false,
    limitePorUsuario: null,
    estabelecimentoAtivo: true,
    ...beneficio,
  },
});

describe('Regras de resgate de benefícios (escopo 5.10)', () => {
  it('permite resgate de benefício livre para aluno com matrícula ativa', () => {
    expect(verificarElegibilidade(contexto())).toEqual({ permitido: true });
  });

  it('bloqueia usuário sem vínculo acadêmico', () => {
    expect(verificarElegibilidade(contexto({ situacaoAcademica: null }))).toMatchObject({ permitido: false, codigo: 'SEM_VINCULO_ACADEMICO' });
  });

  it.each(['TRANCADO', 'FORMADO'] as const)('bloqueia aluno com matrícula %s', (situacao) => {
    expect(verificarElegibilidade(contexto({ situacaoAcademica: situacao }))).toMatchObject({ permitido: false, codigo: 'MATRICULA_INATIVA' });
  });

  it('bloqueia benefício inativo ou de estabelecimento inativo', () => {
    expect(verificarElegibilidade(contexto({}, { ativo: false }))).toMatchObject({ codigo: 'BENEFICIO_INATIVO' });
    expect(verificarElegibilidade(contexto({}, { estabelecimentoAtivo: false }))).toMatchObject({ codigo: 'BENEFICIO_INATIVO' });
  });

  it('bloqueia benefício com validade vencida e permite dentro do prazo', () => {
    const ontem = new Date(agora.getTime() - 86_400_000);
    const amanha = new Date(agora.getTime() + 86_400_000);
    expect(verificarElegibilidade(contexto({}, { validoAte: ontem }))).toMatchObject({ codigo: 'BENEFICIO_EXPIRADO' });
    expect(verificarElegibilidade(contexto({}, { validoAte: amanha }))).toEqual({ permitido: true });
  });

  it('exige assinatura ativa para benefício exclusivo', () => {
    expect(verificarElegibilidade(contexto({}, { exclusivoAssinante: true }))).toMatchObject({ codigo: 'EXCLUSIVO_ASSINANTE' });
    expect(verificarElegibilidade(contexto({ possuiAssinaturaAtiva: true }, { exclusivoAssinante: true }))).toEqual({ permitido: true });
  });

  it('respeita o limite de usos por aluno', () => {
    expect(verificarElegibilidade(contexto({ usosDoUsuario: 1 }, { limitePorUsuario: 2 }))).toEqual({ permitido: true });
    expect(verificarElegibilidade(contexto({ usosDoUsuario: 2 }, { limitePorUsuario: 2 }))).toMatchObject({ codigo: 'LIMITE_ATINGIDO' });
  });

  it('o código de resgate expira em 15 minutos', () => {
    expect(calcularExpiracao(agora).getTime() - agora.getTime()).toBe(15 * 60_000);
  });
});
