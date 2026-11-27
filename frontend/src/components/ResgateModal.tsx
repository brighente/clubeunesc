import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Store, TimerOff } from 'lucide-react';
import type { Resgate } from '../api/types';
import { formatarDesconto } from '../utils/formatos';
import { Modal } from './Modal';

function useContagem(expiraEm: string | undefined) {
  const calcular = () => (expiraEm ? Math.max(0, new Date(expiraEm).getTime() - Date.now()) : 0);
  const [restante, setRestante] = useState(calcular);
  useEffect(() => {
    setRestante(calcular());
    const t = setInterval(() => setRestante(calcular()), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiraEm]);
  return restante;
}

export function formatarContagem(ms: number) {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function ResgateModal({ resgate, onFechar }: { resgate: Resgate | null; onFechar: () => void }) {
  const restante = useContagem(resgate?.expiraEm);
  const expirado = restante <= 0;

  return (
    <Modal aberto={Boolean(resgate)} titulo="Benefício resgatado!" onFechar={onFechar} largura="pequena">
      {resgate && (
        <div className="resgate">
          <div className={`resgate__status ${expirado ? 'is-expirado' : ''}`}>
            {expirado ? <TimerOff size={40} /> : <CheckCircle2 size={40} />}
          </div>
          <p className="resgate__beneficio">{resgate.beneficio.titulo}</p>
          <p className="resgate__parceiro">
            <Store size={16} aria-hidden /> {resgate.beneficio.estabelecimento.nome} · {formatarDesconto(resgate.beneficio)}
          </p>

          <div className={`codigo-resgate ${expirado ? 'is-expirado' : ''}`} aria-label={`Código ${resgate.codigo}`}>
            {resgate.codigo}
          </div>

          {expirado ? (
            <p className="resgate__aviso resgate__aviso--erro">Este código expirou. Gere um novo na página do benefício.</p>
          ) : (
            <p className="resgate__aviso">
              Válido por <strong className="contagem">{formatarContagem(restante)}</strong>. Apresente este código no
              estabelecimento.
            </p>
          )}
          {resgate.reaproveitado && <p className="resgate__dica">Você já tinha um código ativo para este benefício, então mostramos o mesmo.</p>}

          <div className="resgate__condicoes">
            <strong>Condições:</strong> {resgate.beneficio.condicoes}
          </div>
          <p className="resgate__simulacao">Protótipo acadêmico: código fictício, sem validade em estabelecimentos reais.</p>
          <Link to="/meus-resgates" className="btn btn--secundario btn--bloco" onClick={onFechar}>
            Ver meus resgates
          </Link>
        </div>
      )}
    </Modal>
  );
}
