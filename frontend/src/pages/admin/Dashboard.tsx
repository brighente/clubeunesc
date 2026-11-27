import { Link } from 'react-router-dom';
import { Crown, Gift, Store, Ticket, Users } from 'lucide-react';
import { api } from '../../api/client';
import { useApi } from '../../utils/useApi';
import { Carregando, Erro } from '../../components/Estados';
import { CabecalhoAdmin } from './AdminLayout';

interface DadosDashboard {
  alunos: number;
  assinantes: number;
  beneficiosAtivos: number;
  estabelecimentos: number;
  resgates: { total: number; utilizados: number; gerados: number; expirados: number };
  maisResgatados: { id: number; titulo: string; estabelecimento: string; total: number }[];
}

export function Dashboard() {
  const { dados: d, erro, carregando, recarregar } = useApi(() => api.get<DadosDashboard>('/admin/dashboard'), []);
  if (carregando) return <Carregando />;
  if (erro || !d) return <Erro mensagem={erro ?? ''} onTentar={recarregar} />;

  const indicadores = [
    { rotulo: 'Alunos cadastrados', valor: d.alunos, icone: Users, tom: 'azul', link: '/admin/alunos' },
    { rotulo: 'Assinantes ativos', valor: d.assinantes, icone: Crown, tom: 'verde', link: '/admin/alunos' },
    { rotulo: 'Benefícios ativos', valor: d.beneficiosAtivos, icone: Gift, tom: 'turquesa', link: '/admin/beneficios' },
    { rotulo: 'Parceiros ativos', valor: d.estabelecimentos, icone: Store, tom: 'azul', link: '/admin/estabelecimentos' },
  ];
  const max = Math.max(1, ...d.maisResgatados.map((b) => b.total));
  const taxa = d.resgates.total ? Math.round((d.resgates.utilizados / d.resgates.total) * 100) : 0;

  return (
    <>
      <CabecalhoAdmin titulo="Painel" descricao="Visão geral do Clube UNESC." />
      <div className="indicadores">
        {indicadores.map(({ rotulo, valor, icone: Icone, tom, link }) => (
          <Link key={rotulo} to={link} className="indicador">
            <span className={`indicador__icone tom-${tom}`}><Icone size={22} /></span>
            <span className="indicador__valor">{valor}</span>
            <span className="indicador__rotulo">{rotulo}</span>
          </Link>
        ))}
      </div>

      <div className="admin-grade">
        <section className="cartao">
          <h2 className="cartao__titulo"><Ticket size={20} /> Resgates</h2>
          <div className="resumo-resgates">
            <div><strong>{d.resgates.total}</strong><span>gerados no total</span></div>
            <div><strong className="texto-verde">{d.resgates.utilizados}</strong><span>utilizados</span></div>
            <div><strong className="texto-azul">{d.resgates.gerados}</strong><span>aguardando uso</span></div>
            <div><strong className="texto-suave">{d.resgates.expirados}</strong><span>expirados</span></div>
          </div>
          <div className="barra-progresso" aria-label={`Taxa de utilização ${taxa}%`}>
            <span style={{ width: `${taxa}%` }} />
          </div>
          <p className="texto-suave">{taxa}% dos códigos gerados foram utilizados nos estabelecimentos.</p>
        </section>

        <section className="cartao">
          <h2 className="cartao__titulo">Benefícios mais resgatados</h2>
          <ol className="ranking">
            {d.maisResgatados.map((b) => (
              <li key={b.id}>
                <div className="ranking__texto">
                  <strong>{b.titulo}</strong>
                  <span>{b.estabelecimento}</span>
                </div>
                <div className="ranking__barra"><span style={{ width: `${(b.total / max) * 100}%` }} /></div>
                <span className="ranking__total">{b.total}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
