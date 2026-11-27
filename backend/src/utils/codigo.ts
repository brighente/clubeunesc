import { randomInt } from 'node:crypto';

// Sem caracteres ambíguos (0/O, 1/I/L)
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Código fictício de resgate, ex.: CU-7K2P9X */
export function gerarCodigoResgate(): string {
  let codigo = '';
  for (let i = 0; i < 6; i++) codigo += ALFABETO[randomInt(ALFABETO.length)];
  return `CU-${codigo}`;
}
