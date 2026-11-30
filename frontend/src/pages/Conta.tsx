import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Check, Crown, GraduationCap, LayoutDashboard, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { Carteirinha } from '../components/Carteirinha';
import { api } from '../api/client';
import type { Assinatura, Plano } from '../api/types';
import { useApi } from '../utils/useApi';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Modal } from '../components/Modal';
import { formatarData, formatarMoeda, SITUACAO, STATUS_ASSINATURA } from '../utils/formatos';

export function Conta() {
  const { usuario, recarregar, sair } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const planos = useApi(() => api.get<Plano[]>('/assinaturas/planos'), []);
  const minha = useApi(() => api.get<{ atual: Assinatura | null; historico: Assinatura[] }>('/assinaturas/minha'), []);
  const [planoEscolhido, setPlanoEscolhido] = useState<Plano | null>(null);
  const [confirmarCancelamento, setConfirmarCancelamento] = useState(false);
  const [processando, setProcessando] = useState(false);

  if (!usuario) return null;
  const registro = usuario.registroAcademico;
  const atual = minha.dados?.atual ?? usuario.assinatura;

  async function executar(acao: () => Promise<unknown>, sucesso: string) {
    setProcessando(true);
    try {
      await acao();
      await Promise.all([recarregar(), minha.recarregar()]);
      toast(sucesso);
      setPlanoEscolhido(null);
      setConfirmarCancelamento(false);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Não foi possível concluir.', 'erro');
    } finally {
      setProcessando(false);
    }
  }

  return (
    <div className="container pagina">
      <header className="pagina__cabecalho">
        <h1>Minha conta</h1>
      </header>

      <div className="conta">
        <div className="conta__lateral">
          <Carteirinha usuario={usuario} />
          <section className="cartao conta__contato" aria-label="Dados da conta">
            <p><Mail size={16} aria-hidden /> {usuario.email}</p>
            {registro && (
              <p><GraduationCap size={16} aria-hidden /> {registro.curso} · {registro.fase}ª fase · matrícula {SITUACAO[registro.situacao].toLowerCase()}</p>
            )}
            {usuario.elegivel ? (
              <span className="selo-status selo-status--ok"><BadgeCheck size={16} /> Validado pela base acadêmica</span>
            ) : registro ? (
              <span className="selo-status selo-status--erro"><ShieldAlert size={16} /> Matrícula não ativa — benefícios bloqueados</span>
            ) : null}
          </section>
        </div>

        <section className="cartao">
          <h2 className="cartao__titulo"><Crown size={22} /> Assinatura</h2>
          {atual ? (
            <div className="assinatura-ativa">
              <span className="selo-status selo-status--ok"><Check size={16} /> Assinatura {atual.plano === 'MENSAL' ? 'Mensal' : 'Semestral'} ativa</span>
              <p>Válida até <strong>{formatarData(atual.fim)}</strong>. Você tem acesso a todos os benefícios exclusivos.</p>
              <button className="btn btn--perigo-contorno" onClick={() => setConfirmarCancelamento(true)}>Cancelar assinatura</button>
            </div>
          ) : (
            <>
              <p className="texto-suave">Assine para desbloquear os benefícios marcados como <strong>exclusivos</strong>.</p>
              <div className="planos">
                {planos.dados?.map((p) => (
                  <div key={p.id} className={`plano ${p.id === 'SEMESTRAL' ? 'plano--recomendado' : ''}`}>
                    {p.id === 'SEMESTRAL' && <span className="plano__selo">Mais vantajoso</span>}
                    <h3>{p.nome}</h3>
                    <p className="plano__preco">{formatarMoeda(p.valor)}<span>/{p.id === 'MENSAL' ? 'mês' : 'semestre'}</span></p>
                    <p className="plano__descricao">{p.descricao}</p>
                    <button className={`btn btn--bloco ${p.id === 'SEMESTRAL' ? 'btn--destaque' : 'btn--primario'}`} onClick={() => setPlanoEscolhido(p)} disabled={!usuario.elegivel}>
                      Assinar {p.nome.toLowerCase()}
                    </button>
                  </div>
                ))}
              </div>
              {!usuario.elegivel && <p className="texto-suave">Apenas alunos com matrícula ativa podem assinar.</p>}
            </>
          )}

          {minha.dados && minha.dados.historico.length > 0 && (
            <details className="historico-assinaturas">
              <summary>Histórico de assinaturas</summary>
              <ul>
                {minha.dados.historico.map((a) => (
                  <li key={a.id}>
                    <span>{a.plano === 'MENSAL' ? 'Mensal' : 'Semestral'} · {formatarMoeda(a.valor)}</span>
                    <span>{formatarData(a.inicio)} → {formatarData(a.fim)}</span>
                    <span className={`status status--${a.status.toLowerCase()}`}>{STATUS_ASSINATURA[a.status]}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
        <div className="acoes-largas so-mobile">
          {usuario.papel === 'ADMIN' && (
            <Link to="/admin" className="acao-larga">
              <LayoutDashboard size={20} aria-hidden /> Painel administrativo
            </Link>
          )}
          <button
            className="acao-larga acao-larga--secundaria"
            onClick={() => {
              sair();
              navigate('/');
            }}
          >
            <LogOut size={20} aria-hidden /> Sair da conta
          </button>
        </div>
      </div>

      <Modal
        aberto={Boolean(planoEscolhido)}
        titulo="Confirmar assinatura"
        onFechar={() => setPlanoEscolhido(null)}
        largura="pequena"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setPlanoEscolhido(null)}>Voltar</button>
            <button
              className="btn btn--destaque"
              disabled={processando}
              onClick={() => executar(() => api.post('/assinaturas', { plano: planoEscolhido!.id }), 'Assinatura ativada! Aproveite os benefícios exclusivos.')}
            >
              {processando ? 'Processando...' : 'Confirmar (simulado)'}
            </button>
          </>
        }
      >
        {planoEscolhido && (
          <div className="confirmacao">
            <GraduationCap size={40} className="confirmacao__icone" />
            <p>Plano <strong>{planoEscolhido.nome}</strong> por <strong>{formatarMoeda(planoEscolhido.valor)}</strong>.</p>
            <p className="alerta alerta--info">Pagamento simulado: este protótipo não realiza nenhuma cobrança real.</p>
          </div>
        )}
      </Modal>

      <Modal
        aberto={confirmarCancelamento}
        titulo="Cancelar assinatura?"
        onFechar={() => setConfirmarCancelamento(false)}
        largura="pequena"
        rodape={
          <>
            <button className="btn btn--fantasma" onClick={() => setConfirmarCancelamento(false)}>Manter assinatura</button>
            <button className="btn btn--perigo" disabled={processando} onClick={() => executar(() => api.post('/assinaturas/cancelar'), 'Assinatura cancelada.')}>
              Cancelar assinatura
            </button>
          </>
        }
      >
        <p>Você perderá o acesso aos benefícios exclusivos imediatamente.</p>
      </Modal>
    </div>
  );
}
