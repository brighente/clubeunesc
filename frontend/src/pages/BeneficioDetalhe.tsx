import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AtSign, ArrowLeft, CalendarClock, Crown, Globe, Info, Lock, MapPin, Phone, Repeat, Ticket, Users } from 'lucide-react';
import { api } from '../api/client';
import type { BeneficioDetalhe as Detalhe, Resgate } from '../api/types';
import { useApi } from '../utils/useApi';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatarDesconto, textoValidade } from '../utils/formatos';
import { CategoriaIcone, tomCategoria } from '../components/CategoriaIcone';
import { BotaoFavorito } from '../components/BotaoFavorito';
import { Carregando, Erro } from '../components/Estados';
import { ResgateModal } from '../components/ResgateModal';

export function BeneficioDetalhe() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { dados: b, erro, carregando, recarregar } = useApi(() => api.get<Detalhe>(`/beneficios/${id}`), [id, usuario?.id, usuario?.assinatura?.id]);
  const [resgate, setResgate] = useState<Resgate | null>(null);
  const [resgatando, setResgatando] = useState(false);

  if (carregando) return <Carregando />;
  if (erro || !b) return <div className="container pagina"><Erro mensagem={erro ?? 'Benefício não encontrado.'} /></div>;

  async function resgatar() {
    if (!usuario) {
      navigate('/login', { state: { de: `/beneficios/${id}` } });
      return;
    }
    setResgatando(true);
    try {
      setResgate(await api.post<Resgate>('/resgates', { beneficioId: b!.id }));
      recarregar();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Não foi possível resgatar.', 'erro');
    } finally {
      setResgatando(false);
    }
  }

  const e = b.estabelecimento;
  const bloqueio = b.elegibilidade && !b.elegibilidade.permitido ? b.elegibilidade : null;
  const precisaAssinar = bloqueio?.codigo === 'EXCLUSIVO_ASSINANTE';

  return (
    <div className="container pagina">
      <button className="voltar" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Voltar
      </button>

      <div className="detalhe">
        <div className="detalhe__principal">
          <div className={`detalhe__banner tom-${tomCategoria(b.categoria.slug)}`}>
            <CategoriaIcone slug={b.categoria.slug} size={160} strokeWidth={1} className="detalhe__banner-icone" />
            <span className="selo-desconto selo-desconto--grande">{formatarDesconto(b)}</span>
          </div>

          <div className="detalhe__tags">
            <Link to={`/beneficios?categoria=${b.categoria.slug}`} className="tag">
              <CategoriaIcone slug={b.categoria.slug} size={14} /> {b.categoria.nome}
            </Link>
            {b.exclusivoAssinante && (
              <span className="tag tag--exclusivo">
                <Crown size={14} /> Exclusivo para assinantes
              </span>
            )}
          </div>
          <h1 className="detalhe__titulo">{b.titulo}</h1>
          <p className="detalhe__descricao">{b.descricao}</p>

          <dl className="detalhe__infos">
            <div>
              <dt><CalendarClock size={18} /> Validade</dt>
              <dd>{textoValidade(b)}</dd>
            </div>
            <div>
              <dt><Repeat size={18} /> Limite de uso</dt>
              <dd>{b.limitePorUsuario ? `${b.limitePorUsuario} por aluno` : 'Sem limite'}</dd>
            </div>
            <div>
              <dt><Users size={18} /> Resgates</dt>
              <dd>{b.totalResgates} estudante{b.totalResgates === 1 ? '' : 's'}</dd>
            </div>
          </dl>

          <div className="caixa-condicoes">
            <h2><Info size={18} /> Condições de uso</h2>
            <p>{b.condicoes}</p>
          </div>
        </div>

        <aside className="detalhe__lateral">
          <div className="painel-resgate">
            <span className="painel-resgate__desconto">{formatarDesconto(b)}</span>
            <span className="painel-resgate__parceiro">em {e.nome}</span>

            {bloqueio && (
              <div className="alerta alerta--aviso" role="note">
                <Lock size={18} aria-hidden />
                <span>{bloqueio.motivo}</span>
              </div>
            )}

            {precisaAssinar ? (
              <Link to="/conta" className="btn btn--destaque btn--bloco btn--grande">
                <Crown size={20} /> Assinar para resgatar
              </Link>
            ) : (
              <button className="btn btn--destaque btn--bloco btn--grande" onClick={resgatar} disabled={resgatando || Boolean(bloqueio)}>
                <Ticket size={20} /> {resgatando ? 'Gerando código...' : usuario ? 'Resgatar benefício' : 'Entrar para resgatar'}
              </button>
            )}
            <BotaoFavorito beneficioId={b.id} favorito={b.favorito} variante="botao" key={String(b.favorito)} />
            <p className="painel-resgate__nota">Ao resgatar, você recebe um código válido por 15 minutos para apresentar no estabelecimento.</p>
          </div>

          <div className="cartao-parceiro">
            <h2>Sobre o parceiro</h2>
            <Link to={`/parceiros/${e.id}`} className="cartao-parceiro__nome">{e.nome}</Link>
            <p>{e.descricao}</p>
            <ul className="lista-contato">
              <li><MapPin size={16} /> {e.endereco} — {e.bairro}, {e.cidade}</li>
              {e.telefone && <li><Phone size={16} /> {e.telefone}</li>}
              {e.instagram && <li><AtSign size={16} /> {e.instagram}</li>}
              {e.site && <li><Globe size={16} /> {e.site}</li>}
            </ul>
            <Link to={`/parceiros/${e.id}`} className="btn btn--contorno btn--bloco">Ver todos os benefícios do parceiro</Link>
          </div>
        </aside>
      </div>

      <ResgateModal resgate={resgate} onFechar={() => setResgate(null)} />
    </div>
  );
}
