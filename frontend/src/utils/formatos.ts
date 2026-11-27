import type { Beneficio, SituacaoAcademica, StatusAssinatura, StatusResgate, TipoDesconto } from '../api/types';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatarMoeda = (valor: number) => moeda.format(valor);

export function formatarDesconto(b: { tipoDesconto: TipoDesconto; valorDesconto: number | null }) {
  if (b.tipoDesconto === 'PERCENTUAL') return `${b.valorDesconto}% OFF`;
  if (b.tipoDesconto === 'VALOR') return `${formatarMoeda(b.valorDesconto ?? 0)} OFF`;
  return 'BRINDE';
}

export const formatarData = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR') : '—';

export const formatarDataHora = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—';

export function diasRestantes(iso: string | null) {
  if (!iso) return null;
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export function textoValidade(b: Pick<Beneficio, 'validoAte'>) {
  const dias = diasRestantes(b.validoAte);
  if (dias === null) return 'Sem prazo de validade';
  if (dias <= 0) return 'Expira hoje';
  if (dias <= 7) return `Expira em ${dias} dia${dias > 1 ? 's' : ''}`;
  return `Válido até ${formatarData(b.validoAte)}`;
}

export const SITUACAO: Record<SituacaoAcademica, string> = { ATIVO: 'Ativa', TRANCADO: 'Trancada', FORMADO: 'Formado' };
export const STATUS_ASSINATURA: Record<StatusAssinatura, string> = { ATIVA: 'Ativa', INATIVA: 'Inativa', CANCELADA: 'Cancelada' };
export const STATUS_RESGATE: Record<StatusResgate, string> = { GERADO: 'Aguardando uso', UTILIZADO: 'Utilizado', EXPIRADO: 'Expirado' };
export const TIPO_DESCONTO: Record<TipoDesconto, string> = { PERCENTUAL: 'Percentual (%)', VALOR: 'Valor (R$)', BRINDE: 'Brinde' };

export const mascararCpf = (valor: string) =>
  valor
    .replace(/\D/g, '')
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

export const primeiroNome = (nome: string) => nome.split(' ')[0];
