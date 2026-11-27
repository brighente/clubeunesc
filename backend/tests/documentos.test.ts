import { describe, expect, it } from 'vitest';
import { RA_REGEX, cpfValido, gerarCpf } from '../src/utils/documentos.js';
import { gerarCodigoResgate } from '../src/utils/codigo.js';

describe('Validação acadêmica (escopo 5.3)', () => {
  it('RA deve ter exatamente 6 dígitos', () => {
    expect(RA_REGEX.test('123456')).toBe(true);
    for (const ra of ['12345', '1234567', '12a456', '']) expect(RA_REGEX.test(ra)).toBe(false);
  });

  it('valida CPF pelos dígitos verificadores', () => {
    expect(cpfValido('529.982.247-25')).toBe(true);
    expect(cpfValido('52998224724')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
  });

  it('gera CPFs fictícios válidos para o seed', () => {
    for (let i = 0; i < 50; i++) expect(cpfValido(gerarCpf())).toBe(true);
  });
});

describe('Código de resgate (RF05)', () => {
  it('segue o formato CU-XXXXXX sem caracteres ambíguos', () => {
    for (let i = 0; i < 50; i++) expect(gerarCodigoResgate()).toMatch(/^CU-[A-HJKMNP-Z2-9]{6}$/);
  });
});
