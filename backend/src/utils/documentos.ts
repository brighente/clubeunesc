/** RA da UNESC: exatamente 6 dígitos numéricos. */
export const RA_REGEX = /^\d{6}$/;

export const somenteDigitos = (valor: string) => valor.replace(/\D/g, '');

export function cpfValido(valor: string): boolean {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digito = (base: string, pesoInicial: number) => {
    const soma = [...base].reduce((acc, d, i) => acc + Number(d) * (pesoInicial - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(cpf.slice(0, 9), 10) === Number(cpf[9]) && digito(cpf.slice(0, 10), 11) === Number(cpf[10]);
}

/** Gera um CPF fictício porém matematicamente válido (usado no seed). */
export function gerarCpf(aleatorio: () => number = Math.random): string {
  const base = Array.from({ length: 9 }, () => Math.floor(aleatorio() * 10));
  const calc = (nums: number[]) => {
    const soma = nums.reduce((acc, d, i) => acc + d * (nums.length + 1 - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  const d1 = calc(base);
  const d2 = calc([...base, d1]);
  return [...base, d1, d2].join('');
}
