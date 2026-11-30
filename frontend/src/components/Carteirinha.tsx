import { BadgeCheck, ShieldAlert } from 'lucide-react';
import type { Usuario } from '../api/types';
import { formatarData, SITUACAO } from '../utils/formatos';

export function iniciais(nome: string) {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}

/** Carteira de estudante digital — corte diagonal verde/branco da versão mobile. */
export function Carteirinha({ usuario }: { usuario: Usuario }) {
  const registro = usuario.registroAcademico;
  return (
    <article className="carteirinha" aria-label="Carteira de estudante digital">
      <div className="carteirinha__foto">
        <span aria-hidden>{iniciais(usuario.nome)}</span>
        {registro && (
          <span className={`carteirinha__selo ${usuario.elegivel ? 'is-ok' : 'is-erro'}`} title={usuario.elegivel ? 'Matrícula validada' : 'Matrícula não ativa'}>
            {usuario.elegivel ? <BadgeCheck size={14} aria-hidden /> : <ShieldAlert size={14} aria-hidden />}
            <span className="sr-only">{usuario.elegivel ? 'Matrícula validada' : 'Matrícula não ativa'}</span>
          </span>
        )}
      </div>
      <div className="carteirinha__info">
        <img src="/logo-clube-unesc.png" alt="Clube UNESC" className="carteirinha__logo" />
        <h2 className="carteirinha__nome">{usuario.nome}</h2>
        {registro ? (
          <>
            <p className="carteirinha__ra">
              RA <strong>{registro.ra}</strong>
            </p>
            <p className="carteirinha__curso">
              {registro.curso} · {registro.fase}ª fase
            </p>
          </>
        ) : (
          <p className="carteirinha__curso">Conta administrativa</p>
        )}
        <dl className="carteirinha__datas">
          <div>
            <dt>Membro desde</dt>
            <dd>{formatarData(usuario.criadoEm)}</dd>
          </div>
          <div>
            <dt>{usuario.assinatura ? 'Assinatura até' : 'Matrícula'}</dt>
            <dd>{usuario.assinatura ? formatarData(usuario.assinatura.fim) : registro ? SITUACAO[registro.situacao] : '—'}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
