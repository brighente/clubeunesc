import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Ticket, TimerOff } from 'lucide-react';
import { api } from '../api/client';
import type { Resgate } from '../api/types';
import { useApi } from '../utils/useApi';
import { formatarDataHora, formatarDesconto, STATUS_RESGATE } from '../utils/formatos';
import { CategoriaIcone, tomCategoria } from '../components/CategoriaIcone';
import { Erro, Carregando, Vazio } from '../components/Estados';
import { ResgateModal, formatarContagem } from '../components/ResgateModal';

const ICONE_STATUS = { GERADO: Clock, UTILIZADO: CheckCircle2, EXPIRADO: TimerOff };

function useAgora() {
  const [agora, setAgora] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return agora;
}

export function MeusResgates() {
  const { dados, erro, carregando, recarregar } = useApi(() => api.get<Resgate[]>('/resgates'), []);
  const [aberto, setAberto] = useState<Resgate | null>(null);
  const agora = useAgora();

  if (carregando) return <Carregando />;

  const ativos = (dados ?? []).filter((r) => r.status === 'GERADO' && new Date(r.expiraEm).getTime() > agora);
  const historico = (dados ?? []).filter((r) => !ativos.includes(r));

  return (
    <div className="container pagina">
      <header className="pagina__cabecalho">
        <h1>Meus resgates</h1>
        <p>Códigos gerados e histórico de benefícios utilizados.</p>
      </header>

      {erro ? (
        <Erro mensagem={erro} onTentar={recarregar} />
      ) : dados!.length === 0 ? (
        <Vazio titulo="Nenhum resgate ainda" icone={<Ticket size={32} />}>
          <p>Escolha um benefício e gere seu código para usar no estabelecimento.</p>
          <Link to="/beneficios" className="btn btn--primario">Ver benefícios</Link>
        </Vazio>
      ) : (
        <>
          {ativos.length > 0 && (
            <section className="secao">
              <h2 className="subtitulo">Códigos ativos</h2>
              <div className="lista-resgates">
                {ativos.map((r) => (
                  <button key={r.id} className="resgate-ativo" onClick={() => setAberto(r)}>
                    <span className="resgate-ativo__codigo">{r.codigo}</span>
                    <span className="resgate-ativo__titulo">{r.beneficio.titulo}</span>
                    <span className="resgate-ativo__parceiro">{r.beneficio.estabelecimento.nome}</span>
                    <span className="resgate-ativo__tempo">
                      <Clock size={14} /> expira em {formatarContagem(new Date(r.expiraEm).getTime() - agora)}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="secao">
            <h2 className="subtitulo">Histórico</h2>
            {historico.length === 0 ? (
              <p className="texto-suave">Seu histórico aparecerá aqui.</p>
            ) : (
              <ul className="lista-historico">
                {historico.map((r) => {
                  const status = r.status === 'GERADO' ? 'EXPIRADO' : r.status;
                  const Icone = ICONE_STATUS[status];
                  return (
                    <li key={r.id} className="item-historico">
                      <span className={`item-historico__icone tom-${tomCategoria(r.beneficio.categoria.slug)}`}>
                        <CategoriaIcone slug={r.beneficio.categoria.slug} size={20} />
                      </span>
                      <div className="item-historico__texto">
                        <Link to={`/beneficios/${r.beneficio.id}`}>{r.beneficio.titulo}</Link>
                        <span>
                          {r.beneficio.estabelecimento.nome} · {formatarDesconto(r.beneficio)} · {formatarDataHora(r.utilizadoEm ?? r.geradoEm)}
                        </span>
                      </div>
                      <span className={`status status--${status.toLowerCase()}`}>
                        <Icone size={14} /> {STATUS_RESGATE[status]}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      )}
      <ResgateModal resgate={aberto} onFechar={() => setAberto(null)} />
    </div>
  );
}
